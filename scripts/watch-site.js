// Tests that every page of the live site can be opened and listed by a search
// engine, so no page drops out of the results because the site broke. The
// daily workflow (.github/workflows/watch.yml) runs this, and deploys the
// site again when a test fails.
//
//   node scripts/watch-site.js [minutes]   tests again every minute while
//                                          something is wrong, for this long

const tls = require('tls');

const SITE = 'https://sohanbhat.me/';
const HOST = new URL(SITE).host;
// The old and short addresses, which have to open the site.
const REDIRECTS = [`https://www.${HOST}/`, `http://${HOST}/`, 'https://sohan-bhat.github.io/'];
// GitHub renews the certificate about a month before the last day.
const DAYS = 14;

const get = async (address, headers = {}) => {
    try {
        return await fetch(address, { headers, redirect: 'manual', signal: AbortSignal.timeout(20000) });
    } catch (err) {
        throw new Error(`${address} returned nothing (${(err.cause && err.cause.code) || err.message})`);
    }
};

// The server keeps a compressed and a plain copy of every file. One deploy
// left the plain ones empty, so both are read.
const read = async (address) => {
    const copies = await Promise.all(
        ['gzip', 'identity'].map(async (encoding) => {
            const res = await get(address, { 'accept-encoding': encoding });
            if (res.status !== 200) throw new Error(`${address} returned ${res.status}`);
            const text = await res.text();
            if (!text) throw new Error(`${address} is empty (${encoding} copy)`);
            return { text, headers: res.headers };
        })
    );
    return copies[0];
};

// What a search engine needs to list a page: its content, its own address as
// the canonical one, and no noindex.
const testPage = async (page) => {
    const { text, headers } = await read(page);
    const [canonical = 'none'] = text.match(/<link[^>]*rel="canonical"[^>]*>/) || [];
    const robots = [headers.get('x-robots-tag'), ...(text.match(/<meta[^>]*name="(?:robots|googlebot)"[^>]*>/g) || [])].join(' ');
    if (!text.includes('<main')) throw new Error(`${page} has no <main>`);
    if (!canonical.includes(`href="${page}"`)) throw new Error(`${page} has the wrong canonical link (${canonical})`);
    if (/noindex/i.test(robots)) throw new Error(`${page} has a noindex, which takes it out of the results`);
};

const testRedirect = async (address) => {
    const res = await get(address);
    const to = res.headers.get('location');
    if (res.status !== 301 || to !== SITE) throw new Error(`${address} returned ${res.status} (${to}) and should return 301 (${SITE})`);
};

const testCertificate = () =>
    new Promise((resolve, reject) => {
        const socket = tls.connect({ host: HOST, port: 443, servername: HOST, timeout: 20000 }, () => {
            const days = Math.floor((Date.parse(socket.getPeerCertificate().valid_to) - Date.now()) / 86400000);
            socket.destroy();
            if (days < DAYS) reject(new Error(`The certificate ends in ${days} days. Remove and add the custom domain in the Pages settings of the repo to get a new one.`));
            else resolve();
        });
        socket.on('timeout', () => socket.destroy(new Error('timed out')));
        socket.on('error', (err) => reject(new Error(`${HOST} has no working certificate (${err.message})`)));
    });

// Runs every test and returns what is wrong, one line each.
const problems = async () => {
    const run = async (tests) => (await Promise.allSettled(tests)).filter(({ status }) => status === 'rejected').map(({ reason }) => reason.message);
    const lists = await Promise.allSettled([read(`${SITE}sitemap.xml`), read(`${SITE}robots.txt`), read(SITE)]);
    const [sitemap, robots, home] = lists.map(({ value }) => (value ? value.text : ''));
    const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, page]) => page);
    const closed = [...robots.matchAll(/^Disallow:\s*(\S+)/gim)].map(([, start]) => start);
    const files = new Set([...home.matchAll(/(?:src|href)="\/([^"]+\.(?:js|css|woff2))"/g)].map(([, file]) => `${SITE}${file}`));
    console.log(`Testing ${pages.length} pages and ${files.size} files of the home page.`);
    return [
        ...lists.filter(({ status }) => status === 'rejected').map(({ reason }) => reason.message),
        ...(pages.includes(SITE) ? [] : [`${SITE}sitemap.xml does not list the home page`]),
        ...pages.filter((page) => closed.some((start) => new URL(page).pathname.startsWith(start))).map((page) => `robots.txt blocks ${page}`),
        ...(await run([
            ...pages.map(testPage),
            ...[...files, `${SITE}feed.xml`, `${SITE}research/feed.xml`].map(read),
            ...REDIRECTS.map(testRedirect),
            testCertificate(),
        ])),
    ];
};

const watch = async (minutes) => {
    for (let minute = 0; ; minute += 1) {
        const wrong = [...new Set(await problems())];
        if (!wrong.length) return console.log(`${SITE} works, and search engines can list every page.`);
        console.log(wrong.map((line) => `  - ${line}`).join('\n'));
        if (minute >= minutes) throw new Error(`${SITE} has ${wrong.length} problem${wrong.length > 1 ? 's' : ''}. Run the "Deploy to GitHub Pages" workflow, then this test again.`);
        await new Promise((resolve) => setTimeout(resolve, 60000));
    }
};

watch(Number(process.argv[2]) || 0).catch((err) => {
    console.error(err.message);
    process.exit(1);
});

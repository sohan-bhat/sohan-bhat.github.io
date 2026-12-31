// Tests that every page of the live site can be opened and listed by a search
// engine, so no page drops out of the results because the site broke. The
// daily workflow (.github/workflows/watch.yml) runs this, and deploys the
// site again when a test fails.
//
//   node scripts/watch-site.js [minutes]   tests again every minute while
//                                          something is wrong, for this long
//   node scripts/watch-site.js --related [minutes]
//                                          the same for my other sites and my
//                                          profiles, which no deploy of this
//                                          repo repairs

const fs = require('fs');
const path = require('path');
const tls = require('tls');

const SITE = 'https://sohanbhat.me/';
const HOST = new URL(SITE).host;
// The old and short addresses, which have to open the site.
const REDIRECTS = [`https://www.${HOST}/`, `http://${HOST}/`, 'https://sohan-bhat.github.io/'];
// GitHub renews the certificate about a month before the last day.
const DAYS = 14;

const get = async (address, headers = {}, options = {}) => {
    try {
        return await fetch(address, { headers, redirect: 'manual', signal: AbortSignal.timeout(20000), ...options });
    } catch (err) {
        throw new Error(`${address} returned nothing (${(err.cause && err.cause.code) || err.message})`);
    }
};

// The server keeps a compressed and a plain copy of every file. One deploy
// left the plain ones empty, so both are read.
const read = async (address, options) => {
    const copies = await Promise.all(
        ['gzip', 'identity'].map(async (encoding) => {
            const res = await get(address, { 'accept-encoding': encoding }, options);
            if (res.status !== 200) throw new Error(`${address} returned ${res.status}`);
            const text = await res.text();
            if (!text) throw new Error(`${address} is empty (${encoding} copy)`);
            return { text, headers: res.headers, url: res.url };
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
            ...[...files, `${SITE}feed.xml`, `${SITE}research/feed.xml`].map((file) => read(file)),
            ...REDIRECTS.map(testRedirect),
            testCertificate(),
        ])),
    ];
};

// The second part tests my other sites and my profiles. Such an address may
// redirect, and Render stops a site that nobody opens and needs up to a minute
// to start the site again.
const patient = () => ({ redirect: 'follow', signal: AbortSignal.timeout(90000) });

// Both keep my page out of the results for now. ORCID opens a record after a
// review or a connected app, and OpenAlex opens an author with an ORCID number.
const KNOWN = ['orcid.org', 'openalex.org'];

// Netlify calls this address the real one of vacantcourt, and nothing stands
// there. Only the owner of the Netlify account can remove the domain, so a run
// prints the fault and does not fail. Delete the entry after the repair.
const WAITING = ['https://vacantcourt.com/'];

// Every project site under this address links to the home page, except these.
const UNLINKED = [`${SITE}agent-ctx/`];

// A tag inside a comment or a script counts for no crawler.
const markup = (text) => text.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/gi, '');

// The attributes of every tag of one kind, in any order and any quotes.
const tags = (page, kind) =>
    [...page.matchAll(new RegExp(`<${kind}\\s[^>]*>`, 'gi'))].map(([tag]) =>
        Object.fromEntries([...tag.matchAll(/([\w-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+))/g)].map(([, name, a, b, c]) => [name.toLowerCase(), a ?? b ?? c]))
    );

// The rule none includes noindex, but a none after max-image-preview does not.
const isNoindex = (rules) => /\bnoindex\b|(^|,)\s*none\b/i.test(rules);
const pageRules = (page) => tags(page, 'meta').filter(({ name }) => /^(robots|googlebot|bingbot)$/i.test(name)).map(({ content }) => content).join();
const headerRules = (headers) => headers.get('x-robots-tag') || '';

// Reads robots.txt as crawlers do. The group with the crawler's name counts,
// or the group * without one, and in that group the longest rule that fits.
const isBlocked = (robots, { pathname }) => {
    const groups = {};
    let names = [];
    let isNaming = false;
    for (const [, field, value] of robots.matchAll(/^[ \t]*(user-agent|allow|disallow)[ \t]*:[ \t]*([^\s#]*)/gim)) {
        const isName = /^user/i.test(field);
        if (isName) names = [...(isNaming ? names : []), value.toLowerCase()];
        else names.forEach((name) => (groups[name] = [...(groups[name] || []), { value, isOpen: /^allow/i.test(field) }]));
        isNaming = isName;
    }
    const fits = ({ value }) => value && new RegExp(`^${value.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')}`).test(pathname);
    return ['googlebot', 'bingbot'].some((crawler) => {
        const [rule] = (groups[crawler] || groups['*'] || []).filter(fits).sort((a, b) => b.value.length - a.value.length || b.isOpen - a.isOpen);
        return rule && !rule.isOpen;
    });
};

// What a search engine needs to list a site. Returns every fault at once, so
// one mail is enough to repair them all.
const testSite = async (site) => {
    const { text, headers, url } = await read(site, patient());
    const page = markup(text);
    const [head] = page.split(/<body\b/i);
    const robots = await get(new URL('/robots.txt', url).href, {}, patient());
    const rules = await robots.text();
    const own = [site, url].map((address) => new URL(address).href);
    const wrongLink = (links) => links.find((link) => !URL.canParse(link, url) || !own.includes(new URL(link, url).href));
    const inPage = wrongLink(tags(head, 'link').filter(({ rel }) => /\bcanonical\b/i.test(rel)).map(({ href = '' }) => href));
    const inHeader = wrongLink([...(headers.get('link') || '').matchAll(/<([^>]*)>[^<]*?\brel="?canonical\b/gi)].map(([, link]) => link));
    if (WAITING.includes(inHeader)) console.log(`${process.env.GITHUB_ACTIONS ? '::warning::' : '  '}${site} still names ${inHeader} as its real address. Remove that domain in Netlify, under Domain management.`);
    return [
        [!/<title[^>]*>\s*[^<\s]/i.test(head), 'has no title'],
        [isNoindex(pageRules(page)), 'has a noindex in the page, which takes the site out of the results'],
        [isNoindex(headerRules(headers)), 'has a noindex in the X-Robots-Tag header, which takes the site out of the results'],
        [inPage, `has the wrong canonical link in the page, ${inPage}`],
        // Netlify sends this header for a site with a custom domain.
        [inHeader && !WAITING.includes(inHeader), `has the wrong canonical link in the Link header, ${inHeader}, which a host sends for a custom domain`],
        // Without a robots.txt everything is open, but a server error there
        // keeps crawlers away from the whole host.
        [robots.status === 200 && isBlocked(rules, new URL(url)), `is blocked by ${robots.url}`],
        [robots.status === 429 || robots.status >= 500, `is closed to crawlers while ${robots.url} returns ${robots.status}`],
        [site.startsWith(SITE) && !UNLINKED.includes(site) && !tags(page, 'a').some(({ href }) => [SITE, SITE.slice(0, -1)].includes(href)), `has no link to ${SITE}`],
    ].filter(([isWrong]) => isWrong).map(([, fault]) => `${site} ${fault}`);
};

// Many of these hosts are closed to scripts or to GitHub's servers, so only a
// profile that is gone is a fault. The rest is printed.
const testProfile = async (profile) => {
    const res = await get(profile, {}, patient()).catch(() => null);
    const page = markup(res ? await res.text().catch(() => '') : '');
    if (res && [404, 410].includes(res.status)) return [`${profile} returned ${res.status}`];
    const isKnown = KNOWN.includes(new URL(profile).host);
    const isMine = /<title[^>]*>[^<]*Sohan Bhat/i.test(page);
    if (!res || res.status !== 200 || !isMine) {
        const reason = !res ? 'gave no answer' : res.status !== 200 ? `returned ${res.status}` : 'shows no name to a script';
        console.log(`  can't tell for ${profile}, which ${reason}${isKnown ? ' and is known to have a noindex' : ''}`);
    } else if (isNoindex(pageRules(page)) || isNoindex(headerRules(res.headers))) {
        console.log(`  ${profile} has a noindex, which is ${isKnown ? 'known' : 'new'}`);
    } else {
        console.log(`  ${profile} is open to search engines`);
    }
    return [];
};

// The addresses in a file of this site, each with the repo beside it, if any.
const named = (file, pattern) => {
    const found = [...fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8').matchAll(pattern)];
    if (!found.length) throw new Error(`scripts/watch-site.js finds no address in ${file}, so nothing was tested.`);
    return found.map(([, address, repo]) => [address, repo]);
};

// Everything the second part tests, and where each is repaired. The list comes
// from the data of this site, so a new project needs no change here.
const others = () => {
    const sites = new Map([
        ...named('src/data/competitions.js', /href: '([^']+)',\s*name: '[^']*the project entered in/g),
        ...named('src/data/projects.js', /label: 'Site', url: '([^']+)' \}(?:,\s*\{ label: 'Code', url: '([^']+)')?/g),
    ]);
    const profiles = named('src/components/Profiles.js', /'(https:[^']+)'/g);
    const project = (site) => !site.startsWith(SITE) && `the project on ${new URL(site).host.split('.').slice(-2).join('.')}`;
    console.log(`Testing ${sites.size} sites and ${profiles.length} profiles.`);
    return [
        ...[...sites].map(([address, repo]) => ({ address, test: testSite, repair: [repo, project(address)].filter(Boolean).join(' or ') })),
        ...profiles.map(([address]) => ({ address, test: testProfile, repair: 'src/components/Profiles.js of this repo' })),
    ];
};

// Only what failed is tested again, so no host is opened more than needed.
let left;
const relatedProblems = async () => {
    left = left || others();
    const wrong = await Promise.all(
        left.map(async ({ address, test, repair }) => {
            const faults = await test(address).catch(({ message }) => [message.startsWith('http') ? message : `${address} sent half an answer (${message})`]);
            // This repo holds the robots.txt of every site under this address.
            const place = (fault) => (fault.includes(`${SITE}robots.txt`) ? 'public/robots.txt of this repo' : repair);
            return faults.map((fault) => `${fault}. Repair this in ${place(fault)}.`);
        })
    );
    left = left.filter((_, i) => wrong[i].length);
    return wrong.flat();
};

const plural = (count) => `${count} problem${count > 1 ? 's' : ''}`;

const firstPart = {
    test: problems,
    works: `${SITE} works, and search engines can list every page.`,
    fails: (count) => `${SITE} has ${plural(count)}. Run the "Deploy to GitHub Pages" workflow, then this test again.`,
};

const secondPart = {
    test: relatedProblems,
    works: 'My other sites work, and search engines can list each one.',
    fails: (count) => `My other sites and profiles have ${plural(count)}. The lines above say where to repair.`,
    // GitHub shows these lines on the page that its mail links to.
    mark: process.env.GITHUB_ACTIONS && '::error::',
};

const watch = async ({ test, works, fails, mark }, minutes) => {
    for (let minute = 0; ; minute += 1) {
        const wrong = [...new Set(await test())];
        if (!wrong.length) return console.log(works);
        const isLast = minute >= minutes;
        console.log(wrong.map((line) => `${(isLast && mark) || '  - '}${line}`).join('\n'));
        if (isLast) throw new Error(fails(wrong.length));
        await new Promise((resolve) => setTimeout(resolve, 60000));
    }
};

const [part, minutes] = process.argv[2] === '--related' ? [secondPart, process.argv[3]] : [firstPart, process.argv[2]];
watch(part, Number(minutes) || 0).catch((err) => {
    console.error(err.message);
    process.exit(1);
});

// Tells search engines which pages changed, so they come back soon. Bing,
// Yandex and the other IndexNow engines get the addresses. Google takes no
// addresses, so it gets the feeds through its own hub.
//
//   node scripts/tell-search.js             after a deploy, the pages in
//                                           CHANGED, as scripts/date-pages.js
//                                           lists them, once the live feed
//                                           has the date in STAMP
//   node scripts/tell-search.js --projects  every morning, the project sites
//                                           deployed in the last day, which
//                                           come from repos of their own

const fs = require('fs');
const path = require('path');

const SITE = 'https://sohanbhat.me/';
const HUB = 'https://pubsubhubbub.appspot.com/';
// The key covers every page under sohanbhat.me. Its file is in public.
const KEY = 'dc7828849bc47bc7731955a8327a394d';
const FEEDS = [`${SITE}feed.xml`, `${SITE}research/feed.xml`];
const DAY = 25 * 3600000;

const post = async (name, address, options) => {
    const res = await fetch(address, { method: 'POST', ...options });
    console.log(`${name} returned ${res.status}`);
    return res.ok;
};

const indexNow = (pages) =>
    post('IndexNow', 'https://api.indexnow.org/indexnow', {
        headers: { 'Content-Type': 'application/json; charset=utf-8' },
        body: JSON.stringify({ host: new URL(SITE).host, key: KEY, keyLocation: `${SITE}${KEY}.txt`, urlList: pages }),
    });

const feedIsLive = async (stamp) => {
    for (let attempt = 0; attempt < 20; attempt += 1) {
        const feed = await fetch(`${SITE}feed.xml`).then((res) => res.text(), () => '');
        if (feed.includes(stamp)) return true;
        await new Promise((resolve) => setTimeout(resolve, 10000));
    }
    return false;
};

const afterDeploy = async (pages, stamp) => {
    if (!(await feedIsLive(stamp))) throw new Error(`${SITE}feed.xml has no date ${stamp} yet, so nothing was sent.`);
    console.log(pages.join('\n'));
    const sent = await Promise.all([
        indexNow(pages),
        post('The Google hub', HUB, { body: new URLSearchParams([['hub.mode', 'publish'], ...FEEDS.map((feed) => ['hub.url', feed])]) }),
    ]);
    if (sent.includes(false)) throw new Error('A search engine turned the message down.');
};

const newProjects = async () => {
    const src = fs.readFileSync(path.resolve(__dirname, '../src/data/projects.js'), 'utf8');
    const sites = [...new Set([...src.matchAll(/https:\/\/sohanbhat\.me\/[\w-]+\//g)].map(([site]) => site))];
    const deployed = await Promise.all(sites.map(async (site) => Date.parse((await fetch(site)).headers.get('last-modified'))));
    const fresh = sites.filter((_, i) => Date.now() - deployed[i] < DAY);
    console.log(`${sites.length} project sites, ${fresh.length} deployed in the last day`);
    if (fresh.length && !(await indexNow(fresh))) throw new Error('IndexNow turned the message down.');
};

(process.argv[2] === '--projects' ? newProjects() : afterDeploy(JSON.parse(process.env.CHANGED), process.env.STAMP)).catch((err) => {
    console.error(err.message);
    process.exit(1);
});

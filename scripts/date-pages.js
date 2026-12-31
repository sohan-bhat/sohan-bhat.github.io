// Dates the pages of a finished build. The deploy workflow runs this after
// `npm run build`, since it compares the build with the site that is live.
//
// A page whose title, description, structured data or main content differs from
// the live page gets the time of this build, and so does an article with a new
// PDF. Any other page keeps the date the live sitemap gives, or the one in
// public/sitemap.xml where the live sitemap has none. The dates go into the
// sitemap, where Google reads when to crawl a page again, and into two Atom
// feeds. feed.xml has every page of the site, latest change first, for search
// engines. research/feed.xml has the articles only, newest first, for people
// and for the sites that list articles, which read the feed by themselves.
//
// The addresses that changed go to the deploy job, which sends them to the
// search engines, so a change of looks alone sends nothing.

const fs = require('fs');
const path = require('path');

const BUILD = path.resolve(__dirname, '../build');
const SITE = 'https://sohanbhat.me/';
// Google's own hub. It passes a feed's changes on to Google Search.
const HUB = 'https://pubsubhubbub.appspot.com/';

// What Google counts as a change of a page: the main content, the structured
// data and the links. The bar, the footer, styles, scripts, class names and
// the spaces of the file are left out, so a new look of the bar or a smaller
// file dates no page again. The paper's views and downloads are left out too,
// since both change with every reader.
const content = (html) => {
    const [main] = html.match(/<main\b[\s\S]*<\/main>/) || [];
    if (!main) throw new Error('A page has no <main>, so its content cannot be compared. Add one.');
    const shown = main.replace(/<!--[\s\S]*?-->|<(script|style)\b[\s\S]*?<\/\1>/g, '').replace(/<a class="text-link tally-counts"[\s\S]*?<\/a>/, '');
    return [
        ...(html.match(/<title>[^<]*|<meta name="description" content="[^"]*/g) || []),
        ...[...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, data]) => JSON.stringify(JSON.parse(data))),
        ...(shown.match(/ (?:href|src|alt)="[^"]*"/g) || []),
        shown.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '),
    ].join('\n');
};

// Reads a file of the live site, or null where there is none yet. Three
// failed tries stop the build, because a wrong date is worse than none.
const live = async (address) => {
    for (let attempt = 1; ; attempt += 1) {
        try {
            const res = await fetch(`${SITE}${address}`);
            if (res.status === 404) return null;
            if (!res.ok) throw new Error(`${SITE}${address} returned ${res.status}, so run the deploy again.`);
            return Buffer.from(await res.arrayBuffer());
        } catch (err) {
            if (attempt === 3) throw err;
            await new Promise((resolve) => setTimeout(resolve, attempt * 5000));
        }
    }
};

// The file that answers an address: /photos/ is photos/index.html, and
// /research/lhd is research/lhd.html.
const fileOf = (address) => (address === '' || address.endsWith('/') ? `${address}index.html` : `${address}.html`);

const datesIn = (sitemap) =>
    Object.fromEntries([...sitemap.matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)].map(([, page, date]) => [page, date]));

const publishedOn = (html) => (html.match(/"datePublished":"([^"]+)"/) || [])[1];

const entry = ({ page, date, html }) => {
    const [, title] = html.match(/<title>([^<]+)<\/title>/);
    const [, summary] = html.match(/<meta name="description" content="([^"]+)"/);
    // An article came out at midnight in Frisco, where the date is right.
    const published = publishedOn(html) ? `\n    <published>${publishedOn(html)}T06:00:00Z</published>` : '';
    return `  <entry>
    <title>${title}</title>
    <id>${page}</id>
    <link rel="alternate" type="text/html" href="${page}"/>${published}
    <updated>${date}</updated>
    <summary>${summary}</summary>
  </entry>`;
};

const feed = (file, pages) => `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="en">
  <title>Sohan Bhat</title>
  <id>${SITE}${file}</id>
  <link rel="self" type="application/atom+xml" href="${SITE}${file}"/>
  <link rel="alternate" type="text/html" href="${SITE}"/>
  <link rel="hub" href="${HUB}"/>
  <icon>${SITE}favicon.ico</icon>
  <updated>${pages.map(({ date }) => date).sort().pop()}</updated>
  <author>
    <name>Sohan Bhat</name>
    <uri>${SITE}</uri>
  </author>
${pages.map(entry).join('\n')}
</feed>
`;

const run = async () => {
    const now = `${new Date().toISOString().slice(0, 19)}Z`;
    const sitemapFile = path.join(BUILD, 'sitemap.xml');
    const sitemap = fs.readFileSync(sitemapFile, 'utf8');
    const dates = { ...datesIn(sitemap), ...datesIn(String((await live('sitemap.xml')) || '')) };

    // The pages of this repo. The project sites in the sitemap are deployed
    // from their own repos, so their files are not in the build.
    const own = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
        .map(([, page]) => ({ page, address: page.slice(SITE.length) }))
        .filter(({ address }) => fs.existsSync(path.join(BUILD, fileOf(address))));
    const pages = await Promise.all(
        own.map(async ({ page, address }) => {
            const html = fs.readFileSync(path.join(BUILD, fileOf(address)), 'utf8');
            const pdf = path.join(BUILD, `${address}.pdf`);
            const [before, oldPdf] = await Promise.all([live(address), fs.existsSync(pdf) && live(`${address}.pdf`)]);
            const newPdf = fs.existsSync(pdf) && !(oldPdf && oldPdf.equals(fs.readFileSync(pdf)));
            const newPage = newPdf || !before || content(String(before)) !== content(html);
            return { page, html, date: newPage ? now : dates[page], changed: [...(newPage ? [page] : []), ...(newPdf ? [`${page}.pdf`] : [])] };
        })
    );
    const undated = pages.filter(({ date }) => !date).map(({ page }) => page);
    if (undated.length) throw new Error(`No date for ${undated.join(', ')}. Add a <lastmod> to public/sitemap.xml.`);

    const dated = pages.reduce(
        (xml, { page, date }) =>
            xml.replace(new RegExp(`(<loc>${page.replace(/[.]/g, '\\.')}</loc>)(\\s*)(?:<lastmod>[^<]*</lastmod>)?`), `$1$2<lastmod>${date}</lastmod>`),
        sitemap
    );
    fs.writeFileSync(sitemapFile, dated);

    const articles = pages.filter(({ html }) => publishedOn(html));
    const feeds = {
        'feed.xml': [...pages].sort((a, b) => b.date.localeCompare(a.date) || a.page.localeCompare(b.page)),
        'research/feed.xml': articles.sort((a, b) => publishedOn(b.html).localeCompare(publishedOn(a.html))),
    };
    for (const [file, listed] of Object.entries(feeds)) {
        const atom = feed(file, listed);
        // HTML has names for characters that XML does not know, such as &nbsp;.
        const unknown = atom.match(/&(?!amp;|lt;|gt;|quot;|apos;|#)[^;\s]*;?/);
        if (unknown) throw new Error(`${file} can't hold ${unknown[0]}. Write the character itself in the page's title or description.`);
        fs.writeFileSync(path.join(BUILD, file), atom);
    }

    const changed = pages.flatMap((page) => page.changed);
    if (process.env.GITHUB_OUTPUT) fs.appendFileSync(process.env.GITHUB_OUTPUT, `changed=${JSON.stringify(changed)}\nstamp=${now}\n`);
    console.log(changed.length ? `Changed since the last deploy:\n${changed.map((page) => `  ${page}`).join('\n')}` : 'No page changed since the last deploy.');
};

module.exports = { content, fileOf };

if (require.main === module) {
    run().catch((err) => {
        console.error(err.message);
        process.exit(1);
    });
}

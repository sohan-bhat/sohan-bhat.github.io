// Runs after the prerender and fails the build if anything search engines
// rely on goes missing: the title, h1, description, canonical link,
// structured data, robots.txt, the sitemap, the articles and the three pages. It reads the built files only.

const fs = require('fs');
const path = require('path');

const BUILD = path.resolve(__dirname, '../build');
const html = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
const robots = fs.readFileSync(path.join(BUILD, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(BUILD, 'sitemap.xml'), 'utf8');
const projectsSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/projects.js'), 'utf8');
const certificatesSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/certificates.js'), 'utf8');

const NAME = 'Sohan Bhat';
const HOME = 'https://sohanbhat.me/';
const problems = [];
const expect = (ok, message) => ok || problems.push(message);
const text = (s) => s.replace(/<[^>]+>/g, '').trim();

const h1s = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1]));
expect(h1s.length === 1 && h1s[0] === NAME, `one h1 reading "${NAME}", found ${JSON.stringify(h1s)}`);

const title = (html.match(/<title>([^<]*)<\/title>/) || [])[1] || '';
expect(title.startsWith(NAME), `a title starting with "${NAME}", found "${title}"`);

const description = (html.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
expect(description.length >= 50 && description.length <= 160, `a description of 50 to 160 characters, found ${description.length}`);
expect(description.includes(NAME), 'the name in the description');
expect(!/[:\u2013\u2014\u00b7]/.test(description), 'no colon, dash or middle dot in the description');

expect(html.includes(`<link rel="canonical" href="${HOME}"`), `a canonical link to ${HOME}`);
expect(!/noindex/i.test(html), 'no noindex');
expect(!html.includes('sohan-bhat.github.io'), 'no links to the old sohan-bhat.github.io address');

// Every project is on the Projects page, and the best are on the home page.
const projectsPageFile = path.join(BUILD, 'projects/index.html');
const projectsPage = fs.existsSync(projectsPageFile) ? fs.readFileSync(projectsPageFile, 'utf8') : '';
for (const [, projectTitle] of projectsSrc.matchAll(/^ {8}title: '([^']+)',$/gm)) {
    expect(projectsPage.includes(projectTitle), `the project "${projectTitle}" on the Projects page`);
}

// Every certificate is on the Competitions page.
const certificatesPageFile = path.join(BUILD, 'competitions/index.html');
const certificatesPage = fs.existsSync(certificatesPageFile) ? fs.readFileSync(certificatesPageFile, 'utf8') : '';
for (const [, certTitle] of certificatesSrc.matchAll(/^ {8}title: '([^']+)',$/gm)) {
    expect(certificatesPage.includes(certTitle), `the certificate "${certTitle}" on the Competitions page`);
}

const ldBlocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)];
expect(ldBlocks.length === 1, `one JSON-LD block, found ${ldBlocks.length}`);
try {
    const graph = JSON.parse(ldBlocks[0][1])['@graph'];
    const person = graph.find((node) => node['@type'] === 'Person');
    expect(person && person.name === NAME, 'a Person named Sohan Bhat in the JSON-LD');
    expect(person && person.sameAs && person.sameAs.length >= 3, 'the Person links to the three profiles');
    expect(graph.some((node) => node['@type'] === 'ProfilePage'), 'a ProfilePage in the JSON-LD');
} catch (err) {
    problems.push(`JSON-LD that parses (${err.message})`);
}

expect(robots.includes(`Sitemap: ${HOME}sitemap.xml`), 'robots.txt pointing at the sitemap');
expect(!/^Disallow:\s*\/\s*$/m.test(robots), 'robots.txt not blocking the site');
expect(sitemap.includes(`<loc>${HOME}</loc>`), 'the home page in the sitemap');

// The articles: every post in research/ has its page, the page has its
// canonical link, links home and is in the sitemap, and the home page links
// to it. The same page answers the address with a closing slash. An article
// with a PDF serves the PDF beside its page, links to it and has the tags
// Google Scholar reads.
const ARTICLES = path.resolve(__dirname, '../research');
for (const file of fs.readdirSync(ARTICLES).filter((f) => f.endsWith('.md'))) {
    const name = path.basename(file, '.md');
    const url = `${HOME}research/${name}`;
    const postFile = path.join(BUILD, 'research', `${name}.html`);
    const slashFile = path.join(BUILD, 'research', name, 'index.html');
    const post = fs.existsSync(postFile) ? fs.readFileSync(postFile, 'utf8') : '';
    expect(post, `the article's page at research/${name}`);
    expect(fs.existsSync(slashFile) && fs.readFileSync(slashFile, 'utf8') === post, `the same page at research/${name}/`);
    expect(post.includes(`<link rel="canonical" href="${url}"`), `the article's canonical link to ${url}`);
    expect(post.includes('href="/" aria-label="Sohan Bhat, home"'), `a link home from research/${name}`);
    expect(!/noindex/i.test(post), `no noindex on research/${name}`);
    expect(!/src="(?!\/|https:)/.test(post), `only pictures with a full path on research/${name}`);
    expect(sitemap.includes(`<loc>${url}</loc>`), `research/${name} in the sitemap`);
    expect(html.includes(`<a href="/research/${name}">`), `a link from the home page to research/${name}`);
    const pdfFile = path.join(ARTICLES, 'pdf', `${name}.pdf`);
    if (fs.existsSync(pdfFile)) {
        const pdf = fs.readFileSync(pdfFile);
        const served = (at) => fs.existsSync(path.join(BUILD, at)) && pdf.equals(fs.readFileSync(path.join(BUILD, at)));
        expect(served(`research/${name}.pdf`), `the PDF at research/${name}.pdf`);
        if (name === 'lhd') {
            expect(served('lhd-paper.pdf'), 'the LHD PDF at lhd-paper.pdf, where Google Scholar links');
            expect(served('articles/lhd.pdf'), 'the LHD PDF at articles/lhd.pdf, its address before');
        }
        expect(post.includes(`href="/research/${name}.pdf"`), `a link to the PDF on research/${name}`);
        for (const tag of ['title', 'author', 'publication_date']) {
            expect(new RegExp(`<meta name="citation_${tag}" content="[^"]+"`).test(post), `citation_${tag} on research/${name}`);
        }
        expect(post.includes(`<meta name="citation_pdf_url" content="${url}.pdf"`), `citation_pdf_url on research/${name}`);
    }
}

// The addresses the articles had before send visitors on.
for (const [from, to] of [
    ['write-ups', 'research/'],
    ['write-ups/lhd', 'research/lhd'],
    ['articles', 'research/'],
    ['articles/lhd', 'research/lhd'],
    ['blog/lhd', 'research/lhd'],
]) {
    const file = path.join(BUILD, from, 'index.html');
    const page = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    expect(page.includes(`content="0; url=/${to}"`), `${from}/ sending visitors to ${to}`);
    expect(page.includes(`<link rel="canonical" href="${HOME}${to}"`), `${from}/ with the canonical link to ${to}`);
}

// The pages for Projects, Research, Competitions and Contributions: each has its own file with
// one h1, its own description and canonical link, is in the sitemap and is
// linked from the home page.
for (const name of ['projects', 'research', 'competitions', 'contributions']) {
    const url = `${HOME}${name}/`;
    const file = path.join(BUILD, name, 'index.html');
    const page = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    expect(page, `the page at ${name}/`);
    expect((page.match(/<h1[ >]/g) || []).length === 1, `one h1 on ${name}/`);
    expect(page.includes(`<link rel="canonical" href="${url}"`), `the canonical link to ${url}`);
    const pageDescription = (page.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    expect(pageDescription.length >= 50 && pageDescription.length <= 160, `a description of 50 to 160 characters on ${name}/, found ${pageDescription.length}`);
    expect(pageDescription !== description, `a description of its own on ${name}/`);
    expect(!/[:\u2013\u2014\u00b7]/.test(pageDescription), `no colon, dash or middle dot in the description on ${name}/`);
    expect(!/noindex/i.test(page), `no noindex on ${name}/`);
    expect(sitemap.includes(`<loc>${url}</loc>`), `${name}/ in the sitemap`);
    expect(html.includes(`href="/${name}/"`), `a link from the home page to ${name}/`);
}

// The Photos page, which no link points to: its own file with one h1 and
// its canonical link, both photos, and the page in the sitemap with both.
// The home page shows the newer photo.
{
    const url = `${HOME}photos/`;
    const file = path.join(BUILD, 'photos', 'index.html');
    const page = fs.existsSync(file) ? fs.readFileSync(file, 'utf8') : '';
    expect(page, 'the page at photos/');
    expect((page.match(/<h1[ >]/g) || []).length === 1, 'one h1 on photos/');
    expect(page.includes(`<link rel="canonical" href="${url}"`), `the canonical link to ${url}`);
    expect(!/noindex/i.test(page), 'no noindex on photos/');
    expect(sitemap.includes(`<loc>${url}</loc>`), 'photos/ in the sitemap');
    for (const photo of ['sohan-bhat-960.webp', 'sohan-1200.webp']) {
        expect(page.includes(`/imgs/${photo}`), `${photo} on photos/`);
        expect(sitemap.includes(`${HOME}imgs/${photo}`), `${photo} in the sitemap`);
    }
    expect(html.includes('/imgs/sohan-bhat-960.webp'), 'the newer photo on the home page');
}

if (problems.length) {
    console.error(`SEO check failed. Expected:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(1);
}
console.log('SEO check passed.');

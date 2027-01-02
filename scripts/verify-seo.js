// Runs after the prerender and fails the build if anything search engines
// rely on goes missing: the title, h1, description, canonical link,
// structured data, robots.txt, the sitemap, the articles, the pages, the
// photos and the links to the feed and to Google Scholar. It reads the built
// files, and the lists in src/data and research they are made from.

const fs = require('fs');
const path = require('path');
const { fileOf } = require('./date-pages');

const BUILD = path.resolve(__dirname, '../build');
const html = fs.readFileSync(path.join(BUILD, 'index.html'), 'utf8');
const robots = fs.readFileSync(path.join(BUILD, 'robots.txt'), 'utf8');
const sitemap = fs.readFileSync(path.join(BUILD, 'sitemap.xml'), 'utf8');
const projectsSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/projects.js'), 'utf8');
const certificatesSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/certificates.js'), 'utf8');
const photosSrc = fs.readFileSync(path.resolve(__dirname, '../src/data/photos.js'), 'utf8');

const NAME = 'Sohan Bhat';
const HOME = 'https://sohanbhat.me/';
// Google Scholar lets search engines read a profile at this address only.
const SCHOLAR = 'https://scholar.google.com/citations?user=lNri_-cAAAAJ&hl=en';
const SCHOLAR_LINK = `href="${SCHOLAR.replace('&', '&amp;')}"`;
const ORCID = 'https://orcid.org/0009-0005-4283-2096';
// The rest of my profiles, which every page links to from the footer.
const PROFILES = ['https://github.com/sohan-bhat', ORCID, 'https://independent.academia.edu/SohanBhat1', 'https://huggingface.co/sohanbhat', 'https://devpost.com/sohanrambhat', 'https://www.youtube.com/@thesohanbhat', 'https://x.com/The_Sohan_Bhat', 'https://www.instagram.com/thesohanbhat'];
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
    expect(person && person.sameAs && person.sameAs.includes(SCHOLAR), 'the Person linked to Google Scholar');
    for (const profileUrl of PROFILES) {
        expect(person && person.sameAs && person.sameAs.includes(profileUrl), `the Person linked to ${profileUrl}`);
        expect(html.includes(`href="${profileUrl}"`), `a link from the home page to ${profileUrl}`);
    }
    const profile = graph.find((node) => node['@type'] === 'ProfilePage');
    expect(profile, 'a ProfilePage in the JSON-LD');
    expect(profile && Date.parse(profile.dateModified) <= Date.now(), 'the day the profile last changed, not one still to come');
    const [portrait] = person.image;
    expect(profile.primaryImageOfPage['@id'] === portrait['@id'], 'the portrait as the picture for the home page');
    expect(html.includes(`src="${portrait.url.replace(HOME, '/')}"`), 'the portrait in the src of the home page photo');
    expect(sitemap.includes(portrait.url), 'the portrait in the sitemap');
    for (const { url } of person.image) {
        expect(fs.existsSync(path.join(BUILD, url.replace(HOME, ''))), `the picture ${url}`);
    }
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
    expect(html.includes(` href="/research/${name}">`), `a link from the home page to research/${name}`);
    expect(post.includes(SCHOLAR_LINK), `a link to Google Scholar on research/${name}`);
    expect(post.includes(`href="${ORCID}"`), `a link to ORCID on research/${name}`);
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
    expect(page.includes(SCHOLAR_LINK), `a link to Google Scholar on ${name}/`);
}
expect(html.includes(SCHOLAR_LINK), 'a link to Google Scholar on the home page');

// The photos in src/data/photos.js. The home page links to the Photos page,
// which shows every photo and links to the photo's own page. That page has
// one h1 and a title that say what the photo shows, a description, a
// canonical link and the photo as its picture for search and for shared
// links. The sitemap has every page with its photos.
const read = (at) => (fs.existsSync(path.join(BUILD, at)) ? fs.readFileSync(path.join(BUILD, at), 'utf8') : '');
const wall = read('photos/index.html');
expect(html.includes('href="/photos/"'), 'a link from the home page to photos/');
expect((wall.match(/<h1[ >]/g) || []).length === 1, 'one h1 on photos/');
expect(wall.includes(`<link rel="canonical" href="${HOME}photos/"`), 'the canonical link on photos/');
expect(sitemap.includes(`<loc>${HOME}photos/</loc>`), 'photos/ in the sitemap');
const photos = [...photosSrc.matchAll(/name: '([^']+)',\s+file: '([^']+)',\s+widths: \[([\d, ]+)\],[\s\S]*?alt: '([^']+)'/g)];
expect(photos.length >= 6 && photos.length === (photosSrc.match(/^ {8}name:/gm) || []).length, `every photo read from src/data/photos.js, found ${photos.length}`);
for (const [, name, file, widths, alt] of photos) {
    const url = `${HOME}photos/${name}/`;
    const image = `${HOME}imgs/${file}-${widths.split(', ').pop()}.webp`;
    const page = read(`photos/${name}/index.html`);
    const at = `photos/${name}/`;
    expect(page, `the page at ${at}`);
    expect([...page.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/g)].map((m) => text(m[1])).join() === alt, `one h1 reading "${alt}" on ${at}`);
    expect(page.includes(`<title>${alt}</title>`), `the title "${alt}" on ${at}`);
    expect(alt.includes(NAME), `the name in the words for ${at}`);
    const about = (page.match(/<meta name="description" content="([^"]*)"/) || [])[1] || '';
    expect(about.length >= 50 && about.length <= 160 && about.includes(NAME) && !/[:\u2013\u2014\u00b7]/.test(about), `a description of 50 to 160 characters with the name on ${at}`);
    expect(page.includes(`<link rel="canonical" href="${url}"`), `the canonical link to ${url}`);
    expect(!/noindex/i.test(page), `no noindex on ${at}`);
    expect(page.includes(`<meta property="og:image" content="${image}"`), `the photo as the preview of ${at}`);
    const data = JSON.parse((page.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/) || [])[1] || '{}');
    expect((data.primaryImageOfPage || {}).contentUrl === image, `the photo as the picture for ${at}`);
    expect(wall.includes(`href="/${at}"`) && wall.includes(`src="${image.replace(HOME, '/')}"`), `the photo and a link to ${at} on photos/`);
    expect(sitemap.includes(`<loc>${url}</loc>`) && sitemap.includes(`<image:loc>${image}</image:loc>`), `${at} and the photo in the sitemap`);
}

// A photo from a phone holds the place it was taken, so no photo of me may
// be served with its camera data.
for (const file of fs.readdirSync(path.join(BUILD, 'imgs')).filter((f) => f.startsWith('sohan'))) {
    const bytes = fs.readFileSync(path.join(BUILD, 'imgs', file));
    const found = ['EXIF', 'Exif\0', 'XMP ', 'ns.adobe.com/xap'].filter((mark) => bytes.includes(mark));
    expect(!found.length, `no camera data in imgs/${file}, found ${found.join()}`);
}

// Every page names the two feeds, which scripts/date-pages.js writes on a
// deploy. The one of my articles is first, because a feed reader takes that.
const FEEDS = [
    ['Research by Sohan Bhat', 'research/feed.xml'],
    [NAME, 'feed.xml'],
].map(([title, file]) => `<link rel="alternate" type="application/atom+xml" title="${title}" href="${HOME}${file}"`);
for (const [, page] of sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)) {
    const built = read(fileOf(page.slice(HOME.length)));
    const [articles, all] = FEEDS.map((feed) => (built || '').indexOf(feed));
    expect(!built || (articles > 0 && articles < all), `links to both feeds on ${page}, the one of my articles first`);
}
expect(robots.includes(`Sitemap: ${HOME}feed.xml`), 'the feed in robots.txt');

if (problems.length) {
    console.error(`SEO check failed. Expected:\n${problems.map((p) => `  - ${p}`).join('\n')}`);
    process.exit(1);
}
console.log('SEO check passed.');

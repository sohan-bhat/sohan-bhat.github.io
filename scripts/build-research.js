// Builds the articles from the Markdown posts in research/. For each post
// it writes a page, served at /research/<name>, copies the pictures it uses
// to public/research/img and its PDF, if research/pdf/<name>.pdf exists, to
// public/research/<name>.pdf, and it writes the list the home page and the
// Research page read, src/data/research.json. All of that is generated and
// gitignored, so this runs before every build and every start.
//
// A post is written the way blog/lhd.md is in sohan-bhat/lhd, which
// research/lhd.md here began as a copy of and has since been reworded: a
// `# Title`, then `### Author` and `### Published`, each followed by a line
// with its value, then the post itself. Published is the day the post was
// finished, written as in "November 25, 2026". Pictures sit in research/img and are
// linked as img/<file>. A PNG is taken to be a chart on a white page, and its
// white is let through to the site's paper; a JPG or WebP is shown as it is.
//
// The opening paragraph, which starts with TL;DR or Abstract, is set in a
// card. A figure
// between `<!-- figure -->` and `<!-- /figure -->` is a still picture and its
// caption, which is what GitHub shows. When research/data/<name>.json
// exists, the page shows the runs in that file in its place, one per tab,
// drawn by scripts/article-figure.js. Nothing in a post is bold. A row of
// links under the byline has each place in research/links.json.
//
// A paper in mathematics, as research/merca.md is, writes its math between
// dollar signs (scripts/article-math.js). Each lemma, theorem or conjecture is
// a quote that starts with a ### heading and is set in a card, ∎ ends a
// proof, and `[1] ` starts an entry of the references. A line
// `<!-- divisors p=3 rows=8 -->` draws scripts/divisor-figure.js. The
// Research page previews a post with its line in research/synopses.json,
// or with its opening paragraph when it has none.

const fs = require('fs');
const path = require('path');
const { marked } = require('marked');
const { figure, script } = require('./article-figure');
const { takeMath, copyStyles } = require('./article-math');
const { divisorFigure } = require('./divisor-figure');

// The site's bar and the change to another page are the site's own in each
// article: the same styles and the same functions, read from src.
const src = (file) => fs.readFileSync(path.join(__dirname, '..', 'src', file), 'utf8');
const pageChange = require('./page-change');
// The fonts are the ones public/index.html names. Figtree has an italic too,
// which only the articles use.
const faces = fs.readFileSync(path.join(__dirname, '../public/index.html'), 'utf8').replace(/%PUBLIC_URL%/g, '').match(/^ *@font-face \{[\s\S]*?\}\n/gm);
const italics = faces.filter((face) => face.includes('Figtree')).map((face) => face.replace(/figtree/g, 'figtree-italic').replace('font-display', 'font-style: italic;\n        font-display'));
const fontFaces = [...faces, ...italics].join('').trimEnd();
const barStyles = src('styles/Toolbar.css');
const changeStyles = src('styles/PageChange.css');
const watchBar = src('components/bar.js').replace(/^\/\/.*\n/gm, '').replace('export function', 'function');

const ROOT = path.resolve(__dirname, '..');
const POSTS = path.join(ROOT, 'research');
const PUBLIC = path.join(ROOT, 'public');
const OUT = path.join(PUBLIC, 'research');
// Addresses a PDF had before, by the name of its article. Google Scholar
// still links to lhd-paper.pdf, so the PDF is served at each of them too.
const OLD_PDFS = { lhd: ['lhd-paper.pdf', 'articles/lhd.pdf'] };
// The code an article is about, for its structured data, by the name of the
// article.
const CODE = {
    lhd: {
        '@type': 'SoftwareSourceCode',
        name: 'LHD',
        codeRepository: 'https://github.com/sohan-bhat/lhd',
        programmingLanguage: 'Python',
        license: 'https://opensource.org/license/mit',
    },
};
const LIST = path.join(ROOT, 'src', 'data', 'research.json');
// An article's preview on the Research page, by the name of its file,
// for an article whose first paragraph is too long to be one.
// Marks every cell of a table column that holds words: a column after the
// first where some body cell has no digit in it.
const wordColumns = (table) => {
    const rows = table.match(/<tr>[\s\S]*?<\/tr>/g) || [];
    const cells = (row) => row.match(/<t[hd][^>]*>[\s\S]*?<\/t[hd]>/g) || [];
    const body = rows.slice(1).map(cells);
    const words = (i) => i > 0 && body.some((row) => row[i] && !/\d/.test(row[i].replace(/<[^>]+>/g, '')));
    return table.replace(/<tr>[\s\S]*?<\/tr>/g, (row) => {
        let i = -1;
        return row.replace(/<(t[hd])([^>]*)>/g, (cell, tag, rest) => {
            i += 1;
            return words(i) ? `<${tag}${rest} class="words">` : cell;
        });
    });
};

const SYNOPSES = path.join(POSTS, 'synopses.json');
const synopses = fs.existsSync(SYNOPSES) ? JSON.parse(fs.readFileSync(SYNOPSES, 'utf8')) : {};
const LINKS = JSON.parse(fs.readFileSync(path.join(POSTS, 'links.json'), 'utf8'));
const MARKS = require('../src/data/marks.json');
const SITE = 'https://sohanbhat.me';
const SCHOLAR = 'https://scholar.google.com/citations?user=lNri_-cAAAAJ&hl=en';
const ORCID = 'https://orcid.org/0009-0005-4283-2096';

const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const plain = (s) => s.replace(/\*\*|__|`/g, '').replace(/\[([^\]]+)\]\([^)]+\)/g, '$1');

// The value on the line after a `### Label` heading, and the post without
// that heading and line.
const take = (text, label) => {
    const found = text.match(new RegExp(`^### ${label}[ \\t]*\\n+(.+)\\n`, 'm'));
    if (!found) throw new Error(`No "### ${label}" in the post`);
    return [found[1].trim(), text.replace(found[0], '')];
};

// A post's Published line as a date. A line with only a month and a year
// counts as the first of that month.
const hasDay = (published) => /\d,? \d{4}$/.test(published);
const dateOf = (published) => new Date(`${hasDay(published) ? '' : '1 '}${published} UTC`);
// The same for structured data: 2026-11-25, or 2026-11 for a month alone.
const isoOf = (published) => dateOf(published).toISOString().slice(0, hasDay(published) ? 10 : 7);

// A PNG's width and height, read from its header.
const pngSize = (file) => {
    const head = fs.readFileSync(file).subarray(16, 24);
    return [head.readUInt32BE(0), head.readUInt32BE(4)];
};

// What Google Scholar reads: the title, the author with the last name first,
// the date, and the PDF, which has to sit in the same folder as the page.
const citation = ({ name, title, author, published, doi }) => {
    const names = author.split(' ');
    const last = names.pop();
    return [
        ['title', title],
        ['author', `${last}, ${names.join(' ')}`],
        ['publication_date', isoOf(published).replace(/-/g, '/')],
        ...(doi ? [['doi', doi]] : []),
        ['language', 'en'],
        ['pdf_url', `${SITE}/research/${name}.pdf`],
        ['abstract_html_url', `${SITE}/research/${name}`],
    ]
        .map(([key, value]) => `\n    <meta name="citation_${key}" content="${escape(value)}" />`)
        .join('');
};

// The places an article's work can be found, one link to each, with the mark
// of the place, as src/components/TextLink.js draws the links on the rest of
// the site. My profile on Google Scholar is one of the places.
const mark = (url) => {
    const { box, d, size = 1 } = MARKS.find(({ opens }) => new RegExp(opens).test(url));
    return `<svg viewBox="${box}" height="${size}em" aria-hidden="true" focusable="false"><path d="${d}" /></svg>`;
};
// The mark of my ORCID record, right after my name as papers have.
const iD = `<a class="orcid" href="${ORCID}" target="_blank" rel="me noreferrer" title="Sohan Bhat on ORCID" aria-label="Sohan Bhat on ORCID">${mark(ORCID)}</a>`;
const places = (links) => `<p class="places">
${links.map(({ name, url, words }) => `  <a href="${url.replace(/&/g, '&amp;')}" target="_blank" rel="noreferrer" title="${words}">${mark(url)}${name}</a>`).join('\n')}
</p>`;

const page = ({ name, title, author, published, summary, html, tabs, pdf, math, links, doi }) => `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <!-- Built by scripts/build-research.js from research/${name}.md. Edit that file, not this one. -->
    <link rel="icon" href="/favicon.ico" sizes="16x16 32x32 48x48" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg?v=4" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <link rel="manifest" href="/site.webmanifest" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="theme-color" content="#f4f0e2" />
    <meta name="color-scheme" content="light" />
    <title>${escape(title)}</title>
    <meta name="description" content="${escape(summary)}" />
    <link rel="canonical" href="${SITE}/research/${name}" />
    <link rel="alternate" type="application/atom+xml" title="Research by Sohan Bhat" href="${SITE}/research/feed.xml" />
    <link rel="alternate" type="application/atom+xml" title="Sohan Bhat" href="${SITE}/feed.xml" />
    <meta name="author" content="${escape(author)}" />${pdf ? citation({ name, title, author, published, doi }) : ''}
    <meta name="robots" content="max-image-preview:large" />
    <script type="application/ld+json">
      ${JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: title,
          url: `${SITE}/research/${name}`,
          datePublished: isoOf(published),
          inLanguage: 'en',
          author: { '@type': 'Person', '@id': `${SITE}/#person`, name: author, url: `${SITE}/`, identifier: ORCID, sameAs: [ORCID, SCHOLAR, 'https://github.com/sohan-bhat'] },
          ...(doi ? { sameAs: `https://doi.org/${doi}` } : {}),
          ...(CODE[name] ? { about: CODE[name] } : {}),
          isPartOf: { '@id': `${SITE}/#website` },
      })}
    </script>
    <meta property="og:type" content="article" />
    <meta property="og:url" content="${SITE}/research/${name}" />
    <meta property="og:title" content="${escape(title)}" />
    <meta property="og:description" content="${escape(summary)}" />
    <meta property="og:image" content="${SITE}/og-image.jpg" />
    <meta property="og:site_name" content="Sohan Bhat" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:creator" content="@The_Sohan_Bhat" />
    ${pageChange}
    ${['figtree', 'source-sans-3', ...(math ? ['KaTeX_Main-Regular', 'KaTeX_Math-Italic'] : [])]
        .map((font) => `<link rel="preload" href="/fonts/${font}.woff2" as="font" type="font/woff2" crossorigin />`)
        .join('\n    ')}${math ? '\n    <link rel="stylesheet" href="/research/katex/katex.css" />' : ''}
    <script>
      (function () {
        var d = document;
        function shown(e) {
          var t = e.target;
          if (t && t.tagName === 'IMG') t.setAttribute('data-loaded', '');
        }
        d.documentElement.setAttribute('data-skeleton', '');
        d.addEventListener('load', shown, true);
        d.addEventListener('error', shown, true);
      })();
    </script>
    <style>
      /* The site's cursors (see THE CURSOR in src/styles/App.css). */
      :root {
        --cursor: url('/cursors/arrow.png') 2 2, auto;
        --cursor-point: url('/cursors/point.png') 8 1, pointer;
      }
      @supports (cursor: image-set(url('/cursors/arrow.png') 1x) 2 2, auto) {
        :root {
          --cursor: image-set(url('/cursors/arrow.png') 1x, url('/cursors/arrow@2x.png') 2x) 2 2, auto;
          --cursor-point: image-set(url('/cursors/point.png') 1x, url('/cursors/point@2x.png') 2x) 8 1, pointer;
        }
      }
${fontFaces}
      /* The site's tokens, from src/styles/App.css. */
      :root {
        color-scheme: light;
        --bg: #f4f0e2;
        --raised: #ebe6d6;
        --radius: 3px;
        --ink: #000000;
        --ink-soft: #615d52;
        --line: #dbd5c3;
        --edge: #afa995;
        --accent: #0048a6;
        --accent-bright: #d4500b;
        --good: #356a3f;
        --bad: #9c3528;
        --font-body: 'Figtree', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        --font-display: 'Source Sans 3', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
        --weight-body: 300;
        --size-small: 0.9375rem;
        /* The site's motion tokens, from src/styles/App.css. */
        --ease-out: cubic-bezier(0.23, 1, 0.32, 1);
        --spring: var(--ease-out);
        --settle: 200ms;
        --fade: 150ms;
        --press: 100ms;
      }
      @supports (transition-timing-function: linear(0, 1)) {
        :root {
          --spring: linear(0, 0.026 2%, 0.118 4.5%, 0.255 7%, 0.45 10%, 0.651 13%, 0.833 16%, 0.984 19%, 1.11 22.5%, 1.181 26%, 1.205 29.9%, 1.185 34%, 1.125 39%, 1.057 44%, 0.994 50%, 0.965 55%, 0.958 59.7%, 0.967 66%, 0.989 74%, 1.009 89.6%, 1);
          --settle: 450ms;
        }
      }
      * {
        margin: 0;
        padding: 0;
        box-sizing: border-box;
      }
      html {
        cursor: var(--cursor, auto);
      }
      a,
      button,
      summary,
      label {
        cursor: var(--cursor-point, pointer);
      }
      body {
        font-family: var(--font-body);
        font-weight: var(--weight-body);
        background-color: var(--bg);
        color: var(--ink);
        line-height: 1.7;
        overflow-wrap: break-word;
      }
      ::selection {
        background: rgb(0 72 166 / 0.18);
      }
      /* The site's scrollbar, from src/styles/App.css: a square thumb with a
         hairline edge on a finely hatched track. Firefox, which has no such
         selectors, gets matching colors. */
      ::-webkit-scrollbar {
        width: 14px;
        height: 14px;
      }
      ::-webkit-scrollbar-track {
        border-left: 1px solid var(--line);
        background: var(--bg) repeating-linear-gradient(45deg, rgb(0 0 0 / 0.04) 0 2px, transparent 2px 4px);
      }
      ::-webkit-scrollbar-thumb {
        border: 1px solid var(--edge);
        background: var(--raised);
      }
      ::-webkit-scrollbar-thumb:hover {
        border-color: var(--ink-soft);
      }
      ::-webkit-scrollbar-corner {
        background: var(--bg);
      }
      @supports not selector(::-webkit-scrollbar) {
        html {
          scrollbar-color: var(--edge) var(--bg);
        }
      }
      :focus-visible {
        outline: 2px solid var(--ink);
        outline-offset: 3px;
      }
      .container {
        max-width: 1000px;
        margin: 0 auto;
        padding: 0 1.5rem;
      }
${barStyles}
${changeStyles}
      /* The site's motion, from MOTION in src/styles/App.css: colours fade,
         whatever is pressed gives a little and springs back a hair past
         where it rests, and a pressed text link dims. */
      .toolbar-home,
      .toolbar-links a {
        transition:
          color 150ms ease,
          opacity 150ms ease;
      }
      .toolbar-home:active,
      .toolbar-links a:active {
        opacity: 0.6;
      }
      /* The post: one column at a width that reads well. */
      main {
        max-width: 50rem;
        margin: 0 auto;
        padding: 3rem 1.5rem 6rem;
      }
      /* The first line of the title is level with my name in the corner. */
      @media (min-width: 1280px) {
        main {
          padding-top: 4.675rem;
        }
      }
      h1 {
        font-family: var(--font-display);
        font-size: clamp(1.9rem, 5vw, 2.6rem);
        font-weight: 700;
        line-height: 1.15;
        text-wrap: balance;
      }
      /* The byline, with the PDF's button at the far end of the same row. On
         a phone too narrow for both, the button goes under the byline. */
      .byline {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem 1.5rem;
        margin: 0.9rem 0 2.5rem;
      }
      .byline p {
        margin: 0;
        font-size: 0.9375rem;
        color: var(--ink-soft);
      }
      /* The mark after my name, with room around the mark for a finger. */
      .byline .orcid {
        margin: -0.5rem -0.27rem -0.5rem -0.1rem;
        padding: 0.5rem 0.35rem;
        color: var(--ink);
        text-decoration: none;
        transition: color 150ms ease;
      }
      .byline .orcid svg {
        position: relative;
        top: -0.08em;
        vertical-align: middle;
        fill: currentColor;
      }
      .byline .orcid:focus-visible {
        color: var(--accent-bright);
      }
      @media (hover: hover) and (pointer: fine) {
        .byline .orcid:hover {
          color: var(--accent-bright);
        }
      }
      /* The site's quiet push button, from .push in src/styles/App.css. */
      .push {
        --push: 3px;
        display: inline-flex;
        align-items: center;
        height: 34px;
        margin-right: var(--push);
        padding: 0 0.8rem;
        border: 1px solid var(--edge);
        border-radius: var(--radius);
        background: var(--bg);
        box-shadow: var(--push) var(--push) 0 var(--edge);
        color: var(--accent);
        font-family: var(--font-display);
        font-size: var(--size-small);
        font-weight: 600;
        line-height: 1.5;
        white-space: nowrap;
        text-decoration: none;
        transition: background-color var(--fade) ease;
      }
      .push:hover {
        background: var(--raised);
      }
      .push:active {
        box-shadow: none;
        transform: translate(var(--push), var(--push));
      }
      @media (prefers-reduced-motion: no-preference) {
        .push {
          transition:
            background-color var(--fade) ease,
            transform var(--settle) var(--spring),
            box-shadow var(--settle) var(--spring);
        }
        .push:active {
          transition:
            background-color var(--fade) ease,
            transform calc(var(--settle) * 0.67) var(--spring),
            box-shadow var(--press) var(--ease-out);
        }
      }
      /* The places the work can be found, closer to the byline than to the
         opening paragraph. */
      .byline + .places {
        display: flex;
        flex-wrap: wrap;
        gap: 0.35rem 1.5rem;
        margin: -1.4rem 0 2.5rem;
        font-size: 1.0625rem;
      }
      /* The mark of each place and then the words, with no line, as text
         links are on the rest of the site. Blue is kept for the links
         inside the article's sentences. */
      .byline + .places a {
        font-family: var(--font-display);
        font-weight: 500;
        color: var(--ink);
        text-decoration: none;
        white-space: nowrap;
        transition: color 150ms ease, opacity 150ms ease;
      }
      .byline + .places svg {
        position: relative;
        top: -0.06em;
        margin-right: 0.38em;
        vertical-align: middle;
        fill: currentColor;
      }
      .byline + .places a:focus-visible {
        color: var(--accent-bright);
      }
      @media (hover: hover) and (pointer: fine) {
        .byline + .places a:hover {
          color: var(--accent-bright);
        }
      }
      .byline + .places a:active {
        opacity: 0.6;
      }
      article h2 {
        margin: 2.75rem 0 0.8rem;
        font-family: var(--font-display);
        font-size: 1.6rem;
        font-weight: 700;
        line-height: 1.25;
      }
      article p,
      article ul,
      article ol {
        margin-top: 1rem;
        font-size: 1.125rem;
      }
      article ul,
      article ol {
        padding-left: 1.25rem;
      }
      article li + li {
        margin-top: 0.4rem;
      }
      article a {
        color: var(--accent);
        text-decoration: underline wavy;
        text-decoration-color: rgb(0 72 166 / 0.5);
        text-decoration-thickness: 1px;
        text-underline-offset: 5px;
        transition: text-decoration-color 150ms ease;
      }
      article a:hover {
        text-decoration-color: var(--accent);
      }
      article img {
        display: block;
        width: 100%;
        height: auto;
        margin-top: 1.75rem;
      }
      /* A skeleton where a picture is still loading (see SKELETONS in
         src/styles/App.css). */
      html[data-skeleton] img:not([data-loaded]) {
        background-color: #e4decd;
        background-image: linear-gradient(100deg, transparent 35%, var(--bg) 50%, transparent 65%);
        background-size: 250% 100%;
        background-repeat: no-repeat;
        background-position: 180% 0;
        color: transparent;
      }
      @media (prefers-reduced-motion: no-preference) {
        html[data-skeleton] img:not([data-loaded]) {
          animation: skeleton 1.5s linear infinite;
        }
      }
      @keyframes skeleton {
        to {
          background-position: -80% 0;
        }
      }
      /* A chart drawn on a white page: its white is let through, so it
         sits on the site's own paper. */
      article img.chart {
        mix-blend-mode: multiply;
      }
      .caption {
        margin-top: 0.6rem;
        font-size: 0.9375rem;
        color: var(--ink-soft);
      }
      .table {
        margin-top: 1.5rem;
        overflow-x: auto;
      }
      table {
        width: 100%;
        border-collapse: collapse;
        font-size: 1.0625rem;
        font-variant-numeric: tabular-nums;
      }
      th,
      td {
        padding: 0.55rem 0.9rem 0.55rem 0;
        border-bottom: 1px solid var(--line);
        text-align: left;
        vertical-align: top;
      }
      th {
        border-bottom-color: var(--edge);
        font-weight: var(--weight-body);
        color: var(--ink-soft);
      }
      th:not(:first-child),
      td:not(:first-child) {
        text-align: right;
        white-space: nowrap;
      }
      /* A column of words reads from the left and wraps, so a table of
         text fits the page with no scrollbar. */
      th.words,
      td.words {
        text-align: left;
        white-space: normal;
      }
      /* The summary, and the figure below, each on a block of the site's
         darker cream with the site's small corner and no outline. The
         summary's label is small and spaced, not bold. */
      .tldr,
      .demo-panel {
        border-radius: 3px;
        background: var(--raised);
      }
      .tldr {
        padding: 1rem 1.25rem 1.15rem;
      }
      .tldr p {
        margin-top: 0.25rem;
      }
      .tldr .tldr-label {
        margin-top: 0;
        font-size: 1rem;
        letter-spacing: 0.14em;
        color: var(--ink-soft);
      }
${math ? `      /* A paper in mathematics. The math is a little larger than the text, so
         its small letters are as tall as the text's. */
      .katex {
        font-size: 1.13em;
      }
      article h2 .katex {
        font-size: 1.05em;
      }
      .letter {
        font: italic 1.13em/1 KaTeX_Math, 'Times New Roman', serif;
      }
      /* A section out of view is not drawn until the reader is near. */
      article section {
        content-visibility: auto;
        contain-intrinsic-size: auto 1500px;
        overflow-clip-margin: 0.5rem;
      }
      @media print {
        article section {
          content-visibility: visible;
        }
      }
      article .equation {
        margin-top: 1.25rem;
        text-align: center;
        line-height: 2;
      }
      article .equation + p {
        margin-top: 1.25rem;
      }
      /* On a small phone an equation is set smaller, so it fits its card. */
      @media (max-width: 389px) {
        .equation .katex {
          font-size: 0.93em;
        }
      }
      /* A conjecture, a lemma or a theorem, on the summary's darker cream. */
      blockquote {
        margin-top: 1.5rem;
        padding: 1rem 1.25rem 1.15rem;
        border-radius: 3px;
        background: var(--raised);
      }
      blockquote + p {
        margin-top: 1.5rem;
      }
      article h3 {
        font-family: var(--font-display);
        font-size: 1.25rem;
        font-weight: 700;
        line-height: 1.3;
      }
      blockquote h3 + p {
        margin-top: 0.35rem;
      }
      article [id] {
        scroll-margin-top: 5.5rem;
      }
      /* Parts (a), (b) and (c), and the references, with the mark outside. */
      article .part {
        padding-left: 1.9rem;
        text-indent: -1.9rem;
      }
      article .part .mark {
        display: inline-block;
        width: 1.9rem;
        text-indent: 0;
      }
      .true {
        color: var(--good);
      }
      .false {
        color: var(--bad);
      }
      .whole {
        white-space: nowrap;
      }
      /* The square at the end of a proof, at the end of its last line, or on
         a line of its own where that line is full. */
      p:has(> .qed) {
        display: flow-root;
      }
      .qed {
        float: right;
        width: 0.7em;
        height: 0.7em;
        margin: 0.6em 0 0 1em;
        border: 1px solid var(--ink-soft);
      }
      article .equation .qed {
        margin-top: 1.1em;
      }
      /* A link inside the paper is a plain line, not a wave, since a proof
         has many. */
      article a[href^='#'] {
        text-decoration-style: solid;
        text-underline-offset: 3px;
      }
      /* The smallest examples, in even columns that stay close together. */
      .table table {
        width: min(100%, 30rem);
        table-layout: fixed;
      }
      .table th,
      .table td {
        padding-right: 0;
      }
      /* The divisor figure. A column's edges take the outline's place. */
      .demo-tabs .katex {
        font-size: 1.1em;
      }
      table.grid {
        table-layout: fixed;
        font-size: 1rem;
        line-height: 1.5;
      }
      .grid th,
      .grid td,
      .grid th:not(:first-child),
      .grid td:not(:first-child) {
        padding: 0.3rem 0;
        border: 1px solid var(--raised);
        text-align: center;
        white-space: nowrap;
      }
      .grid .four {
        background: #d3cbb4;
      }
      .grid col.in {
        border: 2px solid var(--accent-bright);
      }
` : ''}      /* The figure: a tab for each run, two charts, and what was reported. */
      .demo {
        margin-top: 1.75rem;
      }
      .demo-tabs {
        display: flex;
        gap: 1.5rem;
        overflow-x: auto;
      }
      .demo-tabs button {
        padding: 0.5rem 0;
        border: 0;
        background: none;
        box-shadow: inset 0 -2px 0 transparent;
        color: var(--ink-soft);
        font: inherit;
        font-size: 1rem;
        white-space: nowrap;
        cursor: var(--cursor-point, pointer);
        transition:
          color 150ms ease,
          box-shadow 150ms ease;
      }
      @media (prefers-reduced-motion: no-preference) {
        .demo-tabs button {
          transition:
            color 150ms ease,
            box-shadow 150ms ease,
            transform var(--settle) var(--spring);
        }
        .demo-tabs button:active {
          transform: scale(0.97);
          transition:
            color 150ms ease,
            box-shadow 150ms ease,
            transform 100ms var(--ease-out);
        }
      }
      .demo-tabs button:hover {
        color: var(--ink);
      }
      .demo-tabs button[aria-selected='true'] {
        box-shadow: inset 0 -2px 0 var(--accent-bright);
        color: var(--ink);
      }
      .demo-tabs button:focus-visible {
        outline-offset: -2px;
      }
      .demo-panel {
        padding: 1rem 1.25rem 1.2rem;
        border-top-left-radius: 0;
      }
      .demo .demo-run {
        margin-top: 0;
        font-size: 1rem;
      }
      .demo-charts {
        display: grid;
        grid-template-columns: 1fr 1fr;
        gap: 0.5rem 1.5rem;
        margin-top: 0.9rem;
      }
      .demo-charts p {
        margin-top: 0;
        font-size: 0.9375rem;
        color: var(--ink-soft);
      }
      .demo svg {
        display: block;
        width: 100%;
        height: auto;
        font-size: 12px;
        fill: var(--ink-soft);
      }
      .demo .band {
        fill: rgb(98 89 77 / 0.17);
      }
      .demo .axis {
        stroke: var(--edge);
      }
      .demo .run {
        fill: none;
        stroke: var(--accent-bright);
        stroke-width: 2;
        stroke-linejoin: round;
        stroke-linecap: round;
      }
      .demo .run.after {
        opacity: 0.3;
      }
      .demo .alarm {
        stroke: var(--ink);
        stroke-dasharray: 4 3;
      }
      .demo-answers {
        display: grid;
        grid-template-columns: max-content 1fr;
        gap: 0.3rem 1.1rem;
        margin-top: 0.9rem;
        padding-top: 0.9rem;
        border-top: 1px solid var(--line);
        font-size: 1rem;
      }
      .demo-answers dt {
        color: var(--ink-soft);
      }
      .demo .demo-signals {
        display: flex;
        flex-wrap: wrap;
        gap: 0.2rem 1.1rem;
        margin-top: 0.6rem;
        padding: 0;
        list-style: none;
        font-size: 0.9375rem;
        color: var(--ink-soft);
      }
      /* A signal inside its healthy range is green and one outside is red.
         The words say the same, so the colour is never the only cue. */
      .demo .demo-signals li {
        margin: 0;
        color: var(--good);
      }
      .demo .demo-signals .out {
        color: var(--bad);
      }
      @media (max-width: 600px) {
        /* On a phone the tabs take a second row and a column heading two
           lines, so every tab and every column is in view. */
        .demo-tabs {
          flex-wrap: wrap;
          gap: 0 1.1rem;
        }
        th:not(:first-child) {
          white-space: normal;
        }
        .demo-charts {
          grid-template-columns: 1fr;
        }
      }
    </style>
    <!-- Loads one of the site's own pages ahead when a link to it is about
         to be followed (pointed at for a moment, or pressed), so the page
         is there at once and the change to it starts without a wait. A
         browser without speculation rules skips this. The project sites
         and the PDFs are left out. -->
    <script type="speculationrules">
      {
        "prerender": [
          {
            "where": {
              "and": [
                {
                  "or": [
                    { "href_matches": "/" },
                    { "href_matches": "/projects/" },
                    { "href_matches": "/research/*" },
                    { "href_matches": "/competitions/" },
                    { "href_matches": "/contributions/" }
                  ]
                },
                { "not": { "href_matches": "/*.pdf" } }
              ]
            },
            "eagerness": "moderate"
          }
        ]
      }
    </script>
  </head>
  <body>
    <nav class="toolbar" aria-label="Site">
      <div class="container toolbar-inner">
      <a class="toolbar-home" href="/" aria-label="Sohan Bhat, home">Sohan Bhat</a>
      <div class="toolbar-row more-right">
      <div class="toolbar-links">
        <a href="/projects/">Projects</a>
        <a href="/research/" aria-current="true">Research</a>
        <a href="/competitions/">Competitions</a>
        <a href="/contributions/">Contributions</a>
      </div>
      <button type="button" class="toolbar-more left" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3 5 8l5 5" /></svg></button>
      <button type="button" class="toolbar-more right" tabindex="-1" aria-hidden="true"><svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 3l5 5-5 5" /></svg></button>
      </div>
      </div>
    </nav>
    <script>
      ${watchBar}
      watchBar();
      // The phone's row of links: a chevron shows at a side while links
      // are off the screen there, and a tap on one slides the row.
      (function () {
        var row = document.querySelector('.toolbar-row');
        var links = row.querySelector('.toolbar-links');
        function read() {
          var end = links.scrollWidth - links.clientWidth;
          row.classList.toggle('more-left', links.scrollLeft > 8);
          row.classList.toggle('more-right', links.scrollLeft < end - 8);
        }
        function slide(direction) {
          return function () {
            var smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
            links.scrollBy({ left: direction * links.clientWidth * 0.6, behavior: smooth ? 'smooth' : 'auto' });
          };
        }
        row.querySelector('.toolbar-more.left').addEventListener('click', slide(-1));
        row.querySelector('.toolbar-more.right').addEventListener('click', slide(1));
        links.addEventListener('scroll', read, { passive: true });
        window.addEventListener('resize', read);
        read();
      })();
    </script>
    <main>
      <article>
        <h1>${escape(title)}</h1>
        <div class="byline">
          <p>${escape(author)}${iD}, ${escape(published)}</p>${pdf ? `\n          <a class="push" href="/research/${name}.pdf" download>Download PDF</a>` : ''}
        </div>${links ? `\n${places(links).replace(/^/gm, '        ')}` : ''}
${html}
      </article>
    </main>${tabs ? `\n    ${script}` : ''}
  </body>
</html>
`;

// The parts of a paper in mathematics that Markdown has no sign for.
const asPaper = (html) =>
    html
        // Each heading can be linked to: "Lemma 1" is #lemma-1.
        .replace(/<h([23])>(.*?)<\/h\1>/g, (_, level, words) => {
            const id = words.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
            return `<h${level} id="${id}">${words}</h${level}>`;
        })
        .replace(/<p>(Proof|Example)\./g, '<p><em>$1.</em>')
        .replace(/<p>Answer\. (True|False)/g, (_, answer) => `<p>Answer. <span class="${answer.toLowerCase()}">${answer}</span>`)
        .replace(/<blockquote>[\s\S]*?<\/blockquote>/g, (card) => card.replace(/<p>(\([a-z]\)) /g, '<p class="part"><span class="mark">$1</span>'))
        .replace(/<p>\[(\d+)\] /g, '<p class="part" id="ref-$1"><span class="mark">[$1]</span>')
        .replace(/ ?∎/g, '<span class="qed" role="img" aria-label="End of the proof"></span>')
        // Each numbered part is a section, so the browser can leave the parts
        // out of view undrawn. The math in a paper is thousands of elements.
        .replace(/<h2[\s\S]*?(?=<h2|$)/g, (part) => `<section>\n${part.trim()}\n</section>\n`);

// No page is shown before the browser has read as far as first-paint
// (scripts/page-change.js). In an article that is the end of the summary, or
// of the first section of a paper, whose math is long enough to read that a
// page shown sooner would stop short of the bottom of the screen.
const opened = (html) => {
    const end = html.includes('</section>') ? '</section>' : '</div>';
    return html.replace(end, `${end}\n<span id="first-paint" hidden></span>`);
};

const posts = fs
    .readdirSync(POSTS)
    .filter((file) => file.endsWith('.md'))
    .map((file) => {
        const name = path.basename(file, '.md');
        let text = fs.readFileSync(path.join(POSTS, file), 'utf8');

        const heading = text.match(/^# (.+)\n/m);
        if (!heading) throw new Error(`No "# Title" in research/${file}`);
        const title = heading[1].trim();
        text = text.replace(heading[0], '');
        let author;
        let published;
        [author, text] = take(text, 'Author');
        [published, text] = take(text, 'Published');

        // The article's preview on the Research page: the one written for
        // it in research/synopses.json, or else its first paragraph
        // without the TL;DR label. The page's description is as many whole
        // sentences of that preview as a search result shows.
        const first = synopses[name] || plain(text.trim().split(/\n\s*\n/)[0]).replace(/\s+/g, ' ').replace(/^TL;DR\s*/, '');
        let summary = '';
        for (const sentence of first.match(/[^.!?]+[.!?]+/g)) {
            if (summary && (summary + sentence).length > 158) break;
            summary += sentence;
        }
        summary = summary.trim();

        const dir = path.join(OUT, name);
        fs.mkdirSync(dir, { recursive: true });

        const source = path.join(POSTS, 'pdf', `${name}.pdf`);
        const pdf = fs.existsSync(source);
        if (pdf) {
            fs.copyFileSync(source, path.join(OUT, `${name}.pdf`));
            for (const old of OLD_PDFS[name] || []) fs.copyFileSync(source, path.join(PUBLIC, old));
        }

        // The still figure gives way to the runs in the post's data file.
        const data = path.join(POSTS, 'data', `${name}.json`);
        const still = /<!-- figure -->\s*<a id="([^"]+)"><\/a>[\s\S]*?<!-- \/figure -->/;
        const tabs = fs.existsSync(data) && still.test(text);
        let drawn = '';
        if (tabs) {
            const caption =
                'Figure 1. Five saved runs from the evaluation, each replayed through LHD, with the healthy range drawn as a band and the detection epoch drawn as a dashed line.';
            drawn = figure(JSON.parse(fs.readFileSync(data, 'utf8')), text.match(still)[1], caption);
            text = text.replace(still, 'FIGUREGOESHERE');
        }

        // The math comes out before the Markdown is read and goes back in last.
        const math = takeMath(text);
        if (math.any) copyStyles(path.join(OUT, 'katex'));
        const grid = math.text.match(/<!-- divisors p=(\d+) rows=(\d+) -->/);

        const html = marked
            .parse(math.text, { gfm: true })
            .replace('<p>FIGUREGOESHERE</p>', () => drawn)
            // The summary's card, with its label on a line of its own.
            .replace(/<p>(TL;DR|Abstract) ([\s\S]*?)<\/p>/, '<div class="tldr">\n<p class="tldr-label">$1</p>\n<p>$2</p>\n</div>')
            // Each picture is copied to public/research/img, given its size so
            // the page does not jump as it loads, and marked if it is a chart.
            .replace(/<img src="(img\/[^"]+)"([^>]*)>/g, (_, src, rest) => {
                const from = path.join(POSTS, src);
                fs.mkdirSync(path.join(OUT, 'img'), { recursive: true });
                fs.copyFileSync(from, path.join(OUT, src));
                const chart = src.endsWith('.png');
                const [width, height] = chart ? pngSize(from) : [];
                const size = chart ? ` width="${width}" height="${height}"` : '';
                return `<img src="/research/${src}"${rest.replace(/\s*\/?$/, '')}${size}${chart ? ' class="chart"' : ''} loading="lazy" decoding="async">`;
            })
            // The line under a figure is its caption.
            .replace(/<p>(Figure \d+\.)/g, '<p class="caption">$1')
            // A column with a cell of words and no number is marked, so it
            // is set from the left and wraps.
            .replace(/<table>[\s\S]*?<\/table>/g, wordColumns)
            // A wide table scrolls inside its own box on a phone.
            .replace(/<table>/g, '<div class="table"><table>')
            .replace(/<\/table>/g, '</table></div>')
            .replace(/<!-- divisors [^>]*-->/, () => divisorFigure(Number(grid[1]), Number(grid[2])))
            .replace(/^[\s\S]*$/, (body) => opened(math.any ? asPaper(body) : body))
            .trim()
            .replace(/^/gm, '        ');

        // GitHub Pages serves <name>.html at /research/<name>. The copy in a
        // folder of its own answers the same address with a closing slash.
        const built = page({
            name,
            title,
            author,
            published,
            summary,
            html: math.putBack(html),
            tabs: tabs || Boolean(grid),
            pdf,
            math: math.any,
            links: LINKS[name],
            doi: (LINKS[name] || []).map(({ url }) => url.split('https://doi.org/')[1]).find(Boolean),
        });
        fs.writeFileSync(path.join(OUT, `${name}.html`), built);
        fs.writeFileSync(path.join(dir, 'index.html'), built);
        // In the lists a title never leaves a last word of a letter or two,
        // such as the 4 of "modulo 4", alone on a line.
        const listed = title.replace(/ (\S{1,2})$/, '\u00a0$1');
        return { name, title: listed, published, date: isoOf(published), url: `/research/${name}`, opening: first };
    })
    // Newest first.
    .sort((a, b) => dateOf(b.published) - dateOf(a.published));

fs.writeFileSync(LIST, `${JSON.stringify(posts, null, 4)}\n`);
console.log(`Built ${posts.length} article${posts.length === 1 ? '' : 's'} into public/research.`);

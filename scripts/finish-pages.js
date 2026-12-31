// Runs after the prerender and turns every built page into one small file, so
// a browser has all that a page needs to be shown after a single request. The
// fonts and the pictures are the only things still fetched after that.
//
// - The styles go into the page. The site has one set of styles for every
//   page, and a page gets only the rules that can match something in its
//   markup or something that one of its scripts names.
// - The site's script (src/index.js) goes to the end of the page, where the
//   whole page is there for the script to read.
// - The structured data, which only search engines read, goes there too.
// - The outline of a drawing or an icon is written with fewer digits. A point
//   moves by at most one part in two thousand of the drawing's shorter side,
//   which is far less than a pixel. Curves stay curves, since a round shape
//   written as an arc moves much further when its digits go.
// - The markup loses its comments and the spaces between lines.

const fs = require('fs');
const path = require('path');

const BUILD = path.resolve(__dirname, '../build');

// Resolve the tools from react-scripts, which already depends on them.
const fromReactScripts = { paths: [path.dirname(require.resolve('react-scripts/package.json'))] };
const tool = (name) => require(require.resolve(name, fromReactScripts));
const postcss = tool('postcss');
const selectorParser = tool('postcss-selector-parser');
const cssnano = tool('cssnano');
const { minify } = tool('html-minifier-terser');
const Svgo = tool('svgo');

const read = (address) => fs.readFileSync(path.join(BUILD, address), 'utf8');

// Every tag, class and id in a page, and every one that its scripts may add.
// A script adds a name written on its own, as in 'is-open', and only looks for
// one written with a dot, as in '.card', so a page with no card on it does
// without the rules for one. The class in data-bar is for the video player.
const namesIn = (html) => {
    const names = new Set();
    const markup = html.replace(/<script\b(?![^>]*ld\+json)[^>]*>([\s\S]*?)<\/script>/g, (_, code) => {
        for (const word of code.match(/[.#]?[\w-]+/g) || []) {
            if (/^[\w-]/.test(word)) ['', '.', '#'].forEach((kind) => names.add(kind + word));
        }
        return '';
    });
    for (const [, tag] of markup.matchAll(/<([a-z][\w-]*)/gi)) names.add(tag.toLowerCase());
    for (const [, kind, list] of markup.matchAll(/\s(class|id|data-bar)="([^"]*)"/g)) {
        for (const name of list.split(/\s+/)) names.add((kind === 'id' ? '#' : '.') + name);
    }
    return names;
};

// Whether a selector can match in a page with these names. What stands in
// the brackets of :not(), :is(), :has() and the like is not read, so a rule
// with one may stay without being needed, and none goes that is.
const matches = (selector, names) => {
    let found = true;
    selectorParser((root) => {
        root.walkPseudos((pseudo) => pseudo.nodes.length && pseudo.removeAll());
        root.walk((node) => {
            const name = { class: `.${node.value}`, id: `#${node.value}`, tag: String(node.value).toLowerCase() }[node.type];
            if (name && !names.has(name)) found = false;
        });
    }).processSync(selector);
    return found;
};

// The part of a stylesheet that a page needs.
const pick = (css, html) => {
    const names = namesIn(html);
    const root = postcss.parse(css);
    root.walkRules((rule) => {
        if (rule.parent.type === 'atrule' && /keyframes$/.test(rule.parent.name)) return;
        const kept = rule.selectors.filter((selector) => matches(selector, names));
        if (!kept.length) return rule.remove();
        if (kept.length < rule.selectors.length) rule.selectors = kept;
        // The build writes `color: #000; color: var(--ink)` for browsers with
        // no custom properties, none of which can show the site anyway.
        rule.walkDecls((decl) => {
            const next = decl.next();
            if (next && next.prop === decl.prop && next.important === decl.important && next.value.includes('var(')) decl.remove();
        });
        return undefined;
    });
    // A set of keyframes or a font that no rule left uses goes too, and so
    // does a query with nothing left in it.
    let used = '';
    root.walkDecls((decl) => {
        if (decl.parent.name !== 'font-face') used += `${decl.value} `;
    });
    root.walkAtRules(/^(keyframes|font-face)$/, (rule) => {
        let name = rule.params;
        rule.walkDecls('font-family', (decl) => {
            name = decl.value.replace(/['"]/g, '');
        });
        if (!used.includes(name)) rule.remove();
    });
    for (let empty = true; empty; ) {
        empty = false;
        root.walkAtRules(/^(media|supports)$/, (rule) => {
            if (rule.nodes.length) return;
            rule.remove();
            empty = true;
        });
    }
    return root.toString();
};

const small = async (css) => (await postcss([cssnano({ preset: 'default' })]).process(css, { from: undefined })).css;

// The outlines in a page, each with the size of the drawing that it is in,
// which may be a drawing inside another one. Most are icons that stand on every
// page, so each is worked out once.
const DRAWING = /<svg\b([^>]*)>|<\/svg>| d="([^"]+)"/g;
const outlines = new Map();
const plainer = async (html) => {
    const sizes = [];
    for (const [part, svg, d] of html.matchAll(DRAWING)) {
        if (part === '</svg>') sizes.pop();
        else if (svg !== undefined) {
            const [, box] = svg.match(/viewBox="([^"]+)"/) || [];
            sizes.push(box ? Math.min(...box.split(/[\s,]+/).slice(2).map(Number)) : sizes[sizes.length - 1]);
        } else if (sizes.length && !outlines.has(d)) {
            const digits = Math.max(0, Math.ceil(Math.log10(2000 / sizes[sizes.length - 1])));
            const svgo = new Svgo({ plugins: [{ convertPathData: { floatPrecision: digits, makeArcs: false } }] });
            const { data } = await svgo.optimize(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
            const [, made = d] = data.match(/ d="([^"]+)"/) || [];
            outlines.set(d, made.length < d.length ? made : d);
        }
    }
    return html.replace(DRAWING, (part, svg, d) => (outlines.has(d) ? ` d="${outlines.get(d)}"` : part));
};

const LINK = /<link\b(?=[^>]*rel="stylesheet")[^>]*href="([^"]+)"[^>]*>/;
const SCRIPT = /<script\b[^>]*src="(\/static\/js\/[^"]+)"[^>]*><\/script>/;
const DATA = /<script type="application\/ld\+json">[\s\S]*?<\/script>/;

const finish = async (page) => {
    let html = await plainer(page);
    // An address in a stylesheet starts from the stylesheet's own folder.
    html = html.replace(new RegExp(LINK, 'g'), (_, file) => `<style>${read(file).replace(/url\((?!["']?(?:\/|data:))/g, `url(${path.posix.dirname(file)}/`)}</style>`);
    const [, script] = html.match(SCRIPT) || [];
    const [data = ''] = html.match(DATA) || [];
    const last = data + (script ? `<script>${read(script).replace(/\n?\/\/# sourceMappingURL=.*\s*$/, '')}</script>` : '');
    html = html
        .replace(SCRIPT, '')
        .replace(DATA, '')
        .replace('</body>', () => `${last}</body>`);

    const sheets = [...html.matchAll(/<style>([\s\S]*?)<\/style>/g)].map(([, css]) => css);
    const styles = await small(pick(sheets.join('\n'), html.replace(/<style>[\s\S]*?<\/style>/g, '')));
    let first = true;
    html = html.replace(/<style>[\s\S]*?<\/style>/g, () => {
        const put = first ? `<style>${styles}</style>` : '';
        first = false;
        return put;
    });
    return minify(html, { collapseWhitespace: true, removeComments: true, keepClosingSlash: true, minifyJS: true, processScripts: ['application/ld+json', 'speculationrules'] });
};

const pages = fs
    .readdirSync(BUILD, { recursive: true })
    .filter((file) => file.endsWith('.html'))
    .filter((file) => read(file).includes('<main'));

(async () => {
    const { gzipSync } = require('zlib');
    const kb = (text) => (gzipSync(text, { level: 9 }).length / 1024).toFixed(1).padStart(5);
    for (const file of pages) {
        const before = read(file);
        const after = await finish(before);
        fs.writeFileSync(path.join(BUILD, file), after);
        console.log(`${kb(after)} kB  build/${file}`);
    }
})().catch((err) => {
    console.error(err);
    process.exit(1);
});

// Draws the math in an article at build time with KaTeX, so the page has no
// script for it. `$...$` is math inside a line and `$$...$$`, on a line of its
// own, is an equation. The math is taken out before the Markdown is read,
// since an underscore or a backslash means something else there, and is put
// back into the finished page.
const fs = require('fs');
const path = require('path');
const katex = require('katex');

const tex = (source, equation = false) =>
    katex.renderToString(equation ? `\\displaystyle ${source}` : source, { throwOnError: true, strict: 'error' });

// About how many signs wide a piece of math is.
const signs = (source) => source.replace(/\\pmod/g, '(mod)').replace(/\\[a-z]+/g, 'x').replace(/[{}^_\\\s]/g, '').length;

// The post with each piece of math swapped for a word, and the function that
// puts the math back. An equation is drawn as math in a line, so on a phone
// one that is too long wraps after a sign and never scrolls sideways.
const takeMath = (text) => {
    const drawn = [];
    const keep = (html) => `MATH${drawn.push(html) - 1}END`;
    const out = text
        .replace(/\$\$([^\n]+?)\$\$/g, (_, source) => `EQUATION${keep(tex(source, true))}`)
        // A number alone is set in the text's own letters. Short math never
        // breaks over two lines, and the comma or full stop after any math
        // stays on its line.
        .replace(/\$([^$\n]+)\$([.,;:)]*)/g, (_, source, after) => {
            if (/^\d+$/.test(source)) return `${source}${after}`;
            // A letter alone is one element in KaTeX's own face, since a
            // paper has about a hundred and KaTeX draws each with fourteen.
            // It keeps the space KaTeX leaves after a letter that leans.
            if (/^[A-Za-z]$/.test(source)) {
                const lean = tex(source).match(/margin-right:[\d.]+em/);
                return keep(`<span class="whole"><i class="letter"${lean ? ` style="${lean[0]}"` : ''}>${source}</i>${after}</span>`);
            }
            if (signs(source) <= 20) return keep(`<span class="whole">${tex(source)}${after}</span>`);
            return `${keep(tex(source))}${after && `\u2060${after}`}`;
        });
    const putBack = (html) =>
        html
            .replace(/<p>EQUATION(MATH\d+END)/g, '<p class="equation">$1')
            .replace(/MATH(\d+)END/g, (_, i) => drawn[i]);
    return { text: out, putBack, any: drawn.length > 0 };
};

// The signs that the small copy of each of KaTeX's fonts has (fonts/make.py).
const SIGNS = require('../fonts/signs.json');
const range = (signs) => [...signs].map((sign) => `U+${sign.codePointAt(0).toString(16)}`).join(',');

// Puts KaTeX's styles and fonts in a folder, for the pages with math. Every
// browser the site is built for reads WOFF2, so the older formats are left out.
// A font with a small copy is named twice, and the browser fetches the full
// one only for a sign that the small one lacks.
const copyStyles = (to) => {
    const dist = path.dirname(require.resolve('katex/dist/katex.min.css'));
    fs.mkdirSync(path.join(to, 'fonts'), { recursive: true });
    const css = fs
        .readFileSync(path.join(dist, 'katex.min.css'), 'utf8')
        .replace(/,url\([^)]+\) format\("(?:woff|truetype)"\)/g, '')
        .replace(/@font-face\{[^}]*fonts\/([\w-]+)\.woff2[^}]*\}/g, (face, font) =>
            SIGNS[font] ? `${face}${face.replace('fonts/', '/fonts/').replace(/\}$/, `;unicode-range:${range(SIGNS[font])}}`)}` : face
        );
    fs.writeFileSync(path.join(to, 'katex.css'), css);
    for (const font of css.match(/fonts\/[\w-]+\.woff2/g)) fs.copyFileSync(path.join(dist, font), path.join(to, font));
};

module.exports = { tex, takeMath, copyStyles };

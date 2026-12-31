// Draws the thin line under a link and all it passes through on its way to a
// wave, as one picture for the styles. Run by hand after a change of a colour
// or of a number below, with `node scripts/draw-lines.js`.
//
// The picture is a column of frames. The straight line is at the bottom, and
// each frame above bends a little more and is nearer to the second colour. A
// link shows one frame at a time and slides the column by whole frames, so
// the line keeps its thickness while it bends and can turn back halfway
// (src/styles/Lined.css). The styles say which line they want in a comment,
// and the picture on the line after that comment is the one written here.

const fs = require('fs');
const path = require('path');

const FRAMES = 24;
// A frame is taller than any line of words, so the others stay out of sight.
const TALL = 64;
const WAVE = 12;
const BEND = 1.5;
// The middle of the straight line, from the bottom of the frame. It leaves
// room for the wave, and the edges of the line fall on whole pixels.
const LOW = 2;

// Everything is drawn at twice its size, so that the edges of the line are
// whole numbers and the build has none to round.
const short = (n) => String(Math.round(n * 100) / 100).replace(/^(-?)0\./, '$1.');
const mix = (a, b, t) => '#' + [1, 3, 5].map((i) => Math.round(parseInt(a.slice(i, i + 2), 16) * (1 - t) + parseInt(b.slice(i, i + 2), 16) * t).toString(16).padStart(2, '0')).join('');

const drawn = (thick, from, to) => {
    const lines = Array.from({ length: FRAMES }, (_, i) => {
        // The bend starts and ends gently.
        const t = (1 - Math.cos((Math.PI * i) / (FRAMES - 1))) / 2;
        const y = 2 * (TALL * (FRAMES - i) - LOW) - thick;
        return `<path d='M-12 ${y}q6 ${short(-4 * BEND * t)} 12 0t12 0 12 0 12 0' stroke='${mix(from, to, t)}'/>`;
    });
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${WAVE}' height='${TALL * FRAMES}' viewBox='0 0 ${2 * WAVE} ${2 * TALL * FRAMES}' fill='none' stroke-width='${2 * thick}'>${lines.join('')}</svg>`;
    return `url("data:image/svg+xml,${svg.replace(/[<>#]/g, encodeURIComponent)}")`;
};

const folder = path.resolve(__dirname, '../src/styles');
for (const name of fs.readdirSync(folder).filter((file) => file.endsWith('.css'))) {
    const file = path.join(folder, name);
    const before = fs.readFileSync(file, 'utf8');
    const after = before.replace(/(\/\* A line of ([\d.]+)px, (#\w{6}) to (#\w{6})\. \*\/\s*--bend: )[^;]*(?:;charset[^;]*)?;/g, (_, start, thick, from, to) => `${start}${drawn(Number(thick), from, to)};`);
    if (after !== before) {
        fs.writeFileSync(file, after);
        console.log(`Drew the lines in src/styles/${name}.`);
    }
}

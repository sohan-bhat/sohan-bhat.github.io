// Going to another page of the site, the page that is left disperses like
// ink on wet paper. A wash of the page's own colour spreads from the click
// with a soft gray edge, and once there is only paper the next page comes
// up through the paper, from the same place. My name glides between the
// intro and the corner over the wash (src/styles/PageChange.css).
//
// The browser takes a picture of each page and changes one into the other,
// a view transition, and the wash is a canvas between the pictures and my
// name. A browser with no view transitions, and a visitor who asked for less
// motion, simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the wash has to be ready before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    if (!('onpagereveal' in window)) return;

    const ease = (part) => {
        const x = Math.min(1, Math.max(0, part));
        return x * x * (3 - 2 * x);
    };

    // The same random numbers every time, so the wash has one shape.
    const numbers = (seed) => () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    // The paper: soft hills on a square of TILE by TILE cells, which repeats
    // with no seam. There are four wide hills from side to side, sixteen
    // smaller ones on top and then a fine grain of 32. The wash is late over
    // a hill and early in a dip, which gives its edge bays and fingers.
    const TILE = 96;
    const paper = (random) => {
        const tile = new Float32Array(TILE * TILE);
        for (const [hills, height] of [[4, 7], [16, 3.1], [32, 1.3]]) {
            const step = TILE / hills;
            const part = 1 / step;
            const tops = new Float32Array(hills * hills);
            for (let i = 0; i < tops.length; i++) tops[i] = height * (3.8 * random() - 1.9);
            const line = new Float32Array(hills);
            for (let y = 0, at = 0; y < TILE; y++) {
                // The hills this row runs over, from the four nearest up and
                // down the paper.
                const [a, b, c, d] = [0, 1, 2, 3].map((next) => ((Math.floor(y / step) + next) % hills) * hills);
                const t = (y % step) * part;
                for (let i = 0; i < hills; i++) {
                    const p = tops[a + i];
                    const q = tops[b + i];
                    const r = tops[c + i];
                    line[i] = ((((tops[d + i] - p + 3 * (q - r)) * t + 3 * (p - 2 * q + r)) * t + 3 * (r - p)) * t + p + 4 * q + r) / 6;
                }
                // Along the row the same curve needs only additions, which
                // is quicker.
                for (let i = 0; i < hills; i++) {
                    const p = line[i];
                    const q = line[(i + 1) % hills];
                    const r = line[(i + 2) % hills];
                    const cube = (line[(i + 3) % hills] - p + 3 * (q - r)) * part * part * part;
                    const square = (p - 2 * q + r) * part * part;
                    let now = (p + 4 * q + r) / 6;
                    let rise = ((r - p) * part + square) / 2 + cube / 6;
                    let bend = square + cube;
                    for (let x = 0; x < step; x++) {
                        tile[at++] += now;
                        now += rise;
                        rise += bend;
                        bend += cube;
                    }
                }
            }
        }
        return tile;
    };
}

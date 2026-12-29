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
    const root = document.documentElement;

    // In milliseconds. The wash reaches the whole screen in SPREAD, over an
    // edge of EDGE, and covers a spot SOAK after reaching it. At SWAP there
    // is only paper to see, and the new page takes the old one's place. The
    // paper then clears from the click out: every spot has begun to clear
    // after OPEN, and one spot takes CLEAR.
    const EDGE = 6;
    const SPREAD = 280;
    const SOAK = 55;
    const SWAP = EDGE + SPREAD + SOAK;
    const OPEN = 120;
    const CLEAR = 130;
    const END = SWAP + OPEN + CLEAR;

    // The wash starts where a link was clicked, or in the middle of a link
    // opened from the keyboard. The old page leaves the spot for the new page
    // to read. The browser's own back button leaves none, so the wash then
    // starts in the corner beside that button. A link with a target opens in
    // a tab of its own and leaves this page where it is.
    addEventListener(
        'click',
        (event) => {
            const link = event.target.closest('a[href]:not([target])');
            if (!link) return;
            const box = link.getBoundingClientRect();
            const spot = event.detail ? [event.clientX, event.clientY] : [box.x + box.width / 2, box.y + box.height / 2];
            try {
                sessionStorage.setItem('wash', spot.join(' '));
            } catch (blocked) {}
        },
        true
    );
    const leftAt = () => {
        try {
            const spot = sessionStorage.getItem('wash');
            sessionStorage.removeItem('wash');
            if (spot) return spot.split(' ').map(Number);
        } catch (blocked) {}
        return [0, 0];
    };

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

    // The browser moves my name by its width and height, which it works out
    // where the page's scripts run. By scale alone the glide needs nothing
    // from there, so it stays smooth while the new page starts.
    const glide = () => {
        for (const { effect } of document.getAnimations()) {
            if (effect.pseudoElement !== '::view-transition-group(name)') continue;
            const [from, to] = effect.getKeyframes();
            if (!from.width || !to.width) continue;
            const scale = [parseFloat(from.width) / parseFloat(to.width), parseFloat(from.height) / parseFloat(to.height)];
            effect.setKeyframes([{ transform: `${from.transform} scale(${scale})`, easing: from.easing }, { transform: to.transform }]);
        }
    };

    const wash = (change) => {
        const [left, top] = leftAt();
        // The canvas has one dot for each 6px, or fewer on a large screen,
        // and the browser smooths the dots as it stretches them.
        const cell = Math.max(6, Math.sqrt((innerWidth * innerHeight) / 26000));
        const columns = Math.ceil(innerWidth / cell);
        const rows = Math.ceil(innerHeight / cell);
        const size = columns * rows;
        const x0 = left / cell;
        const y0 = top / cell;

        // The first drop falls on the click, and a few more fall later around
        // the screen, each one later the further it is from the click.
        const random = numbers(58);
        const tile = paper(random);
        const drops = [x0, y0, 0];
        const across = Math.max(2, Math.round(columns / 60));
        const down = Math.max(2, Math.round(rows / 60));
        for (let i = 0; i < across * down; i++) {
            const x = (((i % across) + 0.15 + 0.7 * random()) * columns) / across;
            const y = ((Math.floor(i / across) + 0.15 + 0.7 * random()) * rows) / down;
            drops.push(x, y, 17 + 0.45 * Math.hypot(x - x0, y - y0) + 8.5 * random());
        }

        // When the wash reaches each cell, and when that cell begins to
        // clear. Both are distances at first.
        const wet = new Float32Array(size);
        const dry = new Float32Array(size);
        let furthestWet = 0;
        let furthestDry = 0;
        for (let y = 0, i = 0; y < rows; y++) {
            for (let x = 0; x < columns; x++, i++) {
                const hill = tile[(y % TILE) * TILE + (x % TILE)];
                const far = x + hill;
                const low = y + tile[((y + 43) % TILE) * TILE + ((x + 23) % TILE)];
                let first = Infinity;
                for (let d = 0; d < drops.length; d += 3) {
                    const dx = far - drops[d];
                    const dy = low - drops[d + 1];
                    const when = drops[d + 2] + Math.sqrt(dx * dx + dy * dy);
                    if (when < first) first = when;
                }
                const dx = x - x0;
                const dy = y - y0;
                const last = Math.max(0, Math.sqrt(dx * dx + dy * dy) + 2 * hill);
                wet[i] = first;
                dry[i] = last;
                if (first > furthestWet) furthestWet = first;
                if (last > furthestDry) furthestDry = last;
            }
        }
        // Ink runs fast at first and slower further out.
        const run = new Float32Array(1025);
        for (let i = 0; i < run.length; i++) run[i] = (i / 1024) ** 1.35;
        for (let i = 0; i < size; i++) {
            wet[i] = SPREAD * run[((wet[i] * 1024) / furthestWet) | 0];
            dry[i] = SWAP + OPEN * run[((dry[i] * 1024) / furthestDry) | 0];
        }

        const canvas = document.createElement('canvas');
        canvas.className = 'wash';
        canvas.width = columns;
        canvas.height = rows;
        const brush = canvas.getContext('2d');
        const image = brush.createImageData(columns, rows);
        const dots = new Uint32Array(image.data.buffer);

        // The colour and the cover of a cell by its age, the time since the
        // wash reached it: a thin line of soft ink, which fades into paper
        // that covers everything.
        const styles = getComputedStyle(root);
        const colour = (name) => {
            brush.fillStyle = styles.getPropertyValue(name);
            return parseInt(brush.fillStyle.slice(1), 16);
        };
        const page = colour('--bg');
        const ink = colour('--ink-soft');
        const blend = (part) => {
            const mix = (shift) => ((page >> shift) & 255) * (1 - part) + ((ink >> shift) & 255) * part;
            return (mix(0) << 16) | (mix(8) << 8) | mix(16);
        };
        const tint = new Uint32Array(END + 1).fill(blend(0));
        const cover = new Float32Array(END + 1).fill(1);
        const clear = new Float32Array(CLEAR);
        for (let age = 0; age < EDGE + SOAK; age++) {
            const since = age - EDGE;
            const soaked = since > 0 ? 1 - (1 - since / SOAK) ** 2.2 : 0;
            const line = 0.1 * (since < 0 ? ease(age / EDGE) : 1 - ease(since / SOAK));
            cover[age] = soaked + line * (1 - soaked);
            tint[age] = blend(cover[age] ? line / cover[age] : 0);
        }
        for (let i = 0; i < CLEAR; i++) clear[i] = 1 - ease(i / CLEAR);

        const draw = (now) => {
            for (let i = 0; i < size; i++) {
                const age = (now - wet[i]) | 0;
                const gone = (now - dry[i]) | 0;
                dots[i] = age <= 0 || gone >= CLEAR ? 0 : ((255 * cover[age] * (gone > 0 ? clear[gone] : 1)) << 24) | tint[age];
            }
            brush.putImageData(image, 0, 0);
        };

        const settings = { swap: `${SWAP}ms`, end: `${END}ms`, x: `${left}px`, y: `${top}px` };
        for (const name in settings) root.style.setProperty(`--wash-${name}`, settings[name]);
        root.classList.add('washing');
        document.body.append(canvas);

        let over = false;
        change.finished.finally(() => {
            over = true;
            canvas.remove();
            root.classList.remove('washing');
        });
        change.ready.then(
            () => {
                glide();
                // The styles run one animation only to keep the time, so the
                // canvas and the two pictures never drift apart.
                const clock = document.getAnimations().find(({ animationName }) => animationName === 'wash');
                if (!clock) return change.skipTransition();
                const frame = () => {
                    if (over) return;
                    draw(clock.currentTime || 0);
                    requestAnimationFrame(frame);
                };
                return frame();
            },
            () => {}
        );
    };

    addEventListener('pagereveal', (event) => {
        if (event.viewTransition) wash(event.viewTransition);
    });
}

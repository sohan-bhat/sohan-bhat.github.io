// Going to another page of the site, a drop of water lands in the middle of
// the screen and runs out to the corners. It leaves the edge of a watercolor,
// a thin dark rim with a pale stain behind it, and the next page comes up
// behind that edge. My name glides between the intro and the corner over all
// of it (src/styles/PageChange.css).
//
// The browser takes a picture of each page and changes one into the other,
// a view transition. The new picture lies on the old one, cut to a circle
// that grows, and the wash is a canvas over both that hides the cut. A
// browser with no view transitions, and a visitor who asked for less motion,
// simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the wash has to be ready before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    if (!('onpagereveal' in window)) return;
    const root = document.documentElement;

    // In pixels, back from the edge of the wash. The old page is hidden at
    // DEEP, which is where the new one is cut, and past that the new page
    // comes up through the wash over CLEAR.
    const DEEP = 44;
    const CLEAR = 124;

    const ease = (part) => {
        const x = Math.min(1, Math.max(0, part));
        return x * x * (3 - 2 * x);
    };

    // The paper: soft hills on a square of TILE by TILE dots, which repeats
    // with no seam. There are eight wide hills from side to side, sixteen
    // smaller ones on top and then a fine grain of 32. The wash is late over
    // a hill and early in a dip, which gives its edge bays and fingers.
    const TILE = 128;
    const paper = () => {
        // The same random numbers every time, so the wash has one shape.
        let seed = 58;
        const random = () => {
            seed = (seed + 0x6d2b79f5) | 0;
            let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
            t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
            return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
        };
        const tile = new Float32Array(TILE * TILE);
        for (const [hills, height] of [[8, 6.5], [16, 3], [32, 1.6]]) {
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
        const width = innerWidth;
        const height = innerHeight;
        // The canvas has a dot for each 2px or so, and the browser smooths
        // the dots as it stretches them.
        const cell = Math.max(1.5, Math.sqrt((width * height) / 260000));
        const columns = Math.ceil(width / cell);
        const rows = Math.ceil(height / cell);
        // 1 on a laptop and less on a phone, where bays and a slow clearing of
        // the same size would fill the screen.
        const unit = Math.min(1.5, Math.max(0.6, Math.sqrt(width * height) / 1138));
        const clear = Math.round(2 * CLEAR * unit);

        // The height of the paper at any spot of it, between the dots too.
        const tile = paper();
        const hill = (x, y) => {
            const i = Math.floor(x);
            const j = Math.floor(y);
            const at = (a, b) => tile[((j + b) & (TILE - 1)) * TILE + ((i + a) & (TILE - 1))];
            const top = at(0, 0) + (at(1, 0) - at(0, 0)) * (x - i);
            const low = at(0, 1) + (at(1, 1) - at(0, 1)) * (x - i);
            return top + (low - top) * (y - j);
        };

        // The wash grows as a circle with waves of 3, 5 and 11 bays around
        // it, bent further by the paper seen from close by. This works out at
        // every tenth dot how far that dot is from the middle, how much later
        // than a plain circle the wash gets there, and how dark the edge is.
        // The dots between get what lies between.
        const STEP = 10;
        const TONES = 8;
        const across = Math.ceil(columns / STEP) + 1;
        const down = Math.ceil(rows / STEP) + 1;
        const fars = new Float32Array(across * down);
        const lates = new Float32Array(across * down);
        const tones = new Float32Array(across * down);
        let latest = 0;
        for (let j = 0, k = 0; j < down; j++) {
            for (let i = 0; i < across; i++, k++) {
                const x = i * STEP * cell - width / 2;
                const y = j * STEP * cell - height / 2;
                const far = Math.sqrt(x * x + y * y);
                const turn = Math.atan2(y, x);
                const waves = 17 * Math.sin(3 * turn + 1) + 12 * Math.sin(5 * turn + 2.3) + 8 * Math.sin(11 * turn + far / 120);
                fars[k] = far;
                lates[k] = unit * (waves * ease(far / 220) + 3 * hill(x / (13 * unit) + 31, y / (13 * unit) + 87));
                tones[k] = Math.min(TONES - 1, Math.max(0, TONES / 2 + 0.7 * hill(x / 5 + 11, y / 5 + 47)));
                latest = Math.max(latest, lates[k] + 12);
            }
        }

        // Three things about each dot in one number: when the wash reaches the
        // dot, in half pixels run, how many pixels later the new page begins
        // to come up there, a little sooner where the wash was early, and the
        // tone of the edge. A block of ten by ten dots also keeps the first
        // and the last moment anything happens in the block.
        const START = 40;
        const spots = new Uint32Array(columns * rows);
        const first = new Float32Array(across * down).fill(Infinity);
        const last = new Float32Array(across * down);
        let end = 0;
        for (let y = 0, at = 0; y < rows; y++) {
            const row = Math.floor(y / STEP) * across;
            const part = (y % STEP) / STEP;
            const grain = (y & (TILE - 1)) * TILE;
            for (let x = 0, k = row; x < columns; k++) {
                const b = k + across;
                let far = fars[k] + (fars[b] - fars[k]) * part;
                let late = lates[k] + (lates[b] - lates[k]) * part;
                let tone = tones[k] + (tones[b] - tones[k]) * part + 0.5;
                const farther = (fars[k + 1] + (fars[b + 1] - fars[k + 1]) * part - far) / STEP;
                const later = (lates[k + 1] + (lates[b + 1] - lates[k + 1]) * part - late) / STEP;
                const darker = (tones[k + 1] + (tones[b + 1] - tones[k + 1]) * part + 0.5 - tone) / STEP;
                let low = Infinity;
                let high = 0;
                for (const until = Math.min(columns, x + STEP); x < until; x++, at++) {
                    const behind = late + tile[grain + (x & (TILE - 1))];
                    const when = (2 * (START + far + behind)) | 0;
                    const wait = (DEEP + 6 + 1.3 * latest - 0.7 * behind) | 0;
                    spots[at] = (tone << 24) | (wait << 16) | when;
                    if (when < low) low = when;
                    if (when + 2 * wait > high) high = when + 2 * wait;
                    far += farther;
                    late += later;
                    tone += darker;
                }
                if (low < first[k]) first[k] = low;
                if (high > last[k]) last[k] = high;
                if (high > end) end = high;
            }
        }
        end += clear;

        const canvas = document.createElement('canvas');
        canvas.className = 'wash';
        canvas.width = columns;
        canvas.height = rows;
        const brush = canvas.getContext('2d');
        const image = brush.createImageData(columns, rows);
        const dots = new Uint32Array(image.data.buffer);

        // The colour of a dot by how far the edge is past it, in half pixels:
        // a rim of soft ink and a stain of sand, both of which fade, over
        // paper that hides more and more of the old page.
        const styles = getComputedStyle(root);
        const colour = (name) => {
            brush.fillStyle = styles.getPropertyValue(name);
            const all = parseInt(brush.fillStyle.slice(1), 16);
            return [all >> 16, (all >> 8) & 255, all & 255];
        };
        const page = colour('--bg');
        const sand = colour('--edge');
        const ink = colour('--ink-soft');
        const AGES = 256;
        const paints = new Uint32Array(TONES * AGES);
        const soft = 1.1 * cell;
        for (let t = 0, i = 0; t < TONES; t++) {
            const tone = (2 * t) / (TONES - 1) - 1;
            for (let age = 0; age < AGES; age++, i++) {
                const past = age / 2 - soft;
                const edge = ease((past + soft) / (2 * soft));
                const rim = edge * (0.47 + 0.28 * tone) * Math.exp(-Math.max(0, past) / Math.max(2.2, 0.9 * cell));
                const stain = edge * 0.3 * Math.exp(-Math.max(0, past) / 34);
                const cover = edge * (0.1 + 0.9 * ease((past + 6 * tone) / 34));
                const all = 1 - (1 - cover) * (1 - stain) * (1 - rim);
                const mix = (n) => Math.round(((page[n] * cover * (1 - stain) + sand[n] * stain) * (1 - rim) + ink[n] * rim) / all);
                if (all) paints[i] = (Math.round(255 * all) << 24) | (mix(2) << 16) | (mix(1) << 8) | mix(0);
            }
        }
        const veil = new Uint32Array(clear);
        for (let i = 0; i < clear; i++) veil[i] = Math.round(255 * (1 - ease(i / clear))) << 24;

        // Only the blocks the edge has reached and the new page has not yet
        // filled are painted again.
        const draw = (run) => {
            for (let j = 0, k = 0; j < down; j++) {
                for (let i = 0; i < across; i++, k++) {
                    if (run <= first[k]) continue;
                    for (let y = j * STEP; y < Math.min(rows, (j + 1) * STEP); y++) {
                        const until = y * columns + Math.min(columns, (i + 1) * STEP);
                        for (let at = y * columns + i * STEP; at < until; at++) {
                            const spot = spots[at];
                            const age = run - (spot & 65535);
                            if (age <= 0) continue;
                            const open = age - 2 * ((spot >>> 16) & 255);
                            const paint = paints[(spot >>> 24) * AGES + Math.min(age, AGES - 1)];
                            dots[at] = open <= 0 ? paint : open < clear ? (paint & 0xffffff) | veil[open] : 0;
                        }
                    }
                    if (run >= last[k] + clear) first[k] = Infinity;
                }
            }
            brush.putImageData(image, 0, 0);
        };

        root.classList.add('washing');
        document.body.append(canvas);

        let over = false;
        let cut;
        change.finished.finally(() => {
            over = true;
            canvas.remove();
            if (cut) cut.cancel();
            root.classList.remove('washing');
        });
        change.ready.then(
            () => {
                glide();
                // The styles run one animation only to keep the time, so the
                // canvas and the cut never drift apart.
                const clock = document.getAnimations().find(({ animationName }) => animationName === 'wash');
                if (!clock) return change.skipTransition();
                const time = clock.effect.getTiming().duration;
                // On a phone the pictures take in the space under the address
                // bar too, and the canvas is stretched to cover that.
                const seen = getComputedStyle(root, '::view-transition-new(wash)');
                const scale = Math.max(parseFloat(seen.width) / width, parseFloat(seen.height) / height) || 1;
                cut = root.animate(null, { pseudoElement: '::view-transition-new(root)', duration: time, fill: 'both' });
                const frame = () => {
                    if (over) return;
                    // Water runs fast at first and slower further out.
                    const run = Math.floor(end * Math.min(1, (clock.currentTime || 0) / time) ** 0.86);
                    draw(run);
                    const clipPath = `circle(${scale * Math.max(0, run / 2 - START - latest - DEEP)}px)`;
                    cut.effect.setKeyframes([{ clipPath }, { clipPath }]);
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

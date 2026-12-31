// Draws the three figures of research/wdj0547.md at build time, from the
// points and curves in research/data/wdj0547.json. The values are the ones
// drawn in the paper. The colours and letters are the site's own, and every
// part is drawn near its size on the page, so the words keep their size on a
// phone. A part that spans the figure is drawn twice, once for a wide screen
// and once for a phone, and the styles in scripts/build-research.js show one.

const round = (n) => Math.round(n * 10) / 10;
const minus = (n) => String(n).replace('-', '−');
// A letter that stands for a value is set as the math in the text is.
// The space after such a letter is one that the page shrinker keeps.
const letter = (words) => words.replace(/\* \(/g, '*\u00a0(').replace(/_\{(\w+)\}/g, '<tspan class="sub" dy="3">$1</tspan>').replace(/Δ/g, '<tspan class="upright">Δ</tspan>').replace(/\*(\w+)\*/g, '<tspan class="letter">$1</tspan>');

// A part with its scales. `x` and `y` are [first, last] values along the
// bottom and up the side, `log` names the sides with even steps of a factor.
const part = ({ wide = 344, high = 236, left = 44, right = 8, top = 26, bottom = 40, x, y, log = '', xTicks, yTicks, xName, yName, label, draw }) => {
    const scale = ([a, b], from, to, even) => {
        const f = even ? Math.log : (v) => v;
        return (v) => round(from + ((f(v) - f(a)) / (f(b) - f(a))) * (to - from));
    };
    const px = scale(x, left, wide - right, log.includes('x'));
    const py = scale(y, high - bottom, top, log.includes('y'));
    const tick = (t) => (Array.isArray(t) ? t : [t, minus(t)]);
    return `<svg viewBox="0 0 ${wide} ${high}" role="img" aria-label="${label}">
<path class="grid-line" d="${yTicks.map(tick).map(([v]) => `M${left} ${py(v)}H${wide - right}`).join('')}"/>
${yTicks.map(tick).map(([v, words]) => `<text x="${left - 8}" y="${py(v) + 4}" text-anchor="end">${words}</text>`).join('')}
<path class="axis" d="M${left} ${high - bottom}H${wide - right}${xTicks.map(tick).map(([v]) => `M${px(v)} ${high - bottom}v5`).join('')}"/>
${xTicks.map(tick).map(([v, words]) => `<text x="${px(v)}" y="${high - bottom + 19}" text-anchor="middle">${words}</text>`).join('')}
<text x="${(left + wide - right) / 2}" y="${high - 3}" text-anchor="middle">${letter(xName)}</text>
<text x="0" y="${top - 14}">${letter(yName)}</text>
${draw(px, py, { bottom: high - bottom, right: wide - right, left, top })}
</svg>`;
};

const line = (points, px, py) => `M${points.map(([a, b]) => `${px(a)} ${py(b)}`).join('L')}`;
const band = (points, px, py) => `${line(points, px, py)}Z`;
const dots = (points, px, py, r = 3.4) => `<g class="dots">${points.map(([a, b]) => `<circle cx="${px(a)}" cy="${py(b)}" r="${r}"/>`).join('')}</g>`;
const bars = (points, px, py) => points.map(([a, b, e]) => `M${px(a)} ${py(b - e)}V${py(b + e)}`).join('');
const twice = (points) => [...points, ...points.map(([a, ...rest]) => [a + 1, ...rest])];

const SHAPES = {
    circle: 'M-4 0a4 4 0 1 0 8 0a4 4 0 1 0-8 0z',
    square: 'M-3.7-3.7h7.4v7.4h-7.4z',
    triangle: 'M0-4.8 4.6 3.6h-9.2z',
    diamond: 'M0-5.2 5.2 0 0 5.2-5.2 0z',
};
const shapes = (points, shape, px, py) => points.map(([a, b]) => `<path transform="translate(${px(a)} ${py(b)})" d="${SHAPES[shape]}"/>`).join('');

// What each mark or line is, above the part.
const key = (entries) => `<ul class="star-key">${entries.map(([mark, words]) => `<li><svg viewBox="-13 -7 26 14" width="26" height="14" aria-hidden="true">${mark}</svg>${words.replace(/\*(\w+)\*/g, '<i class="letter">$1</i>')}</li>`).join('')}</ul>`;
// The same inside a part, where the plot has room, a row for each.
const inside = (entries, x, y, step = 16) => entries.map(([mark, words, dx = 0], i) => `<g transform="translate(${x + dx} ${y + (dx ? 0 : i * step)})">${mark}<text x="18" y="4">${letter(words)}</text></g>`).join('');
const panel = (title, drawing, marks = '') => `<div class="star-panel">\n<p class="star-title">${title.replace(/\*(\w+)\*/g, '<i class="letter">$1</i>')}</p>\n${marks}${drawing}\n</div>`;
const both = (draw) => `<div class="star-wide">${draw(712)}</div><div class="star-narrow">${draw(344)}</div>`;
const figure = (n, html, caption, columns) => `<figure class="star" id="figure-${n}">\n<div class="star-panels${columns ? ' two' : ''}">\n${html}\n</div>\n<figcaption class="caption">Figure ${n}. ${caption}</figcaption>\n</figure>`;

// Figure 1. The highest power in each step along the bottom, so no peak is lost.
const power = ({ power: { low, high, peak, gaia, tess } }, caption) => {
    const chart = (values, y, yTicks, yName, label) => (wide) =>
        part({
            wide, high: wide > 400 ? 190 : 176, x: [low, high], y, yTicks, yName, label, xTicks: [5, 10, 15, 20], xName: 'Frequency (cycles per day)',
            draw: (px, py) => {
                // A phone has room for half as many steps.
                const step = wide > 400 ? 1 : 2;
                const tops = values.filter((_, i) => i % step === 0).map((_, i) => Math.max(...values.slice(i * step, i * step + step)));
                const at = (i) => round(px(low) + ((px(high) - px(low)) * i) / tops.length);
                const top = py(Math.max(...values));
                return `<path class="spectrum" d="M${px(low)} ${py(0)}${tops.map((v, i) => `V${py(v)}H${at(i + 1)}`).join('')}V${py(0)}Z"/>
<path class="peak" d="M${px(peak)} ${top - 3}l-5-8.5h10z"/><text class="ink" x="${px(peak) + 11}" y="${top - 3}">${peak}</text>`;
            },
        });
    return figure(1, [
        panel('(a) Gaia DR4 *G*', both(chart(gaia, [0, 1.05], [0, [0.5, '0.5'], [1, '1']], 'Power', 'Power at each frequency in the Gaia data, with one tall peak at 13.6676 cycles per day'))),
        panel('(b) TESS, six sectors', both(chart(tess, [0, 30], [0, 10, 20, 30], 'Power (thousandths)', 'Power at each frequency in the TESS data, with one tall peak at the same 13.6676 cycles per day'))),
    ].join('\n'), caption);
};

// Figure 2. Three folded light curves, brighter upward, and the size of the
// change in each filter.
const phases = { x: [0, 2], xTicks: [0, [0.5, '0.5'], 1, [1.5, '1.5'], 2], xName: 'Orbital phase' };
const wave = (mean, size, px, py) => line(Array.from({ length: 81 }, (_, i) => [i / 40, mean + size * Math.cos((2 * Math.PI * i) / 40)]), px, py);
const FILTERS = { g: 'circle', r: 'square', i: 'triangle', z: 'diamond' };
const folded = ({ gaia, tess, decam, amplitude }, caption) => {
    const points = twice(gaia.points);
    const bins = twice(tess.points);
    const model = amplitude.curve;
    // Where the name of each filter goes beside its point.
    const names = { g: ['*g*', -9, -6, 'end'], r: ['*r*', -9, -7, 'end'], i: ['*i*', -9, -10, 'end'], z: ['*z*', 9, 15], Y: ['*Y*', 9, 14], BP: ['*G*_{BP}', 9, 18], G: ['*G*', 9, 14], RP: ['*G*_{RP}', 10, 21] };
    return figure(2, [
        panel('(a) Gaia DR4, 94 visits', part({
            ...phases, y: [18.49, 17.98], yTicks: [[18, '18.0'], [18.1, '18.1'], [18.2, '18.2'], [18.3, '18.3'], [18.4, '18.4']], yName: '*G* (mag)',
            label: 'Brightness from Gaia over two orbits, with one maximum and one minimum per orbit',
            draw: (px, py) => `<path class="error" d="${bars(points, px, py)}"/><path class="wave" d="${wave(gaia.mean, gaia.wave, px, py)}"/>${dots(points, px, py, 2.4)}`,
        })),
        panel('(b) TESS, 31,551 exposures in 20 bins', part({
            ...phases, y: [130, -130], yTicks: [-100, -50, 0, 50, 100], yName: 'Δ*T* (mmag)',
            label: 'Brightness from TESS over two orbits, with the same single maximum and minimum per orbit',
            draw: (px, py) => `<path class="error" d="${bars(bins, px, py)}"/><path class="wave" d="${wave(0, tess.wave, px, py)}"/>${dots(bins, px, py)}`,
        })),
        panel('(c) DECam, 32 exposures', part({
            ...phases, y: [215, -170], yTicks: [-150, -100, -50, 0, 50, 100, 150], yName: 'Δ*m* (mmag)',
            label: 'Brightness from DECam over two orbits in four filters, with a change that grows from g to r, i and z',
            draw: (px, py) => Object.entries(FILTERS).map(([band_, shape]) => {
                const seen = twice(decam[band_].points);
                return `<g class="filter-${band_}"><path class="error" d="${bars(seen, px, py)}"/><path class="wave" d="${wave(0, decam[band_].wave, px, py)}"/>${shapes(seen, shape, px, py)}</g>`;
            }).join('\n') + inside(Object.entries(FILTERS).map(([band_, shape], i) => [`<g class="filter-${band_}"><path d="${SHAPES[shape]}"/></g>`, `*${band_}*`, i * 52]), 112, py(188)),
        })),
        panel('(d) Amplitude by wavelength', part({
            x: [430, 1060], y: [0, 200], xTicks: [500, 600, 700, 800, 900, 1000], yTicks: [0, 50, 100, 150, 200], xName: 'Wavelength (nm)', yName: 'Semi-amplitude (mmag)',
            label: 'The size of the brightness change in eight filters, which rises with wavelength as the model does',
            draw: (px, py) => {
                const middle = model.map(([nm, value]) => [nm, value]);
                const range = [...model.map(([nm, , low]) => [nm, low]), ...model.map(([nm, , , high]) => [nm, high]).reverse()];
                const of = (by) => amplitude.points.filter((p) => p.by === by).map((p) => [p.nm, p.mmag, p.error]);
                return `<path class="band-warm" d="${band(range, px, py)}"/><path class="wave" d="${line(middle, px, py)}"/>
<path class="each" d="${amplitude.points.map((p) => `M${px(p.nm) - 8} ${py(p.model)}h16`).join('')}"/>
<path class="error" d="${bars(of('DECam'), px, py)}"/>${dots(of('DECam'), px, py)}
<g class="gaia"><path class="error" d="${bars(of('Gaia'), px, py)}"/>${shapes(of('Gaia'), 'square', px, py)}</g>
${amplitude.points.map((p) => { const [name, dx, dy, anchor = 'start'] = names[p.band]; return `<text class="ink" x="${px(p.nm) + dx}" y="${py(p.mmag) + dy}" text-anchor="${anchor}">${letter(name)}</text>`; }).join('')}
${inside([
    ['<g class="dots"><circle r="3.4"/></g>', 'DECam'],
    [`<g class="gaia"><path d="${SHAPES.square}"/></g>`, 'Gaia'],
    ['<path class="wave" d="M-11 0H11"/>', 'Irradiated companion model'],
    ['<path class="each" d="M-8 0H8"/>', 'Model in each filter'],
], px(690), py(66))}`;
            },
        })),
    ].join('\n'), caption, true);
};

// Figure 3. The light at each wavelength, and the same divided by the light
// of the white dwarf alone.
const spectrum = ({ sed: { flux, ratio } }, caption) => {
    const waves = { x: [0.13, 5.5], log: 'xy', xTicks: [[0.2, '0.2'], [0.5, '0.5'], 1, 2, 5], xName: 'Wavelength (µm)' };
    const names = { FUV: ['FUV', 0, 21, 'middle'], NUV: ['NUV', 2, -12], g: ['*g*', 0, -12, 'middle'], r: ['*r*', 0, -12, 'middle'], i: ['*i*', 0, -12, 'middle'], z: ['*z*', -2, -12, 'middle'], Y: ['*Y*', 2, -13, 'middle'], J: ['*J*', 5, -12, 'middle'], Ks: ['*K*_{s}', 2, -13, 'middle'], W1: ['*W*1', 2, -13, 'middle'], W2: ['*W*2', 0, -14, 'middle'] };
    const seen = (points, px, py) => `<path class="error dark" d="${points.map(([, a, , low, high]) => `M${px(a)} ${py(low)}V${py(high)}`).join('')}"/>${points.map(([, a, b]) => `<circle class="open" cx="${px(a)}" cy="${py(b)}" r="3.9"/>`).join('')}`;
    return figure(3, [
        panel('Light at each wavelength', both((wide) => part({
            ...waves, wide, high: wide > 400 ? 380 : 330, y: [0.0022, 1.3], yTicks: [[0.01, '0.01'], [0.1, '0.1'], [1, '1']], yName: 'Flux density (mJy)',
            label: 'Brightness from ultraviolet to infrared, where the white dwarf fades with wavelength and the cooler companion adds more and more of the light',
            draw: (px, py) => `<path class="band-warm" d="${band(flux.companion_band, px, py)}"/><path class="band-gray" d="${band(flux.band, px, py)}"/>
<path class="star-line" d="${line(flux.star, px, py)}"/><path class="wave dashed" d="${line(flux.companion, px, py)}"/><path class="sum" d="${line(flux.sum, px, py)}"/>
${seen(flux.points, px, py)}
${flux.points.map(([n, a, b]) => { const [name, dx, dy, anchor = 'start'] = names[n]; return `<text class="ink" x="${px(a) + dx}" y="${py(b) + dy}" text-anchor="${anchor}">${letter(name)}</text>`; }).join('')}`,
        })), key([
            ['<path class="star-line" d="M-12 0H12"/>', 'White dwarf model'],
            ['<path class="wave dashed" d="M-12 0H12"/>', 'Companion'],
            ['<path class="sum" d="M-12 0H12"/>', 'Sum'],
            ['<path class="error dark" d="M0-7V7"/><circle class="open" r="3.9"/>', 'Photometry'],
        ])),
        panel('Divided by the white dwarf', both((wide) => part({
            ...waves, wide, high: wide > 400 ? 190 : 176, y: [0.7, 13], yTicks: [1, 2, 5, 10], yName: 'Flux ratio',
            label: 'The same brightness divided by the white dwarf model, which stays near 1 in the ultraviolet and rises above 5 in the infrared',
            draw: (px, py) => `<path class="band-gray" d="${band(ratio.band, px, py)}"/><path class="star-line" d="${line(ratio.star, px, py)}"/><path class="sum" d="${line(ratio.sum, px, py)}"/>${seen(ratio.points, px, py)}`,
        }))),
    ].join('\n'), caption);
};

// The styles of the figures, which only a page that has them carries.
const styles = `      /* A paper with numbered parts under its headings, and tables of
         measurements that take the whole width. */
      section > h3 {
        margin-top: 2rem;
      }
      section > h3 + p {
        margin-top: 0.5rem;
      }
      .table table {
        width: 100%;
        table-layout: auto;
      }
      .table th,
      .table td,
      .table th:not(:first-child),
      .table td:not(:first-child) {
        padding-right: 0.9rem;
        text-align: left;
      }
      .caption[id^='table'] {
        margin-top: 1.75rem;
      }
      .caption[id^='table'] + .table {
        margin-top: 0.4rem;
      }
      sup {
        font-size: 0.7em;
        line-height: 0;
      }
      /* The two ends of an uneven error, one over the other. */
      .range {
        display: inline-flex;
        flex-direction: column;
        margin-left: 0.15em;
        font-size: 0.68em;
        line-height: 1.05;
        vertical-align: middle;
      }
      /* The figures drawn by scripts/star-figures.js, on the site's darker
         cream like the summary. */
      .star {
        margin-top: 1.75rem;
      }
      .star-panels {
        display: grid;
        gap: 1.6rem 1.5rem;
        padding: 1.1rem 1.25rem 1.2rem;
        border-radius: 3px;
        background: var(--raised);
      }
      .star-panels.two {
        grid-template-columns: repeat(2, minmax(0, 1fr));
      }
      .star-panel {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .star .star-title {
        margin: 0 0 0.45rem;
        font-size: 1rem;
      }
      .star .star-key {
        display: flex;
        flex-wrap: wrap;
        gap: 0 1.1rem;
        margin: 0 0 0.5rem;
        padding: 0;
        list-style: none;
        font-size: 0.875rem;
        color: var(--ink-soft);
      }
      .star .star-key li {
        display: flex;
        align-items: center;
        gap: 0.35rem;
        margin: 0;
      }
      .star svg {
        display: block;
        overflow: visible;
        fill: var(--ink-soft);
        font-size: 12.5px;
      }
      .star-panel > svg,
      .star-panel > div > svg {
        width: 100%;
        height: auto;
        margin-top: auto;
      }
      .star .letter {
        font: italic 1.13em KaTeX_Math, 'Times New Roman', serif;
      }
      .star .upright {
        font: 1.13em KaTeX_Main, 'Times New Roman', serif;
      }
      .star .sub {
        font-size: 0.75em;
      }
      .star .ink {
        fill: var(--ink);
      }
      .star .grid-line {
        stroke: #d3cbb4;
      }
      .star .axis {
        fill: none;
        stroke: var(--edge);
      }
      .star .spectrum {
        fill: #4a463c;
      }
      .star .peak {
        fill: var(--accent-bright);
      }
      .star .wave,
      .star .star-line,
      .star .sum,
      .star .each {
        fill: none;
        stroke: var(--accent-bright);
        stroke-width: 2;
        stroke-linejoin: round;
      }
      .star .star-line {
        stroke: var(--accent);
      }
      .star .sum {
        stroke: var(--ink);
        stroke-width: 1.6;
      }
      .star .each {
        stroke-width: 3;
      }
      .star .dashed {
        stroke-dasharray: 6 4;
      }
      .star .dots {
        fill: var(--ink);
      }
      .star .error {
        stroke: var(--ink-soft);
      }
      .star .dark {
        stroke: var(--ink);
      }
      .star .open {
        fill: var(--raised);
        stroke: var(--ink);
        stroke-width: 1.5;
      }
      .star .band-warm {
        fill: var(--accent-bright);
        opacity: 0.18;
      }
      .star .band-gray {
        fill: #62594d;
        opacity: 0.2;
      }
      .filter-g {
        --filter: #2a8a5c;
      }
      .filter-r {
        --filter: var(--accent-bright);
      }
      .filter-i {
        --filter: #7a3aa8;
      }
      .filter-z {
        --filter: #222222;
      }
      .gaia {
        --filter: var(--accent);
      }
      [class^='filter-'],
      .gaia {
        fill: var(--filter);
      }
      .star [class^='filter-'] :is(.wave, .error),
      .star .gaia .error {
        stroke: var(--filter);
        stroke-width: 1.5;
      }
      .star-narrow {
        display: none;
      }
      @media (max-width: 600px) {
        .table table {
          font-size: 0.9375rem;
        }
        .table th,
        .table td {
          padding-right: 0.5rem;
        }
        .table th:last-child,
        .table td:last-child {
          padding-right: 0;
        }
        .star svg {
          font-size: 13.5px;
        }
        .star-panels {
          padding: 1rem 0.9rem;
        }
        .star-panels.two {
          grid-template-columns: minmax(0, 1fr);
        }
        .star-wide {
          display: none;
        }
        .star-narrow {
          display: block;
        }
      }
`;

module.exports = { drawings: { power, folded, sed: spectrum }, styles };

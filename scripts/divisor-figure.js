// Draws the figure in the Merca paper: how many divisors 8(p²n + β) + r has,
// with a row for each n, a column for each β from 0 to p² - 1, and a tab for
// each r. Multiples of 4 are shaded, and a column is outlined when β is in the
// paper's set B(r, p). Every number is worked out here at build time.
const { tex } = require('./article-math');

const divisors = (n) => {
    let count = 0;
    for (let d = 1; d <= n; d += 1) if (n % d === 0) count += 1;
    return count;
};

// Whether β is in B(r, p), by Lemma 2 of the paper.
const member = (r, p, beta) => {
    const value = 8 * beta + r;
    if (value % p || value % (p * p) === 0) return false;
    const m = value / p;
    const square = Array.from({ length: p }, (_, s) => (s * s) % p).includes(m % p);
    return !(m % 8 === 1 && square);
};

const panel = (r, p, rows, shown) => {
    const betas = Array.from({ length: p * p }, (_, beta) => beta);
    const inside = betas.map((beta) => member(r, p, beta));
    const counts = Array.from({ length: rows }, (_, n) => betas.map((beta) => divisors(8 * (p * p * n + beta) + r)));
    // The rows shown have to agree with the lemma: a column is all multiples
    // of 4 when it is outlined and has some other number when it is not.
    betas.forEach((beta) => {
        const all = counts.every((row) => row[beta] % 4 === 0);
        if (all !== inside[beta]) throw new Error(`The figure's rows do not settle r = ${r}, p = ${p}, column ${beta}`);
    });
    return `<div class="demo-panel" id="demo-r${r}" role="tabpanel" aria-labelledby="demo-tab-r${r}"${shown ? '' : ' hidden'}>
  <table class="grid">
    <colgroup><col />${inside.map((yes) => (yes ? '<col class="in" />' : '<col />')).join('')}</colgroup>
    <thead><tr><td>${tex('n\\backslash\\beta')}</td>${betas.map((beta) => `<th scope="col">${beta}</th>`).join('')}</tr></thead>
    <tbody>
${counts.map((row, n) => `      <tr><th scope="row">${n}</th>${row.map((c) => (c % 4 ? `<td>${c}</td>` : `<td class="four">${c}</td>`)).join('')}</tr>`).join('\n')}
    </tbody>
  </table>
</div>`;
};

const divisorFigure = (p, rows) => {
    const rs = [1, 3, 5, 7];
    return `<figure class="demo" id="figure-1">
<div class="demo-tabs" role="tablist" aria-label="Values of r">
${rs
    .map(
        (r, i) =>
            `  <button type="button" role="tab" id="demo-tab-r${r}" aria-controls="demo-r${r}" aria-label="r = ${r}" aria-selected="${i === 0}"${i === 0 ? '' : ' tabindex="-1"'}>${tex(`r=${r}`)}</button>`
    )
    .join('\n')}
</div>
${rs.map((r, i) => panel(r, p, rows, i === 0)).join('\n')}
<figcaption class="caption">Figure 1. The number of divisors of ${tex(`8(${p * p}n+\\beta)+r`)}, with the multiples of 4 shaded. The outlined columns are the elements of ${tex(`B_{r,${p}}`)}, where the whole column is shaded.</figcaption>
</figure>`;
};

module.exports = { divisorFigure };

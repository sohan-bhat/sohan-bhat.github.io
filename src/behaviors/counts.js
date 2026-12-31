// How often the paper was viewed and downloaded on Zenodo, the same two
// numbers the paper's page there shows (src/components/PaperCounts.js). The
// visitor's browser reads both once this page has loaded, and again when the
// visitor comes back to the tab. The page never shows a smaller number than
// before, and keeps the numbers it has where the network blocks Zenodo and at
// times when Zenodo does not answer.
//
// Zenodo can take ten seconds. So the browser remembers its last answer, and
// the next page starts with that and not with the older numbers in the page.
//
// The address read is the list of the paper's versions. Zenodo counts every
// read of the record as a view and does not count a read of the list, so the
// counter never adds a view.
const asText = (number) => number.toLocaleString('en-US');

const NAME = 'paper-counts';
const remember = (counts) => {
    try {
        localStorage.setItem(NAME, counts.join(' '));
    } catch {
        // The visitor's browser keeps nothing, so each page starts anew.
    }
};
const remembered = () => {
    try {
        return localStorage.getItem(NAME).split(' ').map(Number);
    } catch {
        return [];
    }
};

// The digits that changed roll to the new ones. On a phone the numbers are on
// the first screen, where half digits in the middle of a roll look broken, so
// there the new number simply takes the place of the old one.
const STILL = '(max-width: 600px), (prefers-reduced-motion: reduce)';
const digitsOf = (now, before) => {
    const digits = asText(now);
    const old = asText(before).padStart(digits.length);
    return [...digits].map((digit, i) => {
        if (digit === old[i]) return digit;
        const rolling = document.createElement('span');
        const next = document.createElement('span');
        rolling.className = 'tally-digit';
        rolling.dataset.old = old[i];
        next.textContent = digit;
        rolling.append(next);
        return rolling;
    });
};

export function countReads() {
    const link = document.querySelector('.tally-counts');
    if (!link) return;
    const versions = `https://zenodo.org/api/records/${link.href.split('/').pop()}/versions`;
    const [views, downloads] = [...link.querySelectorAll('.tally-number')].map((box) => ({ box, shown: Number(box.textContent.replace(/\D/g, '')) }));
    const settle = () => [views, downloads].forEach(({ box, shown }) => (box.textContent = asText(shown)));

    const last = remembered();
    [views, downloads].forEach((count, i) => (count.shown = Math.max(count.shown, last[i] || 0)));
    settle();

    const show = (count, read) => {
        if (!(read > count.shown)) return;
        count.box.replaceChildren(...digitsOf(read, count.shown));
        count.shown = read;
    };
    const read = async () => {
        if (document.readyState !== 'complete' || document.visibilityState !== 'visible') return;
        try {
            const answer = await fetch(versions, { credentials: 'omit' });
            const { stats } = (await answer.json()).hits.hits[0];
            show(views, stats.unique_views);
            show(downloads, stats.unique_downloads);
            remember([stats.unique_views, stats.unique_downloads]);
            if (window.matchMedia(STILL).matches) settle();
        } catch {
            // No answer from Zenodo, so the numbers on the page stay.
        }
    };
    link.addEventListener('animationend', settle);
    window.addEventListener('load', read);
    document.addEventListener('visibilitychange', read);
    read();
}

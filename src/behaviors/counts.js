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

export function countReads() {
    const link = document.querySelector('.tally-counts');
    if (!link) return;
    const versions = `https://zenodo.org/api/records/${link.href.split('/').pop()}/versions`;
    const [views, downloads] = [...link.querySelectorAll('.tally-number')].map((box) => ({ box, shown: Number(box.textContent.replace(/\D/g, '')) }));
    const show = (count, read) => {
        if (!(read > count.shown)) return;
        count.box.textContent = asText(read);
        count.shown = read;
    };
    const last = remembered();
    show(views, last[0]);
    show(downloads, last[1]);

    const read = async () => {
        if (document.readyState !== 'complete' || document.visibilityState !== 'visible') return;
        try {
            const answer = await fetch(versions, { credentials: 'omit' });
            const { stats } = (await answer.json()).hits.hits[0];
            show(views, stats.unique_views);
            show(downloads, stats.unique_downloads);
            remember([stats.unique_views, stats.unique_downloads]);
        } catch {
            // No answer from Zenodo, so the numbers on the page stay.
        }
    };
    window.addEventListener('load', read);
    document.addEventListener('visibilitychange', read);
    read();
}

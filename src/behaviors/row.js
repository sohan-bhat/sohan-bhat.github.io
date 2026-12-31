// The links on a phone, one row that slides sideways under a finger. A
// chevron shows at a side while links are off the screen there, and a tap on
// the chevron slides the row that way. The link to the page being shown may
// start out of view, so the row is slid until that link shows whole.
//
// The row is measured by an observer, which runs once the browser has laid
// the page out by itself, so the script never makes the browser lay it out
// early. The observer runs again when the font arrives and the links change
// size, and the row is then put right, unless a finger has moved the row.
//
// scripts/build-research.js copies this function into each article as it
// is written here, so it imports nothing.
export function slideRow() {
    const row = document.querySelector('.toolbar-row');
    const links = row.querySelector('.toolbar-links');
    let put = 0;

    const read = () => {
        const end = links.scrollWidth - links.clientWidth;
        row.classList.toggle('more-left', links.scrollLeft > 8);
        row.classList.toggle('more-right', links.scrollLeft < end - 8);
    };
    const place = () => {
        const link = links.querySelector('[aria-current]');
        if (!link || links.scrollLeft !== put) return;
        links.scrollLeft += link.getBoundingClientRect().right - (links.getBoundingClientRect().right - 56);
        put = links.scrollLeft;
    };
    const slide = (direction) => () => {
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        links.scrollBy({ left: direction * links.clientWidth * 0.6, behavior: smooth ? 'smooth' : 'auto' });
    };

    const sizes = new ResizeObserver(() => {
        place();
        read();
    });
    for (const part of [links, ...links.children]) sizes.observe(part);
    links.addEventListener('scroll', read, { passive: true });
    row.querySelector('.left').addEventListener('click', slide(-1));
    row.querySelector('.right').addEventListener('click', slide(1));
}

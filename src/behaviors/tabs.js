// The tabs at the top of a page (src/components/PageHead.js), a row with one
// orange mark that slides to the open tab. On a phone the row slides sideways
// too, so the open tab stays in view. A tab is a link to a part of the page,
// or a button that lists one kind of project.

// The mark stands under the open tab from the start and slides only when
// another tab is opened, which is what the class `moved` is for.
const openTab = (row) => row.querySelector("[aria-current], [aria-pressed='true']");

const place = (row) => {
    const tab = openTab(row);
    row.querySelector('.page-tab-mark').style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;
    return tab;
};

const open = (row, tab) => {
    if (tab === openTab(row)) return;
    const [state, on, off] = tab.matches('a') ? ['aria-current', 'location', null] : ['aria-pressed', 'true', 'false'];
    for (const other of row.querySelectorAll('.page-tab')) {
        const value = other === tab ? on : off;
        if (value) other.setAttribute(state, value);
        else other.removeAttribute(state);
    }
    row.classList.add('moved');
    place(row);
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
};

// The part being read is the one that crosses a line a quarter of the way
// down the screen, and its tab is the open one. On the way to a clicked tab
// the parts passed are not marked, so the mark slides once, straight to that
// tab.
const followParts = (row) => {
    const tabs = [...row.querySelectorAll('a')];
    let read = tabs[0];
    let going = null;
    let clicked = 0;

    const arrive = () => {
        clearTimeout(going);
        going = null;
        open(row, read);
    };
    const seen = new IntersectionObserver(
        (entries) => {
            const entry = entries.find((e) => e.isIntersecting);
            if (!entry) return;
            read = tabs.find((tab) => tab.hash === `#${entry.target.id}`);
            if (!going) open(row, read);
        },
        { rootMargin: '-25% 0px -75% 0px' }
    );
    tabs.forEach((tab) => seen.observe(document.getElementById(tab.hash.slice(1))));

    // An earlier scroll that the click cut short ends just after it.
    document.addEventListener('scrollend', () => {
        if (going && Date.now() - clicked >= 100) arrive();
    });
    // The timer is for a browser with no scrollend event, and for a tab whose
    // part is already in place.
    row.addEventListener('click', ({ target }) => {
        const tab = target.closest('a');
        if (!tab) return;
        clearTimeout(going);
        clicked = Date.now();
        going = setTimeout(arrive, 1500);
        open(row, tab);
    });
};

// The Projects page. The projects of another kind are taken out of the page,
// and so is a year with none left. The first tab lists every project. A video
// in a tile that goes is over, so the tile comes back with its picture.
const sortProjects = (row) => {
    const timeline = document.querySelector('.timeline');
    const years = [...timeline.children].map((year) => {
        const list = year.querySelector('.tiles');
        return { year, list, tiles: [...list.children] };
    });
    row.addEventListener('click', ({ target }) => {
        const tab = target.closest('button');
        if (!tab) return;
        open(row, tab);
        const kind = tab.dataset.kind;
        const shown = years.filter(({ list, tiles }) => {
            const fits = tiles.filter((tile) => !kind || tile.dataset.kinds.split(' ').includes(kind));
            for (const video of list.querySelectorAll('video')) {
                if (!fits.includes(video.closest('.tile'))) video.dispatchEvent(new Event('ended'));
            }
            list.replaceChildren(...fits);
            return fits.length;
        });
        timeline.replaceChildren(...shown.map(({ year }) => year));
    });
};

export function openTabs() {
    const row = document.querySelector('.page-tabs');
    if (!row) return;
    // A tab changes its width when the page gets its fonts.
    const resized = new ResizeObserver(() => place(row));
    [row, ...row.querySelectorAll('.page-tab')].forEach((box) => resized.observe(box));
    if (row.querySelector('a')) followParts(row);
    else sortProjects(row);
}

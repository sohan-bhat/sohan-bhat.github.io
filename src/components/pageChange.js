// Going to another page of the site, the old page dissolves into the next one,
// so the screen is never empty. The next page settles in one piece, 12px up
// when it is further along in the order of the links and 12px down when it is
// further back. What both pages have stays on the screen. My name glides
// between the intro and the corner, the links stay, the orange mark slides to
// the page being opened, and a heading that opens a page of its own, such as
// Projects beside "View all projects", moves to the top of that page.
//
// The browser takes a picture of each page and changes one into the other, a
// view transition. How long each picture takes is in src/styles/PageChange.css,
// and this script finds what the two pages share. A browser with no view
// transitions, and a visitor who asked for less motion, simply gets the next
// page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the two pages are matched before the next one is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    const root = document.documentElement;
    const pageHeading = () => document.querySelector('h1:not(.title)');
    const wordsOf = (box) => box.textContent.replace(/\s+/g, ' ').trim();
    const isOnScreen = (box) => {
        const { top, bottom, height } = box.getBoundingClientRect();
        return height > 0 && bottom > 0 && top < innerHeight;
    };

    // Where the words of a heading start and how tall they are. A heading on
    // two lines has no such place, since the words would break somewhere else
    // at another size and jump.
    const lineOf = (heading) => {
        const range = document.createRange();
        range.selectNodeContents(heading);
        const [first, ...others] = range.getClientRects();
        return first && others.every(({ top }) => top < first.bottom) ? first : null;
    };

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // Names headings for the change. My name and the links have a name from the
    // stylesheet, except where the page is scrolled past them, or they would fly
    // in from above the screen. All of this is undone after the change, because
    // the browser may keep the page for Back.
    const share = ({ finished }, headings) => {
        const boxes = [...document.querySelectorAll('.title, .toolbar-home, .toolbar-row, .toolbar-links')].filter((box) => !isOnScreen(box));
        boxes.forEach((box) => box.style.setProperty('view-transition-name', 'none'));
        for (const [name, heading] of Object.entries(headings)) {
            if (!heading || !isOnScreen(heading)) continue;
            heading.style.setProperty('view-transition-name', name);
            boxes.push(heading);
        }
        finished.then(() => boxes.forEach((box) => box.style.removeProperty('view-transition-name')));
    };

    // What the old page tells the next one: its path, the words of the heading
    // it shares and where they were. With storage blocked the next page learns
    // nothing, and the pages only dissolve.
    const tell = (page) => {
        try {
            sessionStorage.setItem('last-page', JSON.stringify(page));
        } catch {
            // The pages only dissolve.
        }
    };
    const told = () => {
        try {
            return JSON.parse(sessionStorage.getItem('last-page')) || {};
        } catch {
            return {};
        }
    };

    // A link on this site to a spot further down a page. The page is not shown
    // before the browser has read as far as the spot, or a slow line would show
    // the top of the page first and then jump.
    if (location.hash && document.referrer.startsWith(location.origin)) {
        const hold = document.createElement('link');
        document.head.append(Object.assign(hold, { rel: 'expect', href: location.hash, blocking: 'render' }));
    }

    // Leaving a page. The heading that may move is the one that was clicked, or
    // the one beside the button that was clicked, or else the heading of the
    // page, which on the way back returns to where it came from.
    let clicked = null;
    const remember = ({ target }) => {
        clicked = target.closest('main a');
    };
    addEventListener('click', remember, true);
    addEventListener('pageswap', ({ viewTransition, activation }) => {
        const link = activation && activation.entry.url !== clicked?.href ? null : clicked;
        const heading = link?.closest('h2') || link?.closest('.section-head')?.querySelector('h2') || pageHeading();
        const line = heading && isOnScreen(heading) && lineOf(heading);
        tell({ path: location.pathname, words: line && wordsOf(heading), line });
        if (viewTransition) share(viewTransition, { 'last-heading': pageHeading(), heading });
    });

    let shown = false;
    addEventListener('pagereveal', ({ viewTransition }) => {
        const again = shown;
        shown = true;
        if (!viewTransition) return;
        const { path, words, line: old } = told();

        // The page starts at the spot right away, so that the picture of the
        // page is not taken at the top. Back and forward open a page where the
        // visitor left off instead. Safari does not say how a page was opened,
        // but one kept from before has been shown already. The sections of an
        // article that are off the screen are left undrawn, and the scroll draws
        // the one with the spot only if the browser has measured the page first.
        const back = again || window.navigation?.activation?.navigationType === 'traverse';
        const spot = !back && document.getElementById(location.hash.slice(1));
        if (spot) {
            spot.getBoundingClientRect();
            spot.scrollIntoView({ behavior: 'instant' });
        }

        // A heading that is further than a quarter of the screen from where it
        // was would cross too much of the page, so it stays behind.
        const isNear = (line) => line && Math.abs(line.top - old.top) < innerHeight / 4;
        const heading = [...document.querySelectorAll('main h1, main h2')].find((box) => wordsOf(box) === words && isNear(lineOf(box)));
        share(viewTransition, heading ? { heading } : { 'next-heading': pageHeading() });

        // Which way the page settles, and how long the next heading waits, which
        // is longer where my name crosses the page.
        const forward = path && place(location.pathname) >= place(path);
        const settings = {
            '--page-from': heading || !path ? '0px' : forward ? '12px' : '-12px',
            '--wait': [path, location.pathname].includes('/') ? '0.11s' : '0.03s',
        };
        Object.entries(settings).forEach(([name, value]) => root.style.setProperty(name, value));
        viewTransition.finished.then(() => Object.keys(settings).forEach((name) => root.style.removeProperty(name)));

        // The browser would change the width and the height of a box on every
        // frame, which is slow. A scale gives the same picture. For the heading
        // it starts with the words exactly over the old ones.
        const glide = () => {
            for (const { effect } of document.getAnimations()) {
                const shared = effect.pseudoElement?.match(/^::view-transition-group\((name|heading)\)$/)?.[1];
                const [start, end] = shared ? effect.getKeyframes() : [];
                if (!start?.height || !end.height) continue;
                let transform = `${start.transform} scale(${parseFloat(start.height) / parseFloat(end.height)})`;
                if (shared === 'heading') {
                    const box = heading.getBoundingClientRect();
                    const line = lineOf(heading);
                    const scale = old.height / line.height;
                    const x = old.left - box.left - scale * (line.left - box.left);
                    const y = old.top - box.top - scale * (line.top - box.top);
                    transform = `translate(${x}px, ${y}px) ${end.transform} scale(${scale})`;
                }
                effect.setKeyframes([{ transform, easing: start.easing }, { transform: end.transform }]);
            }
        };
        viewTransition.ready.then(glide, () => {});
    });
}

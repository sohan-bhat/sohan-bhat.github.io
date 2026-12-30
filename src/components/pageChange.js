// Going to another page of the site, the old page dissolves into the next one,
// so the screen is never empty. The next page settles in one piece, 12px up
// when it is further along in the order of the links and 12px down when it is
// further back. What both pages have stays on the screen. My name glides
// between the intro and the corner, the links stay and the orange mark slides to
// the page being opened.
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
    const isOnScreen = (box) => {
        const { top, bottom, height } = box.getBoundingClientRect();
        return height > 0 && bottom > 0 && top < innerHeight;
    };

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // My name and the links have a name from the stylesheet, except where the
    // page is scrolled past them, or they would fly in from above the screen.
    // This is undone after the change, because the browser may keep the page for
    // Back.
    const share = ({ finished }) => {
        const boxes = [...document.querySelectorAll('.title, .toolbar-home, .toolbar-row, .toolbar-links')].filter((box) => !isOnScreen(box));
        boxes.forEach((box) => box.style.setProperty('view-transition-name', 'none'));
        finished.then(() => boxes.forEach((box) => box.style.removeProperty('view-transition-name')));
    };

    // The old page tells the next one its path. With storage blocked the next
    // page learns nothing, and the pages only dissolve.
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

    addEventListener('pageswap', ({ viewTransition }) => {
        tell({ path: location.pathname });
        if (viewTransition) share(viewTransition);
    });

    let shown = false;
    addEventListener('pagereveal', ({ viewTransition }) => {
        const again = shown;
        shown = true;
        if (!viewTransition) return;
        const { path } = told();
        share(viewTransition);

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

        // Which way the page settles, and how long the row of links on a phone
        // waits, which is longer where my name crosses the page.
        const forward = path && place(location.pathname) >= place(path);
        const settings = {
            '--page-from': !path ? '0px' : forward ? '12px' : '-12px',
            '--wait': [path, location.pathname].includes('/') ? '0.09s' : '0.03s',
        };
        Object.entries(settings).forEach(([name, value]) => root.style.setProperty(name, value));
        viewTransition.finished.then(() => Object.keys(settings).forEach((name) => root.style.removeProperty(name)));

        // The browser would change the width and the height of a box on every
        // frame, which is slow. A scale gives the same picture.
        const glide = () => {
            for (const { effect } of document.getAnimations()) {
                const [start, end] = effect.pseudoElement === '::view-transition-group(name)' ? effect.getKeyframes() : [];
                if (!start?.height || !end.height) continue;
                const transform = `${start.transform} scale(${parseFloat(start.height) / parseFloat(end.height)})`;
                effect.setKeyframes([{ transform, easing: start.easing }, { transform: end.transform }]);
            }
        };
        viewTransition.ready.then(glide, () => {});
    });
}

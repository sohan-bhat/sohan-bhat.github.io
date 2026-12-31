// Going to another page of the site looks like one fast scroll. The old page
// runs off the top of the screen and the next one comes up right behind it
// when the next page is further along in the order of the links. When that page
// is further back, both run down. src/styles/PageChange.css moves the two, and
// this tells it which way.
//
// The browser moves a picture of each page, a view transition, so no page is
// laid out or drawn again on the way. A browser with no view transitions, and
// a visitor who asked for less motion, simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the way has to be known before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    const page = document.documentElement;

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // My name and the bar are pictures of their own, which stay on the screen
    // from one page to the next. Where a page is scrolled past them they are
    // left out, or they would fly in from above the screen, and the orange mark
    // with them. This is undone after the change, because the browser may keep
    // the page for Back.
    const leaveOut = ({ finished }) => {
        const gone = [...document.querySelectorAll('.title, .toolbar, .toolbar-home, .toolbar-row, .toolbar-links')].filter((box) => {
            const { top, bottom, height } = box.getBoundingClientRect();
            return height > 0 && (bottom <= 0 || top >= innerHeight);
        });
        const names = ['view-transition-name', '--mark'];
        gone.forEach((box) => names.forEach((name) => box.style.setProperty(name, 'none')));
        finished.then(() => gone.forEach((box) => names.forEach((name) => box.style.removeProperty(name))));
    };

    // The browser would change the width and the height of these boxes on every
    // frame, which is slow. A scale gives my name the same picture, and the row
    // of links keeps its size.
    const glide = () => {
        for (const { effect } of document.getAnimations()) {
            const [, box] = effect.pseudoElement?.match(/group\((name|links)\)/) ?? [];
            if (!box) continue;
            const [from, to] = effect.getKeyframes();
            if (!from.width || !to.width) continue;
            const scale = box === 'name' ? [parseFloat(from.width) / parseFloat(to.width), parseFloat(from.height) / parseFloat(to.height)] : 1;
            effect.setKeyframes([{ transform: `${from.transform} scale(${scale})`, easing: from.easing }, { transform: to.transform }]);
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
        if (viewTransition) leaveOut(viewTransition);
    });

    let shown = false;
    addEventListener('pagereveal', ({ viewTransition }) => {
        const kept = shown;
        shown = true;
        if (!viewTransition) return;
        const { from, navigationType } = window.navigation?.activation ?? {};
        const before = from?.url || document.referrer;
        const here = location.pathname;
        const last = before ? new URL(before).pathname : here;
        page.style.setProperty('--way', place(here) < place(last) ? -1 : 1);

        // The page starts at the spot right away. The sections of an article that
        // are off the screen are left undrawn, at a height that is only a guess,
        // so the ones down to the spot are drawn first, or the page would jump a
        // moment later. Back and forward open a page where the visitor left off.
        // Safari does not say how a page was opened, but one kept from before has
        // been shown already.
        const back = kept || navigationType === 'traverse';
        const spot = !back && document.getElementById(location.hash.slice(1));
        if (spot) {
            for (const section of document.querySelectorAll('section')) {
                if (section.compareDocumentPosition(spot) & Node.DOCUMENT_POSITION_PRECEDING) break;
                section.style.contentVisibility = 'visible';
            }
            spot.scrollIntoView({ behavior: 'instant' });
        }

        // Nothing can be clicked in a picture, so a click ends the change and goes
        // to what is there on the page.
        const pass = ({ target, clientX, clientY }) => {
            if (target !== page) return;
            viewTransition.skipTransition();
            document.elementFromPoint(clientX, clientY)?.closest('a, button')?.click();
        };
        addEventListener('click', pass);
        viewTransition.finished.then(() => {
            removeEventListener('click', pass);
            page.style.removeProperty('--way');
        });

        leaveOut(viewTransition);
        viewTransition.ready.then(glide, () => {});
    });
}

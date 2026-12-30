// Going to another page of the site, the old page fades and the next one
// comes in part by part, from the top of the screen down. Each part slides
// 16px into place as it appears. It comes up from below when the next page is
// further along in the order of the links, and down from above when that page
// is further back. My name, the links and the orange mark beside the links are
// handled in src/styles/PageChange.css.
//
// The browser takes a picture of each page and changes one into the other,
// a view transition. The picture of the new page is live, so whatever moves
// in the page moves in the picture too. A browser with no view transitions,
// and a visitor who asked for less motion, simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the parts have to be hidden before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    // The parts on the screen. A list, a section, or a box that takes up two
    // thirds of the screen is more than one part, so what is in it comes in
    // instead. A box with a colour or words of its own stays whole, because
    // those would show too early. My name is left out, since it glides.
    const partsOf = (boxes) =>
        [...boxes].flatMap((box) => {
            const { display, backgroundColor } = getComputedStyle(box);
            if (display === 'contents') return partsOf(box.children);
            const { top, bottom, left, height } = box.getBoundingClientRect();
            if (!height || bottom < 0 || top > innerHeight || box.matches('.title')) return [];
            const large = height > innerHeight * 0.66 || box.matches('main, article, section, .container, ul, ol') || box.querySelector('.title');
            const whole = backgroundColor !== 'rgba(0, 0, 0, 0)' || [...box.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
            return large && !whole && box.children.length ? partsOf(box.children) : [{ box, top, left }];
        });

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // The browser would change the width and the height of my name's box on
    // every frame, which is slow. Its scale gives the same picture.
    const glide = () => {
        for (const { effect } of document.getAnimations()) {
            if (effect.pseudoElement !== '::view-transition-group(name)') continue;
            const [from, to] = effect.getKeyframes();
            if (!from.width || !to.width) continue;
            const scale = [parseFloat(from.width) / parseFloat(to.width), parseFloat(from.height) / parseFloat(to.height)];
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

    let shown = false;
    addEventListener('pagereveal', ({ viewTransition }) => {
        const kept = shown;
        shown = true;
        if (!viewTransition) return;
        const { from, navigationType } = window.navigation?.activation ?? {};
        const before = from?.url || document.referrer;
        const here = location.pathname;
        const last = before ? new URL(before).pathname : here;
        const home = here === '/';

        // Back and forward open a page where the visitor left off. Safari does
        // not say how a page was opened, but one kept from before has been
        // shown already.
        const back = kept || navigationType === 'traverse';

        // The page starts at the spot right away, since the browser would scroll
        // there after the parts are picked. The sections of an article that are
        // off the screen are left undrawn, and the scroll draws the one with the
        // spot only if the browser has measured the page first.
        const spot = !back && document.getElementById(location.hash.slice(1));
        if (spot) {
            spot.getBoundingClientRect();
            spot.scrollIntoView({ behavior: 'instant' });
        }

        // In milliseconds. The old page takes 100 to fade, and on the way home
        // my name sets off 60 later (PageChange.css), so the rest does too. The
        // bottom of the screen starts 180 after the top, and the right edge 50
        // after the left.
        const enter = ({ box, top, left }, slide) => {
            const wait = (home ? 150 : 90) + (180 * Math.max(0, top)) / innerHeight + (50 * Math.max(0, left)) / innerWidth;
            const easing = 'cubic-bezier(0.23, 1, 0.32, 1)';
            box.animate(
                [
                    { opacity: 0, transform: `translateY(${slide}px)`, easing },
                    { opacity: 1, offset: 0.6, easing },
                    { opacity: 1, transform: 'none' },
                ],
                { duration: 440, delay: wait, fill: 'backwards' }
            );
        };

        // The browser scrolls to a spot, or to where a page was left, once more
        // while the page loads, and would land up to 16px off if the parts were
        // still sliding, so there the parts only fade in.
        const slide = back || spot ? 0 : place(here) < place(last) ? -16 : 16;

        // On a slow line the page can be shown before the browser has read past
        // the bottom of the screen. The page then fades in as one part, so that
        // whatever is read later is in that part too (PageChange.css).
        const lowest = [...document.querySelectorAll('main p')].pop();
        const unread =
            document.readyState === 'loading' &&
            !document.querySelector('footer') &&
            !(lowest?.getBoundingClientRect().top > innerHeight * 1.5);
        document.documentElement.classList.toggle('unread', unread);
        if (!unread) partsOf(document.querySelectorAll('main, footer')).forEach((part) => enter(part, slide));

        // On a phone my name sits in front of the row of links on every page
        // but the home page, so the row has moved and fades in where it is now.
        if (innerWidth <= 600 && (home || last === '/')) {
            partsOf(document.querySelectorAll('.toolbar-row')).forEach((part) => enter(part, 0));
        }

        viewTransition.ready.then(glide, () => {});
    });
}

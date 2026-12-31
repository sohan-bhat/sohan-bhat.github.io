// Going to another page of the site sweeps sideways, as if the pages stood in
// a row in the order of the links. To a page further along, the old page fades
// off to the left and the parts of the next one slide in from the right. To a
// page further back all of it goes the other way, also with the Back button.
// My name and the orange mark beside the links are handled in
// src/styles/PageChange.css.
//
// Every part has an animation that starts with the change and ends with it,
// and waits for its turn inside that. The browser then draws each part once,
// moves the drawings on the graphics chip, and gives all of them up in one
// frame when nothing moves any more. With animations that end one by one, it
// drew the page again each time one ended, and the rest stuttered.
//
// The browser lays a picture of the old page over the next one, a view
// transition. It would make a picture of the next page too, but that one has
// to be put together again on every frame and nothing in it can be clicked,
// so the next page is shown as it is. A browser with no view transitions, and
// a visitor who asked for less motion, simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the parts have to be hidden before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    // The parts on the screen. A list, a section, or a box that takes up two
    // thirds of the screen is more than one part, so what is in it comes in
    // instead, and so does a line drawn beside it. A box with a colour or words
    // of its own stays whole, because those would show too early. My name is
    // left out, since it glides. `met` holds the boxes from an earlier look,
    // and those that were off the screen then, so that nothing comes in twice
    // and nothing is hidden again when the page scrolls.
    const partsOf = (boxes, met) =>
        [...boxes].flatMap((box) => {
            const before = met.get(box);
            if (before === 'part') return [];
            const { display, backgroundColor } = getComputedStyle(box);
            if (display === 'contents') return partsOf(box.children, met);
            const { top, bottom, height } = box.getBoundingClientRect();
            if (!height || box.matches('.title')) return [];
            const isOff = bottom < 0 || top > innerHeight;
            const large = height > innerHeight * 0.66 || box.matches('main, article, section, .container, ul, ol') || box.querySelector('.title');
            const whole = backgroundColor !== 'rgba(0, 0, 0, 0)' || [...box.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
            const isPart = isOff || !large || whole || !box.children.length;
            const part = { box, top: Math.max(0, top) };
            met.set(box, isPart ? 'part' : 'more than one');
            if (isPart) return isOff ? [] : [part];
            const lines = before ? [] : ['::before', '::after'].filter((line) => !['none', 'normal', ''].includes(getComputedStyle(box, line).content));
            return [...lines.map((line) => ({ ...part, line })), ...partsOf(box.children, met)];
        });

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // Names for the change, where `none` keeps a box out of it. This is undone
    // after it, because the browser may keep the page for Back.
    const call = (boxes, name, { finished }) => {
        boxes.forEach((box) => box.style.setProperty('view-transition-name', name));
        finished.then(() => boxes.forEach((box) => box.style.removeProperty('view-transition-name')));
    };

    // My name, where the page is scrolled past it. It would fly in from above
    // the screen.
    const nameOffScreen = () =>
        [...document.querySelectorAll('.title, .toolbar-home')].filter((name) => {
            const { top, bottom } = name.getBoundingClientRect();
            return bottom <= 0 || top >= innerHeight;
        });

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

    // The page being left is in the change, and the one being opened is not,
    // apart from my name and the orange mark. The links have a picture of their
    // own on the page being left, or they would sweep away with that page. Where
    // they are a column, the bar they belong to has no height and no picture.
    const page = document.documentElement;
    addEventListener('pageswap', ({ viewTransition }) => {
        page.style.removeProperty('view-transition-name');
        if (!viewTransition) return;
        call(document.querySelectorAll(innerWidth < 1280 ? '.toolbar' : '.toolbar-links'), 'links', viewTransition);
        call(nameOffScreen(), 'none', viewTransition);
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

        // Back and forward open a page where the visitor left off. Safari does
        // not say how a page was opened, but one kept from before has been
        // shown already.
        const back = kept || navigationType === 'traverse';

        // The page starts at the spot right away, since the browser would scroll
        // there after the parts are picked. The sections of an article that are
        // off the screen are left undrawn, at a height that is only a guess, so
        // the ones down to the spot are drawn first, or the page would jump a
        // moment later.
        const spot = !back && document.getElementById(location.hash.slice(1));
        if (spot) {
            for (const section of document.querySelectorAll('section')) {
                if (section.compareDocumentPosition(spot) & Node.DOCUMENT_POSITION_PRECEDING) break;
                section.style.contentVisibility = 'visible';
            }
            spot.scrollIntoView({ behavior: 'instant' });
        }

        // How far to the side the parts of the page set off, in px. There is no
        // more room than the space to the left of the page, and beside that the
        // column of links on a wide screen, so nothing is cut off or runs into
        // the links on the way.
        const onPhone = innerWidth <= 600;
        const bar = document.querySelector('.toolbar-inner');
        const column = innerWidth < 1280 ? 0 : document.querySelector('.toolbar-links').getBoundingClientRect().right + 12;
        const room = bar.getBoundingClientRect().left + parseFloat(getComputedStyle(bar).paddingLeft) - column;
        const slide = Math.min(48, room) * (place(here) < place(last) ? -1 : 1);

        // In milliseconds. The old page is gone after 60. The top of the screen
        // sets off at 50, and the bottom 40 later, so that all of it reads as
        // one page coming in. To and from the home page my name crosses the
        // screen first, so there the parts set off at 90 and 75. A part shows
        // quickly and then slides the rest of the way for 280. Whatever starts
        // within a fifth of the screen sets off together, so a row is one piece
        // and a heading stays with what is under it. The slide keeps some speed
        // to the end, since words that creep over half a pixel shimmer.
        const length = 420;
        const first = here === '/' ? 90 : last === '/' ? 75 : 50;
        const showing = 'cubic-bezier(0.23, 1, 0.32, 1)';
        const sliding = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';

        // To and from the home page my name glides, and what lies in its way
        // lets it pass first. That is the heading of the next page, or on a
        // phone the row of links and my photo.
        const glides = here === '/' || last === '/';
        const inTheWay = onPhone ? '.toolbar-row, .hero-photo-button' : 'h1';
        const passing = here === '/' ? 40 : 15;
        const enter = (parts, x, since = 0, startTime) => {
            let row = -Infinity;
            for (const { box, top, line } of parts.sort((a, b) => a.top - b.top)) {
                if (top > row + innerHeight / 5) row = top;
                const letsPass = glides && (box.matches(inTheWay) || box.querySelector(inTheWay));
                const wait = Math.max(since, first + (40 * row) / innerHeight + (letsPass ? passing : 0));
                const at = (time) => Math.min(1, time / length);
                const away = { transform: `translateX(${x}px)` };
                const steps = [
                    { opacity: 0, ...away },
                    { opacity: 0, offset: at(wait), easing: showing },
                    { ...away, offset: at(wait), easing: sliding },
                    { opacity: 1, offset: at(wait + 170) },
                    { transform: 'none', offset: at(wait + 280) },
                    { opacity: 1, transform: 'none' },
                ];
                const animation = box.animate(steps, { duration: length, pseudoElement: line });
                if (since) animation.startTime = startTime;
            }
        };

        // On a phone my name sits in front of the row of links on every page
        // but the home page, so the row has moved and fades in where it is now.
        const met = new WeakMap();
        const partsOfPage = () => partsOf(document.querySelectorAll('main, footer'), met);
        const parts = partsOfPage();
        const row = onPhone && glides ? partsOf(document.querySelectorAll('.toolbar-row'), met) : [];
        call([page, ...nameOffScreen()], 'none', viewTransition);
        enter(parts, slide);
        enter(row, 0);

        // On a slow line the page is shown before the browser has read down to
        // the bottom of the screen. What it reads later joins in on the way.
        const join = (startTime) => {
            const since = document.timeline.currentTime - startTime;
            if (since >= length) return;
            enter(partsOfPage(), slide, since, startTime);
            if (document.readyState === 'loading') requestAnimationFrame(() => join(startTime));
        };
        const isReading = document.readyState === 'loading';
        const start = () => {
            glide();
            // The old page goes the same way at the same pace while it fades.
            page.animate([{ transform: 'none' }, { transform: `translateX(${slide / -2}px)` }], { duration: 60, pseudoElement: '::view-transition-old(root)' });
            if (isReading) join(document.timeline.currentTime);
        };
        viewTransition.ready.then(start, () => {});
    });
}

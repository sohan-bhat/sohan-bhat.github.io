// Going to another page of the site, the old page fades and the next one
// comes in part by part, from the top of the screen down. Each part appears
// 32px from its place, creeps at first, speeds up exponentially and lands
// together with all the others. It comes up from below when the next page is
// further along in the order of the links, and down from above when that page
// is further back. My name and the orange mark beside the links are handled in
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

    // What stays out of the change. This is undone after it, because the
    // browser may keep the page for Back.
    const leaveOut = (boxes, { finished }) => {
        boxes.forEach((box) => box.style.setProperty('view-transition-name', 'none'));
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
    // apart from my name and the orange mark.
    const page = document.documentElement;
    addEventListener('pageswap', ({ viewTransition }) => {
        page.style.removeProperty('view-transition-name');
        if (viewTransition) leaveOut(nameOffScreen(), viewTransition);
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

        // The browser scrolls to a spot, or to where a page was left, once more
        // while the page loads, and would land up to 32px off if the parts were
        // still sliding, so there the parts only fade in. No page has less than
        // 39px between the bar and its first words, so nothing runs into the bar.
        const slide = back || spot ? 0 : place(here) < place(last) ? -32 : 32;

        // In milliseconds. The old page is gone after 60. The top of the screen
        // sets off at 50, and the bottom 40 later, so that all of it reads as
        // one page coming in. To and from the home page my name crosses the
        // screen first, so there the parts set off at 90 and 75. Whatever starts
        // within a fifth of the screen sets off together, so a row is one piece
        // and a heading stays with what is under it. A part shows within 170
        // and slides until the end. The curve of the slide is e to the power of
        // 6t, so half the time is gone after 5 percent of the way. The orange
        // mark has the same curve and length in src/styles/PageChange.css.
        const length = 800;
        const first = here === '/' ? 90 : last === '/' ? 75 : 50;
        const showing = 'cubic-bezier(0.23, 1, 0.32, 1)';
        const sliding = 'cubic-bezier(0.56, 0, 0.84, 0)';

        // To and from the home page my name glides, and what lies in its way
        // lets it pass first. That is the heading of the next page, or on a
        // phone the row of links and my photo.
        const onPhone = innerWidth <= 600;
        const glides = here === '/' || last === '/';
        const inTheWay = onPhone ? '.toolbar-row, .hero-photo-button' : 'h1';
        const passing = here === '/' ? 40 : 15;
        const enter = (parts, y, since = 0, startTime) => {
            let row = -Infinity;
            for (const { box, top, line } of parts.sort((a, b) => a.top - b.top)) {
                if (top > row + innerHeight / 5) row = top;
                const letsPass = glides && (box.matches(inTheWay) || box.querySelector(inTheWay));
                const wait = Math.max(since, first + (40 * row) / innerHeight + (letsPass ? passing : 0));
                const at = (time) => Math.min(1, time / length);
                const away = { transform: line ? 'none' : `translateY(${y}px)` };
                const steps = [
                    { opacity: 0, ...away },
                    { opacity: 0, offset: at(wait), easing: showing },
                    { ...away, offset: at(wait), easing: sliding },
                    { opacity: 1, offset: at(wait + 170) },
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
        leaveOut([page, ...nameOffScreen()], viewTransition);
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
            // On the way home my name glides to a spot as far from its place as
            // the page still is, and comes in with the page. Straight in its
            // place, it would lie over the line below for half a second.
            if (here === '/' && slide) {
                page.animate(
                    [
                        { translate: 'none', easing: 'cubic-bezier(0.32, 0.72, 0, 1)' },
                        { translate: `0 ${slide}px`, offset: 300 / length, easing: 'cubic-bezier(0.36, 0.05, 0.78, 0)' },
                        { translate: 'none' },
                    ],
                    { duration: length, pseudoElement: '::view-transition-group(name)' }
                );
            }
            if (isReading) join(document.timeline.currentTime);
        };
        viewTransition.ready.then(start, () => {});
    });
}

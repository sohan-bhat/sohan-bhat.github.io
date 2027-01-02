// Going to another page of the site is one movement over both pages. The page
// being left holds still at first, creeps, and speeds up until it rushes off.
// At that moment the next page takes over at the same speed, part by part, and
// slows down into place. All of it moves up when the next page is further along
// in the order of the links, and down when that page is further back. On a phone
// it moves to the left and to the right instead, as if the pages stood in a row
// like the links above them. My name and the orange mark beside the links are
// handled in src/styles/PageChange.css.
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
    // own on the page being left, or they would move off with that page. Where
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

        // In px, and short, since a screen that travels far makes people dizzy.
        // The page being left goes as far as the parts of the next one come.
        // A phone held on its side is still a phone.
        const way = place(here) < place(last) ? -1 : 1;
        const slide = 40 * way;
        const sideways = matchMedia('(max-width: 600px), (max-height: 500px) and (pointer: coarse)').matches;
        const moved = (by) => (sideways ? `translateX(${by}px)` : `translateY(${by}px)`);
        page.style.setProperty('--away', moved(-slide));
        viewTransition.finished.then(() => page.style.removeProperty('--away'));

        // In milliseconds. The page being left speeds up until 320, and over its
        // last 50 the next page takes its place, both moving the same way, so
        // the screen is never empty and nothing jumps. The curve of the first
        // is 2 to the power of 10t, which has gone 1px after 120, and
        // the curve of the second is the third power, so they are equally fast
        // where they meet. src/styles/PageChange.css has the same times and
        // moves the page being left, since Safari does not move that picture
        // for a script.
        const length = 570;
        const coming = 270;
        const showing = 50;
        const slowingDown = 'cubic-bezier(0.33, 1, 0.68, 1)';

        // All parts go equally far and land together, so the page is one piece.
        const entered = [];
        const enter = (parts, from, { wait = coming, since = 0, startTime } = {}) => {
            for (const { box, line } of parts) {
                const at = (time) => Math.min(1, time / length);
                const begin = Math.max(since, wait);
                const steps = (by) => {
                    const away = { transform: !by || (line && !sideways) ? 'none' : moved(by) };
                    return [
                        { opacity: 0, ...away },
                        { opacity: 0, offset: at(begin) },
                        { ...away, offset: at(begin), easing: slowingDown },
                        { opacity: 1, offset: at(begin + showing) },
                        { opacity: 1, transform: 'none' },
                    ];
                };
                const animation = box.animate(steps(from), { duration: length, pseudoElement: line });
                if (since) animation.startTime = startTime;
                entered.push((by) => animation.effect.setKeyframes(steps(by)));
            }
        };

        // The browser scrolls to a spot, or to where a page was left, again and
        // again while the page loads and once more after that, and would land
        // off by as much as the parts are from their places. So there the parts
        // stay in place, hidden, and are moved away when the page has been
        // loaded for a while. Chrome gives up on scrolling once a script has
        // scrolled, so the page goes a pixel up and back first, still unseen.
        // On a slow line the parts only appear.
        const stays = spot || (back && !kept);
        const setOff = () => {
            const { loadEventEnd } = performance.getEntriesByType('navigation')[0] ?? {};
            if (!loadEventEnd || performance.now() - loadEventEnd < 100) return;
            scrollBy({ top: -1, behavior: 'instant' });
            scrollBy({ top: 1, behavior: 'instant' });
            entered.forEach((moveAway) => moveAway(slide));
        };

        // On a phone my name sits in front of the row of links on every page
        // but the home page, so the row has moved and fades in where it is now.
        // On the way home my name glides over the start of the row, which waits.
        const met = new WeakMap();
        const onPhone = innerWidth <= 600;
        const glides = here === '/' || last === '/';
        const partsOfPage = () => partsOf(document.querySelectorAll('main, footer'), met);
        const parts = partsOfPage();
        const row = onPhone && glides ? partsOf(document.querySelectorAll('.toolbar-row'), met) : [];
        call([page, ...nameOffScreen()], 'none', viewTransition);
        enter(parts, stays ? 0 : slide);
        enter(row, 0, { wait: here === '/' ? 390 : coming });

        // On a slow line the page is shown before the browser has read down to
        // the bottom of the screen. What it reads later joins in on the way.
        const join = (startTime) => {
            const since = document.timeline.currentTime - startTime;
            if (since >= length) return;
            enter(partsOfPage(), stays ? 0 : slide, { since, startTime });
            if (document.readyState === 'loading') requestAnimationFrame(() => join(startTime));
        };
        const isReading = document.readyState === 'loading';

        // Nobody can see the next page yet, so nothing on it can be clicked.
        const covered = document.querySelectorAll('main, footer');
        const cover = (events) => covered.forEach((box) => box.style.setProperty('pointer-events', events));
        cover('none');
        viewTransition.finished.then(() => cover(''));
        setTimeout(() => cover(''), coming);

        const start = () => {
            glide();
            if (stays) setTimeout(setOff, coming - 60);
            if (isReading) join(document.timeline.currentTime);
        };
        viewTransition.ready.then(start, () => {});
    });
}

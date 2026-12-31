// Going to another page of the site, the next page is there at once, 12px away
// from its place, and settles into it from the top of the screen down. It
// comes up from below when the next page is further along in the order of the
// links, and down from above when that page is further back. Nothing fades. My
// name, the orange mark beside the links and the row of links on a phone are
// handled in src/styles/PageChange.css.
//
// Every part has an animation that starts with the change and ends with it,
// and waits for its turn inside that. The browser then draws each part once,
// moves the drawings on the graphics chip, and gives all of them up in one
// frame when nothing moves any more. With animations that end one by one, it
// drew the page again each time one ended, and the rest stuttered.
//
// Only what glides from one page to the next is a picture, a view transition.
// The page itself is shown as it is, so its links can be clicked all the while.
// A browser with no view transitions, and a visitor who asked for less motion,
// simply gets the next page.
//
// scripts/page-change.js puts this function in the head of every page, since
// the parts have to be moved before the page is first shown, so it is plain
// browser JavaScript and imports nothing.
export function pageChange() {
    // The parts on the screen. A list, a section, or a box that takes up two
    // thirds of the screen is more than one part, so what is in it moves
    // instead. A box with a colour or words of its own stays whole, because
    // those would stand still. My name is left out, since it glides. `met`
    // holds the boxes from an earlier look, and those that were off the screen
    // then, so that nothing moves twice and nothing moves when the page scrolls.
    const partsOf = (boxes, met) =>
        [...boxes].flatMap((box) => {
            if (met.get(box) === 'part') return [];
            const { display, backgroundColor } = getComputedStyle(box);
            if (display === 'contents') return partsOf(box.children, met);
            const { top, bottom, height } = box.getBoundingClientRect();
            if (!height || box.matches('.title')) return [];
            const isOff = bottom < 0 || top > innerHeight;
            const large = height > innerHeight * 0.66 || box.matches('main, article, section, .container, ul, ol') || box.querySelector('.title');
            const whole = backgroundColor !== 'rgba(0, 0, 0, 0)' || [...box.childNodes].some((node) => node.nodeType === 3 && node.data.trim());
            const isPart = isOff || !large || whole || !box.children.length;
            met.set(box, isPart ? 'part' : 'more than one');
            if (!isPart) return partsOf(box.children, met);
            return isOff ? [] : [{ box, top: Math.max(0, top) }];
        });

    // Where a page stands in the order of the links. The home page is first,
    // a page with no link is last, and a page inside another comes after it.
    const place = (path) => {
        const links = [...document.querySelectorAll('.toolbar-links a')];
        const at = links.findIndex((link) => path.startsWith(link.pathname));
        return path === '/' ? -1 : (at < 0 ? links.length : at) + path.length / 100;
    };

    // My name and the row of links on a phone, where the page is scrolled past
    // them. They would fly in from above the screen. This is undone after the
    // change, because the browser may keep the page for Back.
    const leaveOut = ({ finished }) => {
        const gone = [...document.querySelectorAll('.title, .toolbar-home, .toolbar-row')].filter((box) => {
            const { top, bottom, height } = box.getBoundingClientRect();
            return height > 0 && (bottom <= 0 || top >= innerHeight);
        });
        gone.forEach((box) => box.style.setProperty('view-transition-name', 'none'));
        finished.then(() => gone.forEach((box) => box.style.removeProperty('view-transition-name')));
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

        // In milliseconds. The page is at rest when the orange mark is
        // (PageChange.css). The top of the screen sets off right away and the
        // bottom 80 later. Whatever starts within a fifth of the screen sets
        // off together, so a row is one piece and a heading stays with what is
        // under it. The curve is quick at the end too, since words that creep
        // over half a pixel shimmer.
        const length = 440;
        const easing = 'cubic-bezier(0.25, 0.46, 0.45, 0.94)';
        const transform = `translateY(${place(here) < place(last) ? -12 : 12}px)`;
        const met = new WeakMap();
        const settle = (startTime) => {
            let row = -Infinity;
            for (const { box, top } of partsOf(document.querySelectorAll('main, footer'), met).sort((a, b) => a.top - b.top)) {
                if (top > row + innerHeight / 5) row = top;
                const offset = (80 * row) / innerHeight / length;
                const animation = box.animate([{ transform }, { transform, offset, easing }, { transform: 'none' }], length);
                if (startTime) animation.startTime = startTime;
            }
        };

        // On a slow line the page is shown before the browser has read down to
        // the bottom of the screen. What it reads later joins in on the way.
        const join = (startTime) => {
            if (document.timeline.currentTime - startTime >= length) return;
            settle(startTime);
            if (document.readyState === 'loading') requestAnimationFrame(() => join(startTime));
        };

        // The browser scrolls to a spot, or to where a page was left, once more
        // while the page loads, and would land up to 12px off if the parts were
        // still moving, so there they stay in their place.
        const isStill = back || spot;
        const isReading = document.readyState === 'loading';
        leaveOut(viewTransition);
        if (!isStill) settle();
        const start = () => {
            glide();
            if (!isStill && isReading) join(document.timeline.currentTime);
        };
        viewTransition.ready.then(start, () => {});

        // The row of links can't be clicked while it is a picture, so a click
        // there ends the change and goes to the link.
        const pass = ({ target, clientX, clientY }) => {
            if (target.closest('a, button, video')) return;
            viewTransition.skipTransition();
            document.elementFromPoint(clientX, clientY)?.closest('a, button')?.click();
        };
        addEventListener('click', pass);
        viewTransition.finished.then(() => removeEventListener('click', pass));
    });
}

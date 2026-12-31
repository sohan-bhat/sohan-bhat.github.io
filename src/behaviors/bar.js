// On a screen with no room beside the page the bar scrolls away with the
// page, and comes back over the top of the screen as soon as the page is
// scrolled up. This marks <html> with `bar-back` while the bar is back, and
// tells the page with a `bar` event. src/styles/Toolbar.css does the rest.
// A link to a part of the same page scrolls with no bar, so the bar never
// covers the part it opens.
//
// scripts/build-research.js copies this function into each article as it
// is written here, so it imports nothing.
export function watchBar() {
    const root = document.documentElement;
    // Not read from the page yet, because the browser would have to lay the
    // whole page out first. The first scroll sets both.
    let last = 0;
    let turn = 0;
    let led = null;
    let clicked = 0;

    // The bar, and the head that floats under it, are put in their new place
    // at once and slide there from the old one. So the page is laid out once,
    // and not on every frame of the slide.
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const topOf = (box) => box.getBoundingClientRect().top;
    let slides = [];
    const show = (back) => {
        if (back === root.classList.contains('bar-back')) return;
        const boxes = [...document.querySelectorAll('.toolbar, .page-head.stays')];
        const from = boxes.map(topOf);
        slides.forEach((slide) => slide.cancel());
        root.classList.toggle('bar-back', back);
        window.dispatchEvent(new Event('bar'));
        if (calm.matches) return;
        const far = boxes.map((box, i) => from[i] - topOf(box));
        slides = boxes.flatMap((box, i) =>
            far[i] ? box.animate({ transform: [`translateY(${far[i]}px)`, 'none'] }, { duration: 200, easing: 'cubic-bezier(0.23, 1, 0.32, 1)' }) : []
        );
    };
    const read = () => {
        const y = window.scrollY;
        // `turn` is where the page last changed direction.
        if ((y - last) * (last - turn) < 0) turn = last;
        last = y;
        if (led) turn = y;
        else if (y <= 0 || y - turn > 12) show(false);
        else if (turn - y > 12) show(true);
    };
    const arrive = () => {
        clearTimeout(led);
        led = null;
        turn = window.scrollY;
    };
    // An earlier scroll that the click cut short ends just after it.
    const ended = () => {
        if (led && Date.now() - clicked >= 100) arrive();
    };
    const lead = (event) => {
        if (!event.target.closest('a[href^="#"]')) return;
        clearTimeout(led);
        clicked = Date.now();
        led = setTimeout(arrive, 1500);
        show(false);
    };

    window.addEventListener('scroll', read, { passive: true });
    document.addEventListener('scrollend', ended);
    document.addEventListener('click', lead);
}

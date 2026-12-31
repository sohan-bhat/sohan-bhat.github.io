// The head of a long page stays at the top of the screen while the page
// scrolls, on a paper card that shows only then (src/components/PageHead.js).
// It floats once its place in the page is above the place it stops at, its
// `top` in PageHead.css, which is another number on narrow screens and lower
// while the site's bar is back above it.
export function floatHead() {
    const head = document.querySelector('.page-head.stays');
    if (!head) return;
    const start = head.previousElementSibling;
    const many = head.classList.contains('many');
    const narrow = window.matchMedia('(max-width: 940px)');
    const wide = window.matchMedia('(min-width: 1280px)');
    const root = document.documentElement;
    let seen;

    const watch = () => {
        if (seen) seen.disconnect();
        const rem = parseFloat(getComputedStyle(root).fontSize);
        const bar = !wide.matches && root.classList.contains('bar-back') ? document.querySelector('.toolbar').offsetHeight : 0;
        const top = (narrow.matches ? -2.5 : many ? -3 : 0.75) * rem + bar;
        seen = new IntersectionObserver(
            ([entry]) => head.classList.toggle('floating', !entry.isIntersecting && entry.boundingClientRect.top < top),
            { rootMargin: `${-top}px 0px 0px 0px` }
        );
        seen.observe(start);
    };
    // Runs once the browser has laid the page out, and again when the head
    // gets another shape, which it does on a narrow screen.
    new ResizeObserver(watch).observe(head);
    wide.addEventListener('change', watch);
    window.addEventListener('bar', watch);
}

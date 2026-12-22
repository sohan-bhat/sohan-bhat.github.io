// On a screen with no room beside the page the bar scrolls away with the
// page, and comes back over the top of the screen as soon as the page is
// scrolled up. This marks <html> with `bar-back` while the bar is back, and
// tells the page with a `bar` event. src/styles/Toolbar.css does the rest.
// A link to a part of the same page scrolls with no bar, so the bar never
// covers the part it opens.
//
// scripts/build-write-ups.js copies this function into each write-up as it
// is written here, so it is plain browser JavaScript and imports nothing.
export function watchBar() {
    const root = document.documentElement;
    let last = window.scrollY;
    let turn = last;
    let led = null;
    let clicked = 0;

    const show = (back) => {
        if (back === root.classList.contains('bar-back')) return;
        root.classList.toggle('bar-back', back);
        window.dispatchEvent(new Event('bar'));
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
    return () => {
        clearTimeout(led);
        window.removeEventListener('scroll', read);
        document.removeEventListener('scrollend', ended);
        document.removeEventListener('click', lead);
        root.classList.remove('bar-back');
    };
}

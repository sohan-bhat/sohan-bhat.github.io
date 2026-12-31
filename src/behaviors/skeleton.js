// The place of a picture that has not loaded yet is a block of sand with a
// band passing across it (SKELETONS in src/styles/App.css). The band moves only
// while that place is on the screen. A picture further down waits to load until
// it is scrolled near, and a band moving there would make the browser draw it
// sixty times a second for nobody, which slows every other animation.
export function moveSkeletons() {
    const seen = new IntersectionObserver((entries) => {
        entries.forEach(({ target, isIntersecting }) => target.toggleAttribute('data-onscreen', isIntersecting));
    });
    for (const picture of document.querySelectorAll('img:not([data-loaded])')) {
        seen.observe(picture);
        for (const end of ['load', 'error']) picture.addEventListener(end, () => seen.unobserve(picture), { once: true });
    }
}

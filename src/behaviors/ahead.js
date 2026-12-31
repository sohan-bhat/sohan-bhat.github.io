// Gets the pages in the bar ahead of a click, once this page and its pictures
// are in, so opening one of them waits for nothing. Each is one small file that
// the browser keeps for ten minutes. A visitor who asked the browser to save
// data, or whose line is too slow for this, gets a page when it is opened.
//
// scripts/build-research.js copies this function into each article as it
// is written here, so it imports nothing.
export function fetchAhead() {
    const { saveData, effectiveType = '' } = navigator.connection || {};
    if (saveData || effectiveType.includes('2g')) return;
    const get = () => {
        for (const { href } of document.querySelectorAll('.toolbar a:not([aria-current])')) {
            fetch(href, { priority: 'low' }).then((page) => page.text()).catch(() => {});
        }
    };
    if (document.readyState === 'complete') get();
    else window.addEventListener('load', get, { once: true });
}

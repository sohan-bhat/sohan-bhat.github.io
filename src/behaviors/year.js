// The year in the footer (src/components/Footer.js). The page is built ahead
// of time, so the year in the page is the year of the build until this runs.
export function setYear() {
    const year = document.querySelector('.footer-year');
    if (year) year.textContent = new Date().getFullYear();
}

// The photo in the intro (src/components/Header.js). A click or a tap opens
// the whole photo in a dialog over the page, which closes on its cross, on
// Escape, or on a click outside the photo, which lands on the dialog itself.
export function openPhoto() {
    const dialog = document.querySelector('.photo-dialog');
    if (!dialog) return;
    document.querySelector('.hero-photo-button').addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('click', ({ target }) => {
        if (target === dialog || target.closest('.photo-close')) dialog.close();
    });
}

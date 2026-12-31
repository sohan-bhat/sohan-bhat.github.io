// The tiles on the home page (see src/components/Card.js). A tap on a tile's
// picture opens its strip and a second tap closes it, or plays the video of a
// tile that has one (see video.js). One tile of a section is open at a time,
// and a tap or a click anywhere else closes it.

// On a tile with a video the picture is a play button, so only the button of a
// tile without one says whether the strip is open.
const set = (card, open) => {
    card.classList.toggle('is-open', open);
    const button = card.querySelector('[aria-expanded]');
    if (button) button.setAttribute('aria-expanded', open);
};

const closeAll = (place) => place.querySelectorAll('.card.is-open').forEach((card) => set(card, false));

export const toggleTile = (card) => {
    const open = card.classList.contains('is-open');
    closeAll(card.closest('section'));
    set(card, !open);
};

export default function tiles() {
    if (!document.querySelector('.card')) return;

    document.addEventListener('click', (event) => {
        const shot = event.target.closest('.card-shot:not(.video-shot)');
        if (shot) toggleTile(shot.closest('.card'));
    });
    document.addEventListener('pointerdown', (event) => {
        if (!event.target.closest('.card.is-open')) closeAll(document);
    });
    // A click with a mouse opens a tile like a tap does, so the tile closes
    // again when the mouse leaves the picture.
    document.addEventListener('pointerout', ({ target, relatedTarget, pointerType }) => {
        const frame = pointerType === 'mouse' && target.closest('.card.is-open .card-frame:not(.video-frame)');
        if (frame && !frame.contains(relatedTarget)) set(frame.closest('.card'), false);
    });
}

import { toggleTile } from './tiles';

// Plays a project's video in place of its picture. src/components/Video.js
// writes the picture in its frame. The first click puts the video, the seek
// line and the controls in the frame, and when the video ends they are taken
// out and the picture is back. The video file is not asked for until the first
// click, so a page with several of these loads no slower than one with
// pictures alone.
//
// The frame's data attributes say what there is to play, and its classes say
// what it is doing, which src/styles/Video.css draws:
//
// - `is-started` while the video is in the frame
// - `is-shown` once the video has a picture to show
// - `is-playing` while it plays
// - `is-awake` while the strip is up
// - `is-full` while the frame fills the screen

// Only one video plays at a time: starting a second pauses the first.
let current = null;

// How long the pointer must be still before the strip goes away.
const IDLE = 2200;

// A picture narrower than this, as on the Competitions page on a phone, is too
// small to watch a video in, so its video opens full screen.
const SMALL = 200;

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const inFull = () => document.fullscreenElement || document.webkitFullscreenElement;
const leaveFull = () => (document.exitFullscreen || document.webkitExitFullscreen).call(document);

const button = (paths) =>
    `<button type="button" class="video-button"><svg viewBox="0 0 16 16" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg></button>`;

// What a video adds to the strip: the seek line, then the time, the sound
// button and the full screen button.
const CONTROLS =
    '<div class="video-scrub" role="slider" tabindex="0" aria-valuemin="0"><span class="video-track"><span class="video-played"></span></span><span class="video-thumb"></span></div>' +
    `<div class="video-controls"><span class="video-time"><span class="video-total"> / </span></span>${button('<path d="M2.4 6.2v3.6h2.3L8 12.6V3.4L4.7 6.2z" fill="currentColor"/><path/>')}${button('<path/>')}</div>`;

// The arc that turns in the play mark's place until the video plays.
const WAIT = '<path class="video-spin" d="M8 2.5A5.5 5.5 0 1 0 13.5 8"/>';

// The last path of each button's icon changes with what the button does: the
// cross or the waves beside the loudspeaker, and the corners that point in or
// out.
const SILENT = 'm10.8 6.2 3.4 3.6m0-3.6-3.4 3.6';
const LOUD = 'M10.6 5.9a3 3 0 0 1 0 4.2M12.4 4a5.7 5.7 0 0 1 0 8';
const SHRINK = 'M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5';
const GROW = 'M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10';

// Makes the player of a frame, and gives back what a click on the picture does,
// which is to play the video or to pause it. `sizes` watches how tall the strip
// is (see the end of this file).
const player = (frame, sizes) => {
    const { dataset, style } = frame;
    const name = `the ${dataset.title} video`;
    const quiet = Boolean(dataset.muted);
    const shot = frame.querySelector('.video-shot');
    const mark = frame.querySelector('.video-mark svg');
    const triangle = mark.innerHTML;
    const enterFull = frame.requestFullscreen || frame.webkitRequestFullscreen;

    // On the home page the strip is there from the start, with the links in it.
    // Elsewhere it comes and goes with the video.
    const atRest = frame.querySelector('.video-bar');
    const bar = atRest || document.createElement('div');
    if (!atRest) {
        bar.className = `${dataset.bar} video-bar`;
        bar.id = `about-${dataset.id}`;
    }

    const parts = document.createElement('div');
    parts.innerHTML = CONTROLS;
    const [scrub, controls] = parts.children;
    const [time, sound, full] = controls.children;
    const now = new Text();
    const total = new Text();
    time.prepend(now);
    time.lastChild.append(total);
    full.remove();

    let video = null;
    let length = Number(dataset.seconds);
    let second = 0;
    let waiting = false;
    let overBar = bar.matches(':hover');
    let timer;
    let next;

    // Each name is written whole, since scripts/finish-pages.js looks in the
    // scripts for the names whose styles a page needs.
    const is = (state, on) => frame.classList.toggle(state, on);

    const label = (box, words, shape) => {
        box.setAttribute('aria-label', words);
        if (shape) box.querySelector('path:last-child').setAttribute('d', shape);
    };
    const labelSound = (off) => label(sound, off ? `Turn on ${name}'s sound` : `Mute ${name}`, off ? SILENT : LOUD);
    const labelFull = (on) => label(full, on ? 'Leave full screen' : `Watch ${name} full screen`, on ? SHRINK : GROW);

    const wait = (on) => {
        if (on !== waiting) mark.innerHTML = on ? WAIT : triangle;
        waiting = on;
    };

    const writeTime = () => {
        now.data = clock(second);
        total.data = clock(length);
        scrub.setAttribute('aria-valuemax', Math.round(length));
        scrub.setAttribute('aria-valuenow', second);
        scrub.setAttribute('aria-valuetext', `${now.data} of ${total.data}`);
    };

    // Moves the seek line to where the video is, and writes the time again when
    // the second has changed.
    const place = () => {
        const { currentTime, duration } = video;
        if (duration) style.setProperty('--at', currentTime / duration);
        if (second === Math.floor(currentTime)) return;
        second = Math.floor(currentTime);
        writeTime();
    };

    // While the video plays, the seek line follows it on every frame.
    const follow = () => {
        place();
        next = requestAnimationFrame(follow);
    };

    // A video scrolled off the screen pauses.
    const seen = new IntersectionObserver(([entry]) => {
        if (!entry.isIntersecting && !inFull() && video) video.pause();
    });

    // Shows the strip, and sets it to go away once the pointer has been still
    // for a while, unless the video is paused or the pointer is on the strip.
    const wake = () => {
        is('is-awake', true);
        clearTimeout(timer);
        timer = setTimeout(() => {
            if (!video || video.paused) return;
            if (overBar) wake();
            else is('is-awake', false);
        }, IDLE);
    };

    const seek = (seconds) => {
        if (!video.duration) return;
        video.currentTime = Math.min(Math.max(seconds, 0), video.duration - 0.05);
        place();
        wake();
    };

    const drag = (event) => {
        const { left, width } = scrub.getBoundingClientRect();
        seek(((event.clientX - left) / width) * video.duration);
    };

    const mute = () => {
        video.muted = !video.muted;
    };

    // Full screen takes the whole frame, so the strip and its controls come
    // along. A phone that can only put the video itself full screen does that,
    // with its own controls.
    const fullscreen = () => {
        if (inFull()) leaveFull();
        else if (enterFull) Promise.resolve(enterFull.call(frame)).catch(() => {});
        else if (video.webkitEnterFullscreen) video.webkitEnterFullscreen();
    };

    const keys = {
        ArrowRight: () => seek(video.currentTime + 5),
        ArrowLeft: () => seek(video.currentTime - 5),
        f: fullscreen,
        m: mute,
    };

    // The strip has another height with the controls in it, so it is measured
    // again when they come and go. `sizes` answers once for whatever it starts
    // to watch.
    const measure = () =>
        [bar, frame].forEach((box) => {
            sizes.unobserve(box);
            if (bar.isConnected) sizes.observe(box);
        });

    const halt = () => {
        is('is-playing', false);
        label(shot, `Play ${name}`);
        cancelAnimationFrame(next);
        seen.disconnect();
    };

    // At the end, or if the file cannot be played, the picture comes back.
    const stop = () => {
        if (inFull() === frame) leaveFull();
        if (current === video) current = null;
        halt();
        wait(false);
        frame.classList.remove('is-started', 'is-shown', 'is-awake', 'is-full');
        labelFull(false);
        [video, scrub, controls].forEach((part) => part.remove());
        if (!atRest) {
            bar.remove();
            overBar = false;
        }
        video = null;
        second = 0;
        writeTime();
        style.removeProperty('--at');
        measure();
    };

    // What the video tells of itself. These events do not bubble, so the frame
    // listens for them on their way down.
    const heard = {
        loadedmetadata: () => {
            length = video.duration;
            writeTime();
            if (!full.isConnected && (enterFull || video.webkitEnterFullscreen)) controls.append(full);
        },
        play: () => {
            is('is-playing', true);
            label(shot, `Pause ${name}`);
            follow();
            seen.observe(frame);
            wake();
        },
        playing: () => {
            is('is-shown', true);
            wait(false);
        },
        waiting: () => wait(true),
        pause: () => {
            halt();
            is('is-awake', true);
        },
        volumechange: () => labelSound(video.muted),
        ended: stop,
        error: stop,
    };
    Object.keys(heard).forEach((type) => frame.addEventListener(type, (event) => event.target === video && heard[type](), true));

    // What the visitor does counts only while the video is in the frame.
    const on = (box, types, act) => types.split(' ').forEach((type) => box.addEventListener(type, (event) => video && act(event)));

    on(scrub, 'pointerdown', (event) => {
        scrub.setPointerCapture(event.pointerId);
        drag(event);
    });
    on(scrub, 'pointermove', (event) => scrub.hasPointerCapture(event.pointerId) && drag(event));
    on(sound, 'click', mute);
    on(full, 'click', fullscreen);
    on(frame, 'pointerdown pointermove focusin', wake);
    on(frame, 'pointerleave', (event) => {
        if (event.pointerType !== 'mouse' || frame.matches('.is-full')) return;
        clearTimeout(timer);
        is('is-awake', false);
    });
    on(frame, 'keydown', (event) => {
        const act = keys[event.key];
        if (!act || event.metaKey || event.ctrlKey || event.altKey || event.target.closest('a')) return;
        event.preventDefault();
        act();
        wake();
    });
    // A small picture's video pauses when full screen is left.
    on(document, 'fullscreenchange webkitfullscreenchange', () => {
        const filled = inFull() === frame;
        is('is-full', filled);
        labelFull(filled);
        if (!filled && frame.offsetWidth < SMALL) video.pause();
    });
    bar.addEventListener('pointerenter', () => {
        overBar = true;
    });
    bar.addEventListener('pointerleave', () => {
        overBar = false;
    });

    label(scrub, `Seek in ${name}`);
    labelSound(quiet);
    labelFull(false);
    writeTime();

    const start = (inPlace) => {
        video = document.createElement('video');
        video.src = dataset.video;
        video.preload = 'auto';
        video.muted = quiet;
        video.playsInline = inPlace;
        shot.querySelector('.video-play').before(video);
        bar.prepend(scrub);
        bar.append(controls);
        if (!atRest) frame.append(bar);
        is('is-started', true);
        labelSound(quiet);
        wait(true);
        measure();
    };

    // The video is added to the page and told to play inside the click itself,
    // which is what lets it play with sound. A small picture's video opens full
    // screen: an iPhone does that by itself for a video not marked to play in
    // place, and other phones are asked to here, inside the same click.
    return () => {
        const small = !video && frame.offsetWidth < SMALL;
        if (!video) start(!small);
        if (video.paused) {
            if (current && current !== video) current.pause();
            current = video;
            video.play().catch(() => {});
            if (small && enterFull && !inFull()) fullscreen();
        } else {
            video.pause();
        }
        wake();
    };
};

export default function videos() {
    const frames = document.querySelectorAll('.video-frame');
    if (!frames.length) return;

    // The play mark stands in the middle of what the strip leaves of the
    // picture, so the frame is told how tall the strip is. Before the video has
    // started the height goes in --bar, and --bar is then left as it was, so the
    // mark stays where it is while the video loads. After that the height goes
    // in --lift, which the mark takes only once it has faded out. All of the
    // frames are read before any is written to, so the page is laid out once.
    const sizes = new ResizeObserver((entries) => {
        const read = entries.map(({ target }) => {
            const frame = target.closest('.video-frame');
            const strip = frame.querySelector('.video-bar').offsetHeight;
            return [frame, strip, frame.offsetHeight - strip < 64];
        });
        read.forEach(([frame, strip, tight]) => {
            if (frame.matches('.is-started')) {
                frame.style.setProperty('--lift', tight ? '0px' : `${strip}px`);
            } else {
                frame.style.setProperty('--bar', `${strip}px`);
                frame.dataset.tight = tight;
            }
        });
    });

    frames.forEach((frame) => {
        const strip = frame.querySelector('.video-bar');
        if (strip) [strip, frame].forEach((box) => sizes.observe(box));

        // On a touch screen the first tap on a tile of the home page opens its
        // strip, as on every other tile, and the second plays. The player is
        // made when it is first needed.
        let pointer = '';
        let toggle = null;
        frame.addEventListener('pointerdown', (event) => {
            pointer = event.pointerType;
        });
        frame.querySelector('.video-shot').addEventListener('click', () => {
            const opens = pointer === 'touch' && frame.matches('.card:not(.is-open) > :not(.is-started)');
            pointer = '';
            if (!opens && !toggle) toggle = player(frame, sizes);
            if (opens) toggleTile(frame.parentNode);
            else toggle();
        });
    });
}

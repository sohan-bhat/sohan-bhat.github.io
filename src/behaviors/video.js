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

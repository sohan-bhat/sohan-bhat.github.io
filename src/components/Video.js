import React, { useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import '../styles/Video.css';

// A project's picture that plays the project's video in place. At rest it
// is the same screenshot every project has. A click on the picture, never on
// a link, starts the video inside the same rectangle, and a second click
// pauses it. A strip at the foot of the rectangle holds the controls: a line
// to seek along, the time, sound, and full screen. On the home page the
// same strip also holds the project's line and links, so they stay within
// reach while the video plays. The strip goes away while the video plays
// and the pointer is still, and comes back when the pointer moves.
//
// The video file is not asked for until the first click, so a page with
// several of these loads no slower than one with pictures alone.

// Only one video plays at a time: starting a second pauses the first.
let current = null;

// How long the pointer must be still before the strip goes away.
const IDLE = 2200;

// A picture narrower than this, as on the Projects page on a phone, is too
// small to watch a video in, so its video opens full screen.
const SMALL = 200;

const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

const inFull = () => document.fullscreenElement || document.webkitFullscreenElement || null;

const Icon = ({ size = 18, children }) => (
    <svg
        viewBox="0 0 16 16"
        width={size}
        height={size}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
    >
        {children}
    </svg>
);

const PlayIcon = ({ size }) => (
    <Icon size={size}>
        <path d="M5.4 3.3v9.4L12.9 8z" fill="currentColor" />
    </Icon>
);

const WaitIcon = ({ size }) => (
    <Icon size={size}>
        <path className="video-spin" d="M8 2.5A5.5 5.5 0 1 0 13.5 8" />
    </Icon>
);

const SoundIcon = ({ off }) => (
    <Icon>
        <path d="M2.4 6.2v3.6h2.3L8 12.6V3.4L4.7 6.2z" fill="currentColor" />
        {off ? <path d="m10.8 6.2 3.4 3.6m0-3.6-3.4 3.6" /> : <path d="M10.6 5.9a3 3 0 0 1 0 4.2M12.4 4a5.7 5.7 0 0 1 0 8" />}
    </Icon>
);

const FullIcon = ({ on }) => (
    <Icon>
        {on ? (
            <path d="M6 2.5V6H2.5M13.5 6H10V2.5M10 13.5V10h3.5M2.5 10H6v3.5" />
        ) : (
            <path d="M2.5 6V2.5H6M10 2.5h3.5V6M13.5 10v3.5H10M6 13.5H2.5V10" />
        )}
    </Icon>
);

// `clip` is the video: its file, its length in seconds and the colour of
// the bars above and under it. `image` is the screenshot shown until it
// plays, 560 by 350 unless it gives its own `width` and `height`. The
// three class names let the home page's tiles and the Projects
// page's tiles each keep their own look. `children` is what the strip
// holds beside the controls. `open` and `onOpen` are the home page's
// tap-to-open, for touch screens: there the first tap opens the strip, as
// on every other tile, and the second plays. `muted` starts the video
// with no sound, which the sound button turns on.
const VideoFrame = ({ id, title, image, clip, frameClass, shotClass, barClass, eager, open, onOpen, hint, muted: quiet = false, children }) => {
    const frame = useRef(null);
    const video = useRef(null);
    const bar = useRef(null);
    const timer = useRef(0);
    const overBar = useRef(false);
    const pointer = useRef('');
    const [started, setStarted] = useState(false);
    const [shown, setShown] = useState(false);
    const [playing, setPlaying] = useState(false);
    const [busy, setBusy] = useState(false);
    const [awake, setAwake] = useState(false);
    const [time, setTime] = useState(0);
    const [length, setLength] = useState(clip.seconds);
    const [muted, setMuted] = useState(quiet);
    const [full, setFull] = useState(false);
    const [canFull, setCanFull] = useState(false);
    const [inline, setInline] = useState(true);

    // Shows the strip, and sets it to go away once the pointer has been
    // still for a while, unless the video is paused or the pointer is on
    // the strip.
    const wake = () => {
        setAwake(true);
        clearTimeout(timer.current);
        const rest = () => {
            const v = video.current;
            if (!v || v.paused) return;
            if (overBar.current) {
                timer.current = setTimeout(rest, IDLE);
                return;
            }
            setAwake(false);
        };
        timer.current = setTimeout(rest, IDLE);
    };

    // Moves the seek line to where the video is.
    const place = () => {
        const v = video.current;
        if (v && v.duration && frame.current) frame.current.style.setProperty('--at', String(v.currentTime / v.duration));
    };

    const toggle = () => {
        // The video is added to the page and told to play inside the click
        // itself, which is what lets it play with sound.
        // A small picture's video opens full screen: an iPhone does that by
        // itself for a video not marked to play in place, and other phones
        // are asked to here, inside the same click.
        const small = !started && frame.current.offsetWidth < SMALL;
        if (!started) {
            flushSync(() => {
                setStarted(true);
                setBusy(true);
                setInline(!small);
            });
        }
        const v = video.current;
        if (!v) return;
        if (v.paused) {
            if (current && current !== v) current.pause();
            current = v;
            const promise = v.play();
            if (promise) promise.catch(() => {});
            const f = frame.current;
            if (small && !inFull() && (f.requestFullscreen || f.webkitRequestFullscreen)) fullscreen();
        } else {
            v.pause();
        }
        wake();
    };

    const press = () => {
        const touch = pointer.current === 'touch';
        pointer.current = '';
        if (!started && onOpen && touch && !open) onOpen();
        else toggle();
    };

    const seek = (seconds) => {
        const v = video.current;
        if (!v || !v.duration) return;
        v.currentTime = Math.min(Math.max(seconds, 0), v.duration - 0.05);
        place();
        setTime(Math.floor(v.currentTime));
        wake();
    };

    const drag = (event) => {
        const v = video.current;
        if (!v || !v.duration) return;
        const box = event.currentTarget.getBoundingClientRect();
        seek(((event.clientX - box.left) / box.width) * v.duration);
    };

    const mute = () => {
        const v = video.current;
        if (v) v.muted = !v.muted;
    };

    // Full screen takes the whole frame, so the strip and its controls come
    // along. A phone that can only put the video itself full screen does
    // that, with its own controls.
    const fullscreen = () => {
        const f = frame.current;
        const v = video.current;
        if (inFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        else if (f.requestFullscreen) f.requestFullscreen().catch(() => {});
        else if (f.webkitRequestFullscreen) f.webkitRequestFullscreen();
        else if (v && v.webkitEnterFullscreen) v.webkitEnterFullscreen();
    };

    // At the end, or if the file cannot be played, the picture comes back.
    const stop = () => {
        if (inFull() && inFull() === frame.current) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
        if (current === video.current) current = null;
        clearTimeout(timer.current);
        setStarted(false);
        setShown(false);
        setPlaying(false);
        setBusy(false);
        setAwake(false);
        setTime(0);
        if (frame.current) frame.current.style.removeProperty('--at');
    };

    const keys = (event) => {
        if (!started || event.metaKey || event.ctrlKey || event.altKey || event.target.closest('a')) return;
        const v = video.current;
        const act = {
            ArrowRight: () => seek(v.currentTime + 5),
            ArrowLeft: () => seek(v.currentTime - 5),
            f: fullscreen,
            m: mute,
        }[event.key];
        if (!act) return;
        event.preventDefault();
        act();
        wake();
    };

    // While the video plays, the seek line follows it on every frame, and
    // the time is set again only when the second changes.
    useEffect(() => {
        if (!playing) return undefined;
        let next;
        const step = () => {
            place();
            if (video.current) setTime(Math.floor(video.current.currentTime));
            next = requestAnimationFrame(step);
        };
        next = requestAnimationFrame(step);
        return () => cancelAnimationFrame(next);
    }, [playing]);

    // A video scrolled off the screen pauses.
    useEffect(() => {
        if (!playing || !('IntersectionObserver' in window)) return undefined;
        const watch = new IntersectionObserver(([entry]) => {
            if (!entry.isIntersecting && !inFull() && video.current) video.current.pause();
        });
        watch.observe(frame.current);
        return () => watch.disconnect();
    }, [playing]);

    useEffect(() => {
        if (!started) return undefined;
        // A small picture's video pauses when full screen is left.
        const change = () => {
            const on = inFull() === frame.current;
            setFull(on);
            if (!on && frame.current.offsetWidth < SMALL && video.current) video.current.pause();
        };
        document.addEventListener('fullscreenchange', change);
        document.addEventListener('webkitfullscreenchange', change);
        return () => {
            document.removeEventListener('fullscreenchange', change);
            document.removeEventListener('webkitfullscreenchange', change);
        };
    }, [started]);

    // The play mark stands in the middle of what the strip leaves of the
    // picture, so the frame is told how tall the strip is. Before the video
    // has started the height goes in --bar, and --bar is then left as it
    // was, so the mark stays where it is while the video loads. After that
    // the height goes in --lift, which the mark takes only once it has
    // faded out.
    useEffect(() => {
        const f = frame.current;
        const b = bar.current;
        if (!b || !('ResizeObserver' in window)) return undefined;
        const watch = new ResizeObserver(() => {
            const tight = f.offsetHeight - b.offsetHeight < 64;
            if (started) {
                f.style.setProperty('--lift', tight ? '0px' : `${b.offsetHeight}px`);
            } else {
                f.style.setProperty('--bar', `${b.offsetHeight}px`);
                f.dataset.tight = String(tight);
            }
        });
        watch.observe(b);
        watch.observe(f);
        return () => watch.disconnect();
    }, [started]);

    useEffect(
        () => () => {
            clearTimeout(timer.current);
            if (current && current === video.current) current = null;
        },
        []
    );

    const hasBar = started || Boolean(children);
    const state = [started && 'is-started', shown && 'is-shown', playing && 'is-playing', awake && 'is-awake', full && 'is-full'].filter(Boolean).join(' ');

    return (
        <div
            className={`${frameClass} video-frame ${state}`}
            ref={frame}
            style={clip.bars ? { '--bars': clip.bars } : undefined}
            onPointerDown={(event) => {
                pointer.current = event.pointerType;
                if (started) wake();
            }}
            onPointerMove={() => started && wake()}
            onPointerLeave={(event) => {
                if (started && event.pointerType === 'mouse' && !full) {
                    clearTimeout(timer.current);
                    setAwake(false);
                }
            }}
            onFocus={() => started && wake()}
            onKeyDown={keys}
        >
            <button
                type="button"
                className={`${shotClass} video-shot`}
                aria-label={playing ? `Pause the ${title} video` : `Play the ${title} video`}
                onClick={press}
            >
                <img
                    src={image.src}
                    srcSet={image.srcSet}
                    sizes={image.sizes}
                    width={image.width || 560}
                    height={image.height || 350}
                    alt={image.alt}
                    loading={eager ? 'eager' : 'lazy'}
                    fetchPriority={eager ? 'high' : undefined}
                    decoding="async"
                />
                {started && (
                    <video
                        ref={video}
                        src={clip.src}
                        preload="auto"
                        muted={quiet}
                        playsInline={inline}
                        onLoadedMetadata={(event) => {
                            const v = event.currentTarget;
                            const f = frame.current;
                            setLength(v.duration);
                            setCanFull(Boolean(f.requestFullscreen || f.webkitRequestFullscreen || v.webkitEnterFullscreen));
                        }}
                        onPlay={() => {
                            setPlaying(true);
                            wake();
                        }}
                        onPlaying={() => {
                            setShown(true);
                            setBusy(false);
                        }}
                        onWaiting={() => setBusy(true)}
                        onPause={() => {
                            setPlaying(false);
                            setAwake(true);
                        }}
                        onVolumeChange={(event) => setMuted(event.currentTarget.muted)}
                        onEnded={stop}
                        onError={stop}
                    />
                )}
                <span className="video-play" aria-hidden="true">
                    <span className="video-mark">{busy ? <WaitIcon size={22} /> : <PlayIcon size={22} />}</span>
                </span>
                {hint === 'open' ? (
                    <span className="card-hint" aria-hidden="true">
                        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M8 2.5v11M2.5 8h11" />
                        </svg>
                    </span>
                ) : (
                    <span className="video-hint" aria-hidden="true">
                        <PlayIcon size={14} />
                    </span>
                )}
            </button>
            {hasBar && (
                <div
                    className={`${barClass} video-bar`}
                    id={`about-${id}`}
                    ref={bar}
                    onPointerEnter={() => {
                        overBar.current = true;
                    }}
                    onPointerLeave={() => {
                        overBar.current = false;
                    }}
                >
                    {started && (
                        <div
                            className="video-scrub"
                            role="slider"
                            tabIndex={0}
                            aria-label={`Seek in the ${title} video`}
                            aria-valuemin={0}
                            aria-valuemax={Math.round(length)}
                            aria-valuenow={time}
                            aria-valuetext={`${clock(time)} of ${clock(length)}`}
                            onPointerDown={(event) => {
                                event.currentTarget.setPointerCapture(event.pointerId);
                                drag(event);
                            }}
                            onPointerMove={(event) => event.currentTarget.hasPointerCapture(event.pointerId) && drag(event)}
                        >
                            <span className="video-track">
                                <span className="video-played" />
                            </span>
                            <span className="video-thumb" />
                        </div>
                    )}
                    {children}
                    {started && (
                        <div className="video-controls">
                            <span className="video-time">
                                {clock(time)}
                                <span className="video-total"> / {clock(length)}</span>
                            </span>
                            <button type="button" className="video-button" aria-label={muted ? `Turn on the ${title} video's sound` : `Mute the ${title} video`} onClick={mute}>
                                <SoundIcon off={muted} />
                            </button>
                            {canFull && (
                                <button
                                    type="button"
                                    className="video-button"
                                    aria-label={full ? 'Leave full screen' : `Watch the ${title} video full screen`}
                                    onClick={fullscreen}
                                >
                                    <FullIcon on={full} />
                                </button>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default VideoFrame;

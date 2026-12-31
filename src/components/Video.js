import React from 'react';
import Picture from './Picture';

// A project's picture that plays the project's video in place. At rest it
// is the same screenshot every project has. A click on the picture, never on
// a link, starts the video inside the same rectangle, and a second click
// pauses it. A strip at the foot of the rectangle holds the controls: a line
// to seek along, the time, sound, and full screen. On the home page the
// same strip also holds the project's line and links, so they stay within
// reach while the video plays. The strip goes away while the video plays
// and the pointer is still, and comes back when the pointer moves.
//
// This writes only what is there at rest. src/behaviors/video.js does the rest
// in the browser, and what it has to know about the video is in the frame's
// data attributes.

const Icon = ({ size, children }) => (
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

// `clip` is the video: its file, its length in seconds and the colour of
// the bars above and under it. `image` is the screenshot shown until it
// plays, 560 by 350 unless it gives its own `width` and `height`. The
// three class names let the home page's tiles and the Projects
// page's tiles each keep their own look. `children` is what the strip
// holds beside the controls. Without any there is no strip at rest, and the
// script makes one of the class and the id given here. `hint` is `open` on the
// home page, where the first tap on a touch screen opens the strip and only the
// second plays. `muted` starts the video with no sound, which the sound button
// turns on.
const VideoFrame = ({ id, title, image, clip, frameClass, shotClass, barClass, eager, hint, muted, children }) => (
    <div
        className={`${frameClass} video-frame`}
        style={clip.bars ? { '--bars': clip.bars } : undefined}
        data-video={clip.src}
        data-seconds={clip.seconds}
        data-title={title}
        data-muted={muted}
        data-bar={children ? undefined : barClass}
        data-id={children ? undefined : id}
    >
        <button type="button" className={`${shotClass} video-shot`} aria-label={`Play the ${title} video`}>
            <Picture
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
            <span className="video-play" aria-hidden="true">
                <span className="video-mark">
                    <PlayIcon size={22} />
                </span>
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
        {children && (
            <div className={`${barClass} video-bar`} id={`about-${id}`}>
                {children}
            </div>
        )}
    </div>
);

export default VideoFrame;

import React, { useEffect, useState } from 'react';
import VideoFrame from './Video';
import '../styles/Cards.css';

// A tile on the home page: a picture with its title under it. `about` is
// what else there is to say, a line of text or the links; it slides up over
// the foot of the picture while the tile is pointed at or holds the
// keyboard's focus, and on a touch screen a tap on the picture opens and
// closes it.
//
// `note` is a small line under the title that always shows.
//
// A tile with a `video` plays it in place of the picture when the picture
// is clicked (see Video.js). Its strip slides up the same way and holds the
// same line and links, with the video's controls beside them once it plays.
const Card = ({ id, image, title, about, note, open, onToggle, onClose, video }) =>
    video ? (
        <li className={`card${open ? ' is-open' : ''}`}>
            <VideoFrame
                id={id}
                title={title}
                image={image}
                clip={video}
                frameClass="card-frame"
                shotClass="card-shot"
                barClass="card-about"
                hint="open"
                open={open}
                onOpen={onToggle}
            >
                {about}
            </VideoFrame>
            <h3 className="card-title">{title}</h3>
            {note}
        </li>
    ) : (
        <li className={`card${open ? ' is-open' : ''}`}>
            {/* A click with a mouse opens the tile like a tap does, so it closes
                again when the mouse leaves the picture. */}
            <div className="card-frame" onPointerLeave={(event) => event.pointerType === 'mouse' && open && onClose()}>
                <button
                    type="button"
                    className="card-shot"
                    aria-expanded={open}
                    aria-controls={`about-${id}`}
                    aria-label={`About ${title}`}
                    onClick={onToggle}
                >
                    <img
                        src={image.src}
                        srcSet={image.srcSet}
                        sizes={image.srcSet ? image.sizes : undefined}
                        style={image.focus ? { objectPosition: image.focus } : undefined}
                        width="560"
                        height="350"
                        alt={image.alt}
                        loading="lazy"
                        decoding="async"
                    />
                    {/* On a touch screen nothing hovers, so a small plus in the
                        corner says the tile opens. It turns to a cross while
                        the tile is open. */}
                    <span className="card-hint" aria-hidden="true">
                        <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                            <path d="M8 2.5v11M2.5 8h11" />
                        </svg>
                    </span>
                </button>
                <div className="card-about" id={`about-${id}`}>
                    {about}
                </div>
            </div>
            <h3 className="card-title">{title}</h3>
            {note}
        </li>
    );

// Which tile of a group was opened by a tap or a click, if any. A tap or
// click anywhere else closes it.
export const useOpenCard = () => {
    const [openId, setOpenId] = useState(null);

    useEffect(() => {
        if (!openId) return undefined;
        const close = (event) => {
            if (!event.target.closest('.card.is-open')) setOpenId(null);
        };
        document.addEventListener('pointerdown', close);
        return () => document.removeEventListener('pointerdown', close);
    }, [openId]);

    return {
        openId,
        toggle: (id) => setOpenId(id === openId ? null : id),
        close: () => setOpenId(null),
    };
};

export default Card;

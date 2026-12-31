import React from 'react';
import Picture from './Picture';
import VideoFrame from './Video';

// A tile on the home page: a picture with its title under it. `about` is
// what else there is to say, a line of text or the links; it slides up over
// the foot of the picture while the tile is pointed at or holds the
// keyboard's focus, and on a touch screen a tap on the picture opens and
// closes it (src/behaviors/tiles.js).
//
// `name` is the title as it is shown, where that is more than words, such as a
// link. `note` is a small line under the title that always shows.
//
// A tile with a `video` plays it in place of the picture when the picture
// is clicked (see Video.js). Its strip slides up the same way and holds the
// same line and links, with the video's controls beside them once it plays.
const Card = ({ id, image, title, name = title, about, note, video }) =>
    video ? (
        <li className="card">
            <VideoFrame id={id} title={title} image={image} clip={video} frameClass="card-frame" shotClass="card-shot" barClass="card-about" hint="open">
                {about}
            </VideoFrame>
            <h3 className="card-title">{name}</h3>
            {note}
        </li>
    ) : (
        <li className="card">
            <div className="card-frame">
                <button type="button" className="card-shot" aria-expanded="false" aria-controls={`about-${id}`} aria-label={`About ${title}`}>
                    <Picture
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
            <h3 className="card-title">{name}</h3>
            {note}
        </li>
    );

export default Card;

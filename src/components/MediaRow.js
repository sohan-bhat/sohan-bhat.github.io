import React from 'react';
import VideoFrame from './Video';

// A row of up to two short videos under a competition's links on the
// Competitions page, such as the practice launches under the American
// Rocketry Challenge. Each stands at its own shape, its picture until a
// click plays it with no sound, in the player the Projects page uses.
// The videos are listed from their folder by scripts/list-media.js.
const MediaRow = ({ videos }) => (
    <ul className="media-row">
        {videos.map((video) => (
            <li key={video.id} style={{ '--shape': `${video.width} / ${video.height}` }}>
                <VideoFrame
                    id={video.id}
                    title={video.title.charAt(0).toLowerCase() + video.title.slice(1)}
                    image={{ src: video.poster, width: video.width, height: video.height, alt: video.title }}
                    clip={{ src: video.src, seconds: video.seconds }}
                    frameClass="tile-frame"
                    shotClass="tile-play"
                    barClass="tile-bar"
                    muted
                />
            </li>
        ))}
    </ul>
);

export default MediaRow;

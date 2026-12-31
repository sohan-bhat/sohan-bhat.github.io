import React from 'react';
import Picture from './Picture';

// One photo from src/data/photos.js. `sizes` says how wide the page shows
// it, so the browser gets a picture no larger than it needs. `src` is the
// widest one, which image search reads.
const Photo = ({ photo, sizes, ...rest }) => {
    const { file, widths, size, alt } = photo;
    return (
        <Picture
            className="photo"
            src={`/imgs/${file}-${widths[widths.length - 1]}.webp`}
            srcSet={widths.map((w) => `/imgs/${file}-${w}.webp ${w}w`).join(', ')}
            sizes={sizes}
            width={size[0]}
            height={size[1]}
            alt={alt}
            {...rest}
        />
    );
};

export default Photo;

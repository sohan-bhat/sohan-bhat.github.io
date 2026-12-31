import React from 'react';
import copies from '../data/pictures.json';

// A picture of the site, which takes whatever an <img> takes. The <img> is
// the same as it would be alone, and around it a <picture> offers the AVIF
// copies first, which are smaller and look the same. A browser that cannot
// read AVIF takes the <img>'s own files, and so does image search.
// scripts/list-pictures.js lists the copies before each build, and a
// picture with none stays a plain <img>.

// The copies at every width, for a picture whose `sizes` says how wide it is
// drawn, or else the one copy with the picture's own name.
const avif = (src, sizes) => {
    const [, name, width = 0] = src.match(/^(.+?)(?:-(\d{3,4}))?\.\w+$/);
    const widths = copies[name] || [];
    if (sizes) return widths.filter(Boolean).map((w) => `${name}-${w}.avif ${w}w`).join(', ');
    return widths.includes(Number(width)) ? src.replace(/\.\w+$/, '.avif') : '';
};

// A phone may have three pixels for each point where the eye sees no more
// than two, and would take a file half as wide again. So the first size in
// `sizes`, which is the phone's, is also given at 0.64 of the width for
// such a screen, and the phone takes the file for two. `full` leaves this
// out, for a small picture that is looked at closely, such as my face.
const spare = (sizes) =>
    sizes.replace(/^(\(max-width: \d+px\)) (?:calc)?([^,]+)/, (first, phone, width) => `${phone} and (min-resolution: 2.5dppx) calc(${width} * 0.64), ${first}`);

const Picture = ({ src, srcSet, sizes, full, alt, ...rest }) => {
    const files = avif(src, sizes);
    const widths = sizes && !full ? spare(sizes) : sizes;
    const img = <img src={src} srcSet={srcSet} sizes={srcSet && widths} alt={alt} {...rest} />;
    if (!files) return img;
    return (
        <picture>
            <source type="image/avif" srcSet={files} sizes={widths} />
            {img}
        </picture>
    );
};

export default Picture;

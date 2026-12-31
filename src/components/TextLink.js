import React from 'react';
import marks from '../data/marks.json';

// A small link, which is the mark of the place the link opens and then the
// words. The mark goes by the address, so a repo has GitHub's mark, a video
// has YouTube's, and a site with no mark here has a globe. The first mark in
// src/data/marks.json whose `opens` fits the address is the one drawn, and
// scripts/build-research.js draws the same marks in the articles. The marks
// are Font Awesome's, except DOI's from Simple Icons and the outlines of
// Palomar's and Lean Pool's logos. A page of this site opens in the same
// tab, and a file or another site in a new one.
const markOf = (href) => marks.find(({ opens }) => new RegExp(opens).test(href));
const opensHere = (href) => href.startsWith('/') && !href.endsWith('.pdf');

const TextLink = ({ href, className, children, ...rest }) => {
    const { box, d, size = 1 } = markOf(href);
    return (
        <a className={className ? `text-link ${className}` : 'text-link'} href={href} {...(!opensHere(href) && { target: '_blank', rel: 'noreferrer' })} {...rest}>
            <svg viewBox={box} height={`${size}em`} aria-hidden="true" focusable="false">
                <path d={d} />
            </svg>
            <span className="lined">{children}</span>
        </a>
    );
};

export default TextLink;

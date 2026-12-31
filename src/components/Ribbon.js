import React from 'react';

// A few words on a ribbon, never a sentence and never with an icon.
// `color` is release, banner, nasa, proof, mathlib or plain (styles/Ribbon.css).
// With an address the ribbon is a link. `opens` is for a ribbon inside a
// larger link. Either way the ribbon stands up like a button, and pointed
// at shows the arrow of the See more buttons (More.js).
const Ribbon = ({ color = 'plain', href, opens = Boolean(href), children }) => {
    const className = `ribbon ribbon-${color}${opens ? ' ribbon-opens' : ''}`;
    const arrow = opens && (
        <>
            <span className="ribbon-tail" aria-hidden="true" />
            <svg
                className="ribbon-arrow"
                viewBox="0 0 16 16"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
            >
                <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
            </svg>
        </>
    );
    return href ? (
        <a className={className} href={href} {...(href.startsWith('/') ? {} : { target: '_blank', rel: 'noreferrer' })}>
            {children}
            {arrow}
        </a>
    ) : (
        <span className={className}>
            {children}
            {arrow}
        </span>
    );
};

export default Ribbon;

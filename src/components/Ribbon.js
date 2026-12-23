import React from 'react';
import '../styles/Ribbon.css';

// A few words on a ribbon, never a sentence and never with an icon.
// `color` is release, banner, nasa, proof or plain (styles/Ribbon.css).
// With an address the ribbon is a link.
const Ribbon = ({ color = 'plain', href, children }) => {
    const className = `ribbon ribbon-${color}`;
    return href ? (
        <a className={className} href={href} {...(href.startsWith('/') ? {} : { target: '_blank', rel: 'noreferrer' })}>
            {children}
        </a>
    ) : (
        <span className={className}>{children}</span>
    );
};

export default Ribbon;

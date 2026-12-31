import React from 'react';

// The way around the site, on every page: one link to each of the four
// pages, and my name first, back to the home page. The home page has my name
// as its heading, so its bar goes without, and the name glides from one place
// to the other between pages (PageChange.css). Where the screen has room beside
// the page the name is in the top left corner and the links are a column in
// that room, which stays in place while the page scrolls. On a narrower
// screen it is a bar across the top, which comes back when the page is
// scrolled up (src/behaviors/bar.js). Other pages are not shown before the
// browser has read the bar, which is what the id is for
// (scripts/page-change.js).
//
// On a phone the links are one row at a size easy to read, and the row
// slides sideways under a finger, beside the name, which stays put. While
// links are off the screen to one side, the row fades out at that side under
// a chevron, and a tap on the chevron slides the row that way
// (src/behaviors/row.js). The right side has some on nearly every phone, so
// the page starts with that chevron showing. `current` names the page being
// shown, and the home page gives none. Each article carries the same bar (see
// scripts/build-research.js).
const LINKS = [
    ['projects', 'Projects', '/projects/'],
    ['research', 'Research', '/research/'],
    ['competitions', 'Competitions', '/competitions/'],
    ['contributions', 'Contributions', '/contributions/'],
];

const Chevron = ({ side }) => (
    <button type="button" className={`toolbar-more ${side}`} tabIndex={-1} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d={side === 'right' ? 'M6 3l5 5-5 5' : 'M10 3 5 8l5 5'} />
        </svg>
    </button>
);

const Toolbar = ({ current }) => (
    <nav className="toolbar" id={current && 'first-paint'} aria-label="Site">
        <div className="container toolbar-inner">
            {current && (
                <a className="toolbar-home" href="/" aria-label="Sohan Bhat, home">
                    <span className="lined">Sohan Bhat</span>
                </a>
            )}
            <div className="toolbar-row more-right">
                <div className="toolbar-links">
                    {LINKS.map(([name, label, url]) => (
                        <a key={name} href={url} aria-current={name === current ? 'page' : undefined}>
                            {label}
                        </a>
                    ))}
                </div>
                <Chevron side="left" />
                <Chevron side="right" />
            </div>
        </div>
    </nav>
);

export default Toolbar;

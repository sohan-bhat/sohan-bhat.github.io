import React, { useEffect, useRef, useState } from 'react';
import { watchBar } from './bar';
import '../styles/Toolbar.css';

// The way around the site, on every page: one link to each of the four
// pages, and my name first, back to the home page. The home page has my name
// as its heading, so its bar goes without, and the name glides from one place
// to the other between pages (PageChange.css). Where the screen has room beside
// the page the name is in the top left corner and the links are a column in
// that room, which stays in place while the page scrolls. On a narrower
// screen it is a bar across the top, which comes back when the page is
// scrolled up (see bar.js). Other pages are not shown before the browser has
// read the bar, which is what the id is for (scripts/page-change.js).
//
// On a phone the links are one row at a size easy to read, and the row
// slides sideways under a finger, beside the name, which stays put. While
// links are off the screen to one side, the row fades out at that side under
// a chevron, and a tap on the chevron slides the row that way. `current`
// names the page being shown, and the home page gives none. Each article
// carries the same bar (see scripts/build-research.js).
const LINKS = [
    ['projects', 'Projects', '/projects/'],
    ['research', 'Research', '/research/'],
    ['competitions', 'Competitions', '/competitions/'],
    ['contributions', 'Contributions', '/contributions/'],
];

const Chevron = ({ side, onClick }) => (
    <button type="button" className={`toolbar-more ${side}`} onClick={onClick} tabIndex={-1} aria-hidden="true">
        <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" focusable="false">
            <path d={side === 'right' ? 'M6 3l5 5-5 5' : 'M10 3 5 8l5 5'} />
        </svg>
    </button>
);

const Toolbar = ({ current }) => {
    const row = useRef(null);
    // Which sides have links off the screen. The right side has some on
    // nearly every phone, so the page starts with that chevron showing.
    const [more, setMore] = useState({ left: false, right: true });

    useEffect(() => {
        const links = row.current;
        const read = () => {
            const end = links.scrollWidth - links.clientWidth;
            setMore({ left: links.scrollLeft > 8, right: links.scrollLeft < end - 8 });
        };
        // The link to the page being shown may start out of view, so the
        // row is slid until the link shows whole.
        const link = links.querySelector('[aria-current]');
        const past = link ? link.getBoundingClientRect().right - (links.getBoundingClientRect().right - 56) : 0;
        if (past > 0) links.scrollLeft += past;
        read();
        links.addEventListener('scroll', read, { passive: true });
        const resized = new ResizeObserver(read);
        resized.observe(links);
        return () => {
            links.removeEventListener('scroll', read);
            resized.disconnect();
        };
    }, []);

    useEffect(watchBar, []);

    const slide = (direction) => () => {
        const links = row.current;
        const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        links.scrollBy({ left: direction * links.clientWidth * 0.6, behavior: smooth ? 'smooth' : 'auto' });
    };

    return (
        <nav className="toolbar" id={current && 'first-paint'} aria-label="Site">
            <div className="container toolbar-inner">
                {current && (
                    <a className="toolbar-home" href="/" aria-label="Sohan Bhat, home">
                        Sohan Bhat
                    </a>
                )}
                <div className={`toolbar-row${more.left ? ' more-left' : ''}${more.right ? ' more-right' : ''}`}>
                    <div className="toolbar-links" ref={row}>
                        {LINKS.map(([name, label, url]) => (
                            <a key={name} href={url} aria-current={name === current ? 'page' : undefined}>
                                {label}
                            </a>
                        ))}
                    </div>
                    <Chevron side="left" onClick={slide(-1)} />
                    <Chevron side="right" onClick={slide(1)} />
                </div>
            </div>
        </nav>
    );
};

export default Toolbar;

import React, { useEffect, useRef } from 'react';
import '../styles/Toolbar.css';

// The bar across the top of every page: the S on the left, back to the home
// page, and one link to each of the five pages on the right. A phone has no
// S. The links are one row there at a size easy to read, the row slides
// sideways under a finger, and the last link in view fades out to show
// that more follow. Away from the home page a phone's row starts with
// Home, since the S is gone. `current` names the page being shown. Each
// write-up carries the same bar (see scripts/build-write-ups.js).
const LINKS = [
    ['projects', 'Projects', '/projects/'],
    ['write-ups', 'Write-ups', '/write-ups/'],
    ['robotics', 'Robotics', '/robotics/'],
    ['honors', 'Honors', '/honors/'],
    ['contributions', 'Contributions', '/contributions/'],
];

const Toolbar = ({ current }) => {
    // On a phone the link to the page being shown may start out of view,
    // so the row is slid until the link shows whole.
    const row = useRef(null);
    useEffect(() => {
        const links = row.current;
        const link = links && links.querySelector('[aria-current]');
        if (!link) return;
        const past = link.getBoundingClientRect().right - (links.getBoundingClientRect().right - 56);
        if (past > 0) links.scrollLeft += past;
    }, []);

    return (
        <nav className="toolbar" aria-label="Site">
            <div className="container toolbar-inner">
                <a className="toolbar-home" href="/" aria-label="Sohan Bhat, home">
                    <img src="/favicon.svg?v=2" alt="" width="26" height="26" />
                </a>
                <div className="toolbar-links" ref={row}>
                    {current && (
                        <a className="toolbar-phone-home" href="/">
                            Home
                        </a>
                    )}
                    {LINKS.map(([name, label, url]) => (
                        <a key={name} href={url} aria-current={name === current ? 'page' : undefined}>
                            {label}
                        </a>
                    ))}
                </div>
            </div>
        </nav>
    );
};

export default Toolbar;

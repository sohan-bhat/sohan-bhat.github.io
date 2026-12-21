import React, { useEffect, useRef, useState } from 'react';
import '../styles/PageHead.css';

// The top of every page but the home page: the page's name on the left and
// its tabs, where it has any, on the right, over one line that runs the
// page's width. Projects passes its own tabs, which list one kind of
// project. A page in several parts passes `parts`, each an id and a label,
// and gets one tab to each part. Those tabs stay at the top of the screen
// while the page scrolls, and the tab of the part being read is marked.
const PageHead = ({ title, parts, children }) => (
    <header className={`page-head${parts ? ' stays' : ''}`}>
        <h1 className="section-title">{title}</h1>
        {parts ? <Parts parts={parts} /> : children}
    </header>
);

const Parts = ({ parts }) => {
    const row = useRef(null);
    const [current, setCurrent] = useState(parts[0].id);

    // The part being read is the one that crosses a line a quarter of the
    // way down the screen.
    useEffect(() => {
        const seen = new IntersectionObserver(
            (entries) => {
                const entry = entries.find((e) => e.isIntersecting);
                if (entry) setCurrent(entry.target.id);
            },
            { rootMargin: '-25% 0px -75% 0px' }
        );
        parts.forEach(({ id }) => seen.observe(document.getElementById(id)));
        return () => seen.disconnect();
    }, [parts]);

    // On a phone the tabs slide sideways, so the marked one is kept in view.
    useEffect(() => {
        const tab = row.current.querySelector('[aria-current]');
        row.current.scrollLeft = tab.offsetLeft - (row.current.clientWidth - tab.offsetWidth) / 2;
    }, [current]);

    return (
        <nav className="page-tabs" aria-label="Parts of this page" ref={row}>
            {parts.map(({ id, label }) => (
                <a key={id} className="page-tab" href={`#${id}`} aria-current={id === current ? 'location' : undefined}>
                    {label}
                </a>
            ))}
        </nav>
    );
};

export default PageHead;

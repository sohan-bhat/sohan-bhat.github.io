import React, { useEffect, useRef, useState } from 'react';
import '../styles/PageHead.css';

// The top of every page but the home page: the page's name on the left and
// its tabs, where it has any, on the right. Projects passes its own tabs,
// which list one kind of project. A page in several parts passes `parts`,
// each an id and a label, and gets one tab to each part. That head stays at
// the top of the screen while the page scrolls, on a paper card that shows
// only then, and the tab of the part being read is marked. More than seven
// tabs do not fit beside the name, so then the tabs go in a row under the
// name on every screen, and the tabs alone stay.
const BESIDE = 7;

const PageHead = ({ title, parts, children }) => {
    const start = useRef(null);
    const many = Boolean(parts) && parts.length > BESIDE;
    const [floating, setFloating] = useState(false);

    // The head floats once its place in the page is above the place it
    // stops at, its `top` in PageHead.css, which is another number on
    // narrow screens and lower while the site's bar is back above it.
    useEffect(() => {
        if (!parts) return undefined;
        const narrow = window.matchMedia('(max-width: 940px)');
        const wide = window.matchMedia('(min-width: 1280px)');
        const root = document.documentElement;
        let seen;
        const watch = () => {
            if (seen) seen.disconnect();
            const rem = parseFloat(getComputedStyle(root).fontSize);
            const bar = !wide.matches && root.classList.contains('bar-back') ? document.querySelector('.toolbar').offsetHeight : 0;
            const top = (narrow.matches ? -2.5 : many ? -3 : 0.75) * rem + bar;
            seen = new IntersectionObserver(([entry]) => setFloating(!entry.isIntersecting && entry.boundingClientRect.top < top), {
                rootMargin: `${-top}px 0px 0px 0px`,
            });
            seen.observe(start.current);
        };
        watch();
        narrow.addEventListener('change', watch);
        wide.addEventListener('change', watch);
        window.addEventListener('bar', watch);
        return () => {
            seen.disconnect();
            narrow.removeEventListener('change', watch);
            wide.removeEventListener('change', watch);
            window.removeEventListener('bar', watch);
        };
    }, [parts, many]);

    return (
        <>
            {parts && <div ref={start} />}
            <header className={`page-head${parts ? ' stays' : ''}${many ? ' many' : ''}${floating ? ' floating' : ''}`}>
                <h1 className="section-title">{title}</h1>
                {parts ? <Parts parts={parts} /> : children}
            </header>
        </>
    );
};

const Parts = ({ parts }) => {
    const [current, setCurrent] = useState(parts[0].id);
    const read = useRef(parts[0].id);
    const going = useRef(null);
    const clicked = useRef(0);

    // The part being read is the one that crosses a line a quarter of the
    // way down the screen. On the way to a clicked tab the parts passed are
    // not marked, so the mark slides once, straight to that tab.
    useEffect(() => {
        const seen = new IntersectionObserver(
            (entries) => {
                const entry = entries.find((e) => e.isIntersecting);
                if (!entry) return;
                read.current = entry.target.id;
                if (!going.current) setCurrent(read.current);
            },
            { rootMargin: '-25% 0px -75% 0px' }
        );
        parts.forEach(({ id }) => seen.observe(document.getElementById(id)));
        // An earlier scroll that the click cut short ends just after it.
        const arrive = () => {
            if (!going.current || Date.now() - clicked.current < 100) return;
            clearTimeout(going.current);
            going.current = null;
            setCurrent(read.current);
        };
        document.addEventListener('scrollend', arrive);
        return () => {
            seen.disconnect();
            clearTimeout(going.current);
            document.removeEventListener('scrollend', arrive);
        };
    }, [parts]);

    // The timer is for a browser with no scrollend event, and for a tab
    // whose part is already in place.
    const go = (id) => () => {
        clearTimeout(going.current);
        clicked.current = Date.now();
        going.current = setTimeout(() => {
            going.current = null;
            setCurrent(read.current);
        }, 1500);
        setCurrent(id);
    };

    return (
        <Tabs as="nav" aria-label="Parts of this page" open={current}>
            {parts.map(({ id, label }) => (
                <a key={id} className="page-tab" href={`#${id}`} aria-current={id === current ? 'location' : undefined} onClick={go(id)}>
                    {label}
                </a>
            ))}
        </Tabs>
    );
};

// A row of tabs with one orange mark, which slides to the open tab. `open`
// names that tab. On a phone the row slides sideways too, so the open tab
// stays in view.
export const Tabs = ({ as: Row = 'div', open, children, ...rest }) => {
    const row = useRef(null);
    const mark = useRef(null);

    useEffect(() => {
        const tabs = row.current;
        const place = () => {
            const tab = tabs.querySelector("[aria-current], [aria-pressed='true']");
            mark.current.style.transform = `translateX(${tab.offsetLeft}px) scaleX(${tab.offsetWidth / 100})`;
            return tab;
        };
        const tab = place();
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        tabs.scrollTo({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior: still ? 'auto' : 'smooth' });
        const resized = new ResizeObserver(place);
        resized.observe(tabs);
        return () => resized.disconnect();
    }, [open]);

    return (
        <Row className="page-tabs" ref={row} {...rest}>
            {children}
            <span className="page-tab-mark" ref={mark} aria-hidden="true" />
        </Row>
    );
};

export default PageHead;

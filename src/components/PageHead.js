import React from 'react';

// The top of every page but the home page: the page's name on the left and
// its tabs, where it has any, on the right. Projects passes its own tabs,
// which list one kind of project. A page in several parts passes `parts`,
// each an id and a label, and gets one tab to each part. That head stays at
// the top of the screen while the page scrolls, on a paper card that shows
// only then (src/behaviors/head.js), and the tab of the part being read is
// marked (src/behaviors/tabs.js). More than seven tabs do not fit beside the
// name, so then the tabs go in a row under the name on every screen, and the
// tabs alone stay.
const BESIDE = 7;

const PageHead = ({ title, parts, children }) => (
    <>
        {/* Marks the head's place in the page once the head has left it. */}
        {parts && <div />}
        <header className={`page-head${parts ? ' stays' : ''}${parts && parts.length > BESIDE ? ' many' : ''}`}>
            <h1 className="section-title">{title}</h1>
            {parts ? (
                <Tabs as="nav" aria-label="Parts of this page">
                    {parts.map(({ id, label }, i) => (
                        <a key={id} className="page-tab" href={`#${id}`} aria-current={i === 0 ? 'location' : undefined}>
                            {label}
                        </a>
                    ))}
                </Tabs>
            ) : (
                children
            )}
        </header>
    </>
);

// A row of tabs with one orange mark, which slides to the open tab. The
// first tab is the open one until another is clicked or read.
export const Tabs = ({ as: Row = 'div', children, ...rest }) => (
    <Row className="page-tabs" {...rest}>
        {children}
        <span className="page-tab-mark" aria-hidden="true" />
    </Row>
);

export default PageHead;

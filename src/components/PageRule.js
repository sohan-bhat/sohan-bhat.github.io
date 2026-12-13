import React from 'react';

// The underline of a page's heading: one short, thin stroke under the word
// itself, drawn as if by hand, and the same stroke on every page. The
// stroke is as wide as the heading's word and keeps the one thickness at
// any width.
const PageRule = () => (
    <svg className="page-rule" viewBox="0 0 200 11" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <path d="M2 4 C 50 9, 140 9, 198 3" vectorEffect="non-scaling-stroke" />
    </svg>
);

export default PageRule;

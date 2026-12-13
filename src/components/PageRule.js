import React from 'react';

// The underline of a page's heading: one short, thin stroke under the word
// itself, drawn as if by hand. There are five strokes, and a script in
// public/index.html sets data-rule on the page to a number from 0 to 4 at
// random on each visit, so the stroke changes from visit to visit. Each
// page lists the five in its own order, starting at `start`, so two pages
// seen on one visit show two different strokes. A stroke is as wide as the
// heading's word and keeps the one thickness at any width.
const LINES = [
    // One stroke that dips in the middle.
    'M2 4 C 50 9, 140 9, 198 3',
    // A slow wave.
    'M2 6 C 28 1, 52 1, 78 5 S 128 10, 154 5 S 186 2, 198 4',
    // A stroke that turns and comes halfway back under itself.
    'M3 3 C 60 2, 140 2, 197 3 C 160 6, 120 7, 78 8',
    // A stroke that climbs a little from left to right.
    'M2 8 C 60 7, 130 5, 198 2',
    // Small waves, like a pen that could not keep still.
    'M2 5 q 10 -5 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 t 20 0 q 8 -3 16 -2',
];

const PageRule = ({ start = 0 }) => (
    <svg className="page-rule" viewBox="0 0 200 11" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        {LINES.map((_, i) => (
            <path key={i} d={LINES[(start + i) % LINES.length]} vectorEffect="non-scaling-stroke" />
        ))}
    </svg>
);

export default PageRule;

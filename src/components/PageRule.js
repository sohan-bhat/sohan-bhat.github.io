import React from 'react';

// The line under a page's heading, drawn as if by hand. There are five
// lines, and a script in public/index.html sets data-rule on the page to a
// number from 0 to 4 at random on each visit, so the line changes from
// visit to visit. Each page lists the five in its own order, starting at
// `start`, so two pages seen on one visit show two different lines. The
// lines are drawn 1000 wide and cut at the right edge, so a phone shows
// the left part of a line at its true shape.
const LINES = [
    // A loop near the start, then a long, slightly uneven stroke.
    'M2 15 C 50 14, 100 16, 132 14 C 162 12, 172 1, 156 3 C 140 5, 142 21, 178 17 C 300 11, 520 16, 760 12 S 920 14, 998 12',
    // Small waves that grow, then settle into a long stroke.
    'M2 12 q 9 -6 18 0 t 18 0 t 18 0 q 11 -9 22 0 t 22 0 t 22 0 q 13 -11 26 0 t 26 0 C 230 12, 420 15, 600 12 S 900 10, 998 13',
    // Two strokes laid over each other, like a line drawn twice.
    'M2 11 C 260 8, 560 14, 998 10 M 8 15 C 300 16, 640 11, 996 15',
    // A slow wave the whole way across.
    'M2 12 C 60 4, 120 4, 180 12 S 300 20, 360 12 S 480 4, 540 12 S 660 20, 720 12 S 840 4, 900 12 S 980 16, 998 13',
    // A sharp zigzag at the start, then a straight stroke.
    'M2 12 L 16 5 L 30 18 L 44 5 L 58 18 L 72 5 L 86 18 L 100 8 C 220 13, 520 11, 998 12',
];

const PageRule = ({ start = 0 }) => (
    <svg className="page-rule" viewBox="0 0 1000 24" preserveAspectRatio="xMinYMid slice" aria-hidden="true" focusable="false">
        {LINES.map((_, i) => (
            <path key={i} d={LINES[(start + i) % LINES.length]} />
        ))}
    </svg>
);

export default PageRule;

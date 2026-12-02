import React from 'react';

// When a write-up was published, as numbers: 11/25/2026, or 11/2026 where
// only the month is known. `date` is 2026-11-25 or 2026-11, as
// scripts/build-write-ups.js writes it. Goes straight after a write-up's
// title, on the title's own line. The space before the date is one that a
// line cannot break at, so the date never drops to a line by itself: the
// title's last word goes down with it.
const PostDate = ({ date }) => {
    const [year, month, day] = date.split('-');
    return (
        <>
            {'\u00a0'}
            <time className="post-date" dateTime={date}>
                {[month, day, year].filter(Boolean).join('/')}
            </time>
        </>
    );
};

export default PostDate;

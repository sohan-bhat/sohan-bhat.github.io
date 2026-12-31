import React from 'react';

// The heading of one of the home page's highlights, over a thin line. The
// outer span holds the words as one run of text, so a heading that wraps has a
// line under each row.
const TallyHeading = ({ children }) => (
    <strong>
        <span>
            <span className="lined heading">{children}</span>
        </span>
    </strong>
);

export default TallyHeading;

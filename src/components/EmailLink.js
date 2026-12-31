import React from 'react';

// An email address as a link that starts a new message to it in Gmail. On
// a computer the link opens Gmail's compose page in a new tab, and on a phone
// a click opens the Gmail app instead (src/behaviors/email.js).
const EmailLink = ({ address, className }) => (
    <a href={`https://mail.google.com/mail/?view=cm&fs=1&to=${address}`} target="_blank" rel="noreferrer" className={`${className} email`}>
        {address}
    </a>
);

export default EmailLink;

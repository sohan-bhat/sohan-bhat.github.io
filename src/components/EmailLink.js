import React from 'react';

// An email address as a link that starts a new message to it in Gmail. On
// a computer the link opens Gmail's compose page in a new tab. On a phone a
// click opens the Gmail app with the address filled in: on Android through
// an intent for the Gmail app, and on an iPhone or iPad through the Gmail
// app's own scheme. A phone without the Gmail app gets the compose page.
const compose = (address) => `https://mail.google.com/mail/?view=cm&fs=1&to=${address}`;
const android = (address) =>
    `intent:${address}#Intent;scheme=mailto;package=com.google.android.gm;S.browser_fallback_url=${encodeURIComponent(compose(address))};end`;
const apple = (address) => `googlegmail://co?to=${address}`;

const openApp = (address) => (event) => {
    const agent = navigator.userAgent;
    const onApple = /iPhone|iPad|iPod/.test(agent) || (/Macintosh/.test(agent) && navigator.maxTouchPoints > 1);
    if (/Android/.test(agent)) {
        event.preventDefault();
        window.location.href = android(address);
    } else if (onApple) {
        event.preventDefault();
        window.location.href = apple(address);
        // The page is still showing a moment later only when no app took
        // the address, so the compose page opens.
        setTimeout(() => {
            if (document.visibilityState === 'visible') {
                window.location.href = compose(address);
            }
        }, 1500);
    }
};

const EmailLink = ({ address, className }) => (
    <a href={compose(address)} target="_blank" rel="noreferrer" className={className} onClick={openApp(address)}>
        {address}
    </a>
);

export default EmailLink;

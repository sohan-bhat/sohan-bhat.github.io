import React from 'react';
import EmailLink from './EmailLink';
import Profiles from './Profiles';

// The copyright mark, drawn: a C in a ring.
const CopyrightMark = () => (
    <svg className="footer-mark" viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" aria-hidden="true">
        <circle cx="8" cy="8" r="6.6" />
        <path d="M10.2 6.2a2.9 2.9 0 1 0 0 3.6" />
    </svg>
);

// The copyright line, whose year the browser keeps right between builds
// (src/behaviors/year.js), then the ways to reach me: the email, the CV as a
// quiet push button, and the icons.
const Footer = () => (
    <footer className="footer">
        <div className="container footer-inner">
            <p className="footer-name">
                <CopyrightMark />
                <span>
                    <span className="visually-hidden">Copyright </span>
                    <span className="footer-year">{new Date().getFullYear()}</span> Sohan Bhat
                </span>
            </p>
            <div className="footer-links">
                <EmailLink address="sohanrambhat@gmail.com" className="footer-email text-link regular" />
                <a href="/sohan-bhat-cv.pdf" className="footer-cv push quiet">
                    CV
                </a>
                <div className="footer-icons">
                    <Profiles className="footer-icon" all />
                </div>
            </div>
        </div>
    </footer>
);

export default Footer;

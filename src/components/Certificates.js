import React from 'react';
import More from './More';
import certificates from '../data/certificates';
import '../styles/Certificates.css';

// A sheet of paper with a folded corner and two lines of text.
const PdfIcon = () => (
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
        <path d="M14 3v5h5" />
        <path d="M9 13h6" />
        <path d="M9 17h6" />
    </svg>
);

// The home page's certificates: the newest five of those not kept to the
// Honors page.
const onHome = certificates.filter((c) => c.home !== false).slice(0, 5);

// A certificate's words: its title, then one line with who gave it and the
// year and at most two links, which stay together where the line wraps.
// Verify opens the issuer's own page for it. The icon opens our copy of
// the PDF. Both open in a new tab, and a certificate
// with no issuer page has only the icon. `short` shows the short title
// where a certificate has one, to stay on one line.
const Words = ({ certificate: c, short, Title }) => (
    <>
        <Title className="cert-title" id={`cert-${c.id}`}>
            {(short && c.short) || c.title}
        </Title>
        <p className="cert-meta">
            <span>
                {c.issuer}, {c.earned.slice(0, 4)}
            </span>
            <span className="cert-links">
                {c.verify && (
                    <a className="cert-link text-link" href={c.verify} target="_blank" rel="noreferrer" aria-label={`Verify the ${c.title.replace(/ certificate$/, '')} certificate`}>
                        Verify
                    </a>
                )}
                {c.file && (
                    <a
                        className="cert-pdf"
                        href={c.file}
                        target="_blank"
                        rel="noreferrer"
                        title="View certificate PDF"
                        aria-label="View certificate PDF"
                        aria-describedby={`cert-${c.id}`}
                    >
                        <PdfIcon />
                    </a>
                )}
            </span>
        </p>
    </>
);

// A curly brace, drawn, as tall as whatever it stands beside. It is three
// fixed pieces, the hook at the top, the point in the middle and the hook at
// the bottom, with two straight lines between them that take up the rest of
// the height. So the hooks and the point keep their shape at any height,
// and a longer list only makes the straight lines longer. `side` is left
// or right; the right one is the left one mirrored.
export const Brace = ({ side }) => (
    <span className={`brace brace-${side}`} aria-hidden="true">
        <svg viewBox="0 0 12 22" width="12" height="22" focusable="false">
            <path d="M11 1C7 1 6 5 6 15V22" />
        </svg>
        <i />
        <svg viewBox="0 0 12 34" width="12" height="34" focusable="false">
            <path d="M6 0V5C6 12 5 16 1 17 5 18 6 22 6 29V34" />
        </svg>
        <i />
        <svg viewBox="0 0 12 22" width="12" height="22" focusable="false">
            <path d="M6 0V7C6 17 7 21 11 21" />
        </svg>
    </span>
);

// One certificate as a compact row, as on the home page.
export const Certificate = ({ certificate, short, Title = 'h3' }) => (
    <li className="cert-entry">
        <Words certificate={certificate} short={short} Title={Title} />
    </li>
);

// One certificate in the Honors page's gallery: a picture of it in a frame,
// every frame the same shape, and its words underneath, or beside it on a
// phone. `eager` is for the pictures a visitor sees first; the rest load
// when scrolled to.
export const CertificateShot = ({ certificate: c, eager }) => (
    <li className="cert-shot">
        <div className="cert-frame">
            <img
                src={`/imgs/cert-${c.id}-1120.webp`}
                srcSet={`/imgs/cert-${c.id}-560.webp 560w, /imgs/cert-${c.id}-1120.webp 1120w`}
                sizes="(max-width: 700px) 120px, 302px"
                width={c.picture[0]}
                height={c.picture[1]}
                alt={`${c.title.replace(/ certificate$/, '')} certificate from ${c.issuer}`}
                loading={eager ? 'eager' : 'lazy'}
                decoding="async"
            />
        </div>
        <div className="cert-entry">
            <Words certificate={c} Title="h3" />
        </div>
    </li>
);

// Certificates on the home page, under my photo. The View all
// link at the end of the heading's row opens the Honors page at its
// certificates, where every one has its picture. The list is src/data/certificates.js.
const Certificates = () => (
    <div className="hero-certs" id="certificates">
        <div className="section-head">
            <h2 className="section-title">Certificates</h2>
            <More href="/honors/#certificates" place="head" rest="certificates">
                View all
            </More>
        </div>
        {/* One brace on each side of the whole list. The braces are as tall
            as the list, so adding a certificate to the data makes them
            longer with no other change. */}
        <div className="cert-braced">
            <Brace side="left" />
            <ul className="cert-list">
                {onHome.map((c) => (
                    <Certificate key={c.id} certificate={c} short />
                ))}
            </ul>
            <Brace side="right" />
        </div>
        <More href="/honors/#certificates" place="foot" rest="certificates">
            View all
        </More>
    </div>
);

export default Certificates;

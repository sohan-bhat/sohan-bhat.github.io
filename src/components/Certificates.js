import React from 'react';
import TextLink from './TextLink';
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

// A certificate's words: its title, then one line with who gave it and the
// year and at most two links, which stay together where the line wraps.
// Verify opens the issuer's own page for it. The icon opens our copy of
// the PDF. Both open in a new tab, and a certificate
// with no issuer page has only the icon.
const Words = ({ certificate: c }) => (
    <>
        <h3 className="cert-title" id={`cert-${c.id}`}>
            {c.title}
        </h3>
        <p className="cert-meta">
            <span>
                {c.issuer}, {c.earned.slice(0, 4)}
            </span>
            <span className="cert-links">
                {c.verify && (
                    <TextLink className="cert-link" href={c.verify} aria-label={`Verify the ${c.title.replace(/ certificate$/, '')} certificate`}>
                        Verify
                    </TextLink>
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

// One certificate in the Competitions page's gallery: a picture of it in a frame,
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
            <Words certificate={c} />
            {c.about && <p className="cert-about">{c.about}</p>}
        </div>
    </li>
);

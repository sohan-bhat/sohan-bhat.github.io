import React, { useRef } from 'react';
import EmailLink from './EmailLink';
import Profiles from './Profiles';
import ScholarButton from './ScholarButton';
import Photo from './Photo';
import TextLink from './TextLink';
import photos from '../data/photos';
import '../styles/Header.css';

// The intro: the name, one line and the links, then one sentence about what
// I build over a button for my Google Scholar profile, all beside my photo,
// which has my town and my school year in one small row above it.
//
// The photo is a button: a click or a tap opens the whole photo in a dialog
// over the page, with a link to the Photos page, which closes on its cross,
// on Escape, or on a click outside the photo.
const Header = () => {
    const dialog = useRef(null);

    return (
    <header className="header" id="intro">
        <div className="container hero-layout">
            <div className="hero-text">
                <h1 className="title">Sohan Bhat</h1>
                <p className="subtitle">Passionate about teaching machines to think.</p>

                <div className="social-links">
                    <EmailLink address="sohanrambhat@gmail.com" className="social-email text-link regular" />
                    <Profiles className="social-link" />
                    <span className="cv-spot">
                        <a className="hero-cv push" href="/sohan-bhat-cv.pdf" target="_blank" rel="noreferrer">
                            CV
                        </a>
                        {/* On a wide screen an arrow drawn as if by hand runs
                            from beside my photo to the button, with a curl
                            where it starts and a loop on the way. Its two
                            ends keep their shape and the stroke between them
                            stretches to fit the room. */}
                        <span className="cv-from-photo" aria-hidden="true">
                            <span className="cv-from-photo-parts">
                                <svg viewBox="0 0 110 44" width="110" height="44" focusable="false">
                                    <path d="M110 28C98 28 90 30.5 80 27C68 23 60 12 66 6C71.5 0.5 82 4 80 14C78.5 22 66 28.5 50 29C36 29.5 18 28.5 4 27" />
                                    <path d="M11.5 20.5 4 27l8 5.5" />
                                </svg>
                                <svg className="cv-from-photo-mid" viewBox="0 0 100 44" height="44" preserveAspectRatio="none" focusable="false">
                                    <path vectorEffect="non-scaling-stroke" d="M100 28C85 28 82 33 68 32S45 22 30 23.5S12 28 0 28" />
                                </svg>
                                <svg viewBox="0 0 40 44" width="40" height="44" focusable="false">
                                    <path d="M35 28H0" />
                                </svg>
                            </span>
                        </span>
                        {/* On a phone the photo is far above the button, so a
                            short arrow, drawn the same way, loops down to
                            point at it. */}
                        <svg className="arrow cv-arrow" viewBox="0 0 64 40" width="64" height="40" aria-hidden="true" focusable="false">
                            <path d="M58 4C60 14 56 23 46 25C38 26.5 32 21 36 16C40 11 48 15 45 21C42 27 30 29.5 4 29" />
                            <path d="M11 23 4 29l7.5 5.5" />
                        </svg>
                    </span>
                </div>
            </div>

            <p className="hero-facts">
                <span>Based in Frisco, Texas</span>
                <span>Sophomore</span>
            </p>

            <button
                type="button"
                className="hero-photo-button"
                aria-label="Open my photo larger"
                aria-haspopup="dialog"
                onClick={() => dialog.current.showModal()}
            >
                {/* The smallest two are for phones, which show the photo at
                    76px. Image search reads the widest one, in src. */}
                <img
                    className="hero-photo"
                    src="/imgs/sohan-bhat-portrait-1200.webp"
                    srcSet={[160, 240, 320, 600, 1200].map((w) => `/imgs/sohan-bhat-portrait-${w}.webp ${w}w`).join(', ')}
                    sizes="(max-width: 600px) 76px, 270px"
                    width="230"
                    height="230"
                    fetchPriority="high"
                    alt="Sohan Bhat"
                />
            </button>

            <div className="hero-bio">
                <p>
                    I build software from first principles, including tools for AI
                    agents, neural networks, and robots.
                </p>
                <ScholarButton />
            </div>

            {/* The whole photo, larger, over a link to the others. A click
                on the dark around it lands on the dialog itself and closes
                it. The dialog is the last piece of the intro and carries the
                id first-paint, so no page is shown before the browser has
                read the whole intro (scripts/page-change.js). On a phone the
                photo and the sentence stand above the links, and a page shown
                sooner would push the links down. */}
            <dialog
                ref={dialog}
                id="first-paint"
                className="photo-dialog"
                aria-label="Photo of Sohan Bhat"
                onClick={(event) => event.target === dialog.current && dialog.current.close()}
            >
                <Photo photo={photos[0]} sizes="(max-width: 600px) 92vw, 560px" loading="lazy" decoding="async" />
                <TextLink className="photo-more" href="/photos/">
                    More photos
                </TextLink>
                <button type="button" className="photo-close" aria-label="Close" onClick={() => dialog.current.close()}>
                    <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                        <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" />
                    </svg>
                </button>
            </dialog>
        </div>
    </header>
    );
};

export default Header;

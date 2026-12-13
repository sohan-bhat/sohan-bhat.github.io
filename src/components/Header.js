import React, { useRef } from 'react';
import { FaGithub, FaXTwitter, FaInstagram, FaLocationDot } from 'react-icons/fa6';
import NomineeTag from './NomineeTag';
import EmailLink from './EmailLink';
import { projects, ownerPicture } from './Pulls';
import '../styles/Header.css';

// The intro: the name, one line, my top honor, a tag for my first merged
// fix in another project, and the links, beside my
// photo, which has my town in one small row above it and one sentence about
// what I build under it. The honor
// is one link to the Honors page: NASA Space Apps' own Global Nominee tag
// with the contest and year beside it.
// Write-ups and Certificates follow it in src/pages/Home.js.
//
// The photo is a button: a click or a tap opens it larger in a dialog over
// the page, which closes on its cross, on Escape, or on a click outside the
// photo.
const Header = () => {
    const dialog = useRef(null);

    return (
    <header className="header" id="intro">
        <div className="container hero-layout">
            <div className="hero-text">
                <h1 className="title">Sohan Bhat</h1>
                <p className="subtitle">Passionate about teaching machines to think.</p>

                <p className="hero-honor">
                    <a href="/honors/">
                        <NomineeTag />{' '}
                        <span>NASA Space Apps 2026</span>
                    </a>
                    {/* One tag in the first one's form for each project
                        that merged code of mine: the project's picture,
                        left out where the picture is one person's face,
                        the project as the one I contributed to, then
                        each merged pull request's number as a link. */}
                    {projects.map((project) => (
                        <span className={`merged-tag${project.person ? ' plain' : ''}`} key={project.name}>
                            {!project.person && <img className="merged-tag-mark" src={ownerPicture(project.owner)} width="20" height="20" alt="" decoding="async" />}
                            <span>{project.name} contributor</span>
                            {project.pulls.map((pull) => (
                                <a key={pull.number} href={pull.url} target="_blank" rel="noreferrer" aria-label={`${project.name} pull request ${pull.number}`}>
                                    #{pull.number}
                                </a>
                            ))}
                        </span>
                    ))}
                </p>

                <div className="social-links">
                    <EmailLink address="sohanrambhat@gmail.com" className="social-email text-link" />
                    <a
                        href="https://github.com/sohan-bhat"
                        target="_blank"
                        rel="me noreferrer"
                        className="social-link"
                        aria-label="Sohan on GitHub"
                    >
                        <FaGithub />
                    </a>
                    <a
                        href="https://x.com/The_Sohan_Bhat"
                        target="_blank"
                        rel="me noreferrer"
                        className="social-link"
                        aria-label="Sohan on X"
                    >
                        <FaXTwitter />
                    </a>
                    <a
                        href="https://www.instagram.com/thesohanbhat"
                        target="_blank"
                        rel="me noreferrer"
                        className="social-link"
                        aria-label="Sohan on Instagram"
                    >
                        <FaInstagram />
                    </a>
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
                <span className="hero-place">
                    <FaLocationDot aria-hidden="true" />
                    Frisco, Texas
                </span>
            </p>

            <button
                type="button"
                className="hero-photo-button"
                aria-label="Open my photo larger"
                aria-haspopup="dialog"
                onClick={() => dialog.current.showModal()}
            >
                <img
                    className="hero-photo"
                    src="/imgs/sohan-320.webp"
                    srcSet="/imgs/sohan-320.webp 320w, /imgs/sohan-600.webp 600w, /imgs/sohan-1200.webp 1200w"
                    sizes="(max-width: 600px) 76px, 270px"
                    width="230"
                    height="230"
                    fetchPriority="high"
                    alt="Sohan Bhat in the Rocky Mountains"
                />
            </button>

            <p className="hero-bio">
                I build software from first principles, including tools for AI
                agents, neural networks, and robots.
            </p>

            {/* The photo, larger. A click on the dark around it lands on
                the dialog itself and closes it. */}
            <dialog
                ref={dialog}
                className="photo-dialog"
                aria-label="Photo of Sohan Bhat"
                onClick={(event) => event.target === dialog.current && dialog.current.close()}
            >
                <img
                    src="/imgs/sohan-600.webp"
                    srcSet="/imgs/sohan-600.webp 600w, /imgs/sohan-1200.webp 1200w"
                    sizes="(max-width: 600px) 92vw, 560px"
                    width="560"
                    height="560"
                    loading="lazy"
                    decoding="async"
                    alt="Sohan Bhat in the Rocky Mountains"
                />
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

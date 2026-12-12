import React from 'react';
import { FaGithub, FaXTwitter, FaInstagram, FaLocationDot } from 'react-icons/fa6';
import NomineeTag from './NomineeTag';
import '../styles/Header.css';

// The intro: the name, one line, my top honor and the links, beside my
// photo, which has my town in one small row above it and one sentence about
// what I build under it. The honor
// is one link to the Honors page: NASA Space Apps' own Global Nominee tag
// with the contest and year beside it.
// Write-ups and Certificates follow it in src/pages/Home.js.
const Header = () => (
    <header className="header" id="intro">
        <div className="container hero-layout">
            <div className="hero-text">
                <h1 className="title">Sohan Bhat</h1>
                <p className="subtitle">Passionate about teaching machines to think</p>

                <p className="hero-honor">
                    <a href="/honors/">
                        <NomineeTag />{' '}
                        <span>NASA Space Apps 2026</span>
                    </a>
                </p>

                <div className="social-links">
                    <a
                        href="mailto:sohanrambhat@gmail.com"
                        className="social-email text-link"
                    >
                        sohanrambhat@gmail.com
                    </a>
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
                        {/* On a wide screen a straight arrow runs from the edge of
                            my photo to the button. */}
                        <span className="cv-from-photo" aria-hidden="true">
                            <svg className="arrow" viewBox="0 0 8 14" width="8" height="14" focusable="false">
                                <path d="M7 1 1 7l6 6" />
                            </svg>
                        </span>
                        {/* On a phone the photo is far above the button, so a
                            short arrow comes down and turns in to point at it. */}
                        <svg className="arrow cv-arrow" viewBox="0 0 58 38" width="58" height="38" aria-hidden="true" focusable="false">
                            <path d="M57 1V17Q57 31 43 31H2" />
                            <path d="M8 25 2 31l6 6" />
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

            <p className="hero-bio">
                I build software from first principles, including tools for AI
                agents, neural networks, and robots.
            </p>

        </div>
    </header>
);

export default Header;

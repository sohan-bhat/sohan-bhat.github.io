import React from 'react';
import { SCHOLAR } from './Profiles';
import '../styles/ScholarButton.css';

// A white button that opens my profile on Google Scholar, with the mark
// Google Scholar uses now in its own four blues. The words before the name
// are not shown, and are what a screen reader says and what a search engine
// reads as the link's name.
const ScholarButton = () => (
    <a className="scholar-button" href={SCHOLAR} target="_blank" rel="me noreferrer">
        <svg viewBox="0 0 512 512" width="20" height="20" aria-hidden="true" focusable="false">
            <path fill="#4285f4" d="M256 411.12 0 202.667 256 0z" />
            <path fill="#356ac3" d="m256 411.12 256-208.453L256 0z" />
            <circle fill="#a0c3ff" cx="256" cy="362.667" r="149.333" />
            <path fill="#76a7fa" d="M121.037 298.667c23.968-50.453 75.392-85.334 134.963-85.334s110.995 34.881 134.963 85.334H121.037z" />
        </svg>
        <span>
            <span className="visually-hidden">Sohan Bhat on </span>
            Google Scholar
        </span>
    </a>
);

export default ScholarButton;

import React from 'react';
import { FaGithub, FaGoogleScholar, FaXTwitter, FaInstagram } from 'react-icons/fa6';

// My profiles on other sites, one icon each, in the intro and the footer.
// The intro leaves out Google Scholar, which has a button of its own there.
// The words inside each link are not shown, and are what a screen reader
// says and what a search engine reads as the link's name. The address on
// Google Scholar is written exactly so, since any other form of the address
// is closed to search engines.
export const SCHOLAR = 'https://scholar.google.com/citations?user=lNri_-cAAAAJ&hl=en';

const PROFILES = [
    ['GitHub', 'https://github.com/sohan-bhat', FaGithub],
    ['Google Scholar', SCHOLAR, FaGoogleScholar],
    ['X', 'https://x.com/The_Sohan_Bhat', FaXTwitter],
    ['Instagram', 'https://www.instagram.com/thesohanbhat', FaInstagram],
];

const Profiles = ({ className, scholar }) =>
    PROFILES.filter(([, url]) => scholar || url !== SCHOLAR).map(([site, url, Icon]) => (
        <a key={site} href={url} target="_blank" rel="me noreferrer" className={className}>
            <Icon aria-hidden="true" />
            <span className="visually-hidden">Sohan Bhat on {site}</span>
        </a>
    ));

export default Profiles;

import React from 'react';
import { FaGithub, FaGoogleScholar, FaInstagram, FaOrcid, FaXTwitter, FaYoutube } from 'react-icons/fa6';
import { SiAcademia, SiDevpost, SiHuggingface } from 'react-icons/si';
import marks from '../data/marks.json';

// My profiles on other sites, one icon each. The footer has all of them, so
// every page of this site leads to every profile by my name, and the intro
// has the three marked `intro`, since Google Scholar has a button there.
// The words inside each link are not shown, and are what a screen reader
// says and what a search engine reads as the link's name. The address on
// Google Scholar is written exactly so, since any other form of the address
// is closed to search engines. OpenAlex, which has no icon in these sets, is
// linked in words on the Research page. ORCID's badge is green everywhere, as
// ORCID draws it, and the other icons have the colour of their place.
export const SCHOLAR = 'https://scholar.google.com/citations?user=lNri_-cAAAAJ&hl=en';
export const ORCID = 'https://orcid.org/0009-0005-4283-2096';
export const OPENALEX = 'https://openalex.org/authors/A5170457420';

const { color: GREEN } = marks.find(({ name }) => name === 'ORCID');

const PROFILES = [
    { site: 'GitHub', url: 'https://github.com/sohan-bhat', Icon: FaGithub, intro: true },
    { site: 'Google Scholar', url: SCHOLAR, Icon: FaGoogleScholar },
    { site: 'ORCID', url: ORCID, Icon: FaOrcid, color: GREEN },
    { site: 'Academia', url: 'https://independent.academia.edu/SohanBhat1', Icon: SiAcademia },
    { site: 'Hugging Face', url: 'https://huggingface.co/sohanbhat', Icon: SiHuggingface },
    { site: 'Devpost', url: 'https://devpost.com/sohanrambhat', Icon: SiDevpost },
    { site: 'YouTube', url: 'https://www.youtube.com/@thesohanbhat', Icon: FaYoutube },
    { site: 'X', url: 'https://x.com/The_Sohan_Bhat', Icon: FaXTwitter, intro: true },
    { site: 'Instagram', url: 'https://www.instagram.com/thesohanbhat', Icon: FaInstagram, intro: true },
];

const Profiles = ({ className, all }) =>
    PROFILES.filter(({ intro }) => all || intro).map(({ site, url, Icon, color }) => (
        <a key={site} href={url} target="_blank" rel="me noreferrer" className={className}>
            <Icon aria-hidden="true" color={color} />
            <span className="visually-hidden">Sohan Bhat on {site}</span>
        </a>
    ));

export default Profiles;

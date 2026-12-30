import Home from './Home';
import ProjectsPage from './ProjectsPage';
import ResearchPage from './ResearchPage';
import CompetitionsPage from './CompetitionsPage';
import ContributionsPage from './ContributionsPage';
import PhotosPage from './PhotosPage';
import PhotoPage from './PhotoPage';
import photos from '../data/photos';

// Every page of the site besides the articles themselves, which
// scripts/build-research.js writes. Each has its address and its component, and
// every page but the home page has the title and description its HTML is
// given by scripts/prerender.js (the home page's are in public/index.html).
// A page made of photos names them in `photos`, and the first one is the
// picture a search result or a shared link shows.
//
// The project sites share this domain, each at /<its repo's name>/, and a
// repo's site wins over a page here with the same address. So no repo with a
// site may be named projects, research, articles, competitions, contributions, photos,
// open-source, robotics, honors or certificates, the last four of which send
// visitors on to the page that holds them now.
export const pages = [
    { path: '/', Page: Home },
    {
        path: '/projects/',
        Page: ProjectsPage,
        title: 'Projects by Sohan Bhat',
        description: 'Every project by Sohan Bhat, each with a short description, the tools used and links to the site and code.',
    },
    {
        path: '/research/',
        Page: ResearchPage,
        title: 'Research by Sohan Bhat',
        description: 'Research by Sohan Bhat in number theory and machine learning, with a paper that settles four conjectures of Merca and a detector for silent training failures.',
    },
    {
        path: '/competitions/',
        Page: CompetitionsPage,
        title: 'Competitions by Sohan Bhat',
        description: 'FRC Team 2714, NASA Space Apps 2026, NASA Dream with Us, the Presidential SI Challenge and every certificate Sohan Bhat has earned.',
    },
    {
        path: '/contributions/',
        Page: ContributionsPage,
        title: 'Contributions by Sohan Bhat',
        description: "Theorems Sohan Bhat added to Mathlib, the math library for Lean, and fixes merged into open source projects such as Zed, Spotify's luigi and pipenv.",
    },
    {
        path: '/photos/',
        Page: PhotosPage,
        title: 'Photos of Sohan Bhat',
        description: 'Photos of Sohan Bhat, a high school sophomore in Frisco, Texas who builds tools for AI agents, neural networks and robots.',
        photos,
    },
    ...photos.map((photo) => ({
        path: `/photos/${photo.name}/`,
        Page: () => <PhotoPage photo={photo} />,
        title: photo.alt,
        description: photo.about,
        photos: [photo],
    })),
];

// The page for an address, with or without its closing slash. An address
// that is not a page gets the home page.
export const pageFor = (path) => {
    const address = path.replace(/index\.html$/, '').replace(/\/?$/, '/');
    return (pages.find((page) => page.path === address) || pages[0]).Page;
};

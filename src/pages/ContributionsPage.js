import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import { SiPython } from 'react-icons/si';
import { Project, Team, ReleaseMark, projects, waiting, team, released, releasers } from '../components/Pulls';
import '../styles/Pages.css';

// What the foundation says about its kinds of member.
const PSF = 'https://www.python.org/psf/membership/';

// The Contributions page: every pull request of mine to someone else's
// repo, the way GitHub lists a person's work, by project. At the top is
// one card with how many fixes stable releases carry and the membership of
// the Python Software Foundation. Merged comes first: each project that merged code
// of mine with the pull requests beside it, then the robotics team's
// repos. In review is every project with one still open, the repos with
// the most stars at the top. Additions of my own projects to lists are
// left out.
const parts = [
    { id: 'merged', label: 'Merged' },
    { id: 'review', label: 'In review' },
];

const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <PageHead title="Contributions" parts={parts} />
                <ul className="page-proof">
                    {released.length > 0 && (
                        <li>
                            <ReleaseMark />
                            <span className="proof-words">
                                {released.length} fixes shipped in stable releases of {releasers} projects
                            </span>
                        </li>
                    )}
                    <li>
                        <a href={PSF} target="_blank" rel="noreferrer">
                            <span className="badge-mark">
                                <SiPython aria-hidden="true" focusable="false" />
                            </span>
                            <span className="proof-words">Contributing Member, Python Software Foundation</span>
                        </a>
                    </li>
                </ul>
                <section className="page-group" id="merged">
                    <h2 className="section-title">Merged</h2>
                    <ul className="works">
                        {projects.map((project) => (
                            <Project key={project.repo} project={project} id={project.name} />
                        ))}
                        {team.length > 0 && <Team />}
                    </ul>
                </section>
                <section className="page-group" id="review">
                    <h2 className="section-title">In review</h2>
                    <ul className="works plain">
                        {waiting.map((project) => (
                            <Project key={project.repo} project={{ ...project, picture: null }} />
                        ))}
                    </ul>
                </section>
            </div>
        </main>
        <Footer />
    </>
);

export default ContributionsPage;

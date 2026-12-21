import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import { SiPython } from 'react-icons/si';
import { Project, Team, ReleaseMark, projects, waiting, team, released, releasers } from '../components/Pulls';
import '../styles/Pages.css';

// What the foundation says about its kinds of member.
const PSF = 'https://www.python.org/psf/membership/';

// The Contributions page: every pull request of mine to someone else's
// repo, the way GitHub lists a person's work, by project. Merged comes
// first, under a card that says how many fixes stable releases carry and
// a badge for the Python Software Foundation: each project that merged code
// of mine with the pull requests beside it, then the robotics team's
// repos. In review is every project with one still open, the repos with
// the most stars at the top. Additions of my own projects to lists are
// left out.
const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">Contributions</h1>
                <section className="page-group" id="merged">
                    <h2 className="section-title">Merged</h2>
                    <div className="page-proof">
                        {released.length > 0 && (
                            <p className="shipped-count">
                                <ReleaseMark />
                                <span>
                                    {released.length} fixes shipped in stable releases of {releasers} projects
                                </span>
                            </p>
                        )}
                        <a className="badge" href={PSF} target="_blank" rel="noreferrer">
                            <span className="badge-mark">
                                <SiPython aria-hidden="true" focusable="false" />
                            </span>
                            <span className="badge-name">Contributing Member, Python Software Foundation</span>
                        </a>
                    </div>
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

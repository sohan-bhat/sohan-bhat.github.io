import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import { MathlibTheorems } from '../components/Mathlib';
import { Project, Team, Picture, ownerPicture, projects, waiting, team, released, releasers } from '../components/Pulls';

// What the foundation says about its kinds of member.
const PSF = 'https://www.python.org/psf/membership/';

// The Contributions page: every pull request of mine to someone else's
// repo, the way GitHub lists a person's work, by project. At the top is
// how many fixes stable releases carry, under the logos of the projects that
// released those fixes, and the membership of the Python Software
// Foundation under Python's logo. Then comes what I added to Mathlib, which
// is theorems and not fixes, then Merged: each project that merged code
// of mine with the pull requests beside it, then the robotics team's
// repos. In review is every project with one still open, the repos with
// the most stars at the top. Additions of my own projects to lists are
// left out.
const parts = [
    { id: 'mathlib', label: 'Mathlib' },
    { id: 'merged', label: 'Merged' },
    { id: 'review', label: 'In review' },
];

const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <PageHead title="Contributions" parts={parts} />
                <div className="page-proof">
                    {released.length > 0 && (
                        <div>
                            <ul className="proof-logos">
                                {releasers.map(({ repo, name, picture }) => (
                                    <li key={repo}>
                                        <a href={`#${name}`} aria-label={name} title={name}>
                                            <Picture src={picture} />
                                        </a>
                                    </li>
                                ))}
                            </ul>
                            <p className="proof-words">
                                {released.length} fixes shipped in stable releases of {releasers.length} projects
                            </p>
                        </div>
                    )}
                    <a href={PSF} target="_blank" rel="noreferrer">
                        <span className="proof-logos">
                            <Picture src={ownerPicture(1525981)} />
                        </span>
                        <span className="proof-words">
                            <span className="lined ink">Contributing Member, Python Software Foundation</span>
                        </span>
                    </a>
                </div>
                <MathlibTheorems />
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

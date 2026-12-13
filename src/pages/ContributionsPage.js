import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import { Project, Team, Lists, projects, waiting, team, lists } from '../components/Pulls';
import '../styles/Pages.css';

// The Contributions page: every pull request of mine to someone else's
// repo, the way GitHub lists a person's work, by project. Merged comes
// first: each project that merged code of mine with the pull requests
// beside it, then the robotics team's repos, then the lists that took one
// of my projects. In review is every project with one still open, the
// repos with the most stars at the top.
const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">Contributions</h1>
                <section className="page-group" id="merged">
                    <h2 className="section-title">Merged</h2>
                    <ul className="works">
                        {projects.map((project) => (
                            <Project key={project.repo} project={project} />
                        ))}
                        {team.length > 0 && <Team />}
                        {lists.length > 0 && <Lists />}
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

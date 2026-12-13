import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import { Project, Team, projects, waiting, team, outside } from '../components/Pulls';
import '../styles/Pages.css';
import PageRule from '../components/PageRule';

// The Contributions page: every pull request of mine to someone else's
// repo, the way GitHub lists a person's work, by project. Merged comes
// first, under one line that says how many: each project that merged code
// of mine with the pull requests beside it, then the robotics team's
// repos. In review is every project with one still open, the repos with
// the most stars at the top. Additions of my own projects to lists are
// left out.
const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">
                    Contributions
                    <PageRule start={0} />
                </h1>
                <section className="page-group" id="merged">
                    <h2 className="section-title">Merged</h2>
                    <p className="page-note">
                        {outside.length} pull requests merged by {projects.length} open source projects
                    </p>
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

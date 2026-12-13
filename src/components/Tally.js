import React from 'react';
import { contests } from '../data/awards';
import { outside, projects } from './Pulls';
import NomineeTag from './NomineeTag';
import '../styles/Tally.css';

// The numbers under the intro on the home page, each a link to what was
// counted. A number is large, with a few gray words under it that say what
// was counted to someone who knows nothing else about me, and under the
// words is the proof: the projects that merged my fixes, each as its
// picture and its name, and the contest's own tag. Each number is counted
// from the site's own lists, so none is typed here. A number that needs
// more than a line to explain is left off.
const contest = contests[0];

const Tally = () => (
    <section className="tally" aria-label="In numbers">
        <ul className="container tally-list">
            {outside.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <strong>{outside.length}</strong>
                        <span>{outside.length === 1 ? 'bug fix' : 'bug fixes'} merged into open source projects</span>
                        <span className="tally-proof">
                            {projects.map((project) => (
                                <span key={project.repo}>
                                    {project.picture && <img src={project.picture} width="18" height="18" alt="" loading="lazy" decoding="async" />}
                                    {project.name}
                                </span>
                            ))}
                        </span>
                    </a>
                </li>
            )}
            <li>
                <a href="/honors/">
                    <strong>{contest.top}</strong>
                    <span>
                        {contest.of} in the {contest.year} {contest.name} Challenge
                    </span>
                    <span className="tally-proof">
                        <NomineeTag />
                    </span>
                </a>
            </li>
        </ul>
    </section>
);

export default Tally;

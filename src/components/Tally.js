import React from 'react';
import seasons, { team as frc, contests } from '../data/awards';
import { projects, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, each a link to the
// page that shows how much, and each open source project's name opens
// that project's row on Contributions. Each leads with what happened in
// plain words, with no number: the heading, then who it was with, as a
// picture and a name, then one gray line that says how far it went. The contest's
// heading is the contest's own tag. A heading ends in an arrow, and
// pointed at, the heading turns orange and the arrow steps to the right.
// The small names keep their colour and get a straight black line that
// runs in under them from the left: a project's name, or the contest's
// name.
const contest = contests[0];
const NASA = 848102;

// The years the team won a district event, oldest first: 2025 and 2026.
const wins = seasons
    .filter((season) => season.awards.some((award) => award.name === 'District Event Winner'))
    .map((season) => season.year)
    .sort();
const years = wins.length > 1 ? `${wins.slice(0, -1).join(', ')} and ${wins[wins.length - 1]}` : `${wins[0]}`;

// A picture and a name. With an address the pair is a link of its own.
// A name marked `line` is in a span of its own, so the underline that
// draws in on hover runs under the words and not under the picture.
const Mark = ({ src, href, line, children }) => {
    const picture = src && <img src={src} width="18" height="18" alt="" loading="lazy" decoding="async" />;
    const name = line || href ? <span className="tally-line">{children}</span> : children;
    return href ? (
        <a href={href}>
            {picture}
            {name}
        </a>
    ) : (
        <span>
            {picture}
            {name}
        </span>
    );
};

// The arrow after a heading, the same one as in the View all buttons. The
// arrow shows that the heading is a link, and steps to the right when the
// heading is pointed at.
const Arrow = () => (
    <svg className="tally-arrow" viewBox="0 0 16 16" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M2.5 8h11M9 3.5 13.5 8 9 12.5" />
    </svg>
);

const Tally = () => (
    <section className="tally" aria-label="Highlights">
        <ul className="container tally-list">
            {projects.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <strong>
                            Open-source contributor
                            <Arrow />
                        </strong>
                    </a>
                    <span className="tally-proof">
                        {projects.map((project) => (
                            <Mark key={project.repo} src={project.picture} href={`/contributions/#${project.name}`}>
                                {project.name}
                            </Mark>
                        ))}
                    </span>
                </li>
            )}
            <li>
                <a href="/robotics/">
                    <strong>
                        Lead robotics programmer
                        <Arrow />
                    </strong>
                    <span className="tally-proof">
                        <Mark src={team.length > 0 ? ownerPicture(team[0].owner) : null}>{frc.name}</Mark>
                    </span>
                    {wins.length > 0 && <span className="tally-note">District winners in {years}</span>}
                </a>
            </li>
            <li>
                <a href="/honors/">
                    <strong>
                        <NomineeTag />
                        <Arrow />
                    </strong>
                    <span className="tally-proof">
                        <Mark src={ownerPicture(NASA)} line>
                            {contest.name} Challenge {contest.year}
                        </Mark>
                    </span>
                    <span className="tally-note">
                        {contest.top} {contest.of}
                    </span>
                </a>
            </li>
        </ul>
    </section>
);

export default Tally;

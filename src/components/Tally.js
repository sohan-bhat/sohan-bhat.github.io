import React from 'react';
import seasons, { team as frc, contests } from '../data/awards';
import { projects, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import competitions from '../data/competitions';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, each a link to the
// page that shows how much, and each open source project's name opens
// that project's row on Contributions. Each leads with what happened in
// plain words, with no number: the heading, then who it was with, as a
// picture and a name, then one gray line that says how far it went. The contest's
// heading is the contest's own tag. A heading of words has a gray wavy
// line under it, and pointed at, a heading turns orange and the tag gets
// an orange edge. A project's picture and name are a link of their own,
// which keeps its colour and gets a straight black line that runs in
// under the picture and the name from the left.
const contest = contests[0];
const NASA = 848102;
// The contest's own logo, which stands beside its tag.
const SPACE_APPS = { src: '/imgs/space-apps-logo.png', width: 84, height: 32 };

// Five projects are named, in star order, except that luigi comes right
// after zed under Spotify's name, since people know Spotify and not luigi,
// and the row shows no star counts. The rest are one gray line that opens
// Contributions, where every project has a row in star order.
const SPOTIFY = 'spotify/luigi';
const LABELS = { [SPOTIFY]: 'Spotify luigi' };
const ordered = [projects[0], ...projects.filter((p) => p.repo === SPOTIFY), ...projects.slice(1).filter((p) => p.repo !== SPOTIFY)];
const named = ordered.slice(0, 5);
const rest = projects.length - named.length;

// The American Rocketry Challenge: its name and season are the heading,
// which opens the challenge's own website, my place on the team stands
// beside its logo and opens its block on Competitions, and its first link,
// the practice launches, is the gray line.
const arc = competitions.find((c) => c.id === 'american-rocketry-challenge');
const ARC_ROLE = 'Team lead';

// The years the team won a district event, oldest first: 2025 and 2026.
const wins = seasons
    .filter((season) => season.awards.some((award) => award.name === 'District Event Winner'))
    .map((season) => season.year)
    .sort();
const years = wins.length > 1 ? `${wins.slice(0, -1).join(', ')} and ${wins[wins.length - 1]}` : `${wins[0]}`;

// A picture and a name. With an address the pair is a link of its own,
// and the underline that draws in on hover runs under the whole pair, the
// picture and the words. A round picture, such as a round logo, is drawn
// round.
const Mark = ({ src, href, round, children }) => {
    const picture = src && <img className={round ? 'is-round' : undefined} src={src} width="18" height="18" alt="" loading="lazy" decoding="async" />;
    return href ? (
        <a className="tally-line" href={href}>
            {picture}
            {children}
        </a>
    ) : (
        <span>
            {picture}
            {children}
        </span>
    );
};

const Tally = () => (
    <section className="tally" aria-label="Highlights">
        <ul className="container tally-list">
            {projects.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <strong>
                            Open-source contributor
                        </strong>
                    </a>
                    <span className="tally-proof">
                        {named.map((project) => (
                            <Mark key={project.repo} src={project.picture} href={`/contributions/#${project.name}`}>
                                {LABELS[project.repo] || project.name}
                            </Mark>
                        ))}
                    </span>
                    {rest > 0 && (
                        <span className="tally-note">
                            <a className="tally-line" href="/contributions/">
                                and {rest} more
                                <span className="visually-hidden"> open source projects</span>
                            </a>
                        </span>
                    )}
                </li>
            )}
            <li>
                <a href="/competitions/#frc-team-2714">
                    <strong>
                        Lead robotics programmer
                    </strong>
                    <span className="tally-proof">
                        <Mark src={team.length > 0 ? ownerPicture(team[0].owner) : null}>{frc.name}</Mark>
                    </span>
                    {wins.length > 0 && <span className="tally-note">District winners in {years}</span>}
                </a>
            </li>
            <li>
                <a href="/competitions/#nasa-space-apps">
                    <strong>
                        <NomineeTag />
                        <img className="tally-logo" {...SPACE_APPS} alt="NASA International Space Apps Challenge" decoding="async" />
                    </strong>
                    <span className="tally-proof">
                        <Mark src={ownerPicture(NASA)}>
                            {contest.name} Challenge {contest.year}
                        </Mark>
                    </span>
                    <span className="tally-note">
                        {contest.top} {contest.of}
                    </span>
                </a>
            </li>
            {arc && (
                <li>
                    <a href={arc.site} target="_blank" rel="noreferrer" aria-label={`${arc.name} ${arc.when}, the challenge's website`}>
                        <strong>
                            {arc.name} {arc.when}
                        </strong>
                    </a>
                    <span className="tally-proof">
                        <Mark src={arc.mark.src} href={`/competitions/#${arc.id}`} round={arc.mark.round}>
                            {ARC_ROLE}
                        </Mark>
                    </span>
                    {arc.links.length > 0 && (
                        <span className="tally-note">
                            <a className="tally-line" href={arc.links[0].href} target="_blank" rel="noreferrer" aria-label={arc.links[0].name}>
                                {arc.links[0].label}
                            </a>
                        </span>
                    )}
                </li>
            )}
        </ul>
    </section>
);

export default Tally;

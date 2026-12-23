import React from 'react';
import { FaFileLines, FaGithub } from 'react-icons/fa6';
import seasons, { team as frc, contests } from '../data/awards';
import { ReleaseMark, projects, released, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import proof from '../data/proof';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, each a link to the
// page that shows how much, and each open source project's name opens
// that project's row on Contributions. Each leads with what happened in
// plain words, and never starts with a number: the heading, then who it was with, as a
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
// Contributions, where every project has a row in star order. Under that
// line a badge with the release tag says how many fixes stable releases
// carry, and opens the same page.
const SPOTIFY = 'spotify/luigi';
const LABELS = { [SPOTIFY]: 'Spotify luigi' };
const ordered = [projects[0], ...projects.filter((p) => p.repo === SPOTIFY), ...projects.slice(1).filter((p) => p.repo !== SPOTIFY)];
const named = ordered.slice(0, 5);
const rest = projects.length - named.length;

// The mark of Palomar, the registry that holds the proof: the telescope of
// the registry's own icon, in one colour.
const PalomarMark = () => (
    <span className="badge-mark">
        <svg viewBox="0 0 32 32" width="16" height="16" fill="currentColor" aria-hidden="true" focusable="false">
            <path d="M4.8 13.8 24.7 4.6 27 9.6 6 16.7Z" />
            <path d="m5 15 2.6.5-1.4 4.2-2.7-.6Z" />
            <path d="m2.8 18.2 4.1 1.3-.8 2.5L2 20.7Z" />
            <circle cx="14.8" cy="17.1" r="2.7" />
            <path d="M13.1 18.5h3.4L10.2 29H6.5Zm2.4.3h3.2L25 29h-3.7Z" />
        </svg>
    </span>
);

// The years the team won a district event, oldest first: 2025 and 2026.
const wins = seasons
    .filter((season) => season.awards.some((award) => award.name === 'District Event Winner'))
    .map((season) => season.year)
    .sort();
const years = wins.length > 1 ? `${wins.slice(0, -1).join(', ')} and ${wins[wins.length - 1]}` : `${wins[0]}`;

// A picture and a name. With an address the pair is a link of its own,
// and the underline that draws in on hover runs under the whole pair, the
// picture and the words.
const Mark = ({ src, href, children }) => {
    const picture = src && <img src={src} width="18" height="18" alt="" loading="lazy" decoding="async" />;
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
                    {released.length > 0 && (
                        <a className="badge tally-badge" href="/contributions/#merged">
                            <ReleaseMark />
                            <span className="badge-name">{released.length} fixes in stable releases</span>
                        </a>
                    )}
                </li>
            )}
            <li>
                <a href={proof.code} target="_blank" rel="noreferrer">
                    <strong>{proof.name}</strong>
                </a>
                <span className="tally-proof">
                    <a className="tally-line" href={proof.file} target="_blank" rel="noreferrer">
                        <FaGithub aria-hidden="true" focusable="false" />
                        Lean proof
                    </a>
                    <a className="tally-line" href={proof.preprint} target="_blank" rel="noreferrer">
                        <FaFileLines aria-hidden="true" focusable="false" />
                        Preprint
                    </a>
                </span>
                <span className="tally-note">
                    With AI assistance, from{' '}
                    <a className="tally-line" href={proof.source} target="_blank" rel="noreferrer">
                        Merca’s paper on divisors modulo 4
                    </a>
                </span>
                <a className="badge tally-badge" href={proof.registry} target="_blank" rel="noreferrer">
                    <PalomarMark />
                    <span className="badge-name">Registered on Palomar</span>
                </a>
            </li>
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
        </ul>
    </section>
);

export default Tally;

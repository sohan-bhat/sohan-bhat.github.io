import React from 'react';
import { FaFileLines, FaGithub } from 'react-icons/fa6';
import seasons, { team as frc, contests } from '../data/awards';
import { projects, released, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import proof from '../data/proof';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, two rows of two. Each
// leads with what happened in plain words, and never starts with a number:
// the heading, then pictures of who it was with, then one plain sentence
// that says how far it went. No word of that sentence is bold or gray, since
// a line that is half bold and half gray looks like AI wrote it. No badge stands here, since a badge is for a place that lists a
// project. The contest's heading is the contest's own tag. A heading of
// words has a gray wavy line under it, and pointed at, a heading turns
// orange and the tag gets an orange edge.
const contest = contests[0];
const NASA = 848102;
// The contest's own logo, which stands beside its tag.
const SPACE_APPS = { src: '/imgs/space-apps-logo.png', width: 84, height: 32 };

// Five projects are shown, in star order, except that luigi comes right
// after zed under Spotify's name, since people know Spotify and not luigi.
// Each is its logo over its name and opens that project's row on
// Contributions. The rest are one square with how many there are, which
// opens the page.
const SPOTIFY = 'spotify/luigi';
const LABELS = { [SPOTIFY]: 'Spotify luigi' };
const ordered = [projects[0], ...projects.filter((p) => p.repo === SPOTIFY), ...projects.slice(1).filter((p) => p.repo !== SPOTIFY)];
const named = ordered.slice(0, 5);
const rest = projects.length - named.length;

// The seasons the team won a district event, oldest first: 2025 and 2026.
const wins = seasons
    .filter((season) => season.awards.some((award) => award.name === 'District Event Winner'))
    .sort((a, b) => a.year - b.year);
const years = wins.map((season) => season.year).join(' and ');

// The telescope of Palomar, the registry that holds the proof, from the
// registry's own icon.
const Telescope = () => (
    <svg viewBox="0 0 32 32" fill="currentColor" aria-hidden="true" focusable="false">
        <path d="M4.8 13.8 24.7 4.6 27 9.6 6 16.7Z" />
        <path d="m5 15 2.6.5-1.4 4.2-2.7-.6Z" />
        <path d="m2.8 18.2 4.1 1.3-.8 2.5L2 20.7Z" />
        <circle cx="14.8" cy="17.1" r="2.7" />
        <path d="M13.1 18.5h3.4L10.2 29H6.5Zm2.4.3h3.2L25 29h-3.7Z" />
    </svg>
);

// A link in the proof's row: a small mark and a word or two.
const Source = ({ href, mark, children }) => (
    <a className="tally-line" href={href} target="_blank" rel="noreferrer">
        {mark}
        {children}
    </a>
);

const Tally = () => (
    <section className="tally" aria-label="Highlights">
        <ul className="container tally-list">
            {projects.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <strong>Open-source contributor</strong>
                    </a>
                    <span className="tally-logos">
                        {named.map((project) => (
                            <a className="tally-app" key={project.repo} href={`/contributions/#${project.name}`}>
                                <img className="tally-tile" src={project.picture} width="44" height="44" alt="" decoding="async" />
                                {LABELS[project.repo] || project.name}
                            </a>
                        ))}
                        {rest > 0 && (
                            <a className="tally-app" href="/contributions/" aria-label={`and ${rest} more open source projects`}>
                                <span className="tally-tile">+{rest}</span>
                                more
                            </a>
                        )}
                    </span>
                    {released.length > 0 && (
                        <span className="tally-note">
                            Shipped {released.length} fixes in stable releases
                        </span>
                    )}
                </li>
            )}
            <li>
                <a href={proof.code} target="_blank" rel="noreferrer">
                    <strong>{proof.name}</strong>
                </a>
                {/* The paper's own title, word for word. */}
                <span className="tally-title">
                    Four{' '}
                    <a className="tally-line" href={proof.source} target="_blank" rel="noreferrer">
                        conjectures of Merca
                    </a>{' '}
                    on the number of divisors modulo 4
                </span>
                <span className="tally-proof">
                    <Source href={proof.file} mark={<FaGithub aria-hidden="true" focusable="false" />}>
                        Lean proof
                    </Source>
                    <Source href={proof.preprint} mark={<FaFileLines aria-hidden="true" focusable="false" />}>
                        Preprint
                    </Source>
                    <Source href={proof.registry} mark={<Telescope />}>
                        Palomar registry
                    </Source>
                </span>
                <span className="tally-note">
                    Proved two and disproved two, with AI assistance
                </span>
            </li>
            <li>
                <a href="/competitions/#frc-team-2714">
                    <strong>Lead robotics programmer</strong>
                    <span className="tally-who">
                        <img className="tally-tile" src={ownerPicture(team[0].owner)} width="44" height="44" alt="" decoding="async" />
                        {frc.name}
                        <span className="tally-banners">
                            {wins.map((season) => (
                                <img key={season.year} src={`/imgs/banner-${season.banner}-560.webp`} width="32" height="44" alt="" decoding="async" />
                            ))}
                        </span>
                    </span>
                    <span className="tally-note">
                        Won district events in {years}
                    </span>
                </a>
            </li>
            <li>
                <a href="/competitions/#nasa-space-apps">
                    <strong>
                        <NomineeTag />
                        <img className="tally-logo" {...SPACE_APPS} alt="NASA International Space Apps Challenge" decoding="async" />
                    </strong>
                    <span className="tally-who">
                        <img className="tally-tile" src={ownerPicture(NASA)} width="44" height="44" alt="" decoding="async" />
                        {contest.name} Challenge {contest.year}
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

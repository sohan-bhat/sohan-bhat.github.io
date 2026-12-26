import React from 'react';
import { team as frc, contests, districtWins } from '../data/awards';
import { projects, released, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import Ribbon from './Ribbon';
import proof from '../data/proof';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, two rows of two. Each
// leads with what happened in plain words, and never starts with a number:
// the heading, then who it was with, as a small picture and a name, then
// one ribbon of a few words that says how far it went, in a calm colour of
// its own. The contest's heading is the contest's own tag. A
// heading of words has a straight black line under it, as a link does, and
// pointed at, a heading turns orange and the tag gets an orange edge.
//
// The proof comes first, at the top left where people look first, since the
// proof is the rarest thing here.
const contest = contests[0];
const NASA = 848102;
// The contest's own logo, which stands beside its tag.
const SPACE_APPS = { src: '/imgs/space-apps-logo.png', width: 84, height: 32 };

// Five projects are shown, in star order, except that luigi comes right
// after zed under Spotify's name, since people know Spotify and not luigi.
// Each opens that project's row on Contributions, and the link after the
// five says how many more there are and opens the page.
const SPOTIFY = 'spotify/luigi';
const LABELS = { [SPOTIFY]: 'Spotify luigi' };
const ordered = [projects[0], ...projects.filter((p) => p.repo === SPOTIFY), ...projects.slice(1).filter((p) => p.repo !== SPOTIFY)];
const named = ordered.slice(0, 5);
const rest = projects.length - named.length;

// A small picture and a name. With an address the pair is a link of its
// own, and the line that draws in on hover runs under the picture and the
// name.
const Name = ({ src, href, children }) => {
    const picture = <img src={src} width="18" height="18" alt="" decoding="async" />;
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
            <li>
                <a href={proof.code} target="_blank" rel="noreferrer">
                    <strong>{proof.name}</strong>
                </a>
                {/* The paper's own title, word for word. */}
                <span className="tally-title">Four conjectures of Merca on the number of divisors modulo 4</span>
                <span className="tally-links">
                    <a className="text-link" href={proof.preprint} target="_blank" rel="noreferrer">
                        Preprint
                    </a>
                    <a className="text-link" href={proof.registry} target="_blank" rel="noreferrer">
                        Palomar registry
                    </a>
                    <a className="text-link" href={proof.pool} target="_blank" rel="noreferrer">
                        Lean Pool
                    </a>
                    <a className="text-link" href={proof.source} target="_blank" rel="noreferrer">
                        Merca’s paper
                    </a>
                </span>
                <span className="ribbon-row">
                    <Ribbon color="proof" href={proof.file}>
                        Proved in Lean
                    </Ribbon>
                </span>
            </li>
            {projects.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <strong>Open-source contributor</strong>
                    </a>
                    <span className="tally-names">
                        {named.map((project) => (
                            <Name key={project.repo} src={project.picture} href={`/contributions/#${project.name}`}>
                                {LABELS[project.repo] || project.name}
                            </Name>
                        ))}
                        {rest > 0 && (
                            <a className="tally-line" href="/contributions/">
                                and {rest} more
                                <span className="visually-hidden"> open source projects</span>
                            </a>
                        )}
                    </span>
                    {released.length > 0 && (
                        <span className="ribbon-row">
                            <Ribbon color="release" href="/contributions/#merged">
                                {released.length} fixes shipped
                            </Ribbon>
                        </span>
                    )}
                </li>
            )}
            <li>
                <a href="/competitions/#frc-team-2714">
                    <strong>Lead robotics programmer</strong>
                    <span className="tally-names">
                        <Name src={ownerPicture(team[0].owner)}>{frc.name}</Name>
                    </span>
                    <span className="ribbon-row">
                        <Ribbon color="banner" opens>{districtWins.length} district wins</Ribbon>
                    </span>
                </a>
            </li>
            <li>
                <a href="/competitions/#nasa-space-apps">
                    <strong>
                        <NomineeTag />
                        <img className="tally-logo" {...SPACE_APPS} alt="NASA International Space Apps Challenge" decoding="async" />
                    </strong>
                    <span className="tally-names">
                        <Name src={ownerPicture(NASA)}>
                            {contest.name} Challenge {contest.year}
                        </Name>
                    </span>
                    <span className="ribbon-row">
                        <Ribbon color="nasa" opens>
                            {contest.top} {contest.of}
                        </Ribbon>
                    </span>
                </a>
            </li>
        </ul>
    </section>
);

export default Tally;

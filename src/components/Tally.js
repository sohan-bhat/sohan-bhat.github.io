import React from 'react';
import { team as frc, contests, districtWins } from '../data/awards';
import { projects, released, team, ownerPicture } from './Pulls';
import NomineeTag from './NomineeTag';
import proof from '../data/proof';
import '../styles/Badge.css';
import '../styles/Tally.css';

// What I have done, under the intro on the home page, two rows of two. Each
// leads with what happened in plain words, and never starts with a number:
// the heading, then pictures of who it was with, then a tag or two
// of a few words that say how far it went. A tag is never a sentence and
// has no icon. The contest's heading is the contest's own tag. A heading of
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

// A tag with a few words and no picture. With an address the tag is a link.
const Tag = ({ href, children }) =>
    href ? (
        <a className="result-tag" href={href} {...(href.startsWith('/') ? {} : { target: '_blank', rel: 'noreferrer' })}>
            {children}
        </a>
    ) : (
        <span className="result-tag">{children}</span>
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
                        <span className="tally-tags">
                            <Tag href="/contributions/#merged">{released.length} fixes shipped</Tag>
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
                <span className="tally-tags">
                    <Tag href={proof.file}>Lean proof</Tag>
                    <Tag href={proof.preprint}>Preprint</Tag>
                    <Tag href={proof.registry}>Palomar registry</Tag>
                    {/* The README says how AI was used. */}
                    <Tag href={`${proof.code}#readme`}>AI assisted</Tag>
                </span>
            </li>
            <li>
                <a href="/competitions/#frc-team-2714">
                    <strong>Lead robotics programmer</strong>
                    <span className="tally-who">
                        <img className="tally-tile" src={ownerPicture(team[0].owner)} width="44" height="44" alt="" decoding="async" />
                        {frc.name}
                        <span className="tally-banners">
                            {districtWins.map((season) => (
                                <img key={season.year} src={`/imgs/banner-${season.banner}-560.webp`} width="32" height="44" alt="" decoding="async" />
                            ))}
                        </span>
                    </span>
                    <span className="tally-tags">
                        <Tag>{districtWins.length} district wins</Tag>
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
                    <span className="tally-tags">
                        <Tag>{contest.top} {contest.of}</Tag>
                    </span>
                </a>
            </li>
        </ul>
    </section>
);

export default Tally;

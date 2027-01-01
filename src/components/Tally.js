import React from 'react';
import { team as frc, contests, districtWins } from '../data/awards';
import { projects, released, team, ownerPicture } from './Pulls';
import { MathlibHighlight } from './Mathlib';
import NomineeTag from './NomineeTag';
import PaperCounts from './PaperCounts';
import Ribbon from './Ribbon';
import TallyHeading from './TallyHeading';
import TextLink from './TextLink';
import proof from '../data/proof';

// What I have done, under the intro on the home page: two rows of two, then
// Mathlib on a block of its own, which is as wide as two (Mathlib.js). Each
// leads with what happened in plain words, and never starts with a number:
// the heading, then who it was with, as a small picture and a name, then
// one ribbon of a few words that says how far it went, in a calm colour of
// its own. The contest's heading is the contest's own tag. Pointed at, a
// heading turns orange and the tag gets an orange edge.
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

// A small picture and a name. With an address the pair is a link of its own.
// Without one the pair is part of the larger link around it.
const Name = ({ src, href, children }) => {
    const picture = <img src={src} width="18" height="18" alt="" fetchPriority="low" decoding="async" />;
    return href ? (
        <a href={href}>
            {picture}
            <span className="drawn">{children}</span>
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
                    <TallyHeading>{proof.name}</TallyHeading>
                </a>
                {/* The paper's own title, word for word. */}
                <span className="tally-title">Four conjectures of Merca on the number of divisors modulo 4</span>
                <span className="tally-links">
                    <TextLink href={proof.preprint}>Preprint</TextLink>
                    <TextLink href={proof.registry}>Palomar registry</TextLink>
                    <TextLink href={proof.pool}>Lean Pool</TextLink>
                    <TextLink href={proof.source}>Merca’s paper</TextLink>
                </span>
                <span className="ribbon-row with-counts">
                    <Ribbon color="proof" href={proof.file}>
                        Proved in Lean
                    </Ribbon>
                    <PaperCounts />
                </span>
            </li>
            {projects.length > 0 && (
                <li>
                    <a href="/contributions/#merged">
                        <TallyHeading>Open-source contributor</TallyHeading>
                    </a>
                    <span className="tally-names">
                        {named.map((project) => (
                            <Name key={project.repo} src={project.picture} href={`/contributions/#${project.name}`}>
                                {LABELS[project.repo] || project.name}
                            </Name>
                        ))}
                        {rest > 0 && (
                            <a href="/contributions/">
                                <span className="drawn">and {rest} more</span>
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
                    <TallyHeading>Lead robotics programmer</TallyHeading>
                    <span className="tally-names">
                        <Name src={ownerPicture(team[0].owner)}>{frc.name}</Name>
                    </span>
                    <span className="ribbon-row">
                        <Ribbon color="banner" opens>{districtWins.length} district wins</Ribbon>
                    </span>
                </a>
            </li>
            <li>
                <a href={contest.nominated} target="_blank" rel="noreferrer">
                    <strong>
                        <NomineeTag />
                        <img className="tally-logo" {...SPACE_APPS} alt="NASA International Space Apps Challenge" fetchPriority="low" decoding="async" />
                    </strong>
                    <span className="tally-names">
                        <Name src={ownerPicture(NASA)}>
                            {contest.name} Challenge {contest.year}
                        </Name>
                    </span>
                </a>
                <span className="ribbon-row">
                    <Ribbon color="nasa" href="/competitions/#nasa-space-apps">
                        {contest.top} {contest.of}
                    </Ribbon>
                </span>
            </li>
            <MathlibHighlight />
        </ul>
    </section>
);

export default Tally;

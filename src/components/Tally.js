import React from 'react';
import seasons, { contests } from '../data/awards';
import { outside, lists, team, teamMerged, mergedCount, ownerPicture, stars, short } from './Pulls';
import '../styles/Tally.css';

// The numbers under the intro on the home page, each large with a few gray
// words under it, and each a link to what was counted. Every number is
// counted from the site's own lists, so none is typed here. Beside each
// number is a short row of round pictures of what was counted. A wide
// screen shows four: the contest, the team's awards, the fixes merged by
// other projects, and the team's merged pull requests. A phone shows two,
// both about merged pull requests: the fixes merged by other projects, and
// every merged pull request counted together.
const contest = contests[0];
const awards = seasons.reduce((count, season) => count + season.awards.length, 0);
const pictures = (owners) => [...new Set(owners)].map(ownerPicture).slice(0, 5);

// NASA's picture on GitHub, then the project's own icon.
const NASA = 848102;
const contestPictures = [ownerPicture(NASA), '/imgs/icons/hullo.svg'];
// Cut from the pictures on the Honors and Robotics pages, 78px square.
const awardPictures = ['/imgs/tally-banner-78.webp', '/imgs/tally-robot-2026-78.webp', '/imgs/tally-robot-2025-78.webp'];

// Code merged by projects other than the team's. With one it is named with
// its stars and the number opens the pull request. With more the number
// opens the list, and the words name the projects, or count them past two.
const repos = [...new Set(outside.map((pull) => pull.repo))];
const fixes = outside.length === 1 ? 'fix' : 'fixes';
const outsideWords =
    repos.length === 1
        ? `${fixes} merged into ${short(repos[0])}, ${stars(outside[0].stars)} stars`
        : repos.length === 2
          ? `${fixes} merged into ${short(repos[0])} and ${short(repos[1])}`
          : `${fixes} merged into ${repos.length} projects`;
// Projects and teams only: a repo kept by one person has that person's
// face as its picture, and no stranger's face goes on the home page.
const everyOwner = [...outside, ...team, ...lists].filter((entry) => !entry.person).map((entry) => entry.owner);

// `on` names where a number shows: `wide` on screens wider than a phone,
// `phone` on a phone, and both when left out.
const NUMBERS = [
    { on: 'wide', href: '/honors/', number: contest.top, words: `${contest.name}, ${contest.of.replace(/^of /, '')}`, pictures: contestPictures },
    { on: 'wide', href: '/honors/#awards', number: awards, words: 'awards with FRC Team 2714', pictures: awardPictures },
    outside.length > 0 && {
        href: outside.length === 1 ? outside[0].url : '/contributions/#merged',
        number: outside.length,
        words: outsideWords,
        pictures: pictures(outside.map((pull) => pull.owner)),
    },
    { on: 'wide', href: '/contributions/#merged', number: teamMerged, words: 'merged pull requests on FRC 2714 robot code', pictures: pictures(team.map((repo) => repo.owner)) },
    { on: 'phone', href: '/contributions/#merged', number: mergedCount, words: 'merged pull requests', pictures: pictures(everyOwner) },
].filter(Boolean);

const Pictures = ({ pictures: list }) => (
    <span className="tally-pictures" aria-hidden="true">
        {list.map((src) => (
            <img key={src} src={src} width="26" height="26" alt="" loading="lazy" decoding="async" />
        ))}
    </span>
);

const Tally = () => (
    <section className="tally" aria-label="In numbers">
        <ul className="container tally-list">
            {NUMBERS.map(({ on, href, number, words, pictures: list }) => (
                <li key={words} className={on && `tally-${on}`}>
                    <a href={href} {...(href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {})}>
                        <strong>
                            {number}
                            <Pictures pictures={list} />
                        </strong>
                        <span>{words}</span>
                    </a>
                </li>
            ))}
        </ul>
    </section>
);

export default Tally;

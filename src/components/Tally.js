import React from 'react';
import seasons, { contests } from '../data/awards';
import { review, merged, team, mergedCount, ownerPicture } from './Pulls';
import '../styles/Tally.css';

// The numbers under the intro on the home page: four of them, each large
// with a few gray words under it, and each a link to the page that shows
// what was counted. Every number is counted from the site's own lists, so
// none is typed here. Beside each number is a short row of round pictures
// of what was counted: NASA and the project entered, the winner's banner
// and the two robots, the owners of the repos that merged my pull requests,
// and the five largest projects with one in review.
const contest = contests[0];
const awards = seasons.reduce((count, season) => count + season.awards.length, 0);
const distinct = (owners) => [...new Set(owners)].map(ownerPicture);

// NASA's picture on GitHub, then the project's own icon.
const NASA = 848102;
const contestPictures = [ownerPicture(NASA), '/imgs/icons/hullo.svg'];
// Cut from the pictures on the Honors and Robotics pages, 78px square.
const awardPictures = ['/imgs/tally-banner-78.webp', '/imgs/tally-robot-2026-78.webp', '/imgs/tally-robot-2025-78.webp'];
// Code merged by other projects first, then the team, then the lists.
const mergedPictures = distinct([...merged.filter((pull) => !pull.list), ...team, ...merged].map((pull) => pull.owner)).slice(0, 5);
const reviewPictures = distinct(review.filter((pull) => !pull.list).map((pull) => pull.owner)).slice(0, 5);

const Pictures = ({ pictures }) => (
    <span className="tally-pictures" aria-hidden="true">
        {pictures.map((src) => (
            <img key={src} src={src} width="26" height="26" alt="" loading="lazy" decoding="async" />
        ))}
    </span>
);

const NUMBERS = [
    { href: '/honors/', number: contest.top, words: `${contest.name}, ${contest.of.replace(/^of /, '')}`, pictures: contestPictures },
    { href: '/honors/#awards', number: awards, words: 'awards with FRC Team 2714', pictures: awardPictures },
    { href: '/open-source/#merged', number: mergedCount, words: 'merged pull requests', pictures: mergedPictures },
    { href: '/open-source/', number: review.length, words: 'pull requests in review', pictures: reviewPictures },
];

const Tally = () => (
    <section className="tally" aria-label="In numbers">
        <ul className="container tally-list">
            {NUMBERS.map(({ href, number, words, pictures }) => (
                <li key={href}>
                    <a href={href}>
                        <strong>
                            {number}
                            <Pictures pictures={pictures} />
                        </strong>
                        <span>{words}</span>
                    </a>
                </li>
            ))}
        </ul>
    </section>
);

export default Tally;

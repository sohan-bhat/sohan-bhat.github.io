import React from 'react';
import seasons, { contests } from '../data/awards';
import { review, mergedCount, ownerPicture } from './Pulls';
import '../styles/Tally.css';

// The numbers under the intro on the home page: four of them, each large
// with a few gray words under it, and each a link to the page that shows
// what was counted. Every number is counted from the site's own lists, so
// none is typed here. The last one has the pictures of the five largest
// projects with a pull request of mine in review beside it.
const contest = contests[0];
const awards = seasons.reduce((count, season) => count + season.awards.length, 0);
const owners = [...new Set(review.filter((pull) => !pull.list).map((pull) => pull.owner))].slice(0, 5);

const Tally = () => (
    <section className="tally" aria-label="In numbers">
        <ul className="container tally-list">
            <li>
                <a href="/honors/">
                    <strong>{contest.top}</strong>
                    <span>
                        {contest.name}, {contest.of.replace(/^of /, '')}
                    </span>
                </a>
            </li>
            <li>
                <a href="/honors/#awards">
                    <strong>{awards}</strong>
                    <span>awards with FRC Team 2714</span>
                </a>
            </li>
            <li>
                <a href="/open-source/#merged">
                    <strong>{mergedCount}</strong>
                    <span>merged pull requests</span>
                </a>
            </li>
            <li>
                <a href="/open-source/">
                    <strong>
                        {review.length}
                        <span className="tally-owners" aria-hidden="true">
                            {owners.map((owner) => (
                                <img key={owner} src={ownerPicture(owner)} width="26" height="26" alt="" loading="lazy" decoding="async" />
                            ))}
                        </span>
                    </strong>
                    <span>pull requests in review</span>
                </a>
            </li>
        </ul>
    </section>
);

export default Tally;

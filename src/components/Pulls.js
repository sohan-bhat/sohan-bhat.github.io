import React from 'react';
import { FaStar } from 'react-icons/fa6';
import data from '../data/open-source.json';
import '../styles/Pulls.css';

// My pull requests to other people's repos, read from GitHub by
// scripts/fetch-prs.js into src/data/open-source.json. `review` is the ones
// still open, `merged` the ones merged, and `team` the robotics team's
// repos, each with how many of mine it merged.
export const review = data.review;
export const merged = data.merged;
export const team = data.team;
export const teamMerged = team.reduce((count, repo) => count + repo.merged, 0);
export const mergedCount = merged.length + teamMerged;

// A repo owner's picture, as GitHub serves it.
export const ownerPicture = (owner) => `https://avatars.githubusercontent.com/u/${owner}?s=72&v=4`;

// 96705 is shown as 96.7k. A repo under a thousand stars shows no count.
const stars = (count) => (count >= 1000 ? `${(count / 1000).toFixed(count >= 100000 ? 0 : 1).replace(/\.0$/, '')}k` : null);

// A title as plain words: GitHub's backticks for code are left out, since
// the site has no monospace.
const plain = (title) => title.replace(/`/g, '');

const Owner = ({ id }) => <img className="pull-owner" src={ownerPicture(id)} width="36" height="36" alt="" loading="lazy" decoding="async" />;

// One pull request: the owner's picture, the repo, which opens the pull
// request, the repo's stars at the row's end, and the title under it.
export const Pull = ({ pull }) => (
    <li className="pull">
        <Owner id={pull.owner} />
        <div className="pull-body">
            <p className="pull-head">
                <a className="pull-repo" href={pull.url} target="_blank" rel="noreferrer" aria-label={`${pull.repo} pull request ${pull.number}`}>
                    {pull.repo}
                </a>
                {stars(pull.stars) && (
                    <span className="pull-stars">
                        <FaStar aria-hidden="true" />
                        {stars(pull.stars)}
                        <span className="visually-hidden"> stars</span>
                    </span>
                )}
            </p>
            <p className="pull-title">{plain(pull.title)}</p>
        </div>
    </li>
);

// One of the team's repos: its name, which opens my merged pull requests
// in it, and how many there are.
export const TeamRepo = ({ repo }) => (
    <li className="pull">
        <Owner id={repo.owner} />
        <div className="pull-body">
            <p className="pull-head">
                <a
                    className="pull-repo"
                    href={`https://github.com/${repo.repo}/pulls?q=is%3Apr+author%3Asohan-bhat+is%3Amerged`}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`My merged pull requests in ${repo.repo}`}
                >
                    {repo.repo}
                </a>
            </p>
            <p className="pull-title">
                {repo.merged} merged, {repo.latest.slice(0, 4)}
            </p>
        </div>
    </li>
);

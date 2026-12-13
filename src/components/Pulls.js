import React from 'react';
import { FaStar } from 'react-icons/fa6';
import data from '../data/open-source.json';
import featured from '../data/featured-pull';
import '../styles/Pulls.css';

// My pull requests to other people's repos, read from GitHub by
// scripts/fetch-prs.js into src/data/open-source.json. `review` is the ones
// still open, `merged` the ones merged, and `team` the robotics team's
// repos, each with how many of mine it merged. The merged ones are in two
// groups: `outside`, code merged by other projects, and `lists`, additions
// of a project to a list or a gallery. A pull request that merges moves
// into its group the next time the script is run.
export const review = data.review;
export const merged = data.merged;
export const team = data.team;

// The order projects are shown in, everywhere projects are listed. A
// project that is not named here goes after these, most merges first.
const ORDER = ['zed-industries/zed', 'rollup/rollup', 'pypa/pipenv', 'gofiber/fiber', 'nicolargo/glances'];
const code = merged.filter((pull) => !pull.list);
const merges = (repo) => code.filter((pull) => pull.repo === repo).length;
const place = (repo) => (ORDER.includes(repo) ? ORDER.indexOf(repo) : ORDER.length);
const byProject = (a, b) => place(a) - place(b) || merges(b) - merges(a) || a.localeCompare(b);

export const outside = [...code].sort((a, b) => byProject(a.repo, b.repo) || a.number - b.number);
export const lists = merged.filter((pull) => pull.list);
export const teamMerged = team.reduce((count, repo) => count + repo.merged, 0);
export const mergedCount = merged.length + teamMerged;

// The pull request the site puts first (src/data/featured-pull.js), with
// its words, once GitHub shows it merged.
// `projects` is every project that merged code of mine, in the order
// above, each with its name, its owner, its count and its merged pull
// requests, lowest number first. `person` is true where one person keeps
// the repo, since that owner's picture is a face.
const tally = {};
for (const pull of outside) {
    tally[pull.repo] = tally[pull.repo] || { name: pull.repo.split('/')[1], owner: pull.owner, person: Boolean(pull.person), count: 0, pulls: [] };
    tally[pull.repo].count += 1;
    tally[pull.repo].pulls.push({ number: pull.number, url: pull.url });
}
export const projects = Object.values(tally);

// The home page's tag: the words in src/data/featured-pull.js while there
// is one merge, the count once one project has merged several, and the
// names of two projects, or how many, once more than one has merged code.
const featuredPull = outside.find((pull) => pull.url === featured.url);
const tagWords =
    outside.length === 1
        ? featured.tag
        : projects.length === 1
          ? `${outside.length} merged fixes in ${projects[0].name}`
          : projects.length === 2
            ? `Fixes merged in ${projects[0].name} and ${projects[1].name}`
            : `Fixes merged in ${projects.length} projects`;
export const first = featuredPull && { ...featuredPull, ...featured, count: outside.length, tag: tagWords };

// A repo owner's picture, as GitHub serves it.
export const ownerPicture = (owner) => `https://avatars.githubusercontent.com/u/${owner}?s=72&v=4`;

// 96705 is shown as 96.7k. A repo under a thousand stars shows no count.
export const stars = (count) => (count >= 1000 ? `${(count / 1000).toFixed(count >= 100000 ? 0 : 1).replace(/\.0$/, '')}k` : null);

// The last part of a repo's name: pipenv for pypa/pipenv.
export const short = (repo) => repo.split('/')[1];

const Stars = ({ count }) =>
    stars(count) && (
        <span className="pull-stars">
            <FaStar aria-hidden="true" />
            {stars(count)}
            <span className="visually-hidden"> stars</span>
        </span>
    );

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
                {pull.approved && <span className="pull-tag open">Approved</span>}
                <Stars count={pull.stars} />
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

// The card at the top of the Contributions page for the pull request the
// site puts first: the owner's picture, the repo, which opens the pull
// request, a Merged tag and the stars on one row, then what the fix was.
export const First = () =>
    first ? (
        <article className="pull-first">
            <div className="pull-first-head">
                <img className="pull-owner" src={ownerPicture(first.owner)} width="36" height="36" alt="" decoding="async" />
                <h2 className="pull-first-repo">
                    <a className="pull-repo" href={first.url} target="_blank" rel="noreferrer" aria-label={`${first.repo} pull request ${first.number}`}>
                        {first.repo}
                    </a>
                </h2>
                <span className="pull-tag">Merged</span>
                <Stars count={first.stars} />
            </div>
            <p className="pull-first-about">{first.about}</p>
        </article>
    ) : null;

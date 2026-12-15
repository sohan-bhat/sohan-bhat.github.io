import React from 'react';
import { FaStar } from 'react-icons/fa6';
import data from '../data/open-source.json';
import '../styles/Pulls.css';

// My pull requests to other people's repos, read from GitHub by
// scripts/fetch-prs.js into src/data/open-source.json. `review` is the ones
// still open, `merged` the ones merged, and `team` the robotics team's
// repos, each with how many of mine it merged. `outside` is the code that
// other projects merged. A pull request that only adds one of my own
// projects to a list or a gallery is marked `list` and is not shown, since
// that is my project and not a fix to someone else's. A pull request that
// merges moves to the merged ones the next time the script is run.
export const review = data.review;
export const merged = data.merged;
export const team = data.team;

// The order projects are shown in, everywhere projects are listed. A
// project that is not named here goes after these, most merges first.
const ORDER = [
    'zed-industries/zed',
    'pypa/pipenv',
    'rollup/rollup',
    'pylint-dev/pylint',
    'gofiber/fiber',
    'valyala/fasthttp',
    'nicolargo/glances',
    'sshuttle/sshuttle',
    'rhaiscript/rhai',
    'dromara/carbon',
];
const code = merged.filter((pull) => !pull.list);
const merges = (repo) => code.filter((pull) => pull.repo === repo).length;
const place = (repo) => (ORDER.includes(repo) ? ORDER.indexOf(repo) : ORDER.length);
const byProject = (a, b) => place(a) - place(b) || merges(b) - merges(a) || a.localeCompare(b);

export const outside = [...code].sort((a, b) => byProject(a.repo, b.repo) || a.number - b.number);
export const teamMerged = team.reduce((count, repo) => count + repo.merged, 0);

// A repo owner's picture, as GitHub serves it.
export const ownerPicture = (owner) => `https://avatars.githubusercontent.com/u/${owner}?s=72&v=4`;

// A repo kept by one person has that person's face as its owner's picture,
// so a project like that shows its own logo, read from its repo, or no
// picture where none is named here.
const LOGOS = {
    'nicolargo/glances': 'https://raw.githubusercontent.com/nicolargo/glances/develop/docs/_static/Glances%20Logo.svg',
    // The project's own organisation on GitHub, whose picture is the logo.
    'valyala/fasthttp': ownerPicture(42277636),
    'duke-git/lancet': 'https://raw.githubusercontent.com/duke-git/lancet/main/logo.png',
};
const picture = (pull) => LOGOS[pull.repo] || (pull.person ? null : ownerPicture(pull.owner));

// Pull requests as projects, in the order given: each project once, with
// its name, its stars, its picture and its pull requests.
const byRepo = (pulls) => {
    const found = {};
    for (const pull of pulls) {
        found[pull.repo] = found[pull.repo] || { repo: pull.repo, name: pull.repo.split('/')[1], stars: pull.stars, picture: picture(pull), pulls: [] };
        found[pull.repo].pulls.push(pull);
    }
    return Object.values(found);
};

// `projects` is every project that merged code of mine, and `waiting` every
// project with a pull request of mine still open.
export const projects = byRepo(outside);
export const waiting = byRepo(review.filter((pull) => !pull.list));

// 96705 is shown as 96.7k. A repo under a thousand stars shows no count.
export const stars = (count) => (count >= 1000 ? `${(count / 1000).toFixed(count >= 100000 ? 0 : 1).replace(/\.0$/, '')}k` : null);

const Stars = ({ count }) =>
    stars(count) && (
        <span className="work-stars">
            <FaStar aria-hidden="true" />
            {stars(count)}
            <span className="visually-hidden"> stars</span>
        </span>
    );

// A title as plain words. GitHub's backticks for code are left out, since
// the site has no monospace, and so is what a project puts before a title
// for its own records: an emoji, a kind such as fix(sort): or the part of
// the code such as editor:, and an issue in brackets.
const plain = (title) => {
    const words = title
        .replace(/`/g, '')
        .replace(/^[^\p{L}\p{N}[]+/u, '')
        .replace(/^\[[^\]]*\]\s*/, '')
        .replace(/^[\w/-]+(\([^)]*\))?!?:\s+/, '')
        .replace(/^\[[^\]]*\]\s*/, '');
    return words.charAt(0).toUpperCase() + words.slice(1);
};

const Picture = ({ src }) => (src ? <img className="work-picture" src={src} width="36" height="36" alt="" loading="lazy" decoding="async" /> : null);

// One row of the Contributions page: what the row is about on the left,
// with a picture where there is one, and its lines on the right.
const Work = ({ id, src, head, children }) => (
    <li id={id} className={`work${src ? '' : ' bare'}`}>
        <div className="work-head">
            <Picture src={src} />
            <div className="work-names">{head}</div>
        </div>
        <ul className="work-lines">{children}</ul>
    </li>
);

// One project: its picture, its name, which opens the repo, and its stars,
// then each pull request's title, which opens the pull request, with the
// number after it. An open one that a maintainer approved says so. A
// merged project's row carries the project's name as its id, so the home
// page links straight to the row.
export const Project = ({ project, id }) => (
    <Work
        id={id}
        src={project.picture}
        head={
            <>
                <a className="work-name" href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer">
                    {project.repo}
                </a>
                <Stars count={project.stars} />
            </>
        }
    >
        {project.pulls.map((pull) => (
            <li key={pull.url}>
                <a href={pull.url} target="_blank" rel="noreferrer">
                    {plain(pull.title)}
                </a>
                <span className="work-note">#{pull.number}</span>
                {pull.approved && <span className="work-note">Approved</span>}
            </li>
        ))}
    </Work>
);

// The robotics team: its picture and name, then each repo, which opens my
// merged pull requests in it, with how many there are.
export const Team = () => (
    <Work src={ownerPicture(team[0].owner)} head={<span className="work-name">FRC Team 2714</span>}>
        {team.map((repo) => (
            <li key={repo.repo}>
                <a href={`https://github.com/${repo.repo}/pulls?q=is%3Apr+author%3Asohan-bhat+is%3Amerged`} target="_blank" rel="noreferrer" aria-label={`My merged pull requests in ${repo.repo}`}>
                    {repo.repo.split('/')[1]}
                </a>
                <span className="work-note">{repo.merged} merged</span>
            </li>
        ))}
    </Work>
);

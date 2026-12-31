import React from 'react';
import { FaStar } from 'react-icons/fa6';
import TextLink from './TextLink';
import data from '../data/open-source.json';
import mathlib from '../data/mathlib';

// My pull requests to other people's repos, read from GitHub by
// scripts/fetch-prs.js into src/data/open-source.json. `review` is the ones
// still open, `merged` the ones merged, and `team` the robotics team's
// repos, each with how many of mine it merged. `outside` is the code that
// other projects merged. A pull request that only adds one of my own
// projects to a list or a gallery is marked `list` and is not shown, since
// that is my project and not a fix to someone else's. My work in Mathlib has
// a part of its own on the page (Mathlib.js), so its pull requests are left
// out here, and `mathlibRelease` is the release that carries that work, once
// there is one. A pull request that
// merges moves to the merged ones the next time the script is run.
export const review = data.review;
export const merged = data.merged;
export const team = data.team;

// Projects are always listed by stars, most first, everywhere they are
// listed, and a project's own pull requests oldest first.
const byStars = (a, b) => b.stars - a.stars || a.repo.localeCompare(b.repo) || a.number - b.number;

const inMathlib = (pull) => pull.repo === mathlib.repo && mathlib.pulls.includes(pull.number);
export const outside = merged.filter((pull) => !pull.list && !inMathlib(pull)).sort(byStars);
export const mathlibRelease = (merged.find((pull) => inMathlib(pull) && pull.release && !pull.release.preview) || {}).release;
export const teamMerged = team.reduce((count, repo) => count + repo.merged, 0);

// A repo owner's picture, a 72px copy of the one GitHub shows, kept in
// public/logos under the owner's GitHub id. The site serves every logo
// itself, because school networks block avatars.githubusercontent.com and
// a page that loads should show its logos too. scripts/fetch-prs.js saves
// the picture of each new owner.
export const ownerPicture = (owner) => `/logos/${owner}.png`;

// A repo kept by one person has that person's face as its owner's picture,
// so a project like that shows its own logo, copied from its repo into
// public/logos, or no picture where none is named here.
const LOGOS = {
    'nicolargo/glances': '/logos/glances.svg',
    // The project's own organisation on GitHub, whose picture is the logo.
    'valyala/fasthttp': ownerPicture(42277636),
    'duke-git/lancet': '/logos/lancet.png',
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
export const waiting = byRepo(review.filter((pull) => !pull.list).sort(byStars));

// The fixes that a stable release carries, and the projects that released
// those fixes. scripts/fetch-prs.js finds each release on GitHub. A fix in
// a preview release is not counted until a stable release carries the fix.
export const released = outside.filter((pull) => pull.release && !pull.release.preview);
export const releasers = projects.filter((project) => project.pulls.some((pull) => released.includes(pull)));

// What a maintainer wrote about one fix in the release notes, word for
// word, with a link that opens the notes at those words.
const QUOTES = {
    'valyala/fasthttp#2669': {
        words: 'fasthttpadaptor.ConvertRequest correctly parses authority-form CONNECT targets such as example.com:443 and takes the host from the request target.',
        from: 'Maintainer’s notes on v1.84.0',
        url: 'https://github.com/valyala/fasthttp/releases/tag/v1.84.0#:~:text=CONNECT%20requests%20and%20proxy%20tunnels%20preserve%20their%20targets%20and%20data.',
    },
};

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

// The release that carries a fix: the version, which opens the release
// notes. A preview release says preview after the version.
const Release = ({ release, project }) => {
    const version = release.preview ? `${release.version.replace(/-pre$/, '')} preview` : release.version;
    const words = `Released in ${project} ${version}`;
    return (
        <TextLink className="work-release" href={release.url} aria-label={words} title={words}>
            {version}
        </TextLink>
    );
};

const Quote = ({ quote }) => (
    <blockquote className="work-quote">
        <p>“{quote.words}”</p>
        <TextLink href={quote.url}>{quote.from}</TextLink>
    </blockquote>
);

export const Picture = ({ src }) => (src ? <img className="work-picture" src={src} width="36" height="36" alt="" loading="lazy" decoding="async" /> : null);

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
// merged one that a release carries has that release at the row's right
// edge, and one that a maintainer wrote about has those words under it. A
// merged project's row carries the project's name as its id, so the home
// page links straight to the row.
export const Project = ({ project, id }) => (
    <Work
        id={id}
        src={project.picture}
        head={
            <>
                <span className="work-name">
                    <a className="lined" href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer">
                        {project.repo}
                    </a>
                </span>
                <Stars count={project.stars} />
            </>
        }
    >
        {project.pulls.map((pull) => {
            const quote = QUOTES[`${pull.repo}#${pull.number}`];
            return (
                <li key={pull.url} className={pull.release ? 'shipped' : undefined}>
                    <span className="work-fix">
                        <a className="drawn" href={pull.url} target="_blank" rel="noreferrer">
                            {plain(pull.title)}
                        </a>
                        <span className="work-note">#{pull.number}</span>
                        {pull.approved && <span className="work-note">Approved</span>}
                    </span>
                    {pull.release && <Release release={pull.release} project={project.name} />}
                    {quote && <Quote quote={quote} />}
                </li>
            );
        })}
    </Work>
);

// The robotics team: its picture and name, then each repo, which opens my
// merged pull requests in it, with how many there are.
export const Team = () => (
    <Work src={ownerPicture(team[0].owner)} head={<span className="work-name">FRC Team 2714</span>}>
        {team.map((repo) => (
            <li key={repo.repo}>
                <a className="drawn" href={`https://github.com/${repo.repo}/pulls?q=is%3Apr+author%3Asohan-bhat+is%3Amerged`} target="_blank" rel="noreferrer" aria-label={`My merged pull requests in ${repo.repo}`}>
                    {repo.repo.split('/')[1]}
                </a>
                <span className="work-note">{repo.merged} merged</span>
            </li>
        ))}
    </Work>
);

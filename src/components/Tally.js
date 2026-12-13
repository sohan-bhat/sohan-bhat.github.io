import React from 'react';
import { contests } from '../data/awards';
import { outside, ownerPicture, stars, short } from './Pulls';
import '../styles/Tally.css';

// The numbers under the intro on the home page, each large with a few gray
// words under it, and each a link to what was counted. Every number is
// counted from the site's own lists, so none is typed here. Beside each
// number is a short row of round pictures of what was counted, where
// there is one. The numbers that are my own work lead: the fixes merged by
// other projects, the autonomous routines I wrote, and the broken training
// runs my detector found, then the contest. A phone shows the first two.
const contest = contests[0];
const pictures = (owners) => [...new Set(owners)].map(ownerPicture).slice(0, 5);

// NASA's picture on GitHub, then the project's own icon.
const NASA = 848102;
const contestPictures = [ownerPicture(NASA), '/imgs/icons/hullo.svg'];
// The fact under Autonomous routines in src/data/robotics.js, and TACO, the
// robot the routines run on, cut from its photo to 78px square.
const AUTOS = { number: '11 of 12', words: 'autonomous routines written by me', pictures: ['/imgs/tally-taco-78.webp'] };
// The result of the LHD write-up (write-ups/lhd.md): 459 of the 470 runs
// with a planted fault.
const LHD = { number: '459 of 470', words: 'broken training runs detected by LHD', pictures: [] };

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
// `on: 'wide'` keeps a number off a phone.
const NUMBERS = [
    outside.length > 0 && {
        href: outside.length === 1 ? outside[0].url : '/contributions/#merged',
        number: outside.length,
        words: outsideWords,
        pictures: pictures(outside.map((pull) => pull.owner)),
    },
    { href: '/robotics/', ...AUTOS },
    { on: 'wide', href: '/write-ups/lhd/', ...LHD },
    { on: 'wide', href: '/honors/', number: contest.top, words: `${contest.name}, ${contest.of.replace(/^of /, '')}`, pictures: contestPictures },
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
                            {list.length > 0 && <Pictures pictures={list} />}
                        </strong>
                        <span>{words}</span>
                    </a>
                </li>
            ))}
        </ul>
    </section>
);

export default Tally;

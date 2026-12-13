import React from "react";
import seasons, { contests } from "../data/awards";
import { outside, team, teamMerged, ownerPicture, stars, short } from "./Pulls";
import "../styles/Tally.css";

// The numbers under the intro on the home page: four of them, each large
// with a few gray words under it, and each a link to what was counted.
// Every number is counted from the site's own lists, so none is typed here.
// Beside each number is a short row of round pictures of what was counted:
// NASA and the project entered, the winner's banner and the two robots, the
// projects that merged my code, and the robotics team.
const contest = contests[0];
const awards = seasons.reduce(
  (count, season) => count + season.awards.length,
  0,
);
const pictures = (owners) => [...new Set(owners)].map(ownerPicture).slice(0, 5);

// NASA's picture on GitHub, then the project's own icon.
const NASA = 848102;
const contestPictures = [ownerPicture(NASA), "/imgs/icons/hullo.svg"];
// Cut from the pictures on the Honors and Robotics pages, 78px square.
const awardPictures = [
  "/imgs/tally-banner-78.webp",
  "/imgs/tally-robot-2026-78.webp",
  "/imgs/tally-robot-2025-78.webp",
];

// Code merged by projects other than the team's. With one it is named with
// its stars and the number opens the pull request. With more the number
// opens the list, and the words name the projects, or count them past two.
const repos = [...new Set(outside.map((pull) => pull.repo))];
const fixes = outside.length === 1 ? "fix" : "fixes";
const outsideWords =
  repos.length === 1
    ? `${fixes} merged into ${short(repos[0])}, ${stars(outside[0].stars)} stars`
    : repos.length === 2
      ? `${fixes} merged into ${short(repos[0])} and ${short(repos[1])}`
      : `${fixes} merged into ${repos.length} projects`;

const NUMBERS = [
  {
    repeat: true,
    href: "/honors/",
    number: contest.top,
    words: `${contest.name}, ${contest.of.replace(/^of /, "")}`,
    pictures: contestPictures,
  },
  {
    href: "/honors/#awards",
    number: awards,
    words: "awards with FRC Team 2714",
    pictures: awardPictures,
  },
  outside.length > 0 && {
    repeat: true,
    href: outside.length === 1 ? outside[0].url : "/contributions/#merged",
    number: outside.length,
    words: outsideWords,
    pictures: pictures(outside.map((pull) => pull.owner)),
  },
  {
    href: "/contributions/#merged",
    number: teamMerged,
    words: "merged pull requests on FRC 2714 robot code",
    pictures: pictures(team.map((repo) => repo.owner)),
  },
].filter(Boolean);

// On a phone the intro's two tags are right above these numbers, so the
// two numbers that say what a tag says (`repeat`) are left out there, and
// so are the round pictures. `lead` is the first number a phone shows.
const lead = NUMBERS.find((entry) => !entry.repeat);

const Pictures = ({ pictures: list }) => (
  <span className="tally-pictures" aria-hidden="true">
    {list.map((src) => (
      <img
        key={src}
        src={src}
        width="26"
        height="26"
        alt=""
        loading="lazy"
        decoding="async"
      />
    ))}
  </span>
);

const Tally = () => (
  <section className="tally" aria-label="In numbers">
    <ul className="container tally-list">
      {NUMBERS.map((entry) => {
        const { href, number, words, pictures: list } = entry;
        const kind = entry.repeat
          ? "tally-repeat"
          : entry === lead
            ? "tally-lead"
            : undefined;
        return (
          <li key={words} className={kind}>
            <a
              href={href}
              {...(href.startsWith("http")
                ? { target: "_blank", rel: "noreferrer" }
                : {})}
            >
              <strong>
                {number}
                <Pictures pictures={list} />
              </strong>
              <span>{words}</span>
            </a>
          </li>
        );
      })}
    </ul>
  </section>
);

export default Tally;

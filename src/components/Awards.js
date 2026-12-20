import React from 'react';
import seasons, { team, contests, placements } from '../data/awards';
import NomineeTag from './NomineeTag';
import '../styles/Awards.css';

// Awards on the Honors page: the team's awards season by season, newest
// first. A season is its winner's banner, the year, and one row for each
// award with the event at the row's end. The team and a link to its record
// sit beside the heading, and the 2026 robot is in the right column. The
// list is src/data/awards.js.
const Awards = () => (
    <section className="page-group awards" id="awards">
        <div className="awards-head">
            <h2 className="section-title">Robotics awards</h2>
            <p className="awards-team">
                <span>{team.name}</span>
                <a className="text-link" href={team.href} target="_blank" rel="noreferrer" aria-label={`Verify the awards of ${team.name} on The Blue Alliance`}>
                    Verify
                </a>
            </p>
            {/* A line that runs on from the heading's row, turns down and
                ends in an arrow over the robot's photo. */}
            <span className="awards-arrow" aria-hidden="true">
                <svg className="arrow" viewBox="0 0 28 52" width="28" height="52" focusable="false">
                    <path d="M0 1Q20 1 20 21V50" />
                    <path d="M14 44.5 20 50l6-5.5" />
                </svg>
            </span>
        </div>

        <div className="awards-body">
            <ul className="award-seasons">
                {seasons.map((season) => (
                    <li className="award-season" key={season.year}>
                        <img
                            className="award-banner"
                            src={`/imgs/banner-${season.banner}-560.webp`}
                            width="560"
                            height="780"
                            alt={`The blue banner for winning the ${season.year} ${season.awards[0].event}`}
                            decoding="async"
                        />
                        <div>
                            <h3 className="award-year">{season.year}</h3>
                            <ul className="award-list">
                                {season.awards.map((award) => (
                                    <li key={`${award.name} ${award.event}`}>
                                        <span className="award-name">{award.name}</span>
                                        <span className="award-event">{award.event}</span>
                                        {award.about && <span className="award-about">{award.about}</span>}
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </li>
                ))}
            </ul>

            <img
                className="awards-photo"
                src="/imgs/robot-rebuilt-540.webp"
                srcSet="/imgs/robot-rebuilt-540.webp 540w, /imgs/robot-rebuilt-1080.webp 1080w"
                sizes="(max-width: 700px) calc(100vw - 3rem), 270px"
                width="1080"
                height="1020"
                alt="Team 2714’s 2026 robot on the REBUILT field"
                decoding="async"
            />
        </div>
    </section>
);

// A contest's place on the page, such as #nasa-space-apps, which the home
// page's Competitions links to.
export const idOf = (name) => name.toLowerCase().replace(/[^a-z0-9]+/g, '-');

// Contests outside robotics, at the top of the Honors page. On the left,
// the contest's name with the year and a link to what was entered beside
// it, then the contest's own Global Nominee tag with how far the entry went
// beside it, its first words bold, then a row for the challenge entered. In
// the right column, my certificate, which opens at full size. The list is
// `contests` in src/data/awards.js.
export const Contests = () =>
    contests.map((contest) => (
        <section className="page-group contest" id={idOf(contest.name)} key={`${contest.name} ${contest.year}`}>
            <div>
                <div className="awards-head">
                    <h2 className="section-title">{contest.name}</h2>
                    <p className="awards-team">
                        <span>{contest.year}</span>
                        <a className="text-link" href={contest.entry.href} target="_blank" rel="noreferrer" aria-label={`${contest.entry.name}, the project entered in ${contest.name}`}>
                            {contest.entry.name}
                        </a>
                    </p>
                </div>
                <p className="contest-award">
                    <NomineeTag />
                    <span className="contest-reach">
                        <strong>{contest.top}</strong> {contest.of}
                    </span>
                </p>
                <ul className="award-list">
                    <li>
                        <span className="award-name">{contest.challenge}</span>
                        <span className="award-event">Challenge</span>
                    </li>
                </ul>
            </div>
            <a className="contest-certificate" href={`/imgs/${contest.certificate.image}-1056.webp`} target="_blank" rel="noreferrer" aria-label={`Open my ${contest.year} ${contest.name} certificate at full size`}>
                <img
                    src={`/imgs/${contest.certificate.image}-540.webp`}
                    srcSet={`/imgs/${contest.certificate.image}-540.webp 540w, /imgs/${contest.certificate.image}-1056.webp 1056w`}
                    sizes="(max-width: 700px) calc(100vw - 3rem), 270px"
                    width={contest.certificate.width}
                    height={contest.certificate.height}
                    fetchPriority="high"
                    alt={contest.certificate.alt}
                    decoding="async"
                />
            </a>
        </section>
    ));

// Contests placed in by rank: the contest with when beside it, then one
// row for each thing won, with the division at the row's end. Where there
// are medals, each win has its medal beside it instead. The list is
// `placements` in src/data/awards.js.
export const Placements = () =>
    placements.map((placement) => (
        <section className="page-group" id={idOf(placement.name)} key={placement.name}>
            <div className="awards-head">
                <h2 className="section-title">{placement.name}</h2>
                <p className="awards-team">
                    <span>{placement.when}</span>
                </p>
            </div>
            {placement.medals ? (
                <ul className="medal-list">
                    {placement.won.map((won, i) => (
                        <li key={won}>
                            <img {...placement.medals[i]} alt={placement.medalAlt} loading="lazy" decoding="async" />
                            <p>
                                <span className="award-name">{won}</span>
                                <span className="award-event">{placement.division}</span>
                            </p>
                        </li>
                    ))}
                </ul>
            ) : (
                <ul className="award-list">
                    {placement.won.map((won) => (
                        <li key={won}>
                            <span className="award-name">{won}</span>
                            <span className="award-event">{placement.division}</span>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    ));

export default Awards;

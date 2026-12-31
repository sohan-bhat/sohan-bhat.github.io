import React from 'react';
import Picture from './Picture';
import seasons from '../data/awards';

// The robotics awards, inside FRC Team 2714's block on the Competitions
// page: the team's awards season by season, newest first. A season is its
// winner's banner, the year, and one row for each award with the event at
// the row's end. The 2026 robot is in the right column, with a line that
// runs on from the heading's row and turns down to it. The team's name and
// the link to check its record are the block's own. The list is
// src/data/awards.js.
const Awards = () => (
    <div className="competition-part awards" id="awards">
        <div className="awards-head">
            <h3 className="competition-part-title">Robotics awards</h3>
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
                        <Picture
                            className="award-banner"
                            src={`/imgs/banner-${season.banner}-560.webp`}
                            sizes="(max-width: 700px) 96px, 120px"
                            width="560"
                            height="780"
                            alt={`The blue banner for winning the ${season.year} ${season.awards[0].event}`}
                            loading="lazy"
                            decoding="async"
                        />
                        <div>
                            <h4 className="award-year">{season.year}</h4>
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

            <Picture
                className="awards-photo"
                src="/imgs/robot-rebuilt-540.webp"
                srcSet="/imgs/robot-rebuilt-540.webp 540w, /imgs/robot-rebuilt-1080.webp 1080w"
                sizes="(max-width: 700px) calc(100vw - 3rem), 268px"
                width="1080"
                height="1020"
                alt="Team 2714’s 2026 robot on the REBUILT field"
                loading="lazy"
                decoding="async"
            />
        </div>
    </div>
);

export default Awards;

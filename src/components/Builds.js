import React from 'react';
import TextLink from './TextLink';
import builds from '../data/robotics';
import '../styles/Cards.css';
import '../styles/Pages.css';

// Everything I built for the robotics teams and the robots, team by team,
// so a team is named once and not under every picture, two across. Each is
// its picture, cut to one shape around its `focus`, its title with the link
// to its code beside it, what I did where there is something to say, and
// the season. It sits inside FRC Team 2714's
// block on the Competitions page.
const teams = [...new Set(builds.map((build) => build.team))].sort();

const Build = ({ build }) => (
    <li className="build">
        <img
            className="build-shot"
            src={build.src}
            srcSet={build.srcSet}
            sizes={build.srcSet ? '(max-width: 600px) calc(100vw - 3rem), (max-width: 1000px) 40vw, 404px' : undefined}
            width={build.photo ? build.size[0] : 560}
            height={build.photo ? build.size[1] : 350}
            style={build.focus ? { objectPosition: build.focus } : undefined}
            alt={build.alt}
            loading="lazy"
            decoding="async"
        />
        <div className="show-head">
            <h4 className="show-title">{build.title}</h4>
            {build.link && (
                <TextLink className="show-aside" href={build.link.href} aria-label={build.link.name}>
                    {build.link.label}
                </TextLink>
            )}
        </div>
        {build.fact && <p className="show-line">{build.fact}</p>}
        <p className="show-facts">
            <span>{build.year}</span>
        </p>
    </li>
);

const Builds = () =>
    teams.map((team) => (
        <div className="competition-part" key={team}>
            <h3 className="competition-part-title">Team {team}</h3>
            <ul className="builds">
                {builds
                    .filter((build) => build.team === team)
                    .map((build) => (
                        <Build key={build.title} build={build} />
                    ))}
            </ul>
        </div>
    ));

export default Builds;

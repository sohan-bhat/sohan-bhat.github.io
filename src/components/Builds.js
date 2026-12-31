import React from 'react';
import Picture from './Picture';
import TextLink from './TextLink';
import builds from '../data/robotics';

// Everything I built for the robotics teams and the robots, team by team,
// so a team is named once and not under every picture, two across. Each is
// its picture, cut to one shape around its `focus`, its title with the link
// to its code beside it, what I did where there is something to say, and
// the season. It sits inside FRC Team 2714's
// block on the Competitions page, where the first two pictures are on the
// first screen and the very first is the largest thing there, so neither is
// lazy and the first is loaded ahead of the rest.
const teams = [...new Set(builds.map((build) => build.team))].sort();

const Build = ({ build, first, second }) => (
    <li className="build">
        <Picture
            className="build-shot"
            src={build.src}
            srcSet={build.srcSet}
            sizes={build.srcSet ? '(max-width: 600px) calc(100vw - 3rem), (max-width: 1000px) calc(50vw - 122px), 378px' : undefined}
            width={build.photo ? build.size[0] : 560}
            height={build.photo ? build.size[1] : 350}
            style={build.focus ? { objectPosition: build.focus } : undefined}
            alt={build.alt}
            loading={first || second ? 'eager' : 'lazy'}
            fetchPriority={first ? 'high' : undefined}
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
    teams.map((team, t) => (
        <div className="competition-part" key={team}>
            <h3 className="competition-part-title">Team {team}</h3>
            <ul className="builds">
                {builds
                    .filter((build) => build.team === team)
                    .map((build, i) => (
                        <Build key={build.title} build={build} first={t === 0 && i === 0} second={t === 0 && i === 1} />
                    ))}
            </ul>
        </div>
    ));

export default Builds;

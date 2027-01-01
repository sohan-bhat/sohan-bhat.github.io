import React from 'react';
import Badge from './Badge';
import NomineeTag from './NomineeTag';
import Teammates from './Teammates';
import TextLink from './TextLink';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

// The pieces of a project that the home page and the Projects page both
// show, so the two never drift apart.

// The best projects, in their set order.
export const split = (projects) => ({
    best: projects.filter((p) => p.best).sort((a, b) => a.best - b.best),
});

export const started = (p) => `${MONTHS[Number(p.date.slice(5, 7)) - 1]} ${p.date.slice(0, 4)}`;

export const picture = (p, sizes) => ({
    src: `/imgs/card-${p.image}-560.webp`,
    srcSet: `/imgs/card-${p.image}-560.webp 560w, /imgs/card-${p.image}-1120.webp 1120w`,
    sizes,
    alt: p.alt,
});

// A project's video, for the player in Video.js: the file in public/videos,
// its length, and the colour of the bars above and under it.
export const clip = (p) => p.video && { src: `/videos/${p.video.file}.mp4`, seconds: p.video.seconds, bars: p.video.bars };

// The one line about a project, then who it was built with, each as @name.
export const ProjectLine = ({ project, className }) => (
    <p className={className}>
        {project.line}
        {project.team && (
            <>
                , with <Teammates people={project.team} />
            </>
        )}
    </p>
);

// A project's name, which opens the project's site if there is one.
export const ProjectName = ({ project }) => {
    const site = project.links.find(({ label }) => label === 'Site');
    return site ? (
        <a className="lined" href={site.url} target="_blank" rel="noreferrer">
            {project.title}
        </a>
    ) : (
        project.title
    );
};

// The other places to see a project, such as its code and its video.
export const ProjectLinks = ({ project, className }) => {
    const links = project.links.filter(({ label }) => label !== 'Site');
    return (
        links.length > 0 && (
            <p className={className}>
                {links.map((link) => (
                    <TextLink key={link.label} className="regular" href={link.url} title={link.title} aria-label={`${project.title} ${link.title || link.label}`}>
                        {link.label}
                    </TextLink>
                ))}
            </p>
        )
    );
};

// Where other people list a project, or what a contest named it, under the
// title, shown without pointing at the project. A place that lists the
// project is a badge with the place's own mark, and the contest's honor is
// the contest's own tag with the contest's name beside it.
export const ProjectProof = ({ project }) => {
    const { listed, honor } = project;
    if (honor) {
        return (
            <p className="proof proof-honor">
                <a href={honor.url} target="_blank" rel="noreferrer">
                    <NomineeTag />{' '}
                    <span>
                        <span className="lined ink">{honor.name}</span>
                    </span>
                </a>
            </p>
        );
    }
    if (!listed) return null;
    return (
        <p className="proof badges">
            {listed.map((place) => (
                <Badge key={place.name} mark={place.mark} name={place.name} url={place.url} words={`Listed in ${place.the ? 'the ' : ''}${place.name}`} />
            ))}
        </p>
    );
};

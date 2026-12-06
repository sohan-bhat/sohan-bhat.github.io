import React from 'react';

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
        {project.team && ', with '}
        {project.team &&
            project.team.map((person, i) => (
                <React.Fragment key={person.name}>
                    {i > 0 && ' and '}
                    <a className="card-person text-link" href={person.url} target="_blank" rel="noreferrer">
                        @{person.name}
                    </a>
                </React.Fragment>
            ))}
    </p>
);

export const ProjectLinks = ({ project }) => (
    <p className="card-links">
        {project.links.map((link) => (
            <a
                key={link.label}
                className="text-link"
                href={link.url}
                target="_blank"
                rel="noreferrer"
                title={link.title}
                aria-label={`${project.title} ${link.title || link.label}`}
            >
                {link.label}
            </a>
        ))}
    </p>
);

// Where other people list a project, or what a contest named it: one small
// gray line under the title, which shows without pointing at the project.
export const ProjectProof = ({ project }) => {
    const { listed, honor } = project;
    if (honor) {
        return (
            <p className="proof">
                <a href={honor.url}>{honor.name}</a>
            </p>
        );
    }
    if (!listed) return null;
    return (
        <p className="proof">
            Listed in{' '}
            {listed.map((place, i) => (
                <React.Fragment key={place.name}>
                    {i > 0 && (i === listed.length - 1 ? ' and ' : ', ')}
                    {place.the && 'the '}
                    <a href={place.url} target="_blank" rel="noreferrer">
                        {place.name}
                    </a>
                </React.Fragment>
            ))}
        </p>
    );
};

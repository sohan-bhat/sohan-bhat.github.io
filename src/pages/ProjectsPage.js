import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead, { Tabs } from '../components/PageHead';
import Picture from '../components/Picture';
import VideoFrame from '../components/Video';
import { picture, clip, ProjectName, ProjectLine, ProjectLinks, ProjectProof } from '../components/ProjectParts';
import projects from '../data/projects';

// The Projects page: every project on a timeline, newest first, each year
// down a line on the left with its projects beside it. A project is its
// picture, its name, which opens its site, its one line and its links. A
// project with a video plays it in place of the picture when the picture is
// clicked. The tabs beside the heading list one kind of project at a time
// (src/behaviors/tabs.js), which is what `data-kinds` on a tile is for.
const sorted = [...projects].sort((a, b) => b.date.localeCompare(a.date));

// A group with no project in it gets no tab.
const KINDS = ['tools', 'ml', 'apps', 'hardware'].filter((kind) => sorted.some((p) => p.groups.includes(kind)));

const YEARS = [...new Set(sorted.map((p) => p.date.slice(0, 4)))];

const ProjectsPage = () => (
    <>
        <Toolbar current="projects" />
        <main className="page">
            <div className="container">
                <PageHead title="Projects">
                    <Tabs role="group" aria-label="Show one kind of project">
                        {['all', ...KINDS].map((name) => (
                            <button key={name} type="button" className="page-tab" aria-pressed={name === 'all'} data-kind={name === 'all' ? undefined : name}>
                                {name}
                            </button>
                        ))}
                    </Tabs>
                </PageHead>

                {/* A timeline: each year down a line on the left, with its
                    projects beside it, newest first. */}
                <ol className="timeline">
                    {YEARS.map((year) => (
                        <li className="year" key={year}>
                            <h2 className="year-label">{year}</h2>
                            <ul className="tiles">
                                {sorted
                                    .filter((p) => p.date.startsWith(year))
                                    .map((p) => {
                                        const first = p === sorted[0];
                                        const image = picture(p, '(max-width: 600px) calc(100vw - 4.4rem), (max-width: 960px) 40vw, 268px');
                                        return (
                                            <li className="tile" key={p.id} data-kinds={p.groups.join(' ')}>
                                                {p.video ? (
                                                    <VideoFrame
                                                        id={p.id}
                                                        title={p.title}
                                                        image={image}
                                                        clip={clip(p)}
                                                        frameClass="tile-frame"
                                                        shotClass="tile-play"
                                                        barClass="tile-bar"
                                                        eager={first}
                                                    />
                                                ) : (
                                                    <Picture
                                                        className="tile-shot"
                                                        src={image.src}
                                                        srcSet={image.srcSet}
                                                        sizes={image.sizes}
                                                        width="560"
                                                        height="350"
                                                        alt={image.alt}
                                                        loading={first ? 'eager' : 'lazy'}
                                                        fetchPriority={first ? 'high' : undefined}
                                                        decoding="async"
                                                    />
                                                )}
                                                <div className="tile-body">
                                                    <h3 className="tile-title">
                                                        <ProjectName project={p} />
                                                    </h3>
                                                    <ProjectLine project={p} className="show-line" />
                                                    <ProjectLinks project={p} className="tile-links" />
                                                    <ProjectProof project={p} />
                                                </div>
                                            </li>
                                        );
                                    })}
                            </ul>
                        </li>
                    ))}
                </ol>
            </div>
        </main>
        <Footer />
    </>
);

export default ProjectsPage;

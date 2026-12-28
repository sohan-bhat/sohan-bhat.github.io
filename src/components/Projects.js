import React from 'react';
import Card, { useOpenCard } from './Card';
import More from './More';
import { split, picture, clip, ProjectLine, ProjectLinks, ProjectProof } from './ProjectParts';
import projects from '../data/projects';
import '../styles/Projects.css';

// Projects on the home page: the best ones as large tiles, all one size,
// showing a picture, a name and the one line about the project; the links
// slide up when a tile is pointed at or tapped. A project with a video plays it in its tile when the
// picture is clicked. The View all projects link at the end of the
// heading's row opens the Projects page, which has every project.
const { best } = split(projects);

const Projects = () => {
    const { openId, toggle, close } = useOpenCard();

    return (
        <section className="projects" id="projects">
            <div className="container">
                <div className="section-head">
                    <h2 className="section-title">Projects</h2>
                    <More href="/projects/" place="head">
                        View all projects
                    </More>
                </div>

                <ul className="cards project-cards">
                    {best.map((p) => (
                        <Card
                            key={p.id}
                            id={p.id}
                            image={picture(p, '(max-width: 600px) calc(100vw - 3rem), (max-width: 1000px) 48vw, 462px')}
                            title={p.title}
                            video={clip(p)}
                            note={
                                <>
                                    <ProjectLine project={p} className="card-what" />
                                    <ProjectProof project={p} />
                                </>
                            }
                            about={<ProjectLinks project={p} className="card-links" />}
                            open={p.id === openId}
                            onToggle={() => toggle(p.id)}
                            onClose={close}
                        />
                    ))}
                </ul>

                <More href="/projects/" place="foot">
                    View all projects
                </More>
            </div>
        </section>
    );
};

export default Projects;

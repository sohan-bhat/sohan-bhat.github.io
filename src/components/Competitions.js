import React from 'react';
import Card, { useOpenCard } from './Card';
import More from './More';
import builds from '../data/robotics';
import '../styles/Robotics.css';

// Competitions on the home page, one row for each competition with my role
// in gray beside its name, after a thin gray slash on a wide screen, and a
// See more link at the end of the row. NASA Space Apps' link opens the
// Honors page. Under FIRST Robotics are the four builds marked `top`, in a
// row of the same tiles Projects uses (one under the next on a phone), a
// picture and a title each, and its link opens the Robotics page. A tile's
// link slides up when it is pointed at or tapped.
const top = builds.filter((build) => build.top);
const idOf = (build) => build.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const Entry = ({ name, role, href, rest }) => (
    <div className="section-head">
        <div className="section-lead">
            <h3 className="competition-name">{name}</h3>
            <p className="section-role">{role}</p>
        </div>
        <More href={href} place="head" rest={rest}>
            See more
        </More>
    </div>
);

const Competitions = () => {
    const { openId, toggle, close } = useOpenCard();

    return (
        <section className="competitions" id="competitions">
            <div className="container">
                <h2 className="section-title">Competitions</h2>

                <div className="competition">
                    <Entry name="NASA Space Apps" role="2026 Global Nominee" href="/honors/" rest="of NASA Space Apps" />
                    <More href="/honors/" place="foot" rest="of NASA Space Apps">
                        See more
                    </More>
                </div>

                <div className="competition">
                    <Entry name="FIRST Robotics" role="Lead programmer" href="/robotics/" rest="robotics" />
                    <ul className="cards robotics-cards">
                        {top.map((build) => (
                            <Card
                                key={build.title}
                                id={idOf(build)}
                                image={{ src: build.src, srcSet: build.srcSet, sizes: '(max-width: 600px) calc(100vw - 3rem), (max-width: 960px) 46vw, 217px', focus: build.focus, alt: build.alt }}
                                title={build.title}
                                about={
                                    <p className="card-links">
                                        <a className="text-link" href={build.link.href} target="_blank" rel="noreferrer" aria-label={build.link.name}>
                                            {build.link.label}
                                        </a>
                                    </p>
                                }
                                open={idOf(build) === openId}
                                onToggle={() => toggle(idOf(build))}
                                onClose={close}
                            />
                        ))}
                    </ul>
                    <More href="/robotics/" place="foot" rest="robotics">
                        See more
                    </More>
                </div>
            </div>
        </section>
    );
};

export default Competitions;

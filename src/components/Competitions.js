import React from 'react';
import Card, { useOpenCard } from './Card';
import More from './More';
import CompetitionBlock from './CompetitionBlock';
import builds from '../data/robotics';
import competitions from '../data/competitions';
import '../styles/Competitions.css';

// Competitions on the home page: the heading with its See more link to the
// Competitions page, then one block for each competition, the same blocks
// the Competitions page shows, each name a link to its place there. Under
// FRC Team 2714 are the four builds marked `top`, in a row of the same
// tiles Projects uses (one under the next on a phone), a picture and a
// title each. A tile's link slides up when it is pointed at or tapped.
const top = builds.filter((build) => build.top);
const idOf = (build) => build.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');

const Competitions = () => {
    const { openId, toggle, close } = useOpenCard();

    const tiles = (
        <ul className="cards robotics-cards">
            {top.map((build) => (
                <Card
                    key={build.title}
                    id={idOf(build)}
                    image={{
                        src: build.src,
                        srcSet: build.srcSet,
                        sizes: '(max-width: 600px) calc(100vw - 3rem), (max-width: 960px) 46vw, (max-width: 1440px) 22vw, 320px',
                        focus: build.focus,
                        alt: build.alt,
                    }}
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
    );

    return (
        <section className="competitions" id="competitions">
            <div className="container">
                <div className="section-head">
                    <h2 className="section-title">Competitions</h2>
                    <More href="/competitions/" place="head" rest="competitions">
                        See more
                    </More>
                </div>

                {competitions.map((c) => (
                    <CompetitionBlock key={c.id} competition={c} compact Heading="h3">
                        {c.tiles && tiles}
                    </CompetitionBlock>
                ))}

                <More href="/competitions/" place="foot" rest="competitions">
                    See more
                </More>
            </div>
        </section>
    );
};

export default Competitions;

import React from 'react';
import Card, { useOpenCard } from './Card';
import More from './More';
import CompetitionBlock from './CompetitionBlock';
import competitions from '../data/competitions';
import '../styles/Competitions.css';

// Competitions on the home page: the heading with its See more link to the
// Competitions page, then one block for each competition, the same blocks
// the Competitions page shows, each name a link to its place there. Under
// a competition with `tiles` is a row of the same tiles Projects uses (one
// under the next on a phone), a picture and a title each. A tile's link
// slides up when it is pointed at or tapped.
const idOf = (tile) => tile.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const outside = { target: '_blank', rel: 'noreferrer' };

const Competitions = () => {
    const { openId, toggle, close } = useOpenCard();

    const row = (tiles) => (
        <ul className="cards robotics-cards">
            {tiles.map((tile) => (
                <Card
                    key={tile.title}
                    id={idOf(tile)}
                    image={{
                        src: tile.src,
                        srcSet: tile.srcSet,
                        sizes: '(max-width: 600px) calc(100vw - 3rem), (max-width: 960px) 46vw, 217px',
                        focus: tile.focus,
                        alt: tile.alt,
                    }}
                    title={tile.title}
                    about={
                        <p className="card-links">
                            <a className="text-link" href={tile.link.href} {...(tile.link.href.startsWith('/') ? {} : outside)} aria-label={tile.link.name}>
                                {tile.link.label}
                            </a>
                        </p>
                    }
                    open={idOf(tile) === openId}
                    onToggle={() => toggle(idOf(tile))}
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
                        {c.tiles && row(c.tiles)}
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

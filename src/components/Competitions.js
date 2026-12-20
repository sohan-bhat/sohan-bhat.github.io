import React from 'react';
import Card, { useOpenCard } from './Card';
import More from './More';
import NomineeTag from './NomineeTag';
import { idOf as placeOf } from './Awards';
import builds from '../data/robotics';
import seasons, { contests, placements } from '../data/awards';
import '../styles/Robotics.css';

// Competitions on the home page. Each one has its own mark on the left,
// the contest's logo, the team's logo or the medals, then its name with my
// role in gray beside it after a thin gray slash on a wide screen, a See
// more link at the end of the row, and under the name what was won, as
// the thing itself: NASA's Global Nominee tag or the team's blue winner
// banners. Under FIRST Robotics are the four builds marked `top`, in a row
// of the same tiles Projects uses (one under the next on a phone), a
// picture and a title each. A tile's link slides up when it is pointed at
// or tapped. NASA Space Apps and the Frisco Cup open their part of the
// Honors page, FIRST Robotics opens the Robotics page.
const top = builds.filter((build) => build.top);
const idOf = (build) => build.title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
const nasa = contests[0];
const frisco = placements[0];
// The seasons with a blue banner, oldest first.
const banners = seasons.filter((season) => season.banner).sort((a, b) => a.year - b.year);
const won = banners.map((season) => season.year).join(' and ');

const Competition = ({ mark, name, role, href, rest, proof, children }) => (
    <article className="competition">
        <div className="competition-mark">{mark}</div>
        <div className="competition-body">
            <div className="section-head">
                <div className="section-lead">
                    <h3 className="competition-name">{name}</h3>
                    <p className="section-role">{role}</p>
                </div>
                <More href={href} place="head" rest={rest}>
                    See more
                </More>
            </div>
            {proof && <div className="competition-proof">{proof}</div>}
        </div>
        {children}
        <More href={href} place="foot" rest={rest}>
            See more
        </More>
    </article>
);

const Competitions = () => {
    const { openId, toggle, close } = useOpenCard();

    return (
        <section className="competitions" id="competitions">
            <div className="container">
                <h2 className="section-title">Competitions</h2>

                <Competition
                    mark={<img className="competition-logo" src="/imgs/space-apps-logo.png" width="120" height="45" alt="NASA International Space Apps Challenge" loading="lazy" decoding="async" />}
                    name={nasa.name}
                    role={nasa.year}
                    href={`/honors/#${placeOf(nasa.name)}`}
                    rest="of NASA Space Apps"
                    proof={<NomineeTag />}
                />

                <Competition
                    mark={<img className="competition-badge" src="/logos/45082790.png" width="72" height="72" alt="FRC Team 2714's logo, the state of Texas with 2714 BBQ across it" loading="lazy" decoding="async" />}
                    name="FIRST Robotics"
                    role="Lead programmer"
                    href="/robotics/"
                    rest="robotics"
                    proof={
                        <>
                            <ul className="competition-banners">
                                {banners.map((season) => (
                                    <li key={season.year}>
                                        <img
                                            src={`/imgs/banner-${season.banner}-560.webp`}
                                            width="560"
                                            height="780"
                                            alt={`The blue banner for winning the ${season.year} ${season.awards[0].event}`}
                                            loading="lazy"
                                            decoding="async"
                                        />
                                    </li>
                                ))}
                            </ul>
                            <p className="competition-note">District winners in {won}</p>
                        </>
                    }
                >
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
                </Competition>

                <Competition
                    mark={
                        <span className="competition-medals">
                            {frisco.medals.map((medal) => (
                                <img key={medal.src} {...medal} alt={frisco.medalAlt} loading="lazy" decoding="async" />
                            ))}
                        </span>
                    }
                    name={frisco.name}
                    role="First place twice"
                    href={`/honors/#${placeOf(frisco.name)}`}
                    rest="of the Frisco Cup"
                />
            </div>
        </section>
    );
};

export default Competitions;

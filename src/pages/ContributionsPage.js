import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import { Pull, TeamRepo, First, review, outside, lists, team, mergedCount } from '../components/Pulls';
import '../styles/Pages.css';
import '../styles/Awards.css';

// The Contributions page: every pull request of mine to someone else's
// repo. Under the heading and one line about the page is a card for the
// pull request the site puts first. Then come the merged ones in three
// parts, code merged by other projects, the robotics team's repos, each
// with its count, and the additions to lists. Last are the ones in review,
// the repos with the most stars at the top. A count sits beside each
// heading.
const Group = ({ id, title, count, children }) => (
    <section className="page-group" id={id}>
        <div className="awards-head">
            <h2 className="section-title">{title}</h2>
            <p className="awards-team">
                <span>
                    {count}
                    <span className="visually-hidden"> pull requests</span>
                </span>
            </p>
        </div>
        {children}
    </section>
);

// One part of the merged ones, under a small heading. A part with nothing
// in it is left out.
const Part = ({ title, children }) =>
    React.Children.count(children) > 0 && (
        <>
            <h3 className="pull-part">{title}</h3>
            <ul className="pulls">{children}</ul>
        </>
    );

const ContributionsPage = () => (
    <>
        <Toolbar current="contributions" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">Contributions</h1>
                <p className="page-intro">Bug fixes I have sent to projects I use. Merged work comes first.</p>
                <First />
                <Group id="merged" title="Merged" count={mergedCount}>
                    <Part title="Other projects">
                        {outside.map((pull) => (
                            <Pull key={pull.url} pull={pull} />
                        ))}
                    </Part>
                    <Part title="FRC Team 2714">
                        {team.map((repo) => (
                            <TeamRepo key={repo.repo} repo={repo} />
                        ))}
                    </Part>
                    <Part title="Lists">
                        {lists.map((pull) => (
                            <Pull key={pull.url} pull={pull} />
                        ))}
                    </Part>
                </Group>
                <Group id="review" title="In review" count={review.length}>
                    <ul className="pulls">
                        {review.map((pull) => (
                            <Pull key={pull.url} pull={pull} />
                        ))}
                    </ul>
                </Group>
            </div>
        </main>
        <Footer />
    </>
);

export default ContributionsPage;

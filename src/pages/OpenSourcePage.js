import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import { Pull, TeamRepo, review, merged, team, mergedCount } from '../components/Pulls';
import '../styles/Pages.css';
import '../styles/Awards.css';

// The Open source page: every pull request of mine to someone else's repo.
// The ones in review come first, the repos with the most stars at the top,
// then the merged ones: code merged by other projects, the robotics team's
// repos, each with its count, then the additions to lists. A count sits
// beside each heading.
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
        <ul className="pulls">{children}</ul>
    </section>
);

const OpenSourcePage = () => (
    <>
        <Toolbar current="open-source" />
        <main className="page">
            <div className="container">
                <h1 className="visually-hidden">Open source</h1>
                <Group id="review" title="In review" count={review.length}>
                    {review.map((pull) => (
                        <Pull key={pull.url} pull={pull} />
                    ))}
                </Group>
                <Group id="merged" title="Merged" count={mergedCount}>
                    {merged.filter((pull) => !pull.list).map((pull) => (
                        <Pull key={pull.url} pull={pull} />
                    ))}
                    {team.map((repo) => (
                        <TeamRepo key={repo.repo} repo={repo} />
                    ))}
                    {merged.filter((pull) => pull.list).map((pull) => (
                        <Pull key={pull.url} pull={pull} />
                    ))}
                </Group>
            </div>
        </main>
        <Footer />
    </>
);

export default OpenSourcePage;

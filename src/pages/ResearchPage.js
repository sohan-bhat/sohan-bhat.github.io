import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import ScholarButton from '../components/ScholarButton';
import PostDate from '../components/PostDate';
import articles from '../data/research.json';
import '../styles/Cards.css';
import '../styles/Pages.css';

// The Research page: every article, newest first, with its title, the
// date it was published straight after the title, and its opening
// paragraph. The title opens it. The list is
// built from the Markdown files in research/ by scripts/build-research.js.
// The button beside the heading opens my profile on Google Scholar.
const ResearchPage = () => (
    <>
        <Toolbar current="research" />
        <main className="page">
            <div className="container">
                <PageHead title="Research">
                    <ScholarButton />
                </PageHead>
                <ul className="posts">
                    {articles.map((post) => (
                        <li className="post" key={post.name}>
                            <h2 className="show-title">
                                <a href={post.url}>{post.title}</a>
                                <PostDate date={post.date} />
                            </h2>
                            <p className="show-line">{post.opening}</p>
                        </li>
                    ))}
                </ul>
            </div>
        </main>
        <Footer />
    </>
);

export default ResearchPage;

import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PostDate from '../components/PostDate';
import writeUps from '../data/write-ups.json';
import '../styles/Cards.css';
import '../styles/Pages.css';
import PageRule from '../components/PageRule';

// The Write-ups page: every write-up, newest first, with its title, the
// date it was published straight after the title, and its opening
// paragraph. The title opens it. The list is
// built from the Markdown files in write-ups/ by scripts/build-write-ups.js.
const WriteUpsPage = () => (
    <>
        <Toolbar current="write-ups" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">
                    Write-ups
                    <PageRule start={1} />
                </h1>
                <ul className="posts">
                    {writeUps.map((post) => (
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

export default WriteUpsPage;

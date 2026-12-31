import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import ScholarButton from '../components/ScholarButton';
import TextLink from '../components/TextLink';
import { ORCID, OPENALEX } from '../components/Profiles';
import PostDate from '../components/PostDate';
import articles from '../data/research.json';

// The Research page: every article, newest first, with its title, the
// date it was published straight after the title, and its opening
// paragraph. The title opens it. The list is
// built from the Markdown files in research/ by scripts/build-research.js.
// The button beside the heading opens my profile on Google Scholar, and the
// blue links after the button open my records on ORCID and OpenAlex.
const Record = ({ href, site }) => (
    <TextLink className="regular" href={href} rel="me noreferrer">
        <span className="visually-hidden">Sohan Bhat on </span>
        {site}
    </TextLink>
);

const ResearchPage = () => (
    <>
        <Toolbar current="research" />
        <main className="page">
            <div className="container">
                <PageHead title="Research">
                    <div className="page-records">
                        <ScholarButton />
                        <div className="page-records-more">
                            <Record href={ORCID} site="ORCID" />
                            <Record href={OPENALEX} site="OpenAlex" />
                        </div>
                    </div>
                </PageHead>
                <ul className="posts">
                    {articles.map((post) => (
                        <li className="post" key={post.name}>
                            <h2 className="show-title">
                                <a className="lined" href={post.url}>
                                    {post.title}
                                </a>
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

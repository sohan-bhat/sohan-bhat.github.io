import React from 'react';
import articles from '../data/research.json';
import tiles from '../data/article-tiles';
import PostDate from './PostDate';
import Ribbon from './Ribbon';
import TextLink from './TextLink';

// Research on the home page: a tile for each article, on the same two
// columns as the projects above. A tile is the article's own figure, the
// title that opens the article with its date straight after, the main
// result on a ribbon, and links to the files behind the article. The
// heading opens the Research page. Titles and dates come from the Markdown
// files in research/, newest first, by scripts/build-research.js, and the
// rest from src/data/article-tiles.js.
const Article = ({ post, tile }) => (
    <li className="article">
        {tile && <img className="article-figure" src={tile.figure} width="480" height="300" alt={tile.alt} loading="lazy" decoding="async" />}
        {/* The link reaches over the figure too (styles/Research.css). */}
        <h3 className="article-title">
            <a className="lined" href={post.url}>
                {post.title}
            </a>
            <PostDate date={post.date} />
        </h3>
        {tile && (
            <>
                <p className="article-result">
                    <Ribbon color={tile.color}>{tile.result}</Ribbon>
                </p>
                <p className="article-links">
                    {tile.links.map(({ label, url }) => (
                        <TextLink key={label} href={url} aria-label={`${label}, ${post.title}`}>
                            {label}
                        </TextLink>
                    ))}
                </p>
            </>
        )}
    </li>
);

const Research = () => (
    <section className="research" id="research">
        <div className="container">
            <h2 className="section-title">
                <a href="/research/">
                    <span className="lined heading">Research</span>
                </a>
            </h2>
            <ul className="article-list">
                {articles.map((post) => (
                    <Article key={post.name} post={post} tile={tiles[post.name]} />
                ))}
            </ul>
        </div>
    </section>
);

export default Research;

import React from 'react';
import articles from '../data/articles.json';
import results from '../data/article-results';
import PostDate from './PostDate';
import '../styles/Articles.css';

// Articles, under the intro's name and links, beside Certificates.
// Each is its title, which opens it, with the date it was published straight
// after the title, and its main result in a few words. The heading opens
// the Articles page. The list is built from the Markdown files in
// articles/ by scripts/build-articles.js, newest first.
const Articles = () => (
    <div className="hero-articles" id="articles">
        <h2 className="section-title">
            <a href="/articles/">Articles</a>
        </h2>
        <ul className="article-list">
            {articles.map((post) => (
                <li className="article" key={post.name}>
                    <h3 className="article-title">
                        <a href={post.url}>{post.title}</a>
                        <PostDate date={post.date} />
                    </h3>
                    {results[post.name] && (
                        <p className="article-result">
                            {/* The line beside the title carries on down, turns,
                                and ends in an arrow at the result. */}
                            <svg className="arrow article-arrow" viewBox="0 0 45 29" aria-hidden="true" focusable="false">
                                <path d="M1 0V5Q1 16.8 12.8 16.8H43" />
                                <path d="M37.5 11.3 43 16.8l-5.5 5.5" />
                            </svg>
                            {results[post.name]}
                        </p>
                    )}
                </li>
            ))}
        </ul>
    </div>
);

export default Articles;

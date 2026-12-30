import React from 'react';
import mathlib from '../data/mathlib';
import Ribbon from './Ribbon';
import TextLink from './TextLink';
import { mathlibRelease } from './Pulls';
import '../styles/Mathlib.css';

// The divisors of a number in a row, with a line over each two that multiply
// to the number. The middle one of a square goes with itself, so that one is
// circled, under the product.
const Pairs = ({ of: number, word }) => {
    const divisors = Array.from({ length: number }, (_, i) => i + 1).filter((n) => number % n === 0);
    return (
        <div className="pairs" style={{ '--divisors': divisors.length }}>
            <div className="pairs-row">
                {divisors.slice(0, divisors.length / 2).map((n, i) => (
                    <i key={n} style={{ '--line': i }} />
                ))}
                {divisors.map((n) =>
                    n * n === number ? (
                        <span key={n} className="pairs-alone">
                            {n}
                            <small>
                                {n} × {n}
                            </small>
                        </span>
                    ) : (
                        <span key={n}>{n}</span>
                    )
                )}
            </div>
            {number} has {divisors.length} {word}
        </div>
    );
};

// The first theorem as a picture, with a number that is not a square beside
// one that is. The home page is for everyone and says factors, the word from
// school. The Contributions page says divisors, the word in Lean's names,
// since a factor there is a part of a product.
const Divisors = ({ word = 'divisors' }) => (
    <div className="mathlib-divisors" role="img" aria-label={`12 has 6 ${word}, which make three pairs. 16 has 5 ${word}, which make two pairs and leave out 4, since 4 times 4 is 16.`}>
        <Pairs of={12} word={word} />
        <Pairs of={16} word={word} />
    </div>
);

// My work in Mathlib has a block of its own on two pages. This is the last of
// the highlights on the home page (Tally.js), as wide as two of them: what I
// did, told as the others are, beside the picture.
export const MathlibHighlight = () => (
    <li className="mathlib">
        <div>
            <a href="/contributions/#mathlib">
                <strong>Mathlib contributor</strong>
            </a>
            <span className="tally-title">Math library of the Lean proof assistant</span>
            <span className="tally-links">
                <TextLink href={mathlib.docs}>Docs</TextLink>
                <TextLink href={mathlib.commit}>Commit</TextLink>
            </span>
            <span className="ribbon-row">
                <Ribbon color="mathlib" href="/contributions/#mathlib">
                    {mathlib.count} theorems added
                </Ribbon>
            </span>
        </div>
        <figure>
            <figcaption>Only square numbers have an odd number of factors</figcaption>
            <Divisors word="factors" />
        </figure>
    </li>
);

// A name in Lean, which may break after a _ where the screen is narrow.
const Name = ({ name }) =>
    name.split('_').map((part, i) => (
        <React.Fragment key={part}>
            {i > 0 && '_'}
            {i > 0 && <wbr />}
            {part}
        </React.Fragment>
    ));

// The Contributions page's part on Mathlib: every theorem in plain words,
// each over its names in Lean, which open Mathlib's docs. The first theorem
// is on the left with its picture, and the others are on the right. At the
// end of the heading's row are the commit and, once a stable release of
// Mathlib carries the theorems, that release.
export const MathlibTheorems = () => (
    <section className="page-group" id="mathlib">
        <div className="mathlib-head">
            <h2 className="section-title">Mathlib: the math library for Lean</h2>
            <span className="mathlib-proof">
                <TextLink className="wavy" href={mathlib.commit}>
                    Commit
                </TextLink>
                {mathlibRelease && (
                    <TextLink className="wavy" href={mathlibRelease.url}>
                        {mathlibRelease.version}
                    </TextLink>
                )}
            </span>
        </div>
        <ul className="mathlib mathlib-theorems">
            {mathlib.theorems.map(({ words, names, lemma }, i) => (
                <li key={words}>
                    <p>{words}</p>
                    <p className="mathlib-names">
                        {names.map(({ name, url }) => (
                            <TextLink key={name} className="wavy" href={url}>
                                <Name name={name} />
                            </TextLink>
                        ))}
                        {lemma && (
                            <TextLink className="wavy" href={lemma.url}>
                                {lemma.words}
                            </TextLink>
                        )}
                    </p>
                    {i === 0 && <Divisors />}
                </li>
            ))}
        </ul>
    </section>
);

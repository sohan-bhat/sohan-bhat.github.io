import React from 'react';
import mathlib from '../data/mathlib';
import Ribbon from './Ribbon';
import TallyHeading from './TallyHeading';
import TextLink from './TextLink';
import { mathlibRelease } from './Pulls';

// The first of the theorems, as the paper states it. The paper says before its
// lemma what σ₀ is, so that is part of the sentence here. The first N stays on
// the line of the word before.
const Lemma = () => {
    const { words, url } = mathlib.theorems[0].lemma;
    return (
        <div className="lemma">
            <strong>
                <a className="lined" href={url}>
                    {words}
                </a>
            </strong>
            <p>
                For every positive integer{'\u00a0'}
                <span className="math">N</span>, the number of divisors{' '}
                <span className="math">
                    σ<sub>0</sub>(N)
                </span>{' '}
                is odd exactly when <span className="math">N</span> is a square.
            </p>
        </div>
    );
};

// My work in Mathlib has a block of its own on two pages. This is the last of
// the highlights on the home page (Tally.js), as wide as two of them: what I
// did, told as the others are, beside the lemma of mine that is in there.
export const MathlibHighlight = () => (
    <li className="mathlib">
        <div>
            <a href="/contributions/#mathlib">
                <TallyHeading>Mathlib contributor</TallyHeading>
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
        <Lemma />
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
// each over its names in Lean, which open Mathlib's docs, two in a row. At the
// end of the heading's row are the commit and, once a stable release of
// Mathlib carries the theorems, that release.
export const MathlibTheorems = () => (
    <section className="page-group" id="mathlib">
        <div className="mathlib-head">
            <h2 className="section-title">Mathlib: the math library for Lean</h2>
            <span className="mathlib-proof">
                <TextLink className="regular" href={mathlib.commit}>
                    Commit
                </TextLink>
                {mathlibRelease && (
                    <TextLink className="regular" href={mathlibRelease.url}>
                        {mathlibRelease.version}
                    </TextLink>
                )}
            </span>
        </div>
        <ul className="mathlib mathlib-theorems">
            {mathlib.theorems.map(({ words, names, lemma }) => (
                <li key={words}>
                    <p>{words}</p>
                    <p className="mathlib-names">
                        {names.map(({ name, url }) => (
                            <TextLink key={name} className="regular" href={url}>
                                <Name name={name} />
                            </TextLink>
                        ))}
                        {lemma && (
                            <TextLink className="regular" href={lemma.url}>
                                {lemma.words}
                            </TextLink>
                        )}
                    </p>
                </li>
            ))}
        </ul>
    </section>
);

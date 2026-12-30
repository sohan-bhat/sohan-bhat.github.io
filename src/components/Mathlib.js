import React from 'react';
import mathlib from '../data/mathlib';
import Ribbon from './Ribbon';
import TextLink from './TextLink';
import { mathlibRelease } from './Pulls';
import '../styles/Mathlib.css';

// My work in Mathlib, on a block of its own on two pages, with the first
// theorem as a picture. In the picture each number from 1 to 16 has a dot for
// every divisor, two that multiply to the number side by side, and only a
// square has a dot left over.
const Divisors = () => (
    <img
        className="mathlib-divisors"
        src="/imgs/divisors.svg"
        width="360"
        height="62"
        alt="The divisors of each number from 1 to 16 as dots in pairs, where only 1, 4, 9 and 16 have a dot left over"
        loading="lazy"
        decoding="async"
    />
);

// The last of the highlights on the home page (Tally.js), as wide as two of
// them: what I did, told as the others are, beside the picture.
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
            <figcaption>Only squares have an odd number of divisors</figcaption>
            <Divisors />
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
            <h2 className="section-title">Mathlib, the math library for Lean</h2>
            <span className="mathlib-proof">
                <TextLink href={mathlib.commit}>Commit</TextLink>
                {mathlibRelease && <TextLink href={mathlibRelease.url}>{mathlibRelease.version}</TextLink>}
            </span>
        </div>
        <ul className="mathlib mathlib-theorems">
            {mathlib.theorems.map(({ words, names, lemma }, i) => (
                <li key={words}>
                    <p>{words}</p>
                    <p className="mathlib-names">
                        {names.map(({ name, url }) => (
                            <TextLink key={name} href={url}>
                                <Name name={name} />
                            </TextLink>
                        ))}
                        {lemma && <TextLink href={lemma.url}>{lemma.words}</TextLink>}
                    </p>
                    {i === 0 && <Divisors />}
                </li>
            ))}
        </ul>
    </section>
);

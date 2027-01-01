import React from 'react';
import NomineeTag from './NomineeTag';
import Picture from './Picture';
import Ribbon from './Ribbon';
import Teammates from './Teammates';
import TextLink from './TextLink';
import seasons from '../data/awards';

// One competition, the same on the home page and the Competitions page, so
// every competition reads the same way: its mark on the left, then its
// name with my role in gray after a thin slash, who it was built with, what
// came of it, and the links to check it. A slot with nothing in it shows
// nothing. On the home page (`compact`) the name links to the competition's
// place on the Competitions page. On the Competitions page `extra` is more
// rows after the result's own, `media` is a row of videos under the links,
// and `aside` is a picture in a third column, at the right. The page's
// `first` block is on the first screen, so its mark is not lazy.
// Whatever is passed inside the block, tiles or the longer parts, runs
// under it. The blocks are src/data/competitions.js.

// The seasons with a blue banner, oldest first.
const banners = seasons.filter((season) => season.banner).sort((a, b) => a.year - b.year);

const Mark = ({ mark, first }) => {
    if (mark.pictures) {
        return (
            <span className="competition-pair">
                {mark.pictures.map((picture) => (
                    <Picture key={picture.src} {...picture} alt={mark.alt} loading="lazy" decoding="async" />
                ))}
            </span>
        );
    }
    return (
        <Picture
            className={mark.tile ? 'competition-tile' : mark.round ? 'competition-round' : 'competition-logo'}
            src={mark.src}
            sizes="(max-width: 600px) 104px, 120px"
            width={mark.width}
            height={mark.height}
            alt={mark.alt}
            loading={first ? 'eager' : 'lazy'}
            decoding="async"
        />
    );
};

const Result = ({ result, page, compact }) => (
    <div className="competition-result">
        {result.tag === 'nominee' && (
            <a href={result.proof} target="_blank" rel="noreferrer">
                <NomineeTag />
            </a>
        )}
        {compact && result.banners && (
            <ul className="competition-banners">
                {banners.map((season) => (
                    <li key={season.year}>
                        <Picture
                            src={`/imgs/banner-${season.banner}-560.webp`}
                            sizes="(max-width: 600px) 52px, 61px"
                            width="560"
                            height="780"
                            alt={`The blue banner for winning the ${season.year} ${season.awards[0].event}`}
                            loading="lazy"
                            decoding="async"
                        />
                    </li>
                ))}
            </ul>
        )}
        {result.text && (
            <Ribbon color={result.ribbon} href={compact && result.opens ? page : undefined}>
                {result.text}
            </Ribbon>
        )}
    </div>
);

// Rows in the form of an award's: the win in bold, then a gray note at the
// row's end, under a hairline.
const Rows = ({ rows }) => (
    <ul className="award-list competition-rows">
        {rows.map((row) => (
            <li key={row.name}>
                <span className="award-name">{row.name}</span>
                {row.note && <span className="award-event">{row.note}</span>}
            </li>
        ))}
    </ul>
);

const hasResult = (result) => result.tag || result.text;

const CompetitionBlock = ({ competition: c, compact = false, first = false, Heading = 'h2', extra = [], media, aside, children }) => {
    const Block = compact ? 'div' : 'section';
    const rows = [...(c.result.rows || []), ...extra];
    const page = `/competitions/#${c.id}`;
    return (
        <Block
            className={`competition${compact ? ' compact' : ''}${aside ? ' has-aside' : ''}`}
            id={compact ? undefined : c.id}
            aria-labelledby={compact ? undefined : `${c.id}-name`}
        >
            <div className="competition-mark">
                <Mark mark={c.mark} first={first} />
            </div>
            <div className="competition-body">
                <div className="competition-head">
                    <Heading className="competition-name" id={compact ? undefined : `${c.id}-name`}>
                        {compact ? (
                            <a className="lined" href={page}>
                                {c.name}
                            </a>
                        ) : (
                            c.name
                        )}
                    </Heading>
                    {c.when && <span className="competition-when">{c.when}</span>}
                    {c.role && <p className="section-role">{c.role}</p>}
                </div>
                {c.team && (
                    <p className="competition-team">
                        With <Teammates people={c.team} />
                    </p>
                )}
                {hasResult(c.result) && <Result result={c.result} page={page} compact={compact} />}
                {rows.length > 0 && <Rows rows={rows} />}
                {c.links.length > 0 && (
                    <p className="competition-links">
                        {c.links.map((link) => (
                            <TextLink key={link.href} href={link.href} aria-label={link.name}>
                                {link.label}
                            </TextLink>
                        ))}
                    </p>
                )}
                {media}
            </div>
            {aside && <div className="competition-aside">{aside}</div>}
            {children && <div className="competition-more">{children}</div>}
        </Block>
    );
};

export default CompetitionBlock;

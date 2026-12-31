import React from 'react';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import PageHead from '../components/PageHead';
import CompetitionBlock from '../components/CompetitionBlock';
import MediaRow from '../components/MediaRow';
import Picture from '../components/Picture';
import Builds from '../components/Builds';
import Awards from '../components/Awards';
import { CertificateShot } from '../components/Certificates';
import competitions from '../data/competitions';
import certificates from '../data/certificates';

// The Competitions page: a tab to each part, then one block for each competition in the order of src/data/competitions.js, then every
// certificate, newest first, as a compact gallery of pictures with each
// one's words under it. Under FRC Team 2714 are the builds team by team and
// the team's awards. Beside NASA Space Apps is my certificate, which opens
// at full size, and under its result is the challenge entered. Under the
// American Rocketry Challenge's links are its practice launch videos, and
// under NASA Dream with Us are pictures of the airplane.
const Certificate = ({ certificate }) => (
    <a
        className="contest-certificate"
        href={`/imgs/${certificate.image}-1056.webp`}
        target="_blank"
        rel="noreferrer"
        aria-label="Open my certificate at full size"
    >
        <Picture
            src={`/imgs/${certificate.image}-540.webp`}
            srcSet={`/imgs/${certificate.image}-540.webp 540w, /imgs/${certificate.image}-1056.webp 1056w`}
            sizes="(max-width: 600px) calc(100vw - 3rem), (max-width: 860px) 350px, 252px"
            width={certificate.width}
            height={certificate.height}
            alt={certificate.alt}
            loading="lazy"
            decoding="async"
        />
    </a>
);

const Pictures = ({ pictures }) => (
    <ul className="builds">
        {pictures.map((picture) => (
            <li className="build" key={picture.title}>
                <Picture
                    className="build-shot"
                    src={picture.src}
                    srcSet={picture.srcSet}
                    sizes="(max-width: 600px) calc(100vw - 3rem), (max-width: 1000px) calc(50vw - 122px), 378px"
                    width="560"
                    height="350"
                    alt={picture.alt}
                    loading="lazy"
                    decoding="async"
                />
                <div className="show-head">
                    <h3 className="show-title">{picture.title}</h3>
                </div>
                <p className="show-line">{picture.fact}</p>
            </li>
        ))}
    </ul>
);

const Details = ({ details }) => (
    <>
        {details.pictures && <Pictures pictures={details.pictures} />}
        {details.builds && <Builds />}
        {details.awards && <Awards />}
    </>
);

const parts = [...competitions.map((c) => ({ id: c.id, label: c.short })), { id: 'certificates', label: 'Certificates' }];

const CompetitionsPage = () => (
    <>
        <Toolbar current="competitions" />
        <main className="page">
            <div className="container">
                <PageHead title="Competitions" parts={parts} />

                {competitions.map((c, i) => {
                    const d = c.details || {};
                    return (
                        <CompetitionBlock
                            key={c.id}
                            competition={c}
                            first={i === 0}
                            extra={d.rows}
                            media={d.media && d.media.length > 0 && <MediaRow videos={d.media} />}
                            aside={d.certificate && <Certificate certificate={d.certificate} />}
                        >
                            {(d.builds || d.awards || d.pictures) && <Details details={d} />}
                        </CompetitionBlock>
                    );
                })}

                <section className="competition-certificates" id="certificates" aria-labelledby="certificates-name">
                    <h2 className="competition-name" id="certificates-name">
                        Certificates
                    </h2>
                    <ul className="cert-gallery">
                        {certificates.map((c) => (
                            <CertificateShot key={c.id} certificate={c} />
                        ))}
                    </ul>
                </section>
            </div>
        </main>
        <Footer />
    </>
);

export default CompetitionsPage;

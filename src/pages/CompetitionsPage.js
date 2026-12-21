import React from 'react';
import { FaCertificate } from 'react-icons/fa6';
import Toolbar from '../components/Toolbar';
import Footer from '../components/Footer';
import CompetitionBlock, { Rows } from '../components/CompetitionBlock';
import MediaRow from '../components/MediaRow';
import Builds from '../components/Builds';
import Awards from '../components/Awards';
import { CertificateShot } from '../components/Certificates';
import competitions from '../data/competitions';
import certificates from '../data/certificates';
import '../styles/Pages.css';
import '../styles/Awards.css';
import '../styles/Competitions.css';

// The Competitions page: a row of links to each part, which is one row of
// chips that slides sideways on a phone, then one block for
// each competition in the order of src/data/competitions.js, then every
// certificate, newest first, as a compact gallery of pictures with each
// one's words under it. Under FRC Team 2714 are the builds team by team and
// the team's awards. Beside NASA Space Apps is my certificate, which opens
// at full size, and under its result is the challenge entered. Under the
// American Rocketry Challenge's links are its practice launch videos.
const Certificate = ({ certificate }) => (
    <a
        className="contest-certificate"
        href={`/imgs/${certificate.image}-1056.webp`}
        target="_blank"
        rel="noreferrer"
        aria-label="Open my certificate at full size"
    >
        <img
            src={`/imgs/${certificate.image}-540.webp`}
            srcSet={`/imgs/${certificate.image}-540.webp 540w, /imgs/${certificate.image}-1056.webp 1056w`}
            sizes="(max-width: 700px) calc(100vw - 3rem), 270px"
            width={certificate.width}
            height={certificate.height}
            alt={certificate.alt}
            loading="lazy"
            decoding="async"
        />
    </a>
);

const Details = ({ details }) => (
    <>
        {details.builds && <Builds />}
        {details.awards && <Awards />}
    </>
);

// A small copy of a block's mark for the row of links at the top, whole
// inside a white square, so the seven marks are one size: the block's
// `mini` picture, its logo, or the first of two pictures.
const Mini = ({ mark }) => {
    const picture = mark.mini || (mark.pictures ? mark.pictures[0] : mark);
    return (
        <span className="jump-mark">
            <img src={picture.src} width={picture.width} height={picture.height} alt="" decoding="async" />
        </span>
    );
};

const CompetitionsPage = () => (
    <>
        <Toolbar current="competitions" />
        <main className="page">
            <div className="container">
                <h1 className="section-title">Competitions</h1>

                <nav className="competition-jump" aria-label="Parts of this page">
                    {competitions.map((c) => (
                        <a key={c.id} href={`#${c.id}`}>
                            <Mini mark={c.mark} />
                            {c.name}
                        </a>
                    ))}
                    <a href="#certificates">
                        <span className="jump-mark">
                            <FaCertificate aria-hidden="true" focusable="false" />
                        </span>
                        Certificates
                    </a>
                </nav>

                {competitions.map((c) => {
                    const d = c.details || {};
                    return (
                        <CompetitionBlock
                            key={c.id}
                            competition={c}
                            extra={d.rows && <Rows rows={d.rows} />}
                            media={d.media && d.media.length > 0 && <MediaRow videos={d.media} />}
                            aside={d.certificate && <Certificate certificate={d.certificate} />}
                        >
                            {(d.builds || d.awards) && <Details details={d} />}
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

import React, { useEffect, useState } from 'react';
import { FaDownload, FaEye } from 'react-icons/fa6';
import proof from '../data/proof';

// How often the paper was viewed and downloaded on Zenodo, the same two
// numbers the paper's page there shows. The visitor's browser reads both once
// this page has loaded, and again when the visitor comes back to the tab. The
// page starts with the numbers saved in src/data/proof.js and never shows a
// smaller one, so there is a number for a visitor whose network blocks Zenodo
// and at times when Zenodo does not answer.
//
// The address read is the list of the paper's versions. Zenodo counts every
// read of the record as a view and does not count a read of the list, so the
// counter never adds a view.
const VERSIONS = `https://zenodo.org/api/records/${proof.record.split('/').pop()}/versions`;

const readCounts = async () => {
    const res = await fetch(VERSIONS, { credentials: 'omit' });
    const { stats } = (await res.json()).hits.hits[0];
    return { views: stats.unique_views, downloads: stats.unique_downloads };
};

const larger = (shown, read) => (read > shown ? read : shown);

// A number. The digits that changed roll to the new ones, and nothing rolls
// when the page opens.
const Digits = ({ now, before }) => {
    const digits = now.toLocaleString('en-US');
    if (now === before) return digits;
    const old = before.toLocaleString('en-US').padStart(digits.length);
    return [...digits].map((digit, i) =>
        digit === old[i] ? (
            digit
        ) : (
            <span key={digits.length - i} className="tally-digit" data-old={old[i]}>
                <span>{digit}</span>
            </span>
        )
    );
};

const PaperCounts = () => {
    const [[now, before], setCounts] = useState([proof.saved, proof.saved]);

    useEffect(() => {
        const read = async () => {
            if (document.readyState !== 'complete' || document.visibilityState !== 'visible') return;
            try {
                const { views, downloads } = await readCounts();
                const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
                setCounts(([shown]) => {
                    const next = { views: larger(shown.views, views), downloads: larger(shown.downloads, downloads) };
                    return [next, still ? next : shown];
                });
            } catch {
                // No answer from Zenodo, so the numbers on the page stay.
            }
        };
        read();
        window.addEventListener('load', read);
        document.addEventListener('visibilitychange', read);
        return () => {
            window.removeEventListener('load', read);
            document.removeEventListener('visibilitychange', read);
        };
    }, []);

    return (
        <a
            className="text-link tally-counts"
            href={proof.record}
            target="_blank"
            rel="noreferrer"
            onAnimationEnd={() => setCounts(([shown]) => [shown, shown])}
        >
            <span>
                <FaEye aria-hidden="true" />
                <span className="tally-count">
                    <span className="tally-number"><Digits now={now.views} before={before.views} /></span> views
                </span>
            </span>
            <span className="visually-hidden"> and </span>
            <span>
                <FaDownload aria-hidden="true" />
                <span className="tally-count">
                    <span className="tally-number"><Digits now={now.downloads} before={before.downloads} /></span> downloads
                </span>
            </span>
            <span className="visually-hidden"> on Zenodo</span>
        </a>
    );
};

export default PaperCounts;

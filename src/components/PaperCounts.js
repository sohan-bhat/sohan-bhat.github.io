import React from 'react';
import { FaDownload, FaEye } from 'react-icons/fa6';
import proof from '../data/proof';

// How often the paper was viewed and downloaded on Zenodo. The page starts
// with the numbers saved in src/data/proof.js, so there is a number for a
// visitor whose network blocks Zenodo, and the visitor's browser then gets
// today's (src/behaviors/counts.js).
const Count = ({ icon: Icon, count, children }) => (
    <span>
        <Icon aria-hidden="true" />
        <span className="tally-count">
            <span className="tally-number">{count.toLocaleString('en-US')}</span> {children}
        </span>
    </span>
);

const PaperCounts = () => (
    <a className="text-link tally-counts" href={proof.record} target="_blank" rel="noreferrer">
        <Count icon={FaEye} count={proof.saved.views}>
            views
        </Count>
        <span className="visually-hidden"> and </span>
        <Count icon={FaDownload} count={proof.saved.downloads}>
            downloads
        </Count>
        <span className="visually-hidden"> on Zenodo</span>
    </a>
);

export default PaperCounts;

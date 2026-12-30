// The proof in the highlights on the home page. The registry's entry shows
// what Lean checked, and the preprint says an AI system helped and nobody
// has peer reviewed the paper, so the page never says published or reviewed.
const REPO = 'https://github.com/sohan-bhat/merca-divisor-conjectures-lean';

const proof = {
    name: 'Resolved four math conjectures',
    code: REPO,
    file: `${REPO}/blob/main/Merca.lean`,
    preprint: 'https://doi.org/10.5281/zenodo.25513189',
    registry: 'https://palomar-registry.org/entry.html?id=PALOMAR-2026-12-23-000021',
    // Lean Pool, a public collection of Lean proofs, holds a copy since
    // December 25, 2026.
    pool: 'https://github.com/LeanPool/lean-pool/tree/main/LeanPool/MercaConjectures',
    // Where Merca first stated the conjectures.
    source: 'https://doi.org/10.3390/axioms11070342',
    // The paper's page on Zenodo, and the views and downloads that page showed
    // when scripts/fetch-prs.js last wrote both numbers. The home page starts
    // with these two and then reads the newest ones (components/PaperCounts.js).
    record: 'https://zenodo.org/records/25513189',
    saved: { views: 35, downloads: 16 },
};

export default proof;

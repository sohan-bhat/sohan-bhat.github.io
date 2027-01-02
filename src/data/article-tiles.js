import proof from './proof';

// What the home page shows with each article, on top of its title and date,
// which come from the article itself. `figure` is the article's own Figure 1
// as a picture, `result` is the main result in a few words on a ribbon of
// the colour named (see components/Ribbon.js), and `links` are the files
// behind the article. Keyed by the name of its file in research/.
const tiles = {
    wdj0547: {
        figure: '/imgs/research-wdj0547.svg',
        alt: 'The brightness of a star over two orbits, which rises and falls once every 105 minutes',
        result: 'White dwarf binary identified',
        color: 'banner',
        links: [
            { label: 'PDF', url: '/research/wdj0547.pdf' },
            { label: 'Data and code', url: 'https://zenodo.org/records/25838928/files/wdj0547-data-and-code.zip' },
            { label: 'Zenodo', url: 'https://doi.org/10.5281/zenodo.25838928' },
        ],
    },
    merca: {
        figure: '/imgs/research-merca.svg',
        alt: 'A table of divisor counts with the multiples of 4 shaded, where the two columns that hold nothing else are outlined',
        result: '2 conjectures proved, 2 disproved',
        color: 'proof',
        links: [
            { label: 'PDF', url: '/research/merca.pdf' },
            { label: 'Lean proof', url: proof.code },
            { label: 'Zenodo', url: proof.preprint },
        ],
    },
    lhd: {
        figure: '/imgs/research-lhd.svg',
        alt: 'Two charts of one training run, where validation accuracy looks healthy while the weights of a frozen layer never change, with the detection at epoch 3',
        result: '98% detection accuracy',
        color: 'release',
        links: [
            { label: 'PDF', url: '/research/lhd.pdf' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/lhd' },
            { label: 'Zenodo', url: 'https://doi.org/10.5281/zenodo.25887706' },
        ],
    },
};

export default tiles;

// Pictures of Meridian 26, the freighter my team designed for NASA's Dream
// with Us challenge, from the team's engineering notebook of December 21,
// 2026. The home page shows each as a tile with its title, and the
// Competitions page shows each with its `fact`. The numbers in the block
// are the notebook's too, in competitions.js.
const shot = (name) => ({
    src: `/imgs/${name}-560.webp`,
    srcSet: `/imgs/${name}-560.webp 560w, /imgs/${name}-1120.webp 1120w`,
});

const link = { label: 'All the numbers', href: '/competitions/#nasa-dream-with-us', name: 'All the numbers for Meridian 26' };

const meridian = [
    {
        ...shot('meridian-26'),
        title: 'Meridian 26',
        fact: 'A freighter with two engines under the wings and one between the tail fins.',
        alt: 'A 3D render of Meridian 26, a white cargo airplane with raised wingtips, two tail fins and a third engine between them.',
        link,
    },
    {
        ...shot('meridian-tanks'),
        title: 'Four fuel tanks',
        fact: 'Each tank joins five rounded chambers, so the fuel fits under the roof above two lanes of containers.',
        alt: 'Meridian 26 with the near side cut away, four long fuel tanks lying above a row of cargo containers.',
        link,
    },
    {
        ...shot('meridian-wireframe'),
        title: 'OpenVSP model',
        fact: 'The model behind the drag and range estimates.',
        alt: 'A blue wireframe of Meridian 26 in OpenVSP, NASA’s aircraft design tool.',
        link,
    },
    {
        ...shot('meridian-drawing'),
        title: 'Dimensions',
        fact: '170.44 ft across and 52.42 ft high, inside the limits of FAA Airplane Design Group IV.',
        alt: 'A plan drawing of Meridian 26 with dimensions in feet, 170.44 across the wings and 200.17 overall, with the wings swept 32 degrees.',
        link,
    },
];

export default meridian;

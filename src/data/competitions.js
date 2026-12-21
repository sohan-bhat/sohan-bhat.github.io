import { contests, placements } from './awards';
import data from './open-source.json';
import media from './media.json';

// Every competition, in the order the home page and the Competitions page
// show them. Each one is a block with the same four slots, then its own
// mark and the extra parts only it has. To add a competition, copy a whole
// block, from its opening brace to its closing brace, and change the words.
//
// - `id` is the block's place on /competitions/, as in
//   /competitions/#frisco-cup. Lowercase words joined by hyphens.
// - `name` is the competition, and `when` is a few gray words beside it,
//   or ''.
// - `mark` is the picture on the left. `src`, `width`, `height` and `alt`
//   for one picture, `tile: true` to sit a white square logo on a white
//   tile with a thin edge, `round: true` for a round logo, or `pictures`
//   for two pictures that lean apart. `mini` is a small picture for the
//   row of links at the top of the Competitions page, for a logo whose
//   words are too small to read at that size.
// - `role` is my role, or '' where the site has no words for it yet.
// - `result` is what came of it. `tag: 'nominee'` shows NASA's Global
//   Nominee tag, `strong` and `text` are a line with its first words bold,
//   `banners: true` shows the team's blue winner banners on the home page,
//   and `rows` are wins, each with a gray note at the row's end. `{}`
//   where there is no result yet.
// - `links` are where to check it or see more, each a `label` and an
//   `href`, with `name` read out in place of the label where the label
//   alone is unclear. [] where there are none.
// - `details` are extra parts on the Competitions page only. `builds` and
//   `awards` are the robotics parts under the block, `rows` are more rows
//   like a result's under the result, and `certificate` is a picture at
//   the right that opens at full size. `media` is a row of up to two
//   short videos under the links, from a folder of public such as
//   public/arc, which scripts/list-media.js lists before each build, and
//   an empty folder shows no row.
// - `tiles: true` shows the four robotics builds marked `top` under the
//   block on the home page.

// The album of the team's practice launches for the American Rocketry
// Challenge, which the block and the highlights under the intro link to.
export const ARC_MEDIA_URL =
    'https://photos.google.com/share/AF1QipPQz9nqeITh7DOf3xlEpMiJKLHjSftQJDNTMsxL1zK6sulxA3iXEM7R5Rq2FzlYCA?key=LWNPTmg1b3dRaXRGSHdWaHBaWFV2OXlsb0hiamp3';

const nasa = contests[0];
const frisco = placements[0];
const teamMerged = data.team.reduce((count, repo) => count + repo.merged, 0);

const competitions = [
    {
        id: 'frc-team-2714',
        name: 'FRC Team 2714',
        when: '',
        mark: {
            src: '/logos/45082790.png',
            width: 72,
            height: 72,
            tile: true,
            alt: 'FRC Team 2714’s logo, the state of Texas with 2714 BBQ across it',
        },
        role: 'Lead programmer',
        result: { text: 'District winners in 2025 and 2026', banners: true },
        links: [
            {
                label: 'Verify',
                href: 'https://www.thebluealliance.com/team/2714',
                name: 'Verify the awards of FRC Team 2714 on The Blue Alliance',
            },
            {
                label: `${teamMerged} merged pull requests`,
                href: '/contributions/#merged',
            },
        ],
        details: { builds: true, awards: true },
        tiles: true,
    },
    {
        id: 'nasa-space-apps',
        name: nasa.name,
        when: `${nasa.year}`,
        mark: {
            src: '/imgs/space-apps-logo.png',
            width: 301,
            height: 114,
            alt: 'NASA International Space Apps Challenge',
            mini: { src: '/logos/848102.png', width: 72, height: 72 },
        },
        role: '',
        result: { tag: 'nominee', strong: nasa.top, text: nasa.of },
        links: [
            {
                label: nasa.entry.name,
                href: nasa.entry.href,
                name: `${nasa.entry.name}, the project entered in ${nasa.name}`,
            },
        ],
        details: {
            rows: [{ name: nasa.challenge, note: 'Challenge' }],
            certificate: nasa.certificate,
        },
    },
    {
        id: 'frisco-cup',
        name: frisco.name,
        when: frisco.when,
        mark: { pictures: frisco.medals, alt: frisco.medalAlt },
        role: '',
        result: {
            rows: frisco.won.map((won) => ({ name: won, note: frisco.division })),
        },
        links: [],
    },
    {
        id: 'american-rocketry-challenge',
        name: 'American Rocketry Challenge',
        when: '2026-27',
        mark: {
            src: '/imgs/arc-logo.png',
            width: 192,
            height: 192,
            round: true,
            alt: 'The American Rocketry Challenge logo, three rockets climbing into a blue sky',
        },
        role: 'Lead technical designer',
        result: {},
        links: [
            {
                label: 'Practice launches',
                href: ARC_MEDIA_URL,
                name: 'Practice launches for the American Rocketry Challenge, an album on Google Photos',
            },
        ],
        details: { media: media.arc },
    },
    {
        id: 'congressional-app-challenge',
        name: 'Congressional App Challenge',
        when: '2026',
        mark: {
            src: '/imgs/cac-logo.png',
            width: 480,
            height: 315,
            alt: 'The 2026 Congressional App Challenge logo, the Capitol dome behind a ribbon',
            mini: { src: '/imgs/cac-mark.png', width: 298, height: 193 },
        },
        role: '',
        result: { strong: 'Submitted' },
        links: [
            {
                label: 'taro',
                href: 'https://trytaro.vercel.app',
                name: 'taro, the project entered in the Congressional App Challenge',
            },
            {
                label: 'Demo video',
                href: 'https://youtu.be/_PAWPBLSH14',
                name: 'The demo video of taro for the Congressional App Challenge, on YouTube',
            },
        ],
    },
    {
        id: 'samsung-solve-for-tomorrow',
        name: 'Samsung Solve for Tomorrow',
        when: '2026-27',
        mark: {
            src: '/imgs/solve-for-tomorrow-logo.png',
            width: 547,
            height: 167,
            alt: 'The Samsung Solve for Tomorrow logo, four coloured blocks that lock together',
            mini: { src: '/imgs/solve-for-tomorrow-mark.png', width: 146, height: 165 },
        },
        role: '',
        result: { strong: 'Submitted' },
        links: [
            {
                label: 'Shady',
                href: 'https://getshady.netlify.app',
                name: 'Shady, the project entered in Samsung Solve for Tomorrow',
            },
        ],
    },
];

export default competitions;

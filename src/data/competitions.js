import { contests, districtWins, placements } from './awards';
import builds from './robotics';
import meridian from './meridian';
import data from './open-source.json';
import media from './media.json';
import { manas, shiven } from './people';

// Every competition, in the order the home page and the Competitions page
// show them. Each one is a block with the same four slots, then its own
// mark and the extra parts only it has. To add a competition, copy a whole
// block, from its opening brace to its closing brace, and change the words.
//
// - `id` is the block's place on /competitions/, as in
//   /competitions/#frisco-cup. Lowercase words joined by hyphens.
// - `name` is the competition, and `when` is a few gray words beside it,
//   or ''. `short` is a word or two for the competition's tab at the
//   top of the Competitions page.
// - `mark` is the picture on the left. `src`, `width`, `height` and `alt`
//   for one picture, `tile: true` to sit a white square logo on a white
//   tile with a thin edge, `round: true` for a round logo, or `pictures`
//   for two pictures that lean apart.
// - `role` is my role, or '' where the site has no words for it yet.
// - `team` lists the people an entry was built with (people.js), credited
//   under the name. Left out where nobody is named.
// - `result` is what came of it. `tag: 'nominee'` shows NASA's Global
//   Nominee tag, which opens `proof`, `text` is a few words on a ribbon,
//   `ribbon` is the ribbon's colour where something was won
//   (components/Ribbon.js), `opens: true` makes the ribbon on the home page
//   a link to the competition's place on the Competitions page,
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
//   an empty folder shows no row. `pictures` are larger pictures under the
//   block, two across, each with a title and a line.
// - `tiles` are pictures in a row under the block on the home page.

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
        short: 'Robotics',
        when: '',
        mark: {
            src: '/logos/45082790.png',
            width: 72,
            height: 72,
            tile: true,
            alt: 'FRC Team 2714’s logo, the state of Texas with 2714 BBQ across it',
        },
        role: 'Lead programmer',
        result: { text: `${districtWins.length} district wins`, ribbon: 'banner', banners: true },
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
        tiles: builds.filter((build) => build.top),
    },
    {
        id: 'nasa-space-apps',
        name: nasa.name,
        short: 'Space Apps',
        when: `${nasa.year}`,
        mark: {
            src: '/imgs/space-apps-logo.png',
            width: 301,
            height: 114,
            alt: 'NASA International Space Apps Challenge',
        },
        role: '',
        team: [manas, shiven],
        result: { tag: 'nominee', proof: nasa.nominated, text: `${nasa.top} ${nasa.of}`, ribbon: 'nasa', opens: true },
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
        id: 'nasa-dream-with-us',
        name: 'NASA Dream with Us',
        short: 'Dream with Us',
        when: '2026-27',
        mark: { src: '/logos/848102.png', width: 72, height: 72, tile: true, alt: 'NASA’s logo' },
        role: '',
        team: [manas, shiven],
        result: {
            text: 'Submitted',
            rows: [
                { name: '125,000 lb of cargo', note: '26 containers through one door' },
                { name: '3,121 nautical miles', note: 'Estimated range in calm air' },
                { name: 'Liquefied natural gas', note: 'Fuel for three engines' },
            ],
        },
        links: [
            {
                label: 'The challenge',
                href: 'https://www.nasa.gov/directorates/armd/dream-with-us-high-school-design-challenge/',
                name: 'NASA’s page for the Dream with Us High School Engineering Design Challenge',
            },
        ],
        // Every number is from the team's engineering notebook, and the
        // range, runway and cost are the notebook's own estimates.
        details: {
            rows: [
                { name: '116,000 lb of fuel', note: 'Four tanks above the containers' },
                { name: 'Mach 0.80 at 35,000 ft', note: 'Cruise' },
                { name: '7.07 hours', note: 'One 3,000 nautical mile delivery' },
                { name: '11,127 ft takeoff, 4,841 ft landing', note: 'Estimated runway' },
                { name: 'One trip for 26 intact pallets', note: 'Two on a Boeing 767-300F' },
                { name: 'Estimated $1,209.82 per tonne', note: '$1,175.63 on a Boeing 767-300F' },
                { name: '5 layouts and 41 wing shapes', note: 'Compared in OpenVSP' },
                { name: '80 page engineering notebook', note: 'December 21, 2026' },
            ],
            pictures: meridian,
        },
        tiles: meridian,
    },
    {
        id: 'presidential-si-challenge',
        name: 'Presidential SI Challenge',
        short: 'Presidential',
        when: '2026-27',
        mark: {
            src: '/imgs/eolwall-logo.svg',
            width: 64,
            height: 64,
            tile: true,
            alt: 'The logo of EOLwall, one orange brick',
        },
        role: 'Data pipeline and website',
        team: [manas, shiven],
        result: {
            text: 'Submitted',
            rows: [
                { name: '640 school districts', note: 'Last filed for an unsupported firewall' },
                { name: '6,247 districts', note: 'Matched to a firewall model' },
                { name: '37,758 purchase lines', note: '10 years of E-rate filings' },
            ],
        },
        links: [
            {
                label: 'EOLwall',
                href: 'https://eolwall.netlify.app',
                name: 'EOLwall, the project entered in the Presidential SI Challenge',
            },
        ],
        // The numbers are from the report the team submitted on December 23,
        // 2026.
        details: {
            rows: [
                { name: '203 more districts', note: 'Lose vendor support within a year' },
                { name: '$271 million', note: 'E-rate budget left in 620 of the 640 districts' },
            ],
        },
    },
    {
        id: 'frisco-cup',
        name: frisco.name,
        short: 'Frisco Cup',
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
        short: 'Rocketry',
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
        short: 'Congressional',
        when: '2026',
        mark: {
            src: '/imgs/cac-logo.png',
            width: 480,
            height: 315,
            alt: 'The 2026 Congressional App Challenge logo, the Capitol dome behind a ribbon',
        },
        role: '',
        result: { text: 'Submitted' },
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
        short: 'Samsung',
        when: '2026-27',
        mark: {
            src: '/imgs/solve-for-tomorrow-logo.png',
            width: 547,
            height: 167,
            alt: 'The Samsung Solve for Tomorrow logo, four coloured blocks that lock together',
        },
        role: '',
        team: [manas, shiven],
        result: { text: 'Submitted' },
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

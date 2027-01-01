// The awards FRC Team 2714 won in my seasons on the team, newest season
// first, as The Blue Alliance lists them at `team.href`. They are the
// team's awards. `about` is one line on what an award was for, where I
// know it. An award given to one team member by name (Dean's List,
// FIRST Leadership) is that person's and is not listed.
// `banner` names the picture of the season's blue winner banner,
// public/imgs/banner-<banner>-560.webp, drawn from The Blue Alliance's own
// banner. Within a season the event win is first, then the newest award.
export const team = {
    name: 'FRC Team 2714',
    href: 'https://www.thebluealliance.com/team/2714',
};

const seasons = [
    {
        year: 2026,
        banner: 'fort-worth-2026',
        awards: [
            { name: 'District Event Winner', event: 'Fort Worth District' },
            { name: 'Excellence in Engineering Award', event: 'Fort Worth District' },
        ],
    },
    {
        year: 2025,
        banner: 'fort-worth-2025',
        awards: [
            { name: 'District Event Winner', event: 'Fort Worth District' },
            { name: 'Innovation in Control Award', event: 'Texas District Championship', about: 'For the driver heads-up display' },
            { name: 'Autonomous Award', event: 'Fort Worth District' },
            { name: 'Excellence in Engineering Award', event: 'Waco District' },
        ],
    },
];

// The seasons the team won a district event, oldest first.
export const districtWins = seasons
    .filter((season) => season.awards.some((award) => award.name === 'District Event Winner'))
    .sort((a, b) => a.year - b.year);

// Contests outside robotics, newest first. Each is the contest's name, the
// year, a link to what was entered, the challenge entered, and how far the
// entry went, as the place (`top`) and out of how many (`of`). The counts are the contest's own, read on 2026-12-07: 2,128
// teams on spaceappschallenge.org/2026/awards/global-nominees/ of 33,741
// teams on spaceappschallenge.org/2026/find-a-team/, which is 6.3%.
// `nominated` is the contest's own page of the team, which every Global
// Nominee tag opens as proof. `certificate` is the picture of my certificate,
// public/imgs/<image>-540.webp and -1056.webp.
export const contests = [
    {
        name: 'NASA Space Apps',
        year: 2026,
        entry: { name: 'hullo', href: 'https://sayhullo.netlify.app/' },
        top: 'Top 7%',
        of: 'of 33,000+ teams',
        challenge: 'Abandoned but not Forgotten',
        nominated: 'https://www.spaceappschallenge.org/2026/find-a-team/heritage-coyotes/?tab=members',
        certificate: {
            image: 'nasa-space-apps-2026',
            width: 1056,
            height: 816,
            alt: 'Certificate from the 2026 NASA Space Apps Challenge, made out to Sohan Bhat',
        },
    },
];

// Contests placed in by rank, newest first: the contest, when, the
// division, what was won, and a photo of each medal cut out of its
// background, in the order of the wins.
export const placements = [
    {
        name: 'Frisco Cup',
        when: 'February 2026',
        division: 'Novice division',
        won: ['First place, individual testing', 'First place, team coding challenge'],
        medals: [
            { src: '/imgs/medal-frisco-cup-1.webp', width: 112, height: 104 },
            { src: '/imgs/medal-frisco-cup-2.webp', width: 109, height: 104 },
        ],
        medalAlt: 'Medal from the Frisco Cup with the word CODING across a disc of ones and zeros',
    },
];

export default seasons;

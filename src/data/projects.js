// `best: N` makes a project one of the large cards on the home page, in that
// order. Every project, best or not, is on the Projects page, newest first
// (`date` is when each project started), with its `kind` and `stack`.
// `groups` says which tabs of that page's sorter list it: tools, ml, apps or
// hardware. A project can be in more than one.
// `image` names the card-<image>-560 and -1120 screenshots in public/imgs: an
// overview of the project's site, 16:10.
// `video` is a project's demo, played in place of its picture when the
// picture is clicked: `file` names public/videos/<file>.mp4, `seconds` is its
// length, and `bars` is the colour above and under it where its own edges
// are one colour (dark by default). Its `Video` link still opens YouTube.
// `team` lists the people a project was built with; each is credited as
// @name, linked to their profile.
// `listed` names the registries and lists, kept by other people, that a
// project is in, each linked to the page that shows it and drawn as a badge
// with the place's `mark` (see Badge.js; `the` puts "the" before a name
// where the badge is read aloud). `honor` is the contest that named a
// project a Global Nominee, drawn as the contest's tag. Both show under the
// project's title without pointing at it.
// `retired` marks a project that is no longer kept up. `icon` is its site's
// logo, not shown on the page at the moment.
const projects = [
    {
        id: 'agent-ctx',
        best: 1,
        groups: ['tools'],
        kind: 'Developer tool',
        title: 'agent-ctx',
        date: '2026-11-24',
        line: 'Universal memory shared by your coding agents',
        stack: ['TypeScript', 'MCP', 'SQLite'],
        links: [
            { label: 'Site', url: 'https://sohanbhat.me/agent-ctx/' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/agent-ctx' },
            { label: 'Video', url: 'https://youtu.be/hxlom5Wj15U' },
        ],
        video: { file: 'agent-ctx', seconds: 113, bars: '#121212' },
        listed: [
            { name: 'MCP Registry', mark: 'mcp', the: true, url: 'https://registry.modelcontextprotocol.io/?q=io.github.sohan-bhat%2Fagent-ctx' },
            { name: 'awesome-mcp-servers', mark: 'awesome', url: 'https://github.com/TensorBlock/awesome-mcp-servers/blob/main/docs/knowledge-management--memory.md' },
            { name: 'Awesome-Agent-Memory', mark: 'awesome', url: 'https://github.com/TeleAI-UAGI/Awesome-Agent-Memory' },
        ],
        image: 'agent-ctx',
        icon: '/imgs/icons/agent-ctx.svg',
        alt: 'agent-ctx’s site, its name above a one-line setup command and a drawing of three agents sharing one memory.',
    },
    {
        id: 'hullo',
        groups: ['apps'],
        kind: 'Website',
        title: 'hullo',
        date: '2026-11-14',
        line: 'What NASA left in space',
        team: [
            { name: 'Manas Agarwal', url: 'https://www.linkedin.com/in/manas-agarwal-610201322' },
            { name: 'Shiven Garisa', url: 'https://www.linkedin.com/in/shiven-garisa-2b10b0286' },
        ],
        stack: ['Astro', 'React', 'Python'],
        links: [{ label: 'Site', url: 'https://sayhullo.netlify.app/' }],
        honor: { name: 'NASA Space Apps 2026', url: '/honors/' },
        image: 'hullo',
        icon: '/imgs/icons/hullo.svg',
        alt: 'Hullo’s site, “NASA left hardware across the solar system,” beside the Earth rising over the Moon.',
    },
    {
        id: 'openhal',
        best: 3,
        groups: ['tools', 'hardware'],
        kind: 'Protocol',
        title: 'OpenHAL',
        date: '2026-10-17',
        line: 'Lets AI agents control hardware through 36 drivers',
        stack: ['Python', 'MCP', 'Svelte'],
        links: [
            { label: 'Site', url: 'https://sohanbhat.me/OpenHAL/' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/OpenHAL' },
        ],
        listed: [
            { name: 'Glama', mark: 'glama', url: 'https://glama.ai/mcp/servers/sohan-bhat/OpenHAL' },
            { name: 'awesome-mcp-servers', mark: 'awesome', url: 'https://github.com/TensorBlock/awesome-mcp-servers/blob/main/docs/hardware--iot.md' },
        ],
        image: 'openhal',
        icon: '/imgs/icons/openhal.svg',
        alt: 'OpenHAL’s site, its name above a one-line install command.',
    },
    {
        id: 'wobbl',
        best: 4,
        groups: ['tools'],
        kind: 'Simulator',
        title: 'wobbl',
        date: '2026-10-13',
        line: 'Simulates parts, circuits, or anything you want through an agentic perspective',
        stack: ['Python', 'SciPy', 'Three.js'],
        links: [
            { label: 'Site', url: 'https://sohanbhat.me/wobbl/' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/wobbl' },
            { label: 'Video', url: 'https://www.youtube.com/watch?v=RtCNKbhABqE' },
        ],
        video: { file: 'wobbl', seconds: 54, bars: '#0b0d10' },
        listed: [{ name: 'awesome-mcp-servers', mark: 'awesome', url: 'https://github.com/TensorBlock/awesome-mcp-servers/blob/main/docs/science--research.md' }],
        image: 'wobbl',
        icon: '/imgs/icons/wobbl.svg',
        alt: 'Wobbl’s site, with a 3D bracket colored by stress beside the headline.',
    },
    {
        id: 'oopsy',
        groups: ['tools'],
        kind: 'CLI tool',
        title: 'oopsy',
        date: '2026-10-09',
        line: 'Undo for rm -rf, git and database mistakes',
        stack: ['Go', 'Postgres', 'JavaScript'],
        links: [
            { label: 'Site', url: 'https://sohanbhat.me/oopsy/' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/oopsy' },
            { label: 'Video', url: 'https://youtu.be/Krh9cU08rIg' },
        ],
        video: { file: 'oopsy', seconds: 36 },
        image: 'oopsy',
        icon: '/imgs/icons/oopsy.svg',
        alt: 'Oopsy’s site, “Undo for rm -rf,” beside a terminal you can try in the browser.',
    },
    {
        id: 'taro',
        groups: ['apps'],
        kind: 'AI agent',
        title: 'taro',
        date: '2026-08-29',
        line: 'Voice assistant for meeting follow-ups',
        stack: ['TypeScript', 'Next.js', 'Gemini'],
        links: [
            { label: 'Site', url: 'https://trytaro.vercel.app' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/taro' },
            { label: 'Video', url: 'https://youtu.be/8_FzNl4uwyY' },
        ],
        video: { file: 'taro', seconds: 46 },
        listed: [
            {
                name: 'Hack Club gallery',
                the: true,
                mark: 'hackclub',
                url: 'https://github.com/hackclub/capitol/blob/31152a9dbe3461670c0f48e84318a7a549053321/src/app/gallery/projects.json#L1691-L1698',
            },
        ],
        image: 'taro',
        icon: '/imgs/icons/taro.svg',
        alt: 'Taro’s site, which says “Meeting follow-ups get lost. Taro does them before you hang up.”',
    },
    {
        id: 'signnet',
        best: 2,
        groups: ['ml'],
        kind: 'Neural network',
        title: 'signnet',
        date: '2026-06-12',
        line: 'GTSRB trained neural network built in pure math with 90.06% accuracy',
        stack: ['Python', 'NumPy', 'React'],
        links: [
            { label: 'Site', url: 'https://sohanbhat.me/signnet/' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/signnet' },
        ],
        image: 'signnet',
        icon: '/imgs/icons/signnet.svg',
        alt: 'signnet’s site, “Traffic sign classification, built from scratch,” beside the model classifying a stop sign.',
    },
    {
        id: 'ensemble',
        groups: ['apps'],
        kind: 'Web app',
        title: 'ensemble',
        date: '2026-02-08',
        line: 'r/place for music, where everyone writes one score',
        stack: ['React', 'Express', 'VexFlow'],
        links: [
            { label: 'Site', url: 'https://ensemble-qnd2.onrender.com' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/ensemble' },
        ],
        image: 'ensemble',
        icon: '/imgs/icons/ensemble.png',
        alt: 'Ensemble’s shared score for violins, viola, cello, and bass.',
    },
    {
        id: 'vacantcourt',
        groups: ['apps', 'ml'],
        kind: 'Mobile + web app',
        title: 'vacantcourt',
        date: '2025-03-17',
        line: 'Shows which nearby courts and fields are free',
        stack: ['Kotlin', 'TensorFlow Lite', 'React'],
        links: [
            { label: 'Site', url: 'https://vacantcourt.netlify.app' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/vacantcourt', title: 'Website code' },
            { label: 'App', url: 'https://github.com/sohan-bhat/vacantcourtapp', title: 'Android app code' },
        ],
        image: 'vacantcourt',
        icon: '/imgs/icons/vacantcourt.png',
        alt: 'VacantCourt’s site, “Skip the drive to a full court,” beside a court camera that boxes each player.',
    },
    {
        id: 'mochi',
        groups: ['apps'],
        kind: 'Web app',
        title: 'mochi',
        date: '2024-07-25',
        line: 'Recipes from the ingredients you have',
        stack: ['React', 'Node.js', 'Groq'],
        links: [
            { label: 'Site', url: 'https://trymochi.netlify.app' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/mochi' },
        ],
        image: 'mochi',
        icon: '/imgs/icons/mochi.png',
        alt: 'Mochi’s site, which says “Turn what you have into what you’ll cook tonight.”',
    },
    {
        id: 'career-ai',
        groups: ['apps'],
        kind: 'Web app',
        title: 'careerai',
        date: '2024-06-21',
        retired: true,
        line: 'Career ideas from your interests',
        stack: ['React', 'Node.js', 'Groq'],
        links: [
            { label: 'Site', url: 'https://careerai.netlify.app' },
            { label: 'Code', url: 'https://github.com/sohan-bhat/careerai' },
        ],
        image: 'careerai',
        icon: '/imgs/icons/career-ai.png',
        alt: 'CareerAI suggesting careers from a list of interests.',
    },
];

export default projects;

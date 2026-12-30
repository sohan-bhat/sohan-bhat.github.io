// Writes src/data/open-source.json, the pull requests the Contributions page
// shows. .github/workflows/refresh.yml runs it every morning and commits the
// file. To run it by hand, use `node scripts/fetch-prs.js` with the GitHub CLI
// signed in, then commit the file.
//
// It keeps every pull request of mine to someone else's public repo that
// is merged or still open. One that was closed without a merge is left
// out, and so is a private repo, which nobody could open. The team's repos
// are counted per repo, since there are too many to list one by one.
// A pull request that only adds a project to a list or a gallery is marked
// `list`, goes after the code, and carries no star count, since the stars
// are the list's. A merged pull request that a published release holds
// carries that release: its version, its notes and whether it is a preview.
//
// Mathlib merges with a bot, Bors, which puts the work on the main branch as
// a commit of its own and closes the pull request. GitHub counts that as
// closed without a merge, so the title the bot writes tells the two apart,
// and the pull request is kept as merged, with the address of the commit.
//
// Star counts move every day, so the file is written once a week for the
// stars alone, and at once when a pull request or a release changed. With
// --stars, which a refresh started by hand uses, it is always written.
//
// Whenever the file is written, so are the numbers the home page starts with
// for the paper's views and downloads on Zenodo (src/data/proof.js). A new
// count alone writes nothing, so a day with new readers makes no commit.

const { execFile, execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { promisify } = require('util');

const AUTHOR = 'sohan-bhat';
const TEAM = 'FRC2714';
const BORS = /^\[Merged by Bors\]\s*-\s*/;
const OUT = path.resolve(__dirname, '../src/data/open-source.json');
const PROOF = path.resolve(__dirname, '../src/data/proof.js');
const before = JSON.parse(fs.readFileSync(OUT, 'utf8'));

// GitHub is read a few requests at a time: each request waits for one of
// eight places, since hundreds of requests one by one take minutes.
const run = promisify(execFile);
const queue = [];
let places = 8;
const gh = async (args) => {
    if (places > 0) places -= 1;
    else await new Promise((resolve) => queue.push(resolve));
    try {
        return JSON.parse((await run('gh', args, { encoding: 'utf8', maxBuffer: 1 << 26 })).stdout);
    } finally {
        if (queue.length > 0) queue.shift()();
        else places += 1;
    }
};
const all = (list, work) => Promise.all(list.map(work));

(async () => {
    const found = (await gh([
        'search', 'prs', '--author', AUTHOR, '--limit', '300',
        '--json', 'repository,title,state,url,number,createdAt',
    ]))
        .filter((pr) => !pr.repository.nameWithOwner.startsWith(`${AUTHOR}/`))
        .map((pr) => (BORS.test(pr.title) ? { ...pr, title: pr.title.replace(BORS, ''), state: 'merged', bors: true } : pr))
        .filter((pr) => pr.state !== 'closed');

    const repos = {};
    await all([...new Set(found.map((pr) => pr.repository.nameWithOwner))], async (name) => {
        const repo = await gh(['api', `repos/${name}`]);
        repos[name] = { private: repo.private, stars: repo.stargazers_count, owner: repo.owner.id, person: repo.owner.type === 'User' };
    });

    const shown = found.filter((pr) => !repos[pr.repository.nameWithOwner].private);
    const LISTS = /awesome|best-of|developer-portfolios|hackclub\/capitol/i;
    const byStars = (a, b) => Boolean(a.list) - Boolean(b.list) || (b.stars || 0) - (a.stars || 0) || b.opened.localeCompare(a.opened);
    // The commit Bors made of a pull request ends its first line in the number.
    const landed = {};
    const borsCommit = async (repo, number) => {
        landed[repo] = landed[repo] || gh(['api', `repos/${repo}/commits?author=${AUTHOR}&per_page=100`]);
        const commit = (await landed[repo]).find((c) => c.commit.message.split('\n')[0].endsWith(`(#${number})`));
        if (!commit) throw new Error(`${repo} has no commit by ${AUTHOR} for #${number}, which Bors merged. Look for the commit on GitHub, then run the script again.`);
        return commit;
    };
    const row = async (pr) => {
        const repo = pr.repository.nameWithOwner;
        const url = pr.bors ? (await borsCommit(repo, pr.number)).html_url : pr.url;
        const base = { repo, number: pr.number, title: pr.title, url, opened: pr.createdAt.slice(0, 10), owner: repos[repo].owner };
        // An open pull request that a maintainer approved is marked.
        const approved = pr.state === 'open' && (await gh(['pr', 'view', String(pr.number), '-R', repo, '--json', 'reviewDecision'])).reviewDecision === 'APPROVED';
        // `person` marks a repo kept by one person, whose picture is a face.
        const mark = { ...(approved ? { approved: true } : {}), ...(repos[repo].person ? { person: true } : {}) };
        return LISTS.test(repo) ? { ...base, ...mark, list: true } : { ...base, ...mark, stars: repos[repo].stars };
    };
    const outside = shown.filter((pr) => !pr.repository.nameWithOwner.startsWith(`${TEAM}/`));

    // The team's repos, newest work first, each with how many of mine it merged.
    const team = {};
    for (const pr of shown.filter((p) => p.repository.nameWithOwner.startsWith(`${TEAM}/`) && p.state === 'merged')) {
        const repo = pr.repository.nameWithOwner;
        team[repo] = team[repo] || { repo, merged: 0, latest: '', owner: repos[repo].owner };
        team[repo].merged += 1;
        if (pr.createdAt > team[repo].latest) team[repo].latest = pr.createdAt.slice(0, 10);
    }

    // The release that shipped a merged pull request: the oldest published
    // release whose tag holds the merge commit, a stable one before a preview.
    // A repo with several packages publishes each on its own from one commit,
    // as mobx does, so a release whose notes name the pull request comes
    // before the others.
    // A fix that a project copied onto an older branch has another commit
    // there, so the release that carried the copy is named here by hand.
    const BACKPORTS = { 'pylint-dev/pylint#11979': 'v4.2.1' };
    // A stable release never changes, so one found before is kept.
    const known = new Map(before.merged.filter((pr) => pr.release && !pr.release.preview).map((pr) => [pr.url, pr.release]));
    const attempt = (args) => gh(args).catch(() => null);
    const releases = {};
    const shipped = async (pr) => {
        const { repo, number } = pr;
        if (pr.list) return pr;
        if (known.has(pr.url)) return { ...pr, release: known.get(pr.url) };
        const pull = await gh(['api', `repos/${repo}/pulls/${number}`]);
        if (landed[repo]) {
            const { sha, commit } = await borsCommit(repo, number);
            Object.assign(pull, { merged_at: commit.committer.date, merge_commit_sha: sha });
        }
        releases[repo] = releases[repo] || attempt(['api', `repos/${repo}/releases?per_page=50`]);
        const later = ((await releases[repo]) || [])
            .filter((release) => !release.draft && release.published_at >= pull.merged_at)
            .sort((a, b) => a.published_at.localeCompare(b.published_at));
        const holds = async (release) => {
            if (BACKPORTS[`${repo}#${number}`]) return BACKPORTS[`${repo}#${number}`] === release.tag_name;
            const compared = await attempt(['api', `repos/${repo}/compare/${pull.merge_commit_sha}...${encodeURIComponent(release.tag_name)}`]);
            return Boolean(compared) && ['ahead', 'identical'].includes(compared.status);
        };
        const names = (release) => new RegExp(`(#|/pull/)${number}\\b`).test(release.body);
        const first = async (list) => {
            const order = [...list.filter(names), ...list.filter((release) => !names(release))];
            for (const release of order) if (await holds(release)) return release;
            return null;
        };
        const release = (await first(later.filter((r) => !r.prerelease))) || (await first(later.filter((r) => r.prerelease)));
        if (!release) return pr;
        // The tag mobx@7.1.9 is shown as v7.1.9, under the project's own name.
        const version = release.tag_name.replace(new RegExp(`^${repo.split('/')[1]}@(?=\\d)`), 'v');
        return { ...pr, release: { version, url: release.html_url, ...(release.prerelease ? { preview: true } : {}) } };
    };

    const data = {
        read: new Date().toISOString().slice(0, 10),
        review: (await all(outside.filter((pr) => pr.state === 'open'), row)).sort(byStars),
        merged: await all((await all(outside.filter((pr) => pr.state === 'merged'), row)).sort(byStars), shipped),
        team: Object.values(team).sort((a, b) => b.latest.localeCompare(a.latest)),
    };

    // A merge can't be undone, so a shorter list means GitHub left some out.
    if (data.merged.length < before.merged.length) {
        throw new Error(`GitHub returned ${data.merged.length} merged pull requests, and the file has ${before.merged.length}, so the file was left alone. Run the script again.`);
    }
    const facts = ({ review, merged, team }) => JSON.stringify([review, merged, team].map((list) => list.map(({ stars, ...pr }) => JSON.stringify(pr)).sort()));
    if (!process.argv.includes('--stars') && facts(data) === facts(before) && Date.parse(data.read) - Date.parse(before.read) < 7 * 86400000) {
        console.log('No pull request or release changed, so the file was left alone.');
        return;
    }

    fs.writeFileSync(OUT, `${JSON.stringify(data, null, 4)}\n`);
    console.log(`${data.review.length} in review, ${data.merged.length} merged, ${data.team.reduce((n, r) => n + r.merged, 0)} merged for the team.`);

    // The list of the paper's versions is read and not the record, since Zenodo
    // counts a read of the record as a view. Without an answer from Zenodo the
    // saved numbers stay.
    const { unique_views: views, unique_downloads: downloads } = await fetch('https://zenodo.org/api/records/25513189/versions', { signal: AbortSignal.timeout(20000) })
        .then((res) => res.json())
        .then(({ hits }) => hits.hits[0].stats || {})
        .catch(() => ({}));
    if (views > 0 && downloads > 0) {
        const saved = `saved: { views: ${views}, downloads: ${downloads} }`;
        fs.writeFileSync(PROOF, fs.readFileSync(PROOF, 'utf8').replace(/saved: \{[^}]*\}/, saved));
        console.log(`The paper has ${views} views and ${downloads} downloads on Zenodo.`);
    }

    // The picture of each owner whose logo the site shows, saved once in
    // public/logos as a 72px PNG under the owner's GitHub id, because the site
    // serves its logos itself. sips, which comes with macOS, turns a JPEG or a
    // bigger picture into that PNG. A new file needs a commit.
    const LOGOS = path.resolve(__dirname, '../public/logos');
    const owners = new Set([
        ...[...data.review, ...data.merged].filter((pr) => !pr.list && !pr.person).map((pr) => pr.owner),
        ...data.team.map((repo) => repo.owner),
    ]);
    {
        for (const owner of owners) {
            const file = path.join(LOGOS, `${owner}.png`);
            if (fs.existsSync(file)) continue;
            const res = await fetch(`https://avatars.githubusercontent.com/u/${owner}?s=72&v=4`);
            if (!res.ok) throw new Error(`GitHub returned ${res.status} for owner ${owner}'s picture, so run the script again.`);
            fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
            execFileSync('sips', ['-s', 'format', 'png', '-Z', '72', file], { stdio: 'ignore' });
            console.log(`Saved public/logos/${owner}.png, so commit it.`);
        }
    }
})().catch((err) => {
    console.error(err.stderr || err.message);
    process.exit(1);
});

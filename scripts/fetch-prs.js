// Writes src/data/open-source.json, the pull requests the Contributions page
// shows. Run it by hand with `node scripts/fetch-prs.js` when one is opened
// or merged, then commit the file. It needs the GitHub CLI, signed in.
//
// It keeps every pull request of mine to someone else's public repo that
// is merged or still open. One that was closed without a merge is left
// out, and so is a private repo, which nobody could open. The team's repos
// are counted per repo, since there are too many to list one by one.
// A pull request that only adds a project to a list or a gallery is marked
// `list`, goes after the code, and carries no star count, since the stars
// are the list's. A merged pull request that a published release holds
// carries that release: its version, its notes and whether it is a preview.

const { execFileSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const AUTHOR = 'sohan-bhat';
const TEAM = 'FRC2714';
const OUT = path.resolve(__dirname, '../src/data/open-source.json');

const gh = (args) => JSON.parse(execFileSync('gh', args, { encoding: 'utf8', maxBuffer: 1 << 26 }));

const found = gh([
    'search', 'prs', '--author', AUTHOR, '--limit', '300',
    '--json', 'repository,title,state,url,number,createdAt',
]).filter((pr) => !pr.repository.nameWithOwner.startsWith(`${AUTHOR}/`) && pr.state !== 'closed');

const repos = {};
for (const name of new Set(found.map((pr) => pr.repository.nameWithOwner))) {
    const repo = gh(['api', `repos/${name}`]);
    repos[name] = { private: repo.private, stars: repo.stargazers_count, owner: repo.owner.id, person: repo.owner.type === 'User' };
}

const shown = found.filter((pr) => !repos[pr.repository.nameWithOwner].private);
const LISTS = /awesome|developer-portfolios|hackclub\/capitol/i;
const byStars = (a, b) => Boolean(a.list) - Boolean(b.list) || (b.stars || 0) - (a.stars || 0) || b.opened.localeCompare(a.opened);
const row = (pr) => {
    const repo = pr.repository.nameWithOwner;
    const base = { repo, number: pr.number, title: pr.title, url: pr.url, opened: pr.createdAt.slice(0, 10), owner: repos[repo].owner };
    // An open pull request that a maintainer approved is marked.
    const approved = pr.state === 'open' && gh(['pr', 'view', String(pr.number), '-R', repo, '--json', 'reviewDecision']).reviewDecision === 'APPROVED';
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
// A fix that a project copied onto an older branch has another commit
// there, so the release that carried the copy is named here by hand.
const BACKPORTS = { 'pylint-dev/pylint#11979': 'v4.2.1' };
const attempt = (args) => {
    try {
        return gh(args);
    } catch (error) {
        return null;
    }
};
const shipped = (pr) => {
    const { repo, number } = pr;
    if (pr.list) return pr;
    const pull = gh(['api', `repos/${repo}/pulls/${number}`]);
    const later = (attempt(['api', `repos/${repo}/releases?per_page=50`]) || [])
        .filter((release) => !release.draft && release.published_at >= pull.merged_at)
        .sort((a, b) => a.published_at.localeCompare(b.published_at));
    const holds = (release) => {
        if (BACKPORTS[`${repo}#${number}`]) return BACKPORTS[`${repo}#${number}`] === release.tag_name;
        const compared = attempt(['api', `repos/${repo}/compare/${pull.merge_commit_sha}...${encodeURIComponent(release.tag_name)}`]);
        return Boolean(compared) && ['ahead', 'identical'].includes(compared.status);
    };
    const release = later.filter((r) => !r.prerelease).find(holds) || later.filter((r) => r.prerelease).find(holds);
    if (!release) return pr;
    return { ...pr, release: { version: release.tag_name, url: release.html_url, ...(release.prerelease ? { preview: true } : {}) } };
};

const data = {
    read: new Date().toISOString().slice(0, 10),
    review: outside.filter((pr) => pr.state === 'open').map(row).sort(byStars),
    merged: outside.filter((pr) => pr.state === 'merged').map(row).sort(byStars).map(shipped),
    team: Object.values(team).sort((a, b) => b.latest.localeCompare(a.latest)),
};

fs.writeFileSync(OUT, `${JSON.stringify(data, null, 4)}\n`);
console.log(`${data.review.length} in review, ${data.merged.length} merged, ${data.team.reduce((n, r) => n + r.merged, 0)} merged for the team.`);

// The picture of each owner whose logo the site shows, saved once in
// public/logos as a 72px PNG under the owner's GitHub id, because the site
// serves its logos itself. sips, which comes with macOS, turns a JPEG or a
// bigger picture into that PNG. A new file needs a commit.
const LOGOS = path.resolve(__dirname, '../public/logos');
const owners = new Set([
    ...[...data.review, ...data.merged].filter((pr) => !pr.list && !pr.person).map((pr) => pr.owner),
    ...data.team.map((repo) => repo.owner),
]);
(async () => {
    for (const owner of owners) {
        const file = path.join(LOGOS, `${owner}.png`);
        if (fs.existsSync(file)) continue;
        const res = await fetch(`https://avatars.githubusercontent.com/u/${owner}?s=72&v=4`);
        if (!res.ok) throw new Error(`GitHub returned ${res.status} for owner ${owner}'s picture, so run the script again.`);
        fs.writeFileSync(file, Buffer.from(await res.arrayBuffer()));
        execFileSync('sips', ['-s', 'format', 'png', '-Z', '72', file], { stdio: 'ignore' });
        console.log(`Saved public/logos/${owner}.png, so commit it.`);
    }
})();

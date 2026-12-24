// Puts the site's fonts into public/fonts before a build, so the site
// serves them itself. That folder is gitignored.
//
// Both are under the SIL Open Font License and come from their
// @fontsource-variable packages, so they are copied from there: Figtree for
// regular text, with its italic for the papers, Source Sans 3 for the name, headings and titles.
const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, '..', 'public', 'fonts');
const fonts = {
    'figtree-variable.woff2': '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
    'figtree-italic-variable.woff2': '@fontsource-variable/figtree/files/figtree-latin-wght-italic.woff2',
    'source-sans-3-variable.woff2': '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
};

fs.mkdirSync(dir, { recursive: true });
for (const [name, from] of Object.entries(fonts)) {
    fs.copyFileSync(require.resolve(from), path.join(dir, name));
}

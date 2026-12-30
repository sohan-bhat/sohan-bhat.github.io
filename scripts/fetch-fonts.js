// Puts the site's fonts into public/fonts before a build, so the site
// serves them itself. That folder is gitignored.
//
// All are under the SIL Open Font License. The full files come from their
// @fontsource-variable packages: Figtree for regular text, with its italic for
// the papers, and Source Sans 3 for the name, headings and titles. The small
// ones, which nearly every page needs alone, are in fonts/ (fonts/make.py).
const fs = require('fs');
const path = require('path');

const SMALL = path.join(__dirname, '..', 'fonts');
const dir = path.join(__dirname, '..', 'public', 'fonts');
const full = {
    'figtree-variable.woff2': '@fontsource-variable/figtree/files/figtree-latin-wght-normal.woff2',
    'figtree-italic-variable.woff2': '@fontsource-variable/figtree/files/figtree-latin-wght-italic.woff2',
    'source-sans-3-variable.woff2': '@fontsource-variable/source-sans-3/files/source-sans-3-latin-wght-normal.woff2',
};

fs.mkdirSync(dir, { recursive: true });
for (const [name, from] of Object.entries(full)) fs.copyFileSync(require.resolve(from), path.join(dir, name));
for (const name of fs.readdirSync(SMALL).filter((file) => file.endsWith('.woff2'))) fs.copyFileSync(path.join(SMALL, name), path.join(dir, name));

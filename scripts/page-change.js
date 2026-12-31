// What the head of every page holds for the change to another page:
//
// - A line that keeps a page from being shown before the browser has read as
//   far as the id `first-paint`, which stands after the intro on the home
//   page, after the summary or the first section of an article, and on the
//   bar on every other page. A slow phone can show the start of a page
//   sooner than that, and my name then has nowhere to glide. Chrome shows the
//   page once that element starts, not once the element ends.
// - The rule that turns view transitions on. The rest of the styles are in
//   src/styles/PageChange.css.
// - The function in src/behaviors/pageChange.js that settles the next page
//   into its place, made small.
//
// scripts/prerender.js puts all three in the pages of the app and
// scripts/build-research.js in the articles.

const fs = require('fs');
const path = require('path');

// Resolve terser from react-scripts, which already depends on it.
const fromReactScripts = { paths: [path.dirname(require.resolve('react-scripts/package.json'))] };
const { minify_sync: minify } = require(require.resolve('terser', fromReactScripts));

const source = fs.readFileSync(path.join(__dirname, '../src/behaviors/pageChange.js'), 'utf8');
const { code } = minify(`${source.replace('export function', 'function')}\npageChange();`, { toplevel: true });
const styles = '@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}';

module.exports = `<link rel="expect" href="#first-paint" blocking="render"><style>${styles}</style><script>${code}</script>`;

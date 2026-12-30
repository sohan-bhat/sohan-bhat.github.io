// What the head of every page holds for the change to another page:
//
// - A line that keeps a page from being shown before the browser has read as
//   far as the id `first-paint`, which stands after the intro on the home
//   page, after the summary or the first section of an article, and on the
//   bar on every other page. A slow phone can show the start of a page
//   sooner than that, and my name then has nowhere to glide. Chrome shows the
//   page once that element starts, not once the element ends.
// - The rule that turns view transitions on. It is not with the other styles
//   in src/styles/PageChange.css because the browser looks for the rule when
//   it first shows a page, and on a first visit that can be before it has
//   gone through the stylesheet.
// - A rule that hides the play marks on the project pictures. A mark fades
//   once its picture is no longer pointed at, and without the rule every mark
//   could be seen fading as a page opens, since the browser may draw up the
//   page before it has the stylesheet.
// - The function in src/components/pageChange.js that moves the parts of the
//   new page, made small.
//
// scripts/prerender.js puts all four in the pages of the app and
// scripts/build-research.js in the articles.

const fs = require('fs');
const path = require('path');

// Resolve terser from react-scripts, which already depends on it.
const fromReactScripts = { paths: [path.dirname(require.resolve('react-scripts/package.json'))] };
const { minify_sync: minify } = require(require.resolve('terser', fromReactScripts));

const source = fs.readFileSync(path.join(__dirname, '../src/components/pageChange.js'), 'utf8');
const { code } = minify(`${source.replace('export function', 'function')}\npageChange();`, { toplevel: true });
const styles = '.video-play{opacity:0}@media (prefers-reduced-motion:no-preference){@view-transition{navigation:auto}}';

module.exports = `<link rel="expect" href="#first-paint" blocking="render"><style>${styles}</style><script>${code}</script>`;

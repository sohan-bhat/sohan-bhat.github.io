import './styles';
import start from './behaviors';

// What the browser runs. The pages are finished HTML, written by React when
// the site is built (scripts/prerender.js), so a visitor gets no React and only
// the few scripts that make parts of a page respond.
//
// The dev server has no such HTML, so there React writes the page in the
// browser first.
if (process.env.NODE_ENV === 'production') start();
else import('./render').then(({ default: render }) => render()).then(start);

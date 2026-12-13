// The one pull request the site puts first: the tag beside my top honor on
// the home page and the card at the top of the Contributions page. `url`
// names it in src/data/open-source.json, which has its repo, stars and
// owner. `tag` is the words on the home page's tag, and `about` is the
// card's words, which are mine and are not to be reworded.
const featured = {
    url: 'https://github.com/pypa/pipenv/pull/6860',
    tag: 'Merged fix in pipenv',
    about: 'pipenv encoded the credentials in a package source URL twice, so it saved the wrong login. I changed it to encode only the substituted values and wrote a test with six cases. A pipenv maintainer merged the fix in December 2026.',
};

export default featured;

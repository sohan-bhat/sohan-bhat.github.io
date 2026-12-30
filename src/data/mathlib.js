// What I added to Mathlib, the math library of the Lean proof assistant. The
// home page and the Contributions page show this on its own and not among the
// fixes, since these are theorems. `words` is a theorem in plain words, and
// `names` is what Lean calls that theorem, where Nat is for natural numbers
// and Int for all whole numbers, each with its place in Mathlib's own docs.
// The facts are old and Mathlib did not have them in this form, so the pages
// say added and never discovered.
//
// Mathlib's merge bot puts the work of a pull request on the main branch and
// then closes the pull request, so GitHub shows mine as closed, and the pages
// link the commit. `pulls` are the pull requests the theorems came in. One
// that is not named here is listed with the fixes (components/Pulls.js).
const DOCS = 'https://leanprover-community.github.io/mathlib4_docs/Mathlib/';
const divisors = (name) => ({ name, url: `${DOCS}NumberTheory/ArithmeticFunction/Misc.html#${name}` });
const products = (name) => ({ name, url: `${DOCS}Algebra/BigOperators/Ring/Finset.html#${name}` });

const theorems = [
    // The home page has this one in the paper's words (components/Mathlib.js).
    {
        words: 'A nonzero number has an odd number of divisors exactly when that number is a square',
        names: [divisors('Nat.odd_card_divisors_iff_isSquare')],
        lemma: { words: 'Lemma 1(a) of my paper', url: '/research/merca#lemma-1' },
    },
    {
        words: 'A nonzero number has an even number of divisors exactly when that number is not a square',
        names: [divisors('Nat.even_card_divisors_iff_not_isSquare')],
    },
    {
        words: 'A product is odd exactly when every factor is odd',
        names: [products('Nat.odd_prod_iff'), products('Int.odd_prod_iff')],
    },
    {
        words: 'A product is even exactly when at least one factor is even',
        names: [products('Nat.even_prod_iff'), products('Int.even_prod_iff')],
    },
];

const mathlib = {
    repo: 'leanprover-community/mathlib4',
    pulls: [47746],
    theorems,
    count: theorems.reduce((sum, { names }) => sum + names.length, 0),
    docs: theorems[0].names[0].url,
    commit: 'https://github.com/leanprover-community/mathlib4/commit/ed15453b98cffe9fd97d49bd70e3c47bcccc60a3',
};

export default mathlib;

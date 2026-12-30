"""Makes the small font files in this folder from the full ones.

    npm run prebuild
    python3 fonts/make.py          needs the packages fonttools and brotli

The words on a page are drawn in the right letters once two fonts are there, so
both are cut to what the site uses, the plain letters, digits and signs in the
unicode-range in public/index.html and the weights in the styles. The two went
from 49 KB to 25 KB. A page with any other letter gets the full file as well,
which public/index.html names too.

The formulas in research/merca.md are drawn in KaTeX's fonts, and each is cut to
the signs that the article has, listed in signs.json, from 86 KB to 13 KB. A new
formula with another sign gets the full file, so add the sign to signs.json and
run this again. Hints, which only Windows reads, are left out, and neither of the
site's own two fonts has any.

The STAT table has to stay. Without it Safari draws every weight as the lightest.

The home page writes σ₀(N) and N in the lemma beside Mathlib, and math.woff2 has
only those five signs.

Every font is under the SIL Open Font License. Adobe keeps the name Source for
its own files, and Khan Academy the name KaTeX, so the ones made from those have
another name inside.
"""

import io
import json
import re
from pathlib import Path

from fontTools import subset
from fontTools.ttLib import TTFont
from fontTools.varLib import instancer

HERE = Path(__file__).resolve().parent
FULL = HERE.parent / 'public' / 'fonts'
KATEX = HERE.parent / 'node_modules' / 'katex' / 'dist' / 'fonts'


def letters():
    """The last unicode-range in public/index.html, as numbers."""
    page = (HERE.parent / 'public' / 'index.html').read_text()
    found = []
    for part in re.findall(r'unicode-range: ([^;]+);', page)[-1].split(','):
        first, _, last = part.strip().removeprefix('U+').partition('-')
        found += range(int(first, 16), int(last or first, 16) + 1)
    return found


def cut(source, letters, weights=None, name=None):
    options = subset.Options()
    options.layout_features = ['kern', 'liga', 'calt', 'ccmp', 'locl', 'mark', 'mkmk', 'rvrn', 'tnum']
    options.name_IDs = [0, 1, 2, 3, 4, 5, 6, 13, 14]
    options.notdef_outline = True
    options.hinting = False
    font = TTFont(source, recalcTimestamp=False)
    subsetter = subset.Subsetter(options)
    subsetter.populate(unicodes=letters)
    subsetter.subset(font)
    font.flavor = None
    plain = io.BytesIO()
    font.save(plain)
    font = TTFont(plain, recalcTimestamp=False)
    if weights:
        font = instancer.instantiateVariableFont(font, {'wght': weights})
    for record in font['name'].names if name else []:
        if record.nameID in (1, 3, 4, 6):
            record.string = name.replace(' ', '') if record.nameID == 6 else name
    font.flavor = 'woff2'
    return font


def lemma():
    """KaTeX's upright 0, ( and ) and its leaning σ and N in one font."""
    font, lean = (
        cut(KATEX / f'{file}.woff2', [ord(sign) for sign in signs], name='Portfolio Math')
        for file, signs in {'KaTeX_Main-Regular': '0()', 'KaTeX_Math-Italic': 'σN'}.items()
    )
    for sign, glyph in lean.getBestCmap().items():
        font['glyf'][glyph] = lean['glyf'][glyph]
        width, side = lean['hmtx'][glyph]
        # KaTeX leaves this much room after an N, which leans to the right.
        font['hmtx'][glyph] = (width + (109 if glyph == 'N' else 0), side)
        for table in font['cmap'].tables:
            table.cmap[sign] = glyph
    return font


def save(font, file):
    font.save(HERE / file)
    print(f'{file:28} {(HERE / file).stat().st_size:6} bytes')


LETTERS = letters()
save(cut(FULL / 'figtree-variable.woff2', LETTERS, (300, 600)), 'figtree.woff2')
save(cut(FULL / 'figtree-italic-variable.woff2', LETTERS, 300), 'figtree-italic.woff2')
save(cut(FULL / 'source-sans-3-variable.woff2', LETTERS, (300, 700), 'Portfolio Sans'), 'source-sans-3.woff2')
save(lemma(), 'math.woff2')
for font, signs in json.loads((HERE / 'signs.json').read_text()).items():
    save(cut(KATEX / f'{font}.woff2', [ord(sign) for sign in signs], name='Portfolio Math'), f'{font}.woff2')

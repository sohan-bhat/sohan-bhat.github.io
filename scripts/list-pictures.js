// Lists the AVIF copies of the site's pictures into src/data/pictures.json,
// which is generated and gitignored. Picture.js offers a browser an AVIF
// copy only when the copy is on this list, because a browser that has
// picked a file shows nothing at all when the file is missing.
//
// A copy stands beside its picture under the same name. A picture kept at
// several widths has the width at the end of the name, so card-taro-456.avif
// and card-taro-912.avif in public/imgs are "/imgs/card-taro": [456, 912].
// A picture kept at one size has no width in its name and is listed as [0].
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'src', 'data', 'pictures.json');
const FOLDERS = ['imgs', 'arc'];

const pictures = {};
let count = 0;
for (const folder of FOLDERS) {
    const dir = path.join(ROOT, 'public', folder);
    for (const file of fs.existsSync(dir) ? fs.readdirSync(dir).sort() : []) {
        const [, name, width = 0] = file.match(/^(.+?)(?:-(\d{3,4}))?\.avif$/) || [];
        if (!name) continue;
        const key = `/${folder}/${name}`;
        pictures[key] = [...(pictures[key] || []), Number(width)].sort((a, b) => a - b);
        count += 1;
    }
}

fs.writeFileSync(OUT, `${JSON.stringify(pictures)}\n`);
console.log(`Listed ${count} AVIF copies of ${Object.keys(pictures).length} pictures.`);

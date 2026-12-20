// Lists the short videos in each media folder of public, such as
// public/arc, into src/data/media.json, which is generated and gitignored.
// A competition on /competitions/ shows its folder's videos in a row under
// its links, and an empty or missing folder shows no row.
//
// A video is an .mp4 with a picture of the same name, .jpg or .png, shown
// until it plays. A video without its picture is left out. The first two
// by name are kept. A number at the start of a name sets the order, and
// the rest of the name, its hyphens read as spaces, says what it shows,
// so public/arc/1-liftoff-from-the-launch-pad.mp4 is "Liftoff from the
// launch pad".
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const OUT = path.join(ROOT, 'src', 'data', 'media.json');
const FOLDERS = ['arc'];
const MOST = 2;

// The length in seconds, from the movie header of an .mp4.
const seconds = (file) => {
    const data = fs.readFileSync(file);
    const at = data.indexOf('mvhd');
    if (at < 0) return 0;
    const v1 = data[at + 4] === 1;
    const scale = data.readUInt32BE(at + (v1 ? 24 : 16));
    const length = v1 ? Number(data.readBigUInt64BE(at + 28)) : data.readUInt32BE(at + 20);
    return scale ? Math.round(length / scale) : 0;
};

// The width and height of a .png or .jpg.
const size = (file) => {
    const data = fs.readFileSync(file);
    if (data.toString('ascii', 1, 4) === 'PNG') return { width: data.readUInt32BE(16), height: data.readUInt32BE(20) };
    let at = 2;
    while (at < data.length) {
        const marker = data[at + 1];
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
            return { width: data.readUInt16BE(at + 7), height: data.readUInt16BE(at + 5) };
        }
        at += 2 + data.readUInt16BE(at + 2);
    }
    return null;
};

const words = (name) => {
    const text = name
        .replace(/^\d+[-_ ]*/, '')
        .replace(/[-_]+/g, ' ')
        .trim();
    return text.charAt(0).toUpperCase() + text.slice(1);
};

const media = {};
for (const folder of FOLDERS) {
    const dir = path.join(ROOT, 'public', folder);
    const files = fs.existsSync(dir) ? fs.readdirSync(dir).sort() : [];
    media[folder] = [];
    for (const file of files.filter((f) => /\.mp4$/i.test(f))) {
        if (media[folder].length === MOST) break;
        const name = file.replace(/\.mp4$/i, '');
        const poster = files.find((f) => f.startsWith(`${name}.`) && /\.(jpe?g|png)$/i.test(f));
        if (!poster) {
            console.warn(`public/${folder}/${file} has no picture named ${name}.jpg, so it is left out.`);
            continue;
        }
        const box = size(path.join(dir, poster));
        if (!box) {
            console.warn(`public/${folder}/${poster} could not be read, so ${file} is left out.`);
            continue;
        }
        media[folder].push({
            id: `${folder}-${name}`,
            title: words(name),
            src: `/${folder}/${file}`,
            poster: `/${folder}/${poster}`,
            width: box.width,
            height: box.height,
            seconds: seconds(path.join(dir, file)),
        });
    }
}

fs.writeFileSync(OUT, `${JSON.stringify(media, null, 4)}\n`);
console.log(`Listed ${FOLDERS.map((f) => `${media[f].length} videos in public/${f}`).join(', ')}.`);

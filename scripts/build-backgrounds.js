// Write images/backgrounds/ from the drawings in art/backgrounds.js. Needs only Node.js.
// Usage: node scripts/build-backgrounds.js [names of the scenes to draw; all of them if none]
const fs = require('fs');
const path = require('path');
const { BACKGROUNDS, drawBackground } = require('./art/backgrounds.js');
const { encodeIndexedPng } = require('./png.js');

const FOLDER = path.join(__dirname, '../images/backgrounds');
const names = process.argv.slice(2);
const unknown = names.filter(name => !BACKGROUNDS[name]);
if (unknown.length) throw new Error('Not in BACKGROUNDS: ' + unknown.join(', '));
fs.mkdirSync(FOLDER, { recursive: true });
for (const name of names.length ? names : Object.keys(BACKGROUNDS)) fs.writeFileSync(path.join(FOLDER, name + '.png'), encodeIndexedPng(drawBackground(name)));

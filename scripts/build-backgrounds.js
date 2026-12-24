// Write images/backgrounds/ from art/backgrounds.js, images/cutscenes/ from art/cutscenes.js and images/gameover/ from art/gameover.js. Needs only Node.js.
// Usage: node scripts/build-backgrounds.js [names of the pictures to draw; all of them if none]
const fs = require('fs');
const path = require('path');
const { BACKGROUNDS, drawBackground } = require('./art/backgrounds.js');
const { CUTSCENE_PICTURES, drawCutscenePicture } = require('./art/cutscenes.js');
const { drawGameOverPicture } = require('./art/gameover.js');
const { encodeIndexedPng } = require('./png.js');

const IMAGES = path.join(__dirname, '../images');
const FOLDERS = [
  { folder: 'backgrounds', pictures: BACKGROUNDS, draw: drawBackground },
  { folder: 'cutscenes', pictures: CUTSCENE_PICTURES, draw: drawCutscenePicture },
  { folder: 'gameover', pictures: { niche: true }, draw: drawGameOverPicture },
];
const names = process.argv.slice(2);
const unknown = names.filter(name => !FOLDERS.some(({ pictures }) => pictures[name]));
if (unknown.length) throw new Error('No such picture: ' + unknown.join(', '));
for (const { folder, pictures, draw } of FOLDERS) {
  fs.mkdirSync(path.join(IMAGES, folder), { recursive: true });
  for (const name of Object.keys(pictures)) {
    if (names.length && !names.includes(name)) continue;
    fs.writeFileSync(path.join(IMAGES, folder, name + '.png'), encodeIndexedPng(draw(name)));
  }
}

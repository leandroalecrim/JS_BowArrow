// Write images/interface/ from art/interface.js. Needs only Node.js.
// Usage: node scripts/build-interface.js
const fs = require('fs');
const path = require('path');
const { INTERFACE } = require('./art/interface.js');
const { writePng } = require('./png.js');

const FOLDER = path.join(__dirname, '../images/interface');

// One '#rrggbb' or '#rrggbbaa' per pixel, or null where nothing was drawn.
function toImage({ width, height, pixels }) {
  const data = Buffer.alloc(width * height * 4);
  pixels.forEach((color, i) => { if (color) data.writeUInt32BE(parseInt(color.slice(1).padEnd(8, 'f'), 16), i * 4); });
  return { width, height, data };
}
if (require.main === module) {
  fs.mkdirSync(FOLDER, { recursive: true });
  for (const [name, draw] of Object.entries(INTERFACE)) writePng(path.join(FOLDER, name + '.png'), toImage(draw()));
}
module.exports = { toImage };

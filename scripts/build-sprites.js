// Build every generated sprite from images/source-art in the style of the original game's art:
// opaque or fully transparent pixels, one small palette per sprite and a dark outline.
// Usage: node scripts/build-sprites.js
const path = require('path');
const { readPng, writePng } = require('./png.js');

const IMAGES = path.join(__dirname, '../images');
// box is where the cropped artwork lands inside the cell: [x, y, width, height].
// outline is the edge color. details repaints features too small to survive the reduction,
// as rows of characters placed at [x, y]; '.' keeps the pixel and the others are DETAIL_COLORS.
const DETAIL_COLORS = {
  k: [20, 12, 9], g: [89, 111, 44], o: [255, 150, 30], y: [255, 236, 120], r: [194, 72, 62], d: [140, 44, 44], b: [226, 205, 165], a: [240, 150, 40],
};
const SPRITES = [
  { name: 'archer', source: 'archer-reference', cell: [64, 64], box: [2, 15, 41, 47], colors: 16 },
  { name: 'slime', source: 'slime-reference', cell: [32, 24], box: [1, 1, 30, 22], colors: 7, outline: [24, 30, 10],
    details: [[5, 11, ['.kk...kk.', 'kykggkyk.', 'kokggkok.', '.k....k..', '.........', '..kk.....']]] },
  { name: 'fireball', source: 'fireball-reference', cell: [40, 24], box: [1, 1, 38, 22], colors: 8 },
  { name: 'vulture', source: 'vulture-reference', cell: [40, 28], box: [1, 1, 38, 26], colors: 9, outline: [20, 12, 9],
    details: [[1, 17, ['...kkkkk', '.kkrrrrrk', 'kbbrykrrrk', 'kbkkkkdrrr', 'kk....kkdr']]] },
  { name: 'dove', source: 'dove-reference', cell: [32, 24], box: [1, 1, 30, 22], colors: 7, outline: [25, 24, 33],
    details: [[27, 11, ['k..', '.aak', 'aak']]] },
  { name: 'target', source: 'target-angled-reference', cell: [80, 80], box: [20, 0, 40, 80], colors: 7 },
  { name: 'butterfly_01', source: 'butterfly-open-generated', cell: [18, 18], box: [1, 2, 16, 14], colors: 6, outline: [56, 22, 8] },
  { name: 'butterfly_02', source: 'butterfly-closed-generated', cell: [18, 18], box: [4, 2, 10, 14], colors: 6, outline: [56, 22, 8] },
];
const BOWS = ['bow', 'bow_shoot_01', 'bow_shoot_02', 'bow_reload'];

function createImage(width, height) {
  return { width, height, data: Buffer.alloc(width * height * 4) };
}
function getPixel(image, x, y) {
  if (x < 0 || y < 0 || x >= image.width || y >= image.height) return [0, 0, 0, 0];
  return [...image.data.subarray((y * image.width + x) * 4, (y * image.width + x) * 4 + 4)];
}
function setPixel(image, x, y, [r, g, b, a = 255]) {
  image.data.set([r, g, b, a], (y * image.width + x) * 4);
}
function isOpaque(image, x, y) {
  return x >= 0 && y >= 0 && x < image.width && y < image.height && image.data[(y * image.width + x) * 4 + 3] > 128;
}
function visibleBounds(image) {
  let [left, top, right, bottom] = [image.width, image.height, -1, -1];
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) {
      if (!isOpaque(image, x, y)) continue;
      left = Math.min(left, x); right = Math.max(right, x);
      top = Math.min(top, y); bottom = Math.max(bottom, y);
    }
  }
  return { left, top, width: right - left + 1, height: bottom - top + 1 };
}
function distance(a, b) {
  return (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2;
}
// Average the middle of each cell, so one stray source pixel cannot decide a color.
function shrink(source, [cellWidth, cellHeight], [boxX, boxY, boxWidth, boxHeight]) {
  const bounds = visibleBounds(source);
  const result = createImage(cellWidth, cellHeight);
  const stepX = bounds.width / boxWidth;
  const stepY = bounds.height / boxHeight;
  for (let y = 0; y < boxHeight; y++) {
    for (let x = 0; x < boxWidth; x++) {
      const sum = [0, 0, 0];
      let covered = 0;
      let total = 0;
      for (let sy = Math.floor((y + 0.2) * stepY); sy < (y + 0.8) * stepY; sy++) {
        for (let sx = Math.floor((x + 0.2) * stepX); sx < (x + 0.8) * stepX; sx++) {
          total++;
          if (!isOpaque(source, bounds.left + sx, bounds.top + sy)) continue;
          covered++;
          const at = ((bounds.top + sy) * source.width + bounds.left + sx) * 4;
          for (let i = 0; i < 3; i++) sum[i] += source.data[at + i];
        }
      }
      if (covered * 2 >= total) setPixel(result, boxX + x, boxY + y, sum.map(value => Math.round(value / covered)));
    }
  }
  return result;
}
// Deterministic k-means: start from the most different colors, then settle.
function buildPalette(pixels, size) {
  const palette = [pixels.reduce((a, b) => (a[0] + a[1] + a[2] <= b[0] + b[1] + b[2] ? a : b))];
  while (palette.length < size) {
    const gap = pixel => Math.min(...palette.map(color => distance(pixel, color)));
    palette.push(pixels.reduce((a, b) => (gap(a) >= gap(b) ? a : b)));
  }
  for (let round = 0; round < 12; round++) {
    const groups = palette.map(() => []);
    for (const pixel of pixels) groups[nearest(palette, pixel)].push(pixel);
    groups.forEach((group, i) => {
      if (group.length) palette[i] = [0, 1, 2].map(c => Math.round(group.reduce((sum, p) => sum + p[c], 0) / group.length));
    });
  }
  return palette;
}
function nearest(palette, pixel) {
  return palette.reduce((best, color, i) => (distance(color, pixel) < distance(palette[best], pixel) ? i : best), 0);
}
function eachOpaque(image, visit) {
  for (let y = 0; y < image.height; y++) {
    for (let x = 0; x < image.width; x++) if (isOpaque(image, x, y)) visit(x, y);
  }
}
function reduceColors(image, size) {
  const pixels = [];
  eachOpaque(image, (x, y) => pixels.push(getPixel(image, x, y).slice(0, 3)));
  const palette = buildPalette(pixels, size);
  eachOpaque(image, (x, y) => setPixel(image, x, y, palette[nearest(palette, getPixel(image, x, y))]));
}
function addOutline(image, color) {
  const edge = [];
  eachOpaque(image, (x, y) => {
    if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => !isOpaque(image, x + dx, y + dy))) edge.push([x, y]);
  });
  for (const [x, y] of edge) setPixel(image, x, y, color);
}
function paintDetails(image, [left, top, rows]) {
  rows.forEach((row, y) => [...row].forEach((key, x) => {
    if (key !== '.') setPixel(image, left + x, top + y, DETAIL_COLORS[key]);
  }));
}
function buildSprite({ source, cell, box, colors, outline, details = [] }) {
  const image = shrink(readPng(path.join(IMAGES, 'source-art', source + '.png')), cell, box);
  reduceColors(image, colors);
  if (outline) addOutline(image, outline);
  details.forEach(detail => paintDetails(image, detail));
  return image;
}
// The bubble is a plain ring: a drawn circle reads better than a shrunk soap texture.
function buildBubble() {
  const image = createImage(32, 32);
  for (let y = 0; y < 32; y++) {
    for (let x = 0; x < 32; x++) {
      const [dx, dy] = [x + 0.5 - 16, y + 0.5 - 16];
      const radius = Math.hypot(dx, dy);
      if (radius > 14 || radius < 12) continue;
      const light = -(dx + dy) / radius;
      setPixel(image, x, y, light > 1 ? [255, 255, 255] : light > -0.6 ? [168, 226, 240] : [104, 170, 214]);
    }
  }
  for (const [x, y] of [[8, 8], [9, 7], [7, 9]]) setPixel(image, x, y, [255, 255, 255]);
  return image;
}
// The original bow is taller than the archer. Shorten its straight grip instead of scaling the art:
// both limbs move toward the center and the string is drawn again. The arrow row never moves.
function buildBow(name) {
  const cut = 5;
  const center = 32;
  const source = readPng(path.join(IMAGES, 'source-art', name + '-full.png'));
  const image = createImage(64, 64);
  const drawn = name.startsWith('bow_shoot');
  const stringColor = drawn ? getPixel(source, 20, center) : null;
  const isString = pixel => drawn && pixel.every((value, i) => value === stringColor[i]);
  eachOpaque(source, (x, y) => {
    const pixel = getPixel(source, x, y);
    const arrow = Math.abs(y - center) <= 2;
    // The diagonal string cannot simply slide with the limbs.
    if (!arrow && isString(pixel)) return;
    if (!arrow && Math.abs(y - center) <= 2 + cut) return;
    setPixel(image, x, arrow ? y : y + (y < center ? cut : -cut), pixel);
  });
  if (drawn) {
    const bounds = visibleBounds(source);
    const tip = [...Array(64).keys()].find(x => isOpaque(source, x, bounds.top));
    const bottomTip = [...Array(64).keys()].find(x => isOpaque(source, x, bounds.top + bounds.height - 1));
    drawLine(image, [bounds.left + 1, center - 2], [tip, bounds.top + cut], stringColor);
    drawLine(image, [bounds.left + 1, center + 2], [bottomTip, bounds.top + bounds.height - 1 - cut], stringColor);
  }
  return image;
}
function drawLine(image, [x0, y0], [x1, y1], color) {
  const steps = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0));
  for (let i = 0; i <= steps; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / steps);
    const y = Math.round(y0 + (y1 - y0) * i / steps);
    if (!isOpaque(image, x, y)) setPixel(image, x, y, color);
  }
}
module.exports = { SPRITES, BOWS, buildSprite, buildBubble, buildBow };

if (require.main === module) {
  for (const sprite of SPRITES) writePng(path.join(IMAGES, sprite.name + '.png'), buildSprite(sprite));
  writePng(path.join(IMAGES, 'bubble.png'), buildBubble());
  for (const name of BOWS) writePng(path.join(IMAGES, name + '.png'), buildBow(name));
}

// Render every sprite of js/config.js from its vector drawing, then update the collision silhouettes.
// Each PNG is a strip of animation frames, side by side and in as many rows as SHEET_WIDTH asks for, with one image pixel per canvas pixel.
// Needs Chrome or Edge; set BROWSER to its path if it is not found.
// Usage: node scripts/build-sprites.js [names of the sprites to render; all of them if none]
const { execFile } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { promisify } = require('util');
const { DRAWINGS, paletteOf } = require('./art/drawings.js');
const { readConfig, writeSilhouettes } = require('./build-silhouettes.js');
const { readPng, writePng } = require('./png.js');

// Drawings are rendered this many times larger, then each block becomes one pixel.
const SAMPLES = 8;
const IMAGES = path.join(__dirname, '../images');
const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
];

// The frames are laid out in rows, on pages small enough for the browser to draw whole.
const PAGE_WIDTH = 1600;
const PAGE_HEIGHT = 500;
// Pages drawn at the same time.
const BROWSERS_AT_ONCE = 3;
// parts are frames of a sprite, from one to another.
function buildPage(parts) {
  let y = 0;
  let art = '';
  const placed = parts.map(({ name, from, to }) => {
    const { w, h, frames } = SPRITES[name];
    const columns = Math.floor(PAGE_WIDTH / w);
    const cells = Array.from({ length: to - from }, (_, i) => ({ frame: from + i, x: i % columns * w, y: y + Math.floor(i / columns) * h }));
    for (const { frame, x, y: top } of cells) {
      art += `<svg x="${x}" y="${top}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DRAWINGS[name](frame / frames, frame, frames)}</svg>`;
    }
    y = cells[cells.length - 1].y + h;
    return { name, cells };
  });
  const size = { width: PAGE_WIDTH * SAMPLES, height: y * SAMPLES };
  const html = `<!DOCTYPE html><style>*{margin:0}svg{display:block}body{overflow:hidden}</style><svg shape-rendering="crispEdges" width="${size.width}" height="${size.height}" viewBox="0 0 ${PAGE_WIDTH} ${y}">${art}</svg>`;
  return { placed, size, html };
}
// As many frames on each page as fit, and at least one row.
function splitPages(names) {
  const pages = [];
  let left = 0;
  for (const name of names) {
    const { w, h, frames } = SPRITES[name];
    const columns = Math.floor(PAGE_WIDTH / w);
    for (let from = 0; from < frames;) {
      if (h > left) {
        pages.push([]);
        left = PAGE_HEIGHT;
      }
      const rows = Math.min(Math.ceil((frames - from) / columns), Math.max(1, Math.floor(left / h)));
      const to = Math.min(frames, from + rows * columns);
      pages[pages.length - 1].push({ name, from, to });
      left -= rows * h;
      from = to;
    }
  }
  return pages;
}
async function screenshot(html, { width, height }) {
  const browser = BROWSERS.find(file => file && fs.existsSync(file));
  if (!browser) throw new Error('Chrome or Edge not found. Set BROWSER to its path.');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bow-sprites-'));
  try {
    const page = path.join(folder, 'page.html');
    const output = path.join(folder, 'page.png');
    fs.writeFileSync(page, html);
    await promisify(execFile)(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000',
      '--user-data-dir=' + path.join(folder, 'profile'), `--window-size=${width},${height}`, '--screenshot=' + output, pathToFileURL(page).href,
    ], { timeout: 60000 });
    return readPng(output);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
function rgb(hex) {
  return [1, 3, 5].map(at => parseInt(hex.slice(at, at + 2), 16));
}
// The colors a sprite may use, how to find the nearest one, and which are its outlines.
function buildColors(name) {
  const colors = paletteOf(name).map(rgb);
  return { colors, outlines: colors.filter(color => color.every(value => value < 40)), nearest: new Map() };
}
function nearestColor({ colors, nearest }, r, g, b) {
  const id = r << 16 | g << 8 | b;
  if (!nearest.has(id)) {
    const gap = color => (color[0] - r) ** 2 + (color[1] - g) ** 2 + (color[2] - b) ** 2;
    nearest.set(id, colors.reduce((best, color) => (gap(color) < gap(best) ? color : best)));
  }
  return nearest.get(id);
}
// The most common color of each block wins, but outlines need less to survive.
function pixelColor(image, set, left, top) {
  const counts = new Map(set.colors.map(color => [color, 0]));
  let solid = 0;
  for (let y = top; y < top + SAMPLES; y++) {
    for (let at = (y * image.width + left) * 4; at < (y * image.width + left + SAMPLES) * 4; at += 4) {
      if (image.data[at + 3] < 128) continue;
      solid++;
      const color = nearestColor(set, image.data[at], image.data[at + 1], image.data[at + 2]);
      counts.set(color, counts.get(color) + 1);
    }
  }
  if (solid * 2 < SAMPLES ** 2) return null;
  return set.outlines.find(color => counts.get(color) >= 0.45 * SAMPLES ** 2) ??
    set.colors.reduce((best, color) => (counts.get(color) > counts.get(best) ? color : best));
}
// The picture of a sprite, filled as its pages are drawn.
function createSheet(name) {
  const { w, h, frames } = SPRITES[name];
  const columns = Math.min(frames, Math.floor(SHEET_WIDTH / w));
  const [width, height] = [w * columns, h * Math.ceil(frames / columns)];
  return { name, w, h, columns, width, height, left: frames, set: buildColors(name), data: Buffer.alloc(width * height * 4) };
}
function fillSheet(sheet, image, cells) {
  const { name, w, h, columns, width, set, data } = sheet;
  for (const cell of cells) {
    let drawn = false;
    const [left, top] = [cell.frame % columns * w, Math.floor(cell.frame / columns) * h];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const color = pixelColor(image, set, (cell.x + x) * SAMPLES, (cell.y + y) * SAMPLES);
        if (!color) continue;
        drawn = true;
        data.set([...color, 255], ((top + y) * width + left + x) * 4);
      }
    }
    if (!drawn) throw new Error(`The browser left frame ${cell.frame} of ${name} empty. Run it again.`);
  }
  sheet.left -= cells.length;
  if (!sheet.left) writePng(path.join(IMAGES, name + '.png'), sheet);
}

const { SPRITES, SHEET_WIDTH } = readConfig();
const names = process.argv.slice(2);
const unknown = names.filter(name => !SPRITES[name]);
if (unknown.length) throw new Error('Not in SPRITES: ' + unknown.join(', '));
const wanted = names.length ? names : Object.keys(SPRITES);
const sheets = new Map(wanted.map(name => [name, createSheet(name)]));
async function renderPage(page) {
  const { placed, size, html } = buildPage(page);
  const image = await screenshot(html, size);
  if (image.width < size.width || image.height < size.height) throw new Error(`Screenshot too small: ${image.width}x${image.height}`);
  for (const { name, cells } of placed) fillSheet(sheets.get(name), image, cells);
}
async function build() {
  const pages = splitPages(wanted);
  await Promise.all(Array.from({ length: BROWSERS_AT_ONCE }, async () => {
    while (pages.length) await renderPage(pages.shift());
  }));
  writeSilhouettes();
}
build().catch(error => {
  console.error(error);
  process.exitCode = 1;
});

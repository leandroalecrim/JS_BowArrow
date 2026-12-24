// Render every sprite of js/config.js from its vector drawing, then update the collision silhouettes.
// Each PNG is a strip of animation frames, side by side, at SPRITE_SCALE times the canvas size.
// Needs Chrome or Edge; set BROWSER to its path if it is not found.
// Usage: node scripts/build-sprites.js
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');
const { pathToFileURL } = require('url');
const { DRAWINGS, defs } = require('./art/drawings.js');
const { readConfig, writeSilhouettes } = require('./build-silhouettes.js');
const { readPng, writePng } = require('./png.js');

const IMAGES = path.join(__dirname, '../images');
const BROWSERS = [
  process.env.BROWSER,
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/usr/bin/google-chrome', '/usr/bin/chromium',
];

// All strips are stacked on one page, so the browser runs only once.
function buildPage(sprites, scale) {
  let y = 0;
  const strips = Object.entries(sprites).map(([name, { w, h, frames }]) => {
    const art = Array.from({ length: frames }, (_, i) =>
      `<svg x="${i * w}" y="${y}" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${DRAWINGS[name](i / frames, i, frames)}</svg>`).join('');
    const strip = { name, y: y * scale, width: frames * w * scale, height: h * scale, art };
    y += h;
    return strip;
  });
  const size = { width: Math.max(...strips.map(strip => strip.width)), height: y * scale };
  const html = `<!DOCTYPE html><style>*{margin:0}svg{display:block}body{overflow:hidden}</style><svg width="${size.width}" height="${size.height}" viewBox="0 0 ${size.width / scale} ${y}"><defs>${defs}</defs>${strips.map(strip => strip.art).join('')}</svg>`;
  return { strips, size, html };
}
function screenshot(html, { width, height }) {
  const browser = BROWSERS.find(file => file && fs.existsSync(file));
  if (!browser) throw new Error('Chrome or Edge not found. Set BROWSER to its path.');
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'bow-sprites-'));
  try {
    const page = path.join(folder, 'page.html');
    const output = path.join(folder, 'page.png');
    fs.writeFileSync(page, html);
    execFileSync(browser, [
      '--headless=new', '--disable-gpu', '--hide-scrollbars', '--force-device-scale-factor=1', '--default-background-color=00000000',
      '--user-data-dir=' + path.join(folder, 'profile'), `--window-size=${width},${height}`, '--screenshot=' + output, pathToFileURL(page).href,
    ], { stdio: 'ignore', timeout: 60000 });
    return readPng(output);
  } finally {
    fs.rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
}
function crop(image, { y, width, height }) {
  const data = Buffer.alloc(width * height * 4);
  for (let row = 0; row < height; row++) image.data.copy(data, row * width * 4, (y + row) * image.width * 4, ((y + row) * image.width + width) * 4);
  return { width, height, data };
}

const { SPRITES, SPRITE_SCALE } = readConfig();
const { strips, size, html } = buildPage(SPRITES, SPRITE_SCALE);
const image = screenshot(html, size);
if (image.width < size.width || image.height < size.height) throw new Error(`Screenshot too small: ${image.width}x${image.height}`);
for (const strip of strips) writePng(path.join(IMAGES, strip.name + '.png'), crop(image, strip));
writeSilhouettes();

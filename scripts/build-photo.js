// Render the pictures of the levels with look: 'photo' (js/photo.js) from their 3D models in scripts/photo/.
// Each file is a strip of frames, side by side, with two image pixels per canvas pixel.
// Needs Chrome or Edge, with WebGL; set BROWSER to its path if it is not found.
// Usage: node scripts/build-photo.js [names to render; all of them if none]
const fs = require('fs');
const path = require('path');
const { renderStrips } = require('./photo/render.js');
const { readPng, writePng } = require('./png.js');
const { writeSilhouettes } = require('./build-silhouettes.js');

const IMAGES = path.join(__dirname, '../images/photo');
const TAU = Math.PI * 2;
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((value, i) => value + (b[i] - value) * t);
const loop = count => Array.from({ length: count }, (_, i) => ({ uTime: i / count }));
const once = count => Array.from({ length: count }, (_, i) => ({ uTime: i / (count - 1) }));

// The poses of scripts/art/drawings.js, as hand and elbow of the arm that draws.
const ANCHOR = [55, 44.5, 31, 41];
const QUIVER = [31, 58, 29, 45];
const STRING = [77, 43.5, 50, 50];
const DRAWN = [54, 43.5, 28, 41];
function pose({ arm = ANCHOR, string = 80.5, arrow = -1, loose = 0, breath = 0 }) {
  const wave = offset => Math.sin((breath + offset) * TAU);
  return { uArm: arm, uBow: [string, arrow, loose, 0.7 * wave(0)], uWind: [2 * wave(0.45), 1.3 * wave(0.7)] };
}
function draws(t) {
  if (t < 0.2) return pose({ arm: mix(ANCHOR, QUIVER, ease(t / 0.2)) });
  if (t < 0.5) {
    const arm = mix(QUIVER, STRING, ease((t - 0.2) / 0.3));
    return pose({ arm, arrow: Math.min(80, arm[0] + 3) });
  }
  const arm = mix(STRING, DRAWN, ease((t - 0.5) / 0.5));
  return pose({ arm, string: arm[0] + 3, arrow: arm[0] + 3 });
}
const releases = t => pose({ arm: mix([51, 45, 26, 40], ANCHOR, ease(t)), string: 80.5 + 4.5 * Math.cos(t * TAU * 2) * (1 - t) ** 1.6, loose: t < 0.4 ? 1 : 0 });
const ARCHER = {
  archer_draw: Array.from({ length: 24 }, (_, i) => draws(i / 23)),
  archer_release: Array.from({ length: 16 }, (_, i) => releases(i / 16)),
  archer_empty: Array.from({ length: 16 }, (_, i) => pose({ breath: i / 16 })),
};
const edran = (frames, uNamed) => ({ parts: ['shapes.glsl', 'edran.glsl', 'common.glsl', 'edran-shade.glsl'], width: 132, height: 112, sharpen: 0.6, quality: 0.88, frames: frames.map(frame => ({ ...frame, uNamed })) });
const king = (options) => ({ parts: ['shapes.glsl', 'king.glsl', 'common.glsl', 'king-shade.glsl'], width: 150, ...options });
const prop = (PART, width, height, options = {}) => ({ parts: ['shapes.glsl', 'props.glsl', 'common.glsl', 'props-shade.glsl'], defines: { PART }, width, height, over: 3, frames: [{ uPower: 0.62 }], ...options });
const light = (PART, width, height, frames, options = {}) => ({ parts: ['shapes.glsl', 'lights.glsl'], defines: { PART }, width, height, frames, ...options });
const PICTURES = {
  throne: { parts: ['shapes.glsl', 'hall.glsl', 'common.glsl', 'hall-shade.glsl'], width: 800, height: 600, over: 1, frames: [{ uPower: 0.62 }], quality: 0.8 },
  // The mask is what stops arrows, at one pixel per canvas pixel.
  king: king({ height: 250, frames: loop(16).map(frame => ({ ...frame, uPower: 1.05, uTop: 0 })), mask: 'king-mask' }),
  king_skirt: king({ height: 316, frames: [{ uTime: 0, uPower: 1.05, uTop: 250 }] }),
  ...Object.fromEntries(Object.entries(ARCHER).flatMap(([name, frames]) => [[name, edran(frames, 0)], [name + '_named', edran(frames, 1)]])),
  arrow: prop(1, 50, 5, { frames: [{ uPower: 1.1 }] }),
  lift_cloth: prop(2, 96, 26),
  chain: prop(3, 8, 24),
  pulley_iron: prop(4, 40, 37, { frames: loop(8).map(frame => ({ ...frame, uPower: 0.62 })) }),
  weight_coffin: prop(5, 24, 34),
  glob: prop(6, 16, 16, { frames: loop(12).map(frame => ({ ...frame, uPower: 0.8 })) }),
  crown_flame: light(1, 16, 26, loop(16)),
  crown_flame_pop: light(2, 16, 26, once(14)),
  soul: light(3, 24, 32, loop(16)),
  glow: light(4, 120, 120, [{}]),
  // The HUD (css/style.css)
  hud_arrow: prop(7, 24, 24, { scale: 4, frames: [{ uPower: 1 }] }),
  hud_feather: prop(8, 24, 24, { scale: 4, frames: [{ uPower: 1.6 }] }),
  hud_time: prop(9, 24, 24, { scale: 4 }),
  hud_plate: prop(10, 36, 36, { scale: 4, frames: [{ uPower: 0.36 }] }),
  hud_stone: prop(11, 800, 52, { over: 2, frames: [{ uPower: 0.2 }], quality: 0.75 }),
  hud_taper: prop(12, 400, 5),
};

// Center and top of the wax of each candle, as in kingArt (scripts/art/drawings.js). The stub above it belongs to the flame,
// so an arrow for a flame of the crown is not stopped by the candle before it.
const CANDLES = [[24, 47], [41, 36], [58, 29], [75, 25], [92, 29], [109, 36], [126, 47]];
const waxTop = x => CANDLES.reduce((best, candle) => (Math.abs(candle[0] - x) < Math.abs(best[0] - x) ? candle : best))[1];
// Only which pixels are solid.
function writeMask(file, picture) {
  fs.writeFileSync(file, picture);
  const { width, height, data } = readPng(file);
  for (let at = 0; at < data.length; at += 4) {
    const [x, y] = [at / 4 % width % 150, Math.floor(at / 4 / width)];
    data.set([0, 0, 0, data[at + 3] > 127 && y >= waxTop(x) ? 255 : 0], at);
  }
  writePng(file, { width, height, data });
}

if (require.main === module) {
  const names = process.argv.slice(2);
  const unknown = names.filter(name => !PICTURES[name]);
  if (unknown.length) throw new Error('No such picture: ' + unknown.join(', '));
  fs.mkdirSync(IMAGES, { recursive: true });
  for (const name of names.length ? names : Object.keys(PICTURES)) {
    const { mask, quality = 0.86, ...options } = PICTURES[name];
    const strips = [{ type: 'image/webp', quality }];
    if (mask) strips.push({ at: 1 });
    const [picture, solid] = renderStrips({ ...options, strips });
    fs.writeFileSync(path.join(IMAGES, name + '.webp'), picture);
    if (solid) writeMask(path.join(__dirname, 'photo', mask + '.png'), solid);
    console.log(name, Math.ceil(picture.length / 1024) + ' KB');
  }
  if (names.length === 0 || names.some(name => PICTURES[name].mask)) writeSilhouettes();
}
module.exports = { PICTURES };

// Three finishes of the same model: today's pixel art, a middle one, and close to a photo.
const fs = require('fs'), path = require('path');
const { shader } = require('./render.js');
const { readPng, writePng } = require('../png.js');
const OUT = path.join(__dirname, 'out');
const KING = ['king.glsl', 'king-map.glsl', 'common.glsl', 'king-shade.glsl'], HALL = ['king.glsl', 'hall.glsl', 'common.glsl', 'hall-shade.glsl'];
const H = 566, file = name => path.join(OUT, name + '.png');
function render(name, parts, options) {
  fs.writeFileSync(file(name), shader({ parts, defines: '#define JAW .16', ...options }));
  return readPng(file(name));
}
// Averages blocks of f pixels. Alpha is all or nothing at the end.
function shrink({ width, height, data }, f) {
  const w = width / f, h = height / f, out = new Float32Array(w * h * 4);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    let a = 0; const c = [0, 0, 0];
    for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const at = ((y * f + j) * width + x * f + i) * 4; if (data[at + 3] > 127) { a++; for (let k = 0; k < 3; k++) c[k] += data[at + k]; } }
    const at = (y * w + x) * 4; for (let k = 0; k < 3; k++) out[at + k] = a ? c[k] / a : 0; out[at + 3] = a / f / f >= 0.5 ? 255 : 0;
  }
  return { width: w, height: h, data: out };
}
const gap = (a, b) => 2 * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + 3 * (a[2] - b[2]) ** 2;
const nearest = (c, set) => set.reduce((best, x) => (gap(x, c) < gap(best, c) ? x : best));
function palette({ data }, count) {
  const all = []; for (let i = 0; i < data.length; i += 4 * 5) if (data[i + 3]) all.push([data[i], data[i + 1], data[i + 2]]);
  // Starts far apart, so small bright things keep a color of their own
  const set = [all[0]]; const far = all.map(c => gap(c, set[0]));
  while (set.length < count) { let at = 0; far.forEach((d, i) => { if (d > far[at]) at = i; }); set.push(all[at]); all.forEach((c, i) => { far[i] = Math.min(far[i], gap(c, all[at])); }); }
  for (let turn = 0; turn < 8; turn++) {
    const sums = set.map(() => [0, 0, 0, 0]);
    for (const c of all) { let b = 0; for (let i = 1; i < set.length; i++) if (gap(set[i], c) < gap(set[b], c)) b = i; const s = sums[b]; s[0] += c[0]; s[1] += c[1]; s[2] += c[2]; s[3]++; }
    sums.forEach((s, i) => { if (s[3]) set[i] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]].map(Math.round); });
  }
  return set;
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const solid = (img, x, y) => x >= 0 && y >= 0 && x < img.width && y < img.height && img.data[(y * img.width + x) * 4 + 3] > 0;
function middle(img, { colors, dither, ink }) {
  const { width, height, data } = img, set = palette(img, colors), out = Buffer.alloc(width * height * 4);
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const at = (y * width + x) * 4; if (!data[at + 3]) continue;
    // A touch of sharpening, so the drawing survives at this size
    const c = [0, 1, 2].map(k => { let s = 0, n = 0; for (const [i, j] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (solid(img, x + i, y + j)) { s += data[((y + j) * width + x + i) * 4 + k]; n++; } return data[at + k] + (n ? 0.45 * (data[at + k] - s / n) : 0) + (BAYER[y % 4 * 4 + x % 4] / 15 - 0.5) * dither; });
    const edge = ink && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => !solid(img, x + i, y + j) && y + j < height && x + i >= 0 && x + i < width);
    out.set([...(edge ? [26, 18, 26] : nearest(c, set)), 255], at);
  }
  return { width, height, data: out };
}
const hex = list => list.map(c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)));
const BONE = hex(['#5d4c42', '#9a8b78', '#d8cbae', '#f8f1dc']), WAX = hex(['#7a5c3e', '#a88a62', '#dcc394', '#f8ebc8']);
const TONES = { 1: BONE, 2: WAX, 3: hex(['#5f3524', '#935632', '#e3a53a', '#ffe08a']), 4: hex(['#2c1a2c', '#4a2438', '#75344a', '#a9566a']), 5: hex(['#f7a834', '#f7a834', '#ffe795', '#ffe795']), 6: hex(['#1a1626', '#1a1626', '#1a1626', '#1a1626']), 7: hex(['#7fa6c4', '#b9dcea', '#b9dcea', '#f0fbff']) };
const LIMITS = { 1: [52, 98, 158], 2: [70, 122, 178], 3: [60, 100, 160], 4: [12, 27, 42], 5: [0, 0, 150], 6: [0, 0, 0], 7: [60, 110, 170] };
// Flat tones and ink lines, from the material and the shape of each pixel
function today(beauty, info, f) {
  const small = shrink(beauty, f), { width, height, data } = small, out = Buffer.alloc(width * height * 4), ids = [], depth = [], light = [];
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const votes = {}; let z = 0, n = 0;
    for (let j = 0; j < f; j++) for (let i = 0; i < f; i++) { const at = ((y * f + j) * info.width + x * f + i) * 4; if (!info.data[at + 3]) continue; const id = Math.round(info.data[at] / 255 * 8); votes[id] = (votes[id] || 0) + (id === 5 || id === 7 ? 2 : 1); z += info.data[at + 2]; n++; }
    const at = (y * width + x) * 4;
    ids.push(data[at + 3] ? +Object.keys(votes).reduce((a, b) => (votes[b] > votes[a] ? b : a)) : 0); depth.push(n ? z / n : 0); light.push(0.3 * data[at] + 0.59 * data[at + 1] + 0.11 * data[at + 2]);
  }
  for (let y = 0; y < height; y++) for (let x = 0; x < width; x++) {
    const i = y * width + x, id = ids[i]; if (!id) continue;
    let sum = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const k = (y + b) * width + x + a; if (x + a >= 0 && x + a < width && ids[k] === id) { sum += light[k]; n++; } }
    const l = sum / n / (id < 4 ? 1 - 0.4 * Math.min(1, Math.max(0, (y - 150) / 300)) : 1);
    let ink = false; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { if (x + a < 0 || x + a >= width || y + b < 0 || y + b >= height) continue; const k = (y + b) * width + x + a; if (!ids[k] || depth[k] < depth[i] - 5.5) ink = true; }
    const tone = LIMITS[id].filter(v => l > v).length;
    out.set([...(ink || (id === 1 && l < 24) ? [26, 22, 38] : TONES[id][tone]), 255], i * 4);
  }
  return { width, height, data: out };
}
// Teardrop of light, one strip of frames. f pixels per canvas pixel.
function flames(f, steps) {
  const w = 22, h = 30, frames = 8, out = Buffer.alloc(w * h * f * f * frames * 4);
  for (let k = 0; k < frames; k++) for (let y = 0; y < h * f; y++) for (let x = 0; x < w * f; x++) {
    const t = k / frames * Math.PI * 2, v = (h - 5 - (y + 0.5) / f) / (20 + 1.6 * Math.sin(t)), u = (x + 0.5) / f - w / 2 - Math.max(0, v) ** 2 * 2.4 * Math.sin(t + v * 2);
    if (v < 0 || v > 1) continue;
    let d = Math.abs(u) / (5.2 * Math.sqrt(v / 0.28) * (v < 0.28 ? 1 : ((1 - v) / 0.72) ** 0.85 / Math.sqrt(v / 0.28)) + 0.01);
    if (d > 1) continue;
    let heat = (1 - d * d) * (0.55 + 0.75 * (1 - v)) * Math.min(1, 0.35 + v * 3); if (steps) heat = Math.round(heat * steps) / steps;
    const c = heat > 0.8 ? [255, 246, 190] : [255, 70 + 200 * heat, 10 + 110 * heat];
    out.set([...c.map(n => Math.max(0, Math.min(255, Math.round(n)))), steps ? 255 : Math.round(255 * Math.min(1, heat * 2.6))], (y * w * f * frames + k * w * f + x) * 4);
  }
  return { width: w * f * frames, height: h * f, data: out };
}
module.exports = { render, shrink, middle, today, flames, KING, HALL, H, file };
if (require.main === module) {
  const step = process.argv[2];
  if (step === 'render') {
    render('king4', KING, { width: 150, height: H, scale: 4, power: 1.05 }); render('info4', KING, { width: 150, height: H, scale: 4, mode: 1 });
    render('hall2', HALL, { width: 800, height: 600, scale: 2, power: 0.62 });
  }
  const king = readPng(file('king4')), hall = readPng(file('hall2'));
  writePng(file('king_a'), today(king, readPng(file('info4')), 4));
  writePng(file('king_b'), middle(shrink(king, 4), { colors: 40, dither: 14, ink: true }));
  writePng(file('hall_b'), middle(shrink(hall, 2), { colors: 32, dither: 9, ink: false }));
  writePng(file('flame_b'), flames(1, 5)); writePng(file('flame_c'), flames(4, 0));
}

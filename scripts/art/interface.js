// Drawings of the menus and the HUD: iron, stone and tallow, lit from the upper left like the sprites.
// build-interface.js turns them into images/interface/. Every drawing is shown at twice its size or at its own size.
const { randomizer } = require('./backgrounds.js');

const INK = '#0d0f1a';
const IRON = { shine: '#8791b0', light: '#5d6786', mid: '#3f4762', dark: '#2a3047', deep: '#1a1e30' };
const WAX = { shine: '#fff6da', light: '#f1e0b2', mid: '#dcc28c', dark: '#b08f5c', deep: '#7d6040' };
const EMBER = { shine: '#ffe1a0', light: '#ffbe5c', mid: '#c98238', dark: '#7d4a2a', deep: '#3a2526' };

// A picture starts empty; a color is '#rrggbb' or '#rrggbbaa'.
function picture(width, height) {
  const pixels = Array(width * height).fill(null);
  const inside = (x, y) => x >= 0 && y >= 0 && x < width && y < height;
  return {
    width, height, pixels,
    get: (x, y) => (inside(x, y) ? pixels[y * width + x] : null),
    set(x, y, color) { if (inside(x, y)) pixels[y * width + x] = color; },
    fill(x, y, w, h, color) { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) this.set(i, j, color); },
  };
}
// Rows of characters, each standing for a color.
function fromRows(rows, colors) {
  const art = picture(rows[0].length, rows.length);
  rows.forEach((row, y) => [...row].forEach((key, x) => { if (colors[key]) art.set(x, y, colors[key]); }));
  return art;
}

// The name of the game, written with a broad pen held at a slant: each letter is a list of pen strokes.
// x grows to the right from the letter's left edge; y is 0 at the baseline and negative above it.
const minim = (x, top = -24) => [[x - 2.4, top + 1], [x, top + 3.6], [x, -4], [x + 2.8, -1.4]];
const LETTERS = {
  T: { width: 25, strokes: [[[1.5, -31.5], [6, -36.5], [13, -33.5], [22, -36.5]], [[2.6, -32], [2.6, -26]], [[21.8, -36], [21.8, -29.5]], [[12, -33], [12, -4.5]], [[7, -1.6], [11, -4], [15.5, -1.4], [18.5, -4]]] },
  K: { width: 24, strokes: [[[1.4, -37], [4, -34], [4, -4], [6.8, -1.4]], [[6, -19], [13, -27], [13.5, -33], [18, -36.5]], [[8, -21], [14, -17], [15.5, -5], [20, -1.4]]] },
  h: { width: 18, strokes: [minim(3, -38), [[4.5, -19], [9, -22.8]], [[9, -23], [13, -19.5], [13, -4], [15.8, -1.4]]] },
  e: { width: 16, strokes: [[[3, -20], [3, -4.5], [7, -1.2], [11.5, -4.6]], [[3, -20], [8, -23.2], [11.5, -19.5], [11, -15], [4, -10]]] },
  a: { width: 18, strokes: [[[3, -19.5], [7.5, -23.2], [12.5, -19.5], [12.5, -4], [15.3, -1.4]], [[12, -14], [4, -10], [3.4, -4.6], [7, -1.4], [12, -5]]] },
  l: { width: 9, strokes: [minim(3, -38)] },
  o: { width: 18, strokes: [[[3, -20], [3, -4.6], [7.4, -1.2], [12.6, -5]], [[3, -20], [8, -23.4], [12.6, -20], [12.6, -5]]] },
  w: { width: 25, strokes: [[[0.8, -25], [3, -22], [3, -4.6], [6.4, -1.2], [11, -5]], [[9, -25], [11.4, -22], [11.4, -4.6], [14.8, -1.2], [20, -5]], [[17.4, -25], [20, -21.5], [20, -5]]] },
  i: { width: 9, strokes: [minim(3)] },
  n: { width: 18, strokes: [minim(3), [[4.5, -19], [9, -22.8]], [[9, -23], [13, -19.5], [13, -4], [15.8, -1.4]]] },
  G: { width: 25, strokes: [[[19.5, -31.5], [12.5, -36.5], [3.5, -30], [3.5, -6], [11, -1.2], [20, -5]], [[20, -5], [20, -17]], [[13, -17], [20, -19]]] },
  O: { width: 24, strokes: [[[3.5, -30.5], [3.5, -6], [10, -1.2], [19, -6]], [[3.5, -30.5], [10.5, -36.5], [19, -30.5], [19, -6]], [[10.8, -31], [10.8, -9]]] },
  F: { width: 21, strokes: [[[1.5, -31.5], [6, -36.5], [12, -33.5], [19.5, -36.5]], [[7, -34], [7, -4.5], [3, -1.4]], [[7, -4.5], [10.5, -1.4]], [[7, -19], [11, -21.5], [16, -18.5]]] },
  m: { width: 28, strokes: [minim(3), [[4.5, -19], [9, -22.8]], [[9, -23], [13, -19.5], [13, -4], [14.6, -2]], [[14.5, -19], [19, -22.8]], [[19, -23], [23, -19.5], [23, -4], [25.8, -1.4]]] },
  v: { width: 18, strokes: [[[0.8, -25], [3, -22], [3, -4.6], [7.4, -1.2], [12.6, -5]], [[8, -24.5], [12.6, -20], [12.6, -5]]] },
  r: { width: 14, strokes: [minim(3), [[4.5, -19], [8.6, -23], [11.6, -20]]] },
  d: { width: 18, strokes: [[[3, -20], [3, -4.6], [7.4, -1.2], [12.6, -5]], [[3, -20], [7.5, -23]], [[2.5, -36], [8, -32], [12.6, -22], [12.6, -5]]] },
  u: { width: 19, strokes: [minim(3), [[5, -2.4], [8, -1.6], [13, -5]], minim(13)] },
  j: { width: 10, strokes: [[[1.6, -23], [4, -20.4], [4, 3], [0, 8]]] },
  g: { width: 18, strokes: [[[3, -20], [3, -8], [7, -4.6], [12.6, -8.5]], [[3, -20], [8, -23.4], [12.6, -20], [12.6, 3], [8.6, 8], [2, 5.4]]] },
};
const PEN = { dx: 2.5, dy: -1.7, round: 0.75 };
const SAMPLES = 4;
const LOGO = { text: 'The Tallow King', left: 5, baseline: 46, height: 66, space: 9, seed: 77, tones: WAX };
// Game Over in each language, in wax gone cold. Here i and j have their dots: no flame is left to be one.
const COLD = { shine: '#f2efe9', light: '#cfccd0', mid: '#a5a4b3', dark: '#74758b', deep: '#4c4e66' };
const lost = (text, seed) => () => logo({ ...LOGO, text, seed, tones: COLD, dots: true });

function writeLogo({ text, left, baseline, height, space, dots }) {
  let end = left;
  const letters = [...text].map(name => {
    const x = end;
    end += name === ' ' ? space : LETTERS[name].width;
    return { name, x };
  });
  const width = end + left;
  const ink = new Uint8Array(width * height * SAMPLES ** 2);
  const stamp = (x, y) => {
    for (let at = -1; at <= 1; at += 0.1) {
      const [cx, cy, r] = [x + PEN.dx * at, y + PEN.dy * at, PEN.round].map(value => value * SAMPLES);
      for (let j = Math.floor(cy - r); j <= cy + r; j++) {
        for (let i = Math.floor(cx - r); i <= cx + r; i++) {
          if ((i + 0.5 - cx) ** 2 + (j + 0.5 - cy) ** 2 <= r * r) ink[j * width * SAMPLES + i] = 1;
        }
      }
    }
  };
  for (const { name, x } of letters) {
    const dot = dots && 'ij'.includes(name) ? [[[2, -31.5], [4.4, -29]]] : [];
    for (const stroke of [...LETTERS[name]?.strokes ?? [], ...dot]) {
      stroke.slice(1).forEach(([x2, y2], i) => {
        const [x1, y1] = stroke[i];
        const steps = Math.ceil(Math.hypot(x2 - x1, y2 - y1) * 5);
        for (let step = 0; step <= steps; step++) stamp(x + x1 + (x2 - x1) * step / steps, baseline + y1 + (y2 - y1) * step / steps);
      });
    }
  }
  const covered = (x, y) => {
    let count = 0;
    for (let j = 0; j < SAMPLES; j++) for (let i = 0; i < SAMPLES; i++) count += ink[(y * SAMPLES + j) * width * SAMPLES + x * SAMPLES + i];
    return count * 2 >= SAMPLES ** 2;
  };
  const wax = Array.from({ length: width * height }, (_, at) => covered(at % width, Math.floor(at / width)));
  return { width, height, wax, letters };
}
// Tallow runs down from the lowest edge of some letters.
function meltLogo({ width, height, wax, letters }, { baseline, seed }) {
  const random = randomizer(seed);
  for (const { name, x } of letters) {
    if (name === ' ') continue;
    const from = x + 3 + Math.floor(random(0, LETTERS[name].width - 9));
    const thick = random() < 0.45 ? 3 : 2;
    let bottom = height - 1;
    while (bottom > 0 && !wax[bottom * width + from]) bottom--;
    if (bottom < baseline - 8) continue;
    const length = Math.min(Math.floor(random(3, 13)), height - 4 - bottom);
    for (let y = bottom - 2; y <= bottom + length; y++) for (let i = 0; i < thick; i++) wax[y * width + from + i] = true;
    // The drop at the end is wider than the thread it hangs from.
    if (length > 6) for (let y = bottom + length - 2; y < bottom + length; y++) { wax[y * width + from - 1] = true; wax[y * width + from + thick] = true; }
  }
}
function logo(words = LOGO) {
  const { baseline, tones } = words;
  const letters = writeLogo(words);
  meltLogo(letters, words);
  const { width, height, wax } = letters;
  const art = picture(width, height);
  const has = (x, y) => x >= 0 && y >= 0 && x < width && y < height && wax[y * width + x];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      if (!has(x, y)) {
        // An outline all around, and a shadow below and to the right.
        const near = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]].some(([i, j]) => has(x + i, y + j));
        if (near) art.set(x, y, INK);
        else if (has(x - 2, y - 2)) art.set(x, y, INK + 'a0');
        continue;
      }
      const depth = (y - (baseline - 38)) / 46 + ((x + y) % 2 ? 0.05 : -0.05);
      let color = depth < 0.38 ? tones.light : depth < 0.86 ? tones.mid : tones.dark;
      if (!has(x - 1, y) || !has(x, y - 1)) color = depth < 0.86 ? tones.shine : tones.light;
      else if (!has(x + 1, y) || !has(x, y + 1)) color = depth < 0.6 ? tones.dark : tones.deep;
      art.set(x, y, color);
    }
  }
  return art;
}

// Iron border of the panels: corners with a rivet and two thorns, bars that repeat. The middle is empty.
function frame() {
  const size = 48;
  const art = picture(size, size);
  const corner = 16;
  const bar = [INK, IRON.light, IRON.mid, IRON.dark, INK];
  bar.forEach((color, i) => {
    const at = 5 + i;
    art.fill(at, at, size - 2 * at, 1, color);
    art.fill(at, at, 1, size - 2 * at, color);
    art.fill(at, size - 1 - at, size - 2 * at, 1, i === 1 ? IRON.mid : color);
    art.fill(size - 1 - at, at, 1, size - 2 * at, i === 1 ? IRON.mid : color);
  });
  const plate = [
    '...#............',
    '..#s#...........',
    '..#l#...........',
    '#######.........',
    '#s#lllll#.......',
    '.##lmmmml#......',
    '..#lmmmmmml###..',
    '..#lmmsl#mmmml##',
    '..#lmmld#mmddd##',
    '..#lmm##mmd####.',
    '...#lmmmmd#.....',
    '....#lmmd#......',
    '.....#md#.......',
    '.....#md#.......',
    '......##........',
    '................',
  ].map(row => [...row]);
  const colors = { '#': INK, s: IRON.shine, l: IRON.light, m: IRON.mid, d: IRON.dark };
  for (let y = 0; y < corner; y++) {
    for (let x = 0; x < corner; x++) {
      // Mirrored over the diagonal, so both bars leave the plate the same way.
      const key = x >= y ? plate[y][x] : plate[x][y];
      if (!colors[key]) continue;
      for (const [i, j] of [[x, y], [size - 1 - x, y], [x, size - 1 - y], [size - 1 - x, size - 1 - y]]) art.set(i, j, colors[key]);
    }
  }
  return art;
}

// A plate for buttons: its four corners are cut. The wax one melts along its lower edge.
function plate(tones, { width = 24, height = 24, face, rivets = false }) {
  const art = picture(width, height);
  const cut = 3;
  const gap = (x, y) => Math.min(x, width - 1 - x) + Math.min(y, height - 1 - y) - cut;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const d = Math.min(gap(x, y), x, y, width - 1 - x, height - 1 - y);
      if (gap(x, y) < 0) continue;
      const lower = y > height / 2 ? height - 1 - y <= d + 1 : false;
      if (d === 0) art.set(x, y, INK);
      else if (d === 1) art.set(x, y, lower ? tones.dark : tones.light);
      else if (d === 2) art.set(x, y, lower ? tones.deep : tones.mid);
      else art.set(x, y, face);
    }
  }
  if (rivets) for (const x of [5, width - 6]) for (const y of [5, height - 6]) { art.set(x, y, tones.light); art.set(x + 1, y + 1, INK); }
  return art;
}
function waxPlate() {
  const width = 64;
  const body = 24;
  const art = picture(width, body + 7);
  const slab = plate({ ...WAX, light: WAX.shine, mid: WAX.light, deep: WAX.mid }, { width, height: body, face: WAX.mid });
  slab.pixels.forEach((color, at) => { if (color) art.set(at % width, Math.floor(at / width), color); });
  for (const [x, thick, length] of [[10, 3, 4], [17, 2, 2], [27, 4, 6], [36, 2, 3], [45, 3, 5], [52, 2, 2]]) {
    const top = body - 3;
    art.fill(x - 1, body - 1, thick + 2, length, INK);
    art.fill(x, body - 1 + length, thick, 1, INK);
    art.fill(x, top, thick, length + 2, WAX.mid);
    art.fill(x, top, 1, length + 2, WAX.light);
    art.fill(x + thick - 1, top + 1, 1, length + 1, WAX.dark);
  }
  return art;
}

// The stone of the HUD: only shadows and shine, so the color of the level shows through.
function stone() {
  const width = 96;
  const height = 26;
  const art = picture(width, height);
  const random = randomizer(31);
  art.fill(0, 0, width, height, '#07091299');
  for (let row = 0; row < 2; row++) {
    const y = row * 13;
    let x = row ? 17 : 0;
    const joints = [];
    while (x < width) { joints.push(x); x += Math.floor(random(22, 38)); if (width - x < 14) break; }
    art.fill(0, y, width, 1, '#05070fcc');
    art.fill(0, y + 1, width, 1, '#2a304799');
    for (const joint of joints) { art.fill(joint, y, 1, 13, '#05070fcc'); art.fill(joint + 1, y + 1, 1, 12, '#23283d99'); }
  }
  for (let i = 0; i < 46; i++) {
    const [x, y, w] = [random(0, width), random(2, height), random(1, 4)].map(Math.floor);
    if (art.get(x, y) === '#07091299') art.fill(x, y, w, 1, random() < 0.5 ? '#05070fb0' : '#1b203399');
  }
  return art;
}
// The candle that is the clock of a level, lying on its side. It repeats along its length.
function taper() {
  const art = picture(48, 5);
  [WAX.shine, WAX.light, WAX.mid, WAX.mid, WAX.dark].forEach((color, y) => art.fill(0, y, 48, 1, color));
  for (const [x, w] of [[7, 5], [22, 3], [34, 6]]) { art.fill(x, 1, w, 1, WAX.shine); art.fill(x + 1, 3, w, 1, WAX.dark); }
  return art;
}
// A thorn branch, between a title and what comes under it. Mirrored around the middle.
function thorns() {
  const half = 60;
  const art = picture(half * 2 + 1, 13);
  const paint = (x, y, color) => { art.set(half - x, y, color); art.set(half + x, y, color); };
  for (let x = 9; x <= half; x++) {
    const y = 6 + Math.round(Math.sin(x / 6.5) * 1.6 * (1 - x / 90));
    paint(x, y, x > half - 10 ? IRON.mid : IRON.light);
    if (x < half - 12) paint(x, y + 1, IRON.dark);
    if (x % 11 === 4) {
      const up = x % 2 ? -1 : 1;
      paint(x + 1, y + up, IRON.light);
      paint(x + 2, y + 2 * up, IRON.light);
      paint(x + 3, y + 3 * up, IRON.shine);
    }
  }
  // The ember in the middle.
  for (let y = -5; y <= 5; y++) for (let x = 0; x <= 5 - Math.abs(y); x++) paint(x, 6 + y, x === 5 - Math.abs(y) ? INK : x + Math.abs(y) < 2 ? EMBER.shine : x + Math.abs(y) < 4 ? EMBER.light : EMBER.mid);
  return art;
}
function hourglass() {
  return fromRows([
    '.iiiiiiiiii.',
    '.dddddddddd.',
    '..gwwwwwwg..',
    '..gssssssg..',
    '...gssssg...',
    '....gssg....',
    '....gwsg....',
    '...gwswwg...',
    '..gwwsswwg..',
    '..gssssssg..',
    '.iiiiiiiiii.',
    '.dddddddddd.',
  ], { i: '#c9b184', d: '#7d6040', g: '#a6b0d8', w: '#2b3150', s: '#ffbe5c' });
}

const INTERFACE = {
  logo: () => logo(),
  lost_en: lost('Game Over', 12),
  lost_pt: lost('Fim de jogo', 5),
  lost_es: lost('Fin del juego', 9),
  frame,
  thorns,
  stone,
  taper,
  hourglass,
  plate_iron: () => plate({ ...IRON, light: IRON.light }, { face: '#1c2135', rivets: true }),
  plate_lit: () => plate(EMBER, { face: '#33262e', rivets: true }),
  plate_wax: waxPlate,
};

module.exports = { INTERFACE };

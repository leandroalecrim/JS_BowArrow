// Drawings of the scene behind each level: pixel art in few tones, lit from the upper left like the sprites.
// build-backgrounds.js turns them into images. Targets, enemies and arrows cross the whole picture, so a
// scene has no dark outlines, keeps its tones close together and avoids the colors of what flies over it.
const { readConfig } = require('../build-silhouettes.js');

// Scenes that hold targets take their places from the levels, so both always agree.
const { LEVELS } = readConfig();
const levelIn = scene => LEVELS.find(level => level.scene === scene);

const WIDTH = 800;
const HEIGHT = 600;

// Same numbers on every run, so the images only change when a drawing does.
function randomizer(seed) {
  let state = seed;
  return (from = 0, to = 1) => {
    state = (state + 0x6D2B79F5) | 0;
    let t = Math.imul(state ^ state >>> 15, 1 | state);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return from + ((t ^ t >>> 14) >>> 0) / 4294967296 * (to - from);
  };
}
// A smooth line across the screen: f(x) is its height at x.
function ridge(random, base, height, step) {
  const layers = [[step, height], [step / 2.7, height * 0.35], [step / 8, height * 0.1]].map(([size, amount]) => ({
    size, amount, values: Array.from({ length: Math.ceil(WIDTH / size) + 3 }, () => random(-1, 1)),
  }));
  return x => layers.reduce((y, { size, amount, values }) => {
    const at = Math.max(0, x / size);
    const i = Math.floor(at);
    const t = at - i;
    return y + amount * (values[i] + (values[i + 1] - values[i]) * t * t * (3 - 2 * t));
  }, base);
}
// Straight slopes between peaks, for mountains.
function peaks(random, base, height, step) {
  const tops = Array.from({ length: Math.ceil(WIDTH / step) * 2 + 4 }, (_, i) => (i % 2 ? random(0.55, 1) : random(0, 0.25)));
  const rough = ridge(random, 0, 5, 14);
  return x => {
    const at = Math.max(0, x / step * 2);
    const i = Math.floor(at);
    return base - height * (tops[i] + (tops[i + 1] - tops[i]) * (at - i)) + rough(x);
  };
}

// Shapes are { box: [left, top, right, bottom], has(x, y) }.
const disk = (x, y, r, ry = r) => ({ box: [x - r, y - ry, x + r, y + ry], has: (px, py) => ((px - x) / r) ** 2 + ((py - y) / ry) ** 2 <= 1 });
const rect = (x, y, w, h) => ({ box: [x, y, x + w, y + h], has: (px, py) => px >= x && px < x + w && py >= y && py < y + h });
function polygon(...corners) {
  const xs = corners.map(([x]) => x);
  const ys = corners.map(([, y]) => y);
  return {
    box: [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)],
    has(px, py) {
      let inside = false;
      corners.forEach(([x1, y1], i) => {
        const [x2, y2] = corners[(i + 1) % corners.length];
        if (y1 > py !== y2 > py && px < (x2 - x1) * (py - y1) / (y2 - y1) + x1) inside = !inside;
      });
      return inside;
    },
  };
}
function join(...shapes) {
  const side = (i, pick) => pick(...shapes.map(shape => shape.box[i]));
  return { box: [side(0, Math.min), side(1, Math.min), side(2, Math.max), side(3, Math.max)], has: (x, y) => shapes.some(({ box, has }) => x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3] && has(x, y)) };
}
const cut = (shape, hole) => ({ box: shape.box, has: (x, y) => shape.has(x, y) && !hole.has(x, y) });
function line(x1, y1, x2, y2, width, end = width) {
  const length = Math.hypot(x2 - x1, y2 - y1);
  const [nx, ny] = [(y1 - y2) / length / 2, (x2 - x1) / length / 2];
  return polygon([x1 + nx * width, y1 + ny * width], [x2 + nx * end, y2 + ny * end], [x2 - nx * end, y2 - ny * end], [x1 - nx * width, y1 - ny * width]);
}

function createPicture(seed, wide = WIDTH, tall = HEIGHT) {
  const pixels = new Array(wide * tall).fill('#000000');
  const random = randomizer(seed);
  const set = (x, y, color) => { if (x >= 0 && x < wide && y >= 0 && y < tall) pixels[y * wide + x] = color; };
  function each({ box, has }, draw) {
    for (let y = Math.max(0, Math.floor(box[1])); y < Math.min(tall, Math.ceil(box[3]) + 1); y++) {
      for (let x = Math.max(0, Math.floor(box[0])); x < Math.min(wide, Math.ceil(box[2]) + 1); x++) if (has(x + 0.5, y + 0.5)) draw(x, y);
    }
  }
  const picture = {
    pixels, random,
    fill: (shape, color) => each(shape, (x, y) => set(x, y, color)),
    // Shadow, middle tone and light: the light falls on the upper left edge.
    shade(shape, [shadow, middle, light], size = 3) {
      each(shape, (x, y) => {
        const lit = !shape.has(x + 0.5 - size, y + 0.5 - size);
        const dark = !shape.has(x + 0.5 + size, y + 0.5 + size * 1.5);
        set(x, y, lit && !dark ? light : dark ? shadow : middle);
      });
    },
    // Everything under a line, with an optional lighter rim along it.
    below(line, color, rim, size = 3) {
      for (let x = 0; x < wide; x++) {
        const top = Math.round(line(x));
        for (let y = Math.max(0, top); y < tall; y++) set(x, y, rim && y < top + size ? rim : color);
      }
    },
    // The sky, from top to bottom: each tone ends in a soft wavy line.
    sky(tones, bottom, wave = 7) {
      tones.forEach((color, i) => picture.below(i ? ridge(random, bottom * i / tones.length, wave, 120) : () => 0, color));
    },
    cloud(x, y, width, tones) {
      const puffs = Math.max(3, Math.round(width / 26));
      const shapes = Array.from({ length: puffs }, (_, i) => {
        const side = Math.sin((i + 0.5) / puffs * Math.PI);
        const r = width / puffs * (0.45 + 0.5 * side) * random(0.85, 1.15);
        return disk(x + (i + 0.5) / puffs * width, y - r * 0.45, r, r * 0.85);
      });
      const base = { box: [-wide, -tall, 2 * wide, y], has: (px, py) => py < y };
      const all = join(...shapes);
      picture.shade({ box: all.box, has: (px, py) => base.has(px, py) && all.has(px, py) }, tones, 4);
    },
    // Night over everything drawn so far: tones move toward one tint and into a narrow range of light.
    night([r, g, b], amount = 0.72, from = 64, to = 128) {
      const seen = new Map();
      const dim = color => {
        const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
        const light = 0.3 * rgb[0] + 0.59 * rgb[1] + 0.11 * rgb[2];
        const goal = from + Math.max(0, Math.min(1, (light - 78) / 100)) * (to - from);
        const tint = 0.3 * r + 0.59 * g + 0.11 * b;
        return '#' + rgb.map((value, i) => Math.min(255, Math.round((value / light * (1 - amount) + [r, g, b][i] / tint * amount) * goal)).toString(16).padStart(2, '0')).join('');
      };
      pixels.forEach((color, i) => {
        if (!seen.has(color)) seen.set(color, dim(color));
        pixels[i] = seen.get(color);
      });
    },
    moon(x, y, r, halo = ['#4d5977', '#566482', '#64738f']) {
      [2.1, 1.7, 1.33].forEach((grow, i) => picture.fill(disk(x, y, r * grow), halo[i]));
      picture.shade(disk(x, y, r), ['#8d9bb0', '#a3b0c0', '#aebac6'], 4);
      for (const [dx, dy, size] of [[-0.3, -0.25, 0.2], [0.32, 0.27, 0.26], [0.2, -0.45, 0.12]]) picture.fill(disk(x + dx * r, y + dy * r, size * r, size * r * 0.8), '#93a1b4');
    },
    // Blades of grass: short strokes that lean with the wind.
    grass(line, colors, count, height = 7, depth = tall) {
      for (let i = 0; i < count; i++) {
        const x = Math.floor(random(0, wide));
        const y = Math.floor(random(line(x) + 6, Math.min(tall, line(x) + depth)));
        const color = colors[Math.floor(random(0, colors.length))];
        for (const lean of [-1, 0, 1]) {
          const size = Math.round(height * (lean ? 0.6 : 1) * random(0.7, 1.2));
          for (let up = 0; up < size; up++) set(x + lean * 2 + Math.round(lean * up / 3), y - up, color);
        }
      }
    },
    bush(x, y, width, tones, height = width * 0.6) {
      const puffs = Array.from({ length: 7 }, (_, i) => {
        const side = (i + 0.5) / 7 * 2 - 1;
        return disk(x + side * width * 0.36, y - height * (1 - side * side) * random(0.35, 0.7), width * random(0.16, 0.24));
      });
      picture.shade(join(...puffs, disk(x, y - height * 0.3, width * 0.34, height * 0.4)), tones, 3);
    },
    roundTree(x, y, size, crown, trunk) {
      picture.fill(line(x, y, x, y - size * 0.6, size * 0.12, size * 0.08), trunk);
      const puffs = Array.from({ length: 9 }, (_, i) => {
        const angle = i / 9 * Math.PI * 2;
        return disk(x + Math.cos(angle) * size * 0.26, y - size * 0.72 + Math.sin(angle) * size * 0.2, size * random(0.13, 0.19));
      });
      picture.shade(join(...puffs, disk(x, y - size * 0.72, size * 0.28, size * 0.22)), crown, Math.max(2, Math.round(size / 24)));
      for (let i = 0; i < 4; i++) picture.fill(disk(x + random(-0.2, 0.14) * size, y - size * random(0.66, 0.86), size * 0.05, size * 0.025), crown[2]);
    },
    pine(x, y, size, tones) {
      const tiers = Array.from({ length: 5 }, (_, i) => {
        const top = y - size + size * 0.17 * i;
        const half = size * (0.09 + 0.045 * i);
        return polygon([x, top], [x + half, top + size * 0.3], [x + half * 0.4, top + size * 0.26], [x, top + size * 0.31], [x - half * 0.4, top + size * 0.26], [x - half, top + size * 0.3]);
      });
      picture.fill(rect(x - size * 0.03, y - size * 0.1, size * 0.06, size * 0.1), tones[0]);
      picture.shade(join(...tiers), tones, Math.max(2, Math.round(size / 40)));
    },
    // A bare tree: a bent trunk that keeps splitting.
    bareTree(x, y, size, color, lean = 0) {
      const grow = (x1, y1, angle, length, width) => {
        const x2 = x1 + Math.cos(angle) * length;
        const y2 = y1 + Math.sin(angle) * length;
        picture.fill(line(x1, y1, x2, y2, width, width * 0.65), color);
        if (width < 2) return;
        grow(x2, y2, angle - random(0.25, 0.7), length * random(0.6, 0.8), width * 0.62);
        grow(x2, y2, angle + random(0.25, 0.7), length * random(0.6, 0.8), width * 0.62);
      };
      grow(x, y, -Math.PI / 2 + lean, size * 0.36, size * 0.09);
    },
    castle(x, y, size, tones, flag) {
      const u = size / 100;
      const tower = (left, width, height, roof) => {
        const teeth = Array.from({ length: 3 }, (_, i) => rect(x + (left - 2 + i * (width + 4) / 2.6) * u, y - (height + 7) * u, (width + 4) / 4.4 * u, 5 * u));
        picture.shade(join(rect(x + left * u, y - height * u, width * u, height * u + 30), rect(x + (left - 2) * u, y - (height + 3) * u, (width + 4) * u, 6 * u), ...(roof ? [] : teeth)), tones, 3);
        if (roof) {
          const top = y - (height + 3) * u;
          picture.shade(polygon([x + (left - 4) * u, top], [x + (left + width / 2) * u, top - roof * u], [x + (left + width + 4) * u, top]), [flag, flag, tones[2]], 2);
        }
        picture.fill(rect(x + (left + width / 2 - 1.5) * u, y - (height - 12) * u, 3 * u, 8 * u), tones[0]);
      };
      tower(38, 22, 78, 28);
      tower(12, 76, 34, 0);
      tower(4, 15, 56, 0);
      tower(80, 15, 62, 20);
      picture.fill(join(rect(x + 44 * u, y - 14 * u, 12 * u, 44 * u), disk(x + 50 * u, y - 14 * u, 6 * u)), tones[0]);
    },
    // The guide posts of the archer's lift, on the left edge. js/rides.js draws the parts that move.
    liftPosts(tones, brace) {
      if (brace === 'cross') {
        for (let y = 14; y < tall; y += 118) {
          picture.fill(join(line(10, y, 90, y + 110, 5), line(90, y, 10, y + 110, 5)), tones[0]);
          picture.shade(rect(10, y + 110, 80, 7), tones, 2);
        }
      }
      if (brace === 'rungs') for (let y = 30; y < tall; y += 44) picture.shade(rect(10, y, 80, 5), tones, 2);
      for (const x of [6, 85]) {
        picture.shade(rect(x, 0, 9, tall), tones, 2);
        if (brace === 'rails') for (let y = 26; y < tall; y += 62) picture.shade(rect(x - 3, y, 15, 7), tones, 2);
      }
      picture.shade(rect(0, 0, 104, 9), tones, 2);
    },
    // A branch that comes in from the left, high enough to hold the archer's vine.
    bough(tones) {
      picture.shade(join(polygon([0, 0], [0, 26], [44, 17], [96, 12], [150, 2], [150, 0]), line(60, 10, 104, 34, 6, 2), line(20, 18, 34, 44, 5, 1.5), line(112, 6, 168, 14, 5, 1.5)), tones, 3);
    },
    // The way that the archer walks on open ground, from the bottom up to top: its edge, its earth and its ruts, and pebbles.
    trail(top, [edge, earth, rut], pebbles) {
      const middle = y => 46 + 4 * Math.sin(y / 70) + 2 * Math.sin(y / 23);
      const half = y => 30 + 12 * y / tall;
      const strip = grow => ({ box: [0, top, 110, tall], has: (x, y) => Math.abs(x - middle(y)) < half(y) + grow + 1.6 * Math.sin(y / 11) + 0.9 * Math.sin(y / 4.3) });
      picture.fill(strip(4), edge);
      picture.fill(strip(0), earth);
      for (const side of [-0.45, 0.4]) picture.fill({ box: [0, top + 2, 110, tall], has: (x, y) => Math.abs(x - middle(y) - side * half(y)) < 3 + Math.sin(y / 9) }, rut);
      for (let i = 0; i < 70; i++) {
        const y = random(top + 8, tall);
        picture.fill(disk(middle(y) + random(-0.9, 0.9) * half(y), y, random(1.5, 4), 1.4), pebbles[i % 2]);
      }
    },
    windmill(x, y, size, tones, turn) {
      const top = y - size;
      picture.shade(polygon([x - size * 0.11, top], [x + size * 0.11, top], [x + size * 0.17, y + 60], [x - size * 0.17, y + 60]), tones, 3);
      picture.shade(polygon([x - size * 0.14, top + 2], [x, top - size * 0.16], [x + size * 0.14, top + 2]), [tones[0], tones[0], tones[1]], 2);
      picture.fill(rect(x - size * 0.03, y - size * 0.55, size * 0.06, size * 0.1), tones[0]);
      for (let i = 0; i < 4; i++) {
        const angle = turn + i * Math.PI / 2;
        const at = (along, side) => [x + Math.cos(angle) * along * size - Math.sin(angle) * side * size, top + Math.sin(angle) * along * size + Math.cos(angle) * side * size];
        picture.fill(polygon(at(0.14, 0), at(0.62, 0), at(0.62, 0.11), at(0.14, 0.11)), tones[2]);
        for (let bar = 0; bar < 5; bar++) picture.fill(line(...at(0.2 + bar * 0.1, 0), ...at(0.2 + bar * 0.1, 0.11), 1.5), tones[1]);
        picture.fill(line(x, top, ...at(0.64, 0), Math.max(2, size * 0.025)), tones[0]);
      }
      picture.fill(disk(x, top, size * 0.04), tones[0]);
    },
  };
  return picture;
}

// A hillside cemetery under the moon. Its terraces hold the graves of level 1: [left end, height of the ground].
const TERRACES = [[528, 150], [418, 285], [312, 420], [262, 560]];
function graveyard(p) {
  p.sky(['#3f4865', '#454f6d', '#4a5674', '#53607d', '#5d6b87'], 470);
  for (const [r, color] of [[92, '#4d5977'], [74, '#566482'], [58, '#64738f']]) p.fill(disk(236, 128, r), color);
  p.shade(disk(236, 128, 44), ['#93a1b4', '#a8b5c3', '#b0bbc6'], 5);
  for (const [x, y, r] of [[222, 116, 9], [250, 140, 12], [246, 108, 5], [218, 146, 6]]) p.fill(disk(x, y, r, r * 0.8), '#97a5b7');
  for (const [x, y, w] of [[120, 172, 150], [250, 78, 170], [560, 62, 190]]) p.cloud(x, y, w, ['#4c5876', '#586683', '#66748f']);
  p.below(ridge(p.random, 372, 30, 160), '#485573', '#52607d');
  // The chapel, roofless, with one arch still standing
  const chapel = ['#3f4a67', '#475371', '#56637f'];
  p.shade(join(rect(330, 268, 34, 130), polygon([326, 270], [347, 206], [368, 270]), polygon([364, 318], [392, 306], [408, 330], [430, 322], [430, 400], [364, 400])), chapel, 3);
  p.fill(join(rect(342, 292, 10, 22), disk(347, 292, 5, 8)), '#5d6b87');
  p.fill(join(rect(384, 350, 14, 50), disk(391, 350, 7, 11)), '#5d6b87');
  p.fill(join(rect(345, 190, 3, 20), rect(340, 195, 13, 3)), chapel[1]);
  p.below(ridge(p.random, 410, 18, 190), '#434f6a', '#4d5a75');
  for (const [x, y, size, lean] of [[214, 440, 150, 0.12], [292, 412, 90, -0.1]]) p.bareTree(x, y, size, '#3b4560', lean);
  // The iron fence
  const low = ridge(p.random, 470, 10, 240);
  for (let x = 108; x < 330; x += 15) { p.fill(rect(x, low(x) - 44, 3, 60), '#3a445e'); p.fill(polygon([x - 2, low(x) - 43], [x + 1.5, low(x) - 52], [x + 5, low(x) - 43]), '#3a445e'); }
  p.fill(line(104, low(104) - 34, 330, low(330) - 34, 3), '#3a445e');
  p.below(low, '#3f4c5e', '#4b596a', 4);
  p.grass(low, ['#4b596a', '#38445a', '#536273'], 150);
  // Terraces, each on a wall of stones
  TERRACES.forEach(([left, ground], i) => {
    const bottom = i + 1 < TERRACES.length ? TERRACES[i + 1][1] : HEIGHT;
    const bank = polygon([left, ground], [WIDTH, ground], [WIDTH, bottom + 4], [left - 70, bottom + 4], [left - 34, ground + 46], [left - 12, ground + 12]);
    p.fill(bank, '#414d61');
    for (let y = ground + 16; y < bottom - 8; y += 15) {
      for (let x = left - 60 + p.random(0, 20); x < WIDTH;) {
        const wide = p.random(20, 46);
        const stone = rect(x, y, wide - 3, 12);
        if (p.random() < 0.55 && bank.has(x, y) && bank.has(x, y + 12)) p.shade(stone, ['#3c475b', '#465368', '#4e5c71'], 2);
        x += wide;
      }
    }
    p.fill({ box: bank.box, has: (x, y) => bank.has(x, y) && y < ground + 12 }, '#4a5a66');
    p.fill({ box: bank.box, has: (x, y) => bank.has(x, y) && y < ground + 4 }, '#5b6c76');
    for (let x = left; x < WIDTH; x += p.random(5, 15)) p.fill(polygon([x, ground + 1], [x + p.random(-3, 5), ground - p.random(3, 8)], [x + 3, ground + 1]), '#54656f');
    for (let x = left; x < WIDTH; x += p.random(6, 18)) p.fill(rect(x, ground + 12, p.random(3, 9), p.random(2, 7)), '#4a5a66');
  });
  p.liftPosts(['#3b4258', '#4f586f', '#68728a'], 'cross');
}
// Night tones shared by the scenes: from the lowest ground to the sky by the horizon.
const NIGHT_SKY = ['#3f4865', '#454f6d', '#4a5674', '#53607d', '#5d6b87'];
const NIGHT_STONE = ['#3e4860', '#4a556e', '#5d6a83'];
const NIGHT_EARTH = ['#3c485a', '#455265', '#53626f'];
function village(p) {
  p.sky(['#4a7fa8', '#558ab0', '#6195b6', '#6fa0ba'], 380);
  for (const [x, y, w] of [[20, 150, 130], [330, 84, 170], [610, 124, 160]]) p.cloud(x, y, w, ['#6699b9', '#78a8c2', '#88b4c9']);
  p.below(ridge(p.random, 360, 30, 150), '#5a8fa0', '#6699a7');
  const hill = ridge(p.random, 410, 24, 230);
  p.below(hill, '#4f8a86', '#5d9790');
  for (let i = 0; i < 9; i++) {
    const x = 60 + i * 78 + p.random(-16, 16);
    const y = hill(x) + p.random(20, 34);
    const w = p.random(30, 42);
    p.shade(rect(x, y - 20, w, 26), ['#5f8d92', '#6f9c9d', '#80aba8'], 3);
    p.shade(polygon([x - 5, y - 18], [x + w * 0.25, y - 38], [x + w * 0.8, y - 38], [x + w + 5, y - 18]), ['#47727f', '#527f8a', '#618e96'], 3);
    p.fill(rect(x + w * 0.6, y - 10, 8, 16), '#4d7a84');
    p.fill(rect(x + 7, y - 10, 7, 7), '#4d7a84');
    if (i % 2) p.roundTree(x + w + 16, y + 8, 46, ['#3d7672', '#47827b', '#559086'], '#3a6a6a');
  }
  const near = ridge(p.random, 470, 14, 240);
  p.below(near, '#47876b', '#559577', 4);
  p.night([84, 100, 140]);
  p.moon(200, 96, 34);
  // The houses whose windows open tonight
  const { windows } = levelIn('village');
  for (const [left, right, eaves] of [[306, 466, 104], [516, 676, 62], [692, 800, 134]]) {
    p.shade(rect(left, eaves, right - left, 600), ['#414b65', '#4c5873', '#5a6782'], 4);
    p.shade(polygon([left - 14, eaves + 6], [left + 26, eaves - 48], [right - 26, eaves - 48], [right + 14, eaves + 6]), ['#38415a', '#434d67', '#505c77'], 4);
    for (let y = eaves - 36; y < eaves; y += 12) p.fill(rect(left + 24 - (y - eaves + 48) * 0.7, y, right - left - 48 + (y - eaves + 48) * 1.4, 2), '#3b445e');
    p.shade(rect(left + 18, eaves - 76, 16, 44), ['#38415a', '#434d67', '#505c77'], 2);
    // Timber
    for (const x of [left, right - 8, (left + right) / 2 - 4]) p.fill(rect(x, eaves + 6, 8, 600), '#3c4660');
  }
  for (const [x, y] of windows) {
    p.fill(rect(x - 24, y + 52, 80, 5), '#3c4660');
    p.shade(rect(x - 5, y - 5, 42, 50), ['#3a435c', '#5f6c86', '#7482a0'], 2);
    p.fill(rect(x, y, 32, 40), '#3c4259');
    p.shade(rect(x - 8, y + 40, 48, 6), ['#46516b', '#66738d', '#7f8ca6'], 2);
    for (const side of [-17, 38]) p.shade(rect(x + side, y - 3, 11, 44), ['#3a435c', '#46526e', '#586581'], 2);
  }
  const street = ridge(p.random, 552, 5, 200);
  p.below(street, '#424e62', '#556276', 4);
  for (let i = 0; i < 90; i++) p.shade(disk(p.random(0, WIDTH), p.random(566, 600), p.random(7, 14), 4), ['#3c475b', '#4a566a', '#57647a'], 2);
  p.liftPosts(['#3b4258', '#4f586f', '#68728a'], 'rungs');
}
function garden(p) {
  p.sky(['#3f7a5c', '#458162', '#4c8867', '#54906c'], 420, 14);
  // Light falls through the leaves from the upper left.
  for (const [x, w] of [[120, 60], [330, 90], [590, 70]]) p.fill(polygon([x, 0], [x + w, 0], [x + w * 1.7 + 230, 470], [x + 230, 470]), '#548f6d');
  for (let x = 10; x < WIDTH; x += p.random(60, 96)) p.fill(line(x, 480, x + p.random(-10, 10), -10, p.random(14, 24), 12), '#3f7860');
  for (let i = 0; i < 34; i++) p.bush(i * 25 + p.random(-8, 8), p.random(2, 40), p.random(70, 110), ['#336a51', '#3a7357', '#457f60']);
  for (let i = 0; i < 24; i++) p.bush(i * 36 + p.random(-10, 10), 468 + p.random(-8, 8), p.random(80, 120), ['#3a7357', '#437d5e', '#4f8a68']);
  p.night([78, 104, 128], 0.7);
  // Terraces of hedge with a paved path on top, where the statues stand
  for (const ground of [...new Set(levelIn('garden').statues.map(([, y]) => y))].sort((a, b) => a - b)) {
    p.fill(rect(0, ground - 5, WIDTH, HEIGHT), '#3f4d5d');
    for (let x = -10; x < WIDTH; x += 30) p.bush(x + p.random(-6, 6), ground + 74 + p.random(-8, 8), p.random(56, 80), ['#3a4757', '#435363', '#4d5f6d'], 52);
    p.fill(rect(0, ground - 5, WIDTH, 17), '#465265');
    for (let x = -p.random(0, 30); x < WIDTH; x += 40) p.shade(rect(x, ground - 5, 38, 12), ['#4c586c', '#5c697d', '#6d7a8d'], 2);
    for (let x = 0; x < WIDTH; x += p.random(8, 22)) p.fill(rect(x, ground + 7, p.random(3, 10), p.random(3, 11)), '#4d5f6d');
  }
  p.bough(['#38455a', '#435167', '#54637a']);
}
function swamp(p) {
  // The far bank is high in the picture: the archer crosses the water on a raft, and never leaves it.
  p.sky(NIGHT_SKY, 84);
  p.moon(560, 32, 15);
  p.below(ridge(p.random, 66, 7, 90), '#4b5772');
  for (const [x, size, lean] of [[40, 96, -0.08], [130, 110, 0.1], [262, 76, -0.12], [402, 98, 0.06], [662, 88, 0.14], [770, 112, -0.1]]) p.bareTree(x, 80, size, '#424c67', lean);
  // Still water up to the horizon, with mist and reflections
  p.below(ridge(p.random, 74, 2, 160), '#48566d', '#6a7890');
  p.fill(polygon([546, 78], [574, 78], [604, 290], [516, 290]), '#4f5e76');
  for (let i = 0; i < 130; i++) {
    const depth = p.random();
    const y = Math.round(84 + depth * 512);
    p.fill(rect(Math.round(p.random(-60, 780)), y, Math.round(p.random(24, 60 + depth * 110)), 2), ['#53627a', '#414e64', '#5b6a82'][i % 3]);
  }
  for (const [x, y, size, lean] of [[214, 330, 170, -0.1], [262, 500, 150, 0.12], [786, 300, 130, -0.16]]) {
    p.fill(disk(x, y, size * 0.16, 5), '#414e64');
    p.bareTree(x, y, size, '#3f4a62', lean);
  }
  for (let i = 0; i < 26; i++) {
    const y = p.random(110, 590);
    const w = 16 + y / 18;
    p.shade(disk(p.random(110, 800), y, w * 0.5, w * 0.14), ['#3f4f5e', '#4a5b69', '#586a77'], 2);
  }
  for (let i = 0; i < 74; i++) {
    const x = p.random(0, WIDTH);
    const y = p.random(590, 620);
    const top = y - p.random(24, 56);
    p.fill(line(x, y, x + p.random(-8, 8), top, 3, 1.5), ['#3e4a5e', '#495670'][i % 2]);
    if (i % 3 === 0) p.fill(disk(x, top + 6, 3, 8), '#545063');
  }
}
// The lists at dusk: one track per lane, seen from the stands.
function tournamentDusk(p) {
  p.sky(['#4c4e76', '#575881', '#646289', '#716a8d'], 100, 4);
  for (const [x, y, w] of [[130, 40, 130], [380, 30, 170], [640, 46, 130]]) p.cloud(x, y, w, ['#605e86', '#6c6890', '#787297']);
  p.below(ridge(p.random, 74, 7, 160), '#5c5d80', '#676789');
  p.castle(180, 80, 76, ['#4b4d70', '#585a7d', '#69698a'], '#474a6c');
  for (let x = 100; x < WIDTH; x += p.random(12, 22)) p.pine(x, 94 + p.random(-2, 3), p.random(20, 40), ['#434b68', '#4c5672', '#59637e']);
  for (const [x, size] of [[330, 40], [420, 48], [520, 40], [700, 46]]) {
    p.shade(rect(x - size * 0.45, 94 - size * 0.45, size * 0.9, size * 0.45), ['#57587a', '#69698a', '#7c7a99'], 2);
    p.shade(polygon([x - size * 0.55, 95 - size * 0.45], [x, 94 - size], [x + size * 0.55, 95 - size * 0.45]), ['#57587a', '#69698a', '#7c7a99'], 2);
  }
  p.below(() => 94, '#4a5a6d', '#59697b', 3);
  for (const ground of levelIn('tournament_dusk').lanes) {
    // Trodden earth, and the low barrier behind it
    p.fill(rect(0, ground - 12, WIDTH, 24), '#535a70');
    for (let i = 0; i < 60; i++) p.fill(rect(Math.round(p.random(0, WIDTH)), Math.round(p.random(ground - 10, ground + 9)), Math.round(p.random(5, 22)), 2), ['#4b5268', '#5e657b'][i % 2]);
    p.shade(rect(108, ground - 34, WIDTH, 6), ['#4e506f', '#5f6080', '#737293'], 2);
    for (let x = 112; x < WIDTH; x += 58) p.shade(rect(x, ground - 38, 6, 28), ['#4e506f', '#5f6080', '#737293'], 2);
  }
  p.grass(() => 94, ['#59697b', '#415063'], 160, 5);
  p.trail(92, ['#465268', '#575d72', '#4b5268'], ['#666c82', '#485066']);
}
function volcano(p) {
  p.sky(['#4b5b6e', '#536375', '#5c6c7c', '#667583'], 430);
  const smoke = ['#566677', '#617081', '#6d7b8a'];
  for (const [x, y, w] of [[430, 168, 130], [470, 128, 170], [400, 84, 230], [330, 44, 300]]) p.cloud(x, y, w, smoke);
  p.below(peaks(p.random, 440, 110, 210), '#5a6877', '#657382');
  const cone = polygon([226, 600], [452, 206], [478, 196], [500, 204], [528, 196], [556, 210], [817, 600]);
  p.shade(cone, ['#4a5768', '#546274', '#637183'], 8);
  p.fill(polygon([540, 210], [556, 210], [817, 600], [634, 600], [566, 330]), '#4a5768');
  // Lava, cooled enough to stay behind the furnaces.
  p.fill(polygon([458, 208], [500, 205], [546, 211], [528, 222], [517, 268], [530, 330], [518, 330], [502, 268], [497, 226], [484, 250], [474, 300], [464, 300], [474, 240]), '#7d6470');
  p.fill(polygon([470, 211], [500, 208], [530, 213], [515, 222], [508, 262], [502, 222], [482, 226]), '#8d6f76');
  const slope = peaks(p.random, 500, 60, 130);
  p.below(slope, '#505e6d', '#5e6c7b', 4);
  const near = ridge(p.random, 528, 18, 90);
  p.below(near, '#4a5767', '#596777', 4);
  for (let i = 0; i < 26; i++) {
    const x = p.random(0, WIDTH);
    const y = p.random(545, 600);
    const r = p.random(8, 24);
    p.shade(polygon([x - r, y], [x - r * 0.7, y - r * 0.6], [x - r * 0.1, y - r * 0.9], [x + r * 0.6, y - r * 0.6], [x + r, y]), ['#435060', '#546171', '#657382'], 3);
  }
  p.night([98, 92, 118], 0.62, 71);
  // Shelves of rock that hold the furnaces, and the light of the tallow under them
  for (const [x, ground] of levelIn('volcano').vats) {
    p.shade(polygon([x - 16, ground], [x + 74, ground], [x + 66, ground + 14], [x + 44, ground + 30], [x + 20, ground + 24], [x - 4, ground + 12]), ['#48455c', '#544f66', '#6e687c'], 4);
    p.fill(rect(x - 14, ground, 86, 3), '#7d7482');
    for (const dx of [8, 30, 52]) p.fill(rect(x + dx, ground + 3, 3, p.random(8, 20)), '#857566');
  }
  // The shaft, cut in the rock.
  const rock = Array.from({ length: 21 }, (_, i) => [104 + p.random(-7, 9), i * 30]);
  p.shade(polygon([-9, -9], [104, -9], ...rock, [104, 609], [-9, 609]), ['#46445a', '#504e65', '#625f76'], 5);
  for (let i = 0; i < 26; i++) p.shade(rect(p.random(-10, 84), p.random(0, 590), p.random(12, 30), p.random(5, 12)), ['#46445a', '#504e65', '#5a576e'], 2);
  p.liftPosts(['#46445b', '#615e75', '#7a778b'], 'rails');
}
function skies(p) {
  p.sky(['#4b7ea3', '#5487aa', '#5f91b0', '#6b9bb5', '#78a5ba'], 520);
  for (const [x, y, w] of [[40, 120, 230], [420, 90, 180], [600, 230, 240], [180, 290, 200], [430, 372, 170]]) p.cloud(x, y, w, ['#6696b3', '#749fb8', '#82aabf']);
  const far = peaks(p.random, 540, 130, 190);
  p.below(far, '#6590a8', '#7ba4b7', 5);
  p.below(peaks(p.random, 580, 120, 240), '#5882a0', '#6f9ab1', 5);
  for (let i = 0; i < 13; i++) p.cloud(i * 70 - 60, 606 + p.random(-6, 10), p.random(140, 200), ['#6b99b4', '#7aa5bb', '#8ab1c3']);
  p.night([80, 98, 142], 0.74);
  p.moon(664, 96, 42, ['#4d6a92', '#55739b', '#5e7ba3']);
}
function windmills(p) {
  p.sky(['#3f7f7c', '#478883', '#51918a', '#5d9b91'], 400);
  // Gusts: long streaks that curl at the end.
  for (const [x, y, length] of [[60, 80, 200], [420, 130, 240], [180, 210, 220], [560, 270, 180], [40, 320, 170]]) {
    p.fill(rect(x, y, length, 3), '#66a297');
    p.fill(rect(x + 40, y + 12, length * 0.6, 2), '#5d9b91');
    p.fill(cut(cut(disk(x + length, y - 11, 14), disk(x + length, y - 11, 11)), rect(x + length - 20, y - 14, 20, 14)), '#66a297');
  }
  p.below(ridge(p.random, 376, 24, 190), '#4e8d84', '#5a988d');
  const tones = ['#437d79', '#5a958b', '#72a89b'];
  p.windmill(150, 392, 92, tones, 0.5);
  p.windmill(390, 380, 72, tones, 0.95);
  const hill = ridge(p.random, 424, 22, 260);
  p.below(hill, '#437f70', '#508d7b', 4);
  p.windmill(610, 440, 150, tones, 0.3);
  const field = ridge(p.random, 476, 14, 280);
  p.below(field, '#3f7963', '#4c8870', 4);
  // Wheat bent by the wind.
  for (let i = 0; i < 620; i++) {
    const x = p.random(-10, WIDTH);
    const y = p.random(field(Math.max(0, Math.min(799, x))) + 14, 606);
    const color = ['#4c8870', '#569279', '#356c58'][i % 3];
    p.fill(line(x, y, x - 5, y - 12, 2, 1.5), color);
    p.fill(line(x - 5, y - 12, x - 13, y - 15, 3, 2), color);
  }
  // The wall of a mill, with the hoist that takes its sacks up.
  p.shade(rect(-9, -9, 113, 620), ['#437d79', '#4f8a83', '#5a958b'], 4);
  for (let row = 0; row < 25; row++) for (let i = 0; i < 4; i++) if (p.random() < 0.45) p.shade(rect(i * 28 - row % 2 * 14, row * 24 + 3, 24, 18), ['#437d79', '#548f87', '#5f9a90'], 2);
  p.night([86, 98, 128], 0.76);
  // The field ends at a pit, beside the mill: the chains with the bones and the souls go down into it.
  const rim = ridge(p.random, 500, 7, 90);
  const pit = (from, to) => ({ box: [104, 480, WIDTH, HEIGHT], has: (x, y) => y >= rim(x) + from && y < rim(x) + to });
  p.fill(pit(-3, 0), '#66717f');
  p.fill(pit(0, 200), '#4b5568');
  // Layers of rock, darker as they go down
  for (const [depth, tone] of [[14, '#434d62'], [30, '#495368'], [44, '#3f495f'], [66, '#3b455b']]) {
    const edge = ridge(p.random, depth, 4, 70);
    p.fill({ box: [104, 480, WIDTH, HEIGHT], has: (x, y) => y >= rim(x) + edge(x) }, tone);
  }
  for (let x = p.random(112, 140); x < WIDTH; x += p.random(16, 44)) {
    const top = rim(Math.min(799, x)) + p.random(2, 40);
    p.fill(line(x, top, x + p.random(-8, 8), top + p.random(14, 40), 2, 1), '#39435a');
    p.fill(line(x + 2, top + 1, x + p.random(6, 16), top + p.random(0, 3), 2, 1), '#566074');
  }
  p.liftPosts(['#3b4258', '#4f586f', '#68728a'], 'rungs');
}
// Open ground among the pines, seen from a little above: up is away. Both the archer and the wolves run on it, so it
// starts above the highest place where either has its feet.
function darkForest(p) {
  p.sky(NIGHT_SKY, 70);
  p.moon(300, 28, 20);
  for (let x = -10; x < WIDTH; x += p.random(20, 36)) p.pine(x, 64, p.random(38, 62), ['#424d67', '#4a5670', '#556279']);
  p.below(ridge(p.random, 58, 3, 190), '#445266', '#53626f', 3);
  // Soft patches of needles instead of slopes, wider and farther apart as they come closer
  for (let y = 72; y < HEIGHT; y += p.random(9, 15)) {
    const near = y / HEIGHT;
    p.fill(disk(p.random(0, WIDTH), y, p.random(50, 90) * (0.6 + near), p.random(3, 5) * (0.6 + near)), ['#404e62', '#48566a'][Math.floor(p.random(0, 2))]);
  }
  p.grass(() => 62, ['#4d5c6e', '#394659', '#586875'], 430, 7, HEIGHT);
  p.trail(60, ['#404e62', '#535c6b', '#4a5363'], ['#626b79', '#454e5f']);
  // Pines and bushes, the farthest first, none on the trail
  const plants = [];
  for (let y = 84; y < HEIGHT + 20; y += 17) plants.push([p.random(140, WIDTH), y]);
  for (const [x, y] of plants) {
    if (p.random() < 0.5) p.pine(x, y, 52 + 62 * y / HEIGHT, ['#3b465c', '#434f66', '#4e5b72']);
    else p.bush(x, y, 26 + 34 * y / HEIGHT, ['#3b4659', '#445063', '#4f5d70'], 14 + 10 * y / HEIGHT);
  }
}
function ashValley(p) {
  p.sky(NIGHT_SKY, 90, 4);
  for (const [x, y, w] of [[90, 40, 180], [400, 30, 220], [640, 48, 150]]) p.cloud(x, y, w, ['#525e79', '#5d6984', '#687590']);
  p.below(peaks(p.random, 78, 56, 170), '#525e78', '#606d86', 3);
  // Basalt columns at the far side of the valley
  for (let x = -6; x < WIDTH; x += 17) p.shade(rect(x, 66 + p.random(-9, 9), 17, 60), ['#48536a', '#525e76', '#637086'], 3);
  p.below(ridge(p.random, 88, 3, 200), '#4f5a6d', '#5f6a7c', 3);
  for (const ground of levelIn('ash_valley').lanes) {
    p.fill({ box: [0, ground - 14, WIDTH, ground + 14], has: (x, y) => Math.abs(y - ground) < 11 + 2 * Math.sin(x / 31 + ground) }, '#606a7a');
    for (let i = 0; i < 46; i++) p.fill(disk(p.random(0, WIDTH), p.random(ground - 8, ground + 8), p.random(2, 5), 1.5), ['#6d7786', '#555f70'][i % 2]);
    // Stumps of old candles along the way
    for (let x = p.random(10, 60); x < WIDTH; x += p.random(60, 130)) p.shade(rect(x, ground + 13 + p.random(0, 6), 6, p.random(7, 14)), ['#5c6170', '#70757f', '#80858c'], 2);
  }
  for (let i = 0; i < 50; i++) {
    const r = p.random(4, 13);
    const lane = Math.floor(p.random(0, 5));
    p.shade(disk(p.random(0, WIDTH), 178 + lane * 115 + p.random(-16, 16), r, r * 0.55), ['#434d60', '#4e596c', '#5d687b'], 2);
  }
  p.trail(86, ['#475164', '#5a6473', '#4e5868'], ['#6a7482', '#49536a']);
}
function dungeon(p) {
  const joint = '#3f455a';
  p.below(() => 0, joint);
  for (let row = 0; row * 40 < HEIGHT; row++) {
    for (let x = row % 2 ? -44 : 0; x < WIDTH;) {
      const w = Math.round(p.random(62, 100));
      const y = row * 40;
      const tone = p.random() < 0.2 ? '#505870' : '#4a5269';
      p.shade(rect(x + 1, y + 1, w - 2, 38), ['#434a60', tone, '#575f77'], 3);
      // A name on a stone, worn by time
      if (p.random() < 0.34) for (const line of [12, 21]) for (let at = x + 10; at < x + w - 14;) { const size = p.random(4, 13); p.fill(rect(Math.round(at), y + line, Math.round(size), 3), joint); at += size + 4; }
      else if (p.random() < 0.25) p.fill(line(x + w * 0.4, y + 8, x + w * 0.55, y + 22, 2, 1), joint);
      x += w;
    }
  }
  // Ribs of the vault
  for (const x of [368, 560, 764]) p.shade(rect(x, 0, 14, HEIGHT), ['#434a60', '#545c74', '#666f87'], 3);
  p.shade(rect(0, 0, WIDTH, 11), ['#434a60', '#5b637b', '#6d768e'], 3);
  p.shade(rect(0, 589, WIDTH, 11), ['#434a60', '#5b637b', '#6d768e'], 3);
  p.shade(rect(789, 0, 11, HEIGHT), ['#434a60', '#5b637b', '#6d768e'], 3);
  p.fill(rect(15, 0, 70, HEIGHT), '#434a5f');
  p.liftPosts(['#3b4258', '#525b72', '#68728a'], 'rails');
}
// The hall of the king: the tournament ground, closed by walls of tallow and stone.
function throne(p) {
  p.below(() => 0, '#474a65');
  for (let row = 0; row * 34 < 520; row++) for (let x = row % 2 ? -30 : 0; x < WIDTH; x += 60) if (p.random() < 0.6) p.shade(rect(x + 1, row * 34 + 1, 58, 32), ['#424560', '#4b4e6a', '#535672'], 2);
  // Tall windows with the night outside
  for (const x of [190, 350, 510]) {
    const hole = grow => join(rect(x - 26 - grow, 110, 52 + 2 * grow, 220 + grow), disk(x, 110, 26 + grow, 48 + grow));
    p.shade(hole(9), ['#424560', '#5c5f7b', '#6f728d'], 3);
    p.fill(hole(0), '#566786');
    p.fill({ box: hole(0).box, has: (px, py) => hole(0).has(px, py) && py > 240 }, '#4e5d7b');
    p.fill(join(rect(x - 1.5, 62, 3, 268), ...[130, 190, 250].map(y => rect(x - 26, y, 52, 3))), '#424560');
  }
  // Banners of the old tournament
  for (const x of [270, 430]) {
    p.shade(polygon([x - 20, 60], [x + 20, 60], [x + 20, 250], [x, 274], [x - 20, 250]), ['#4b3f5a', '#594a65', '#695773'], 3);
    p.fill(join(disk(x, 150, 10, 13), polygon([x - 5, 140], [x, 112], [x + 5, 140])), '#75647f');
  }
  // The back of the throne, as high as the hall
  p.shade(polygon([548, 600], [560, 60], [600, 20], [640, 44], [664, -4], [690, 44], [730, 20], [772, 60], [784, 600]), ['#3f4059', '#4d4e69', '#62637e'], 6);
  p.fill(polygon([586, 600], [592, 90], [664, 50], [740, 90], [746, 600]), '#45465f');
  // Columns with tallow run down over them
  for (const x of [124, 306, 474]) {
    p.shade(rect(x, 0, 26, 520), ['#424560', '#5a5d79', '#70738e'], 4);
    p.shade(rect(x - 7, 0, 40, 18), ['#424560', '#5a5d79', '#70738e'], 3);
    p.shade(rect(x - 7, 500, 40, 24), ['#424560', '#5a5d79', '#70738e'], 3);
    for (let i = 0; i < 5; i++) p.fill(join(rect(x + 1 + i * 5, 18, 4, 14 + p.random(0, 90)), rect(x, 18, 26, 8)), '#7a7680');
  }
  p.below(() => 520, '#4b4d67', '#66687f', 4);
  for (let i = -9; i < 14; i++) p.fill(line(400 + i * 70, 524, 400 + i * 130, 602, 2), '#424560');
  p.fill(polygon([108, 548], [WIDTH, 548], [WIDTH, 580], [104, 580]), '#5a4a64');
  p.fill(polygon([108, 548], [WIDTH, 548], [WIDTH, 551], [108, 551]), '#75647f');
  // Dead candles on the floor
  for (let i = 0; i < 46; i++) {
    const x = p.random(110, 560);
    const y = p.random(526, 598);
    p.shade(rect(x, y - p.random(8, 24), 7, 24), ['#66646f', '#7e7a82', '#8f8b90'], 2);
  }
  p.liftPosts(['#3e4058', '#55576f', '#6e7089'], 'rails');
}

// Named by the scene of each level in js/config.js. The number seeds the random details.
const BACKGROUNDS = {
  graveyard: [graveyard, 11],
  village: [village, 22],
  garden: [garden, 33],
  swamp: [swamp, 44],
  volcano: [volcano, 66],
  skies: [skies, 77],
  windmills: [windmills, 88],
  dark_forest: [darkForest, 99],
  tournament_dusk: [tournamentDusk, 55],
  ash_valley: [ashValley, 111],
  dungeon: [dungeon, 122],
  throne: [throne, 133],
};
function drawBackground(name) {
  const [draw, seed] = BACKGROUNDS[name];
  const picture = createPicture(seed);
  draw(picture);
  return { width: WIDTH, height: HEIGHT, pixels: picture.pixels };
}
module.exports = { BACKGROUNDS, TERRACES, drawBackground, createPicture, randomizer, ridge, disk, rect, polygon, join, cut, line };

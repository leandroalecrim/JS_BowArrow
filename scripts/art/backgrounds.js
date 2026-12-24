// Drawings of the scene behind each level: pixel art in few tones, lit from the upper left like the sprites.
// build-backgrounds.js turns them into images. Targets, enemies and arrows cross the whole picture, so a
// scene has no dark outlines, keeps its tones close together and avoids the colors of what flies over it.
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

function createPicture(seed) {
  const pixels = new Array(WIDTH * HEIGHT).fill('#000000');
  const random = randomizer(seed);
  const set = (x, y, color) => { if (x >= 0 && x < WIDTH && y >= 0 && y < HEIGHT) pixels[y * WIDTH + x] = color; };
  function each({ box, has }, draw) {
    for (let y = Math.max(0, Math.floor(box[1])); y < Math.min(HEIGHT, Math.ceil(box[3]) + 1); y++) {
      for (let x = Math.max(0, Math.floor(box[0])); x < Math.min(WIDTH, Math.ceil(box[2]) + 1); x++) if (has(x + 0.5, y + 0.5)) draw(x, y);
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
      for (let x = 0; x < WIDTH; x++) {
        const top = Math.round(line(x));
        for (let y = Math.max(0, top); y < HEIGHT; y++) set(x, y, rim && y < top + size ? rim : color);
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
      const base = { box: [-WIDTH, -HEIGHT, 2 * WIDTH, y], has: (px, py) => py < y };
      const all = join(...shapes);
      picture.shade({ box: all.box, has: (px, py) => base.has(px, py) && all.has(px, py) }, tones, 4);
    },
    // Blades of grass: short strokes that lean with the wind.
    grass(line, colors, count, height = 7, depth = HEIGHT) {
      for (let i = 0; i < count; i++) {
        const x = Math.floor(random(0, WIDTH));
        const y = Math.floor(random(line(x) + 6, Math.min(HEIGHT, line(x) + depth)));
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
        for (let y = 14; y < HEIGHT; y += 118) {
          picture.fill(join(line(10, y, 90, y + 110, 5), line(90, y, 10, y + 110, 5)), tones[0]);
          picture.shade(rect(10, y + 110, 80, 7), tones, 2);
        }
      }
      if (brace === 'rungs') for (let y = 30; y < HEIGHT; y += 44) picture.shade(rect(10, y, 80, 5), tones, 2);
      for (const x of [6, 85]) {
        picture.shade(rect(x, 0, 9, HEIGHT), tones, 2);
        if (brace === 'rails') for (let y = 26; y < HEIGHT; y += 62) picture.shade(rect(x - 3, y, 15, 7), tones, 2);
      }
      picture.shade(rect(0, 0, 104, 9), tones, 2);
    },
    // A branch that comes in from the left, high enough to hold the archer's vine.
    bough(tones) {
      picture.shade(join(polygon([0, 0], [0, 26], [44, 17], [96, 12], [150, 2], [150, 0]), line(60, 10, 104, 34, 6, 2), line(20, 18, 34, 44, 5, 1.5), line(112, 6, 168, 14, 5, 1.5)), tones, 3);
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
  for (let x = 6; x < WIDTH; x += 34) p.shade(polygon([x, 520], [x + 4, 514], [x + 8, 520], [x + 8, 556], [x, 556]), ['#4e7f78', '#5e8f84', '#70a092'], 2);
  for (const y of [526, 541]) p.shade(rect(0, y, WIDTH, 5), ['#4e7f78', '#5e8f84', '#70a092'], 2);
  p.below(ridge(p.random, 552, 5, 200), '#3d7a5e', '#498768', 4);
  p.grass(near, ['#559577', '#3a7159', '#5f9f7f'], 260);
  p.liftPosts(['#4a7480', '#5e8a90', '#7ba3a2'], 'rungs');
}
function garden(p) {
  p.sky(['#3f7a5c', '#458162', '#4c8867', '#54906c'], 420, 14);
  // Light falls through the leaves from the upper left.
  for (const [x, w] of [[120, 60], [330, 90], [590, 70]]) p.fill(polygon([x, 0], [x + w, 0], [x + w * 1.7 + 230, 470], [x + 230, 470]), '#548f6d');
  for (let x = 10; x < WIDTH; x += p.random(60, 96)) p.fill(line(x, 480, x + p.random(-10, 10), -10, p.random(14, 24), 12), '#3f7860');
  for (let i = 0; i < 34; i++) p.bush(i * 25 + p.random(-8, 8), p.random(2, 40), p.random(70, 110), ['#336a51', '#3a7357', '#457f60']);
  for (let i = 0; i < 24; i++) p.bush(i * 36 + p.random(-10, 10), 468 + p.random(-8, 8), p.random(80, 120), ['#3a7357', '#437d5e', '#4f8a68']);
  const near = ridge(p.random, 478, 12, 220);
  p.below(near, '#41805a', '#4f8f65', 4);
  p.below(ridge(p.random, 545, 10, 260), '#397551', '#45825b', 4);
  p.grass(near, ['#4f8f65', '#336b4a', '#5a996d'], 320);
  for (let i = 0; i < 70; i++) {
    const x = Math.floor(p.random(0, WIDTH));
    const y = Math.floor(p.random(500, 594));
    const color = ['#7f8fbe', '#9b86b8', '#8fb0a4'][i % 3];
    p.fill(rect(x, y, 2, 9), '#336b4a');
    p.fill(join(rect(x - 2, y - 2, 6, 2), rect(x, y - 4, 2, 6)), color);
    p.fill(rect(x, y - 2, 2, 2), '#b9c4b4');
  }
  p.bough(['#33664f', '#3c7359', '#4c8768']);
}
function swamp(p) {
  p.sky(['#545470', '#5c5b77', '#66647e', '#716e86'], 430);
  p.fill(disk(610, 96, 40), '#7b7890');
  p.fill(disk(610, 96, 32), '#86839a');
  p.below(ridge(p.random, 372, 20, 90), '#65637c');
  for (const [x, size, lean] of [[70, 250, 0.1], [235, 180, -0.12], [420, 220, 0.06], [560, 170, 0.14], [735, 270, -0.1]]) p.bareTree(x, 442, size, '#5a5973', lean);
  p.below(ridge(p.random, 424, 6, 160), '#5a6175', '#666c80');
  // Still water with mist and reflections.
  for (let i = 0; i < 46; i++) {
    const y = Math.round(440 + (i / 46) ** 1.3 * 156);
    p.fill(rect(Math.round(p.random(-40, 760)), y, Math.round(p.random(40, 150)), 2), ['#666c80', '#525a6d'][i % 2]);
  }
  for (const [x, y, w] of [[60, 498, 70], [300, 540, 90], [520, 490, 60], [690, 548, 84]]) {
    p.shade(disk(x, y, w * 0.5, 7), ['#4a5a66', '#526671', '#5f747d'], 2);
    p.fill(polygon([x, y], [x + w * 0.6, y - 7], [x + w * 0.6, y - 1]), '#5a6175');
  }
  for (let i = 0; i < 64; i++) {
    const x = p.random(0, WIDTH);
    const y = p.random(575, 615);
    const top = y - p.random(36, 84);
    p.fill(line(x, y, x + p.random(-8, 8), top, 3, 1.5), ['#485566', '#526071'][i % 2]);
    if (i % 3 === 0) p.fill(disk(x, top + 6, 3, 9), '#5f5a72');
  }
  p.bough(['#4c4b64', '#5a5973', '#6d6b84']);
}
function tournament(colors) {
  return p => {
    p.sky(colors.sky, 390);
    for (const [x, y, w] of [[60, 110, 160], [380, 70, 140], [560, 190, 130]]) p.cloud(x, y, w, colors.cloud);
    p.below(ridge(p.random, 372, 22, 160), colors.far[0], colors.far[1]);
    p.castle(96, 380, 170, colors.castle, colors.roof);
    p.below(ridge(p.random, 402, 10, 200), colors.trees[1], colors.trees[2]);
    for (let x = 0; x < WIDTH; x += p.random(16, 30)) p.pine(x, 432 + p.random(-3, 5), p.random(40, 74), colors.trees);
    // Tents of the archers, in the colors of the distance.
    for (const [x, size] of [[330, 62], [440, 76], [560, 60]]) {
      p.shade(polygon([x - size * 0.5, 446], [x - size * 0.42, 446 - size * 0.45], [x + size * 0.42, 446 - size * 0.45], [x + size * 0.5, 446]), colors.tent, 3);
      for (const side of [-0.25, 0.08]) p.fill(polygon([x + side * size, 446], [x + side * size * 0.9, 446 - size * 0.45], [x + (side + 0.15) * size * 0.9, 446 - size * 0.45], [x + (side + 0.17) * size, 446]), colors.tent[0]);
      p.shade(polygon([x - size * 0.52, 448 - size * 0.45], [x, 446 - size * 0.95], [x + size * 0.52, 448 - size * 0.45]), colors.tent, 3);
      p.fill(line(x, 446 - size * 0.9, x, 446 - size * 1.25, 2), colors.tent[0]);
      p.fill(polygon([x + 1, 446 - size * 1.25], [x + 15, 451 - size * 1.25], [x + 1, 456 - size * 1.25]), colors.tent[2]);
    }
    const near = () => 444;
    p.below(near, colors.field[0], colors.field[1], 3);
    // Mown stripes that meet at the horizon.
    for (let i = -9; i < 10; i++) p.fill(polygon([400 + i * 48, 447], [424 + i * 48, 447], [450 + i * 150, 600], [375 + i * 150, 600]), colors.field[2]);
    p.grass(near, colors.blades, 210, 6);
    p.liftPosts(colors.tower, 'cross');
  };
}
const tournamentDay = tournament({
  sky: ['#4a86a0', '#548fa6', '#6099ab', '#6da4b0'], cloud: ['#669eaf', '#77aab7', '#86b5be'],
  far: ['#5a9396', '#669d9d'], castle: ['#4e848f', '#5f9499', '#73a4a4'], roof: '#4a7990', tower: ['#4e7f88', '#648f94', '#80aaa8'],
  trees: ['#3c746c', '#457e74', '#548b7e'], tent: ['#5d8f98', '#77a6a8', '#90b8b4'],
  field: ['#4a8a62', '#5a9a6e', '#458259'], blades: ['#5a9a6e', '#3b744e'],
});
const tournamentDusk = tournament({
  sky: ['#575a86', '#64638d', '#706990', '#7c7296'], cloud: ['#6a658e', '#78719a', '#867ca2'],
  far: ['#686789', '#747194'], castle: ['#54567c', '#626389', '#767499'], roof: '#4f5279', tower: ['#54567c', '#6b6a8e', '#8682a3'],
  trees: ['#464f70', '#505a79', '#5e6785'], tent: ['#65668c', '#7a799c', '#918dab'],
  field: ['#526a78', '#617986', '#4c6371'], blades: ['#617986', '#445a69'],
});
function volcano(p) {
  p.sky(['#4b5b6e', '#536375', '#5c6c7c', '#667583'], 430);
  const smoke = ['#566677', '#617081', '#6d7b8a'];
  for (const [x, y, w] of [[430, 168, 130], [470, 128, 170], [400, 84, 230], [330, 44, 300]]) p.cloud(x, y, w, smoke);
  p.below(peaks(p.random, 440, 110, 210), '#5a6877', '#657382');
  const cone = polygon([226, 600], [452, 206], [478, 196], [500, 204], [528, 196], [556, 210], [817, 600]);
  p.shade(cone, ['#4a5768', '#546274', '#637183'], 8);
  p.fill(polygon([540, 210], [556, 210], [817, 600], [634, 600], [566, 330]), '#4a5768');
  // Lava, cooled enough to stay behind the fireballs.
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
  // The mine shaft, cut in the rock.
  const rock = Array.from({ length: 21 }, (_, i) => [104 + p.random(-7, 9), i * 30]);
  p.shade(polygon([-9, -9], [104, -9], ...rock, [104, 609], [-9, 609]), ['#435060', '#4d5a6a', '#5e6c7b'], 5);
  for (let i = 0; i < 26; i++) p.shade(rect(p.random(-10, 84), p.random(0, 590), p.random(12, 30), p.random(5, 12)), ['#435060', '#526070', '#5a6877'], 2);
  p.liftPosts(['#4a5768', '#667583', '#7f8c98'], 'rails');
}
function skies(p) {
  p.sky(['#4b7ea3', '#5487aa', '#5f91b0', '#6b9bb5', '#78a5ba'], 520);
  for (const [x, y, w] of [[40, 120, 230], [420, 90, 180], [600, 230, 240], [180, 290, 200], [430, 372, 170]]) p.cloud(x, y, w, ['#6696b3', '#749fb8', '#82aabf']);
  const far = peaks(p.random, 540, 130, 190);
  p.below(far, '#6590a8', '#7ba4b7', 5);
  p.below(peaks(p.random, 580, 120, 240), '#5882a0', '#6f9ab1', 5);
  for (let i = 0; i < 13; i++) p.cloud(i * 70 - 60, 606 + p.random(-6, 10), p.random(140, 200), ['#6b99b4', '#7aa5bb', '#8ab1c3']);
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
  p.liftPosts(['#437d79', '#6aa195', '#82b3a5'], 'rungs');
}
function darkForest(p) {
  p.sky(['#3e5f6e', '#456876', '#4d717d', '#567b84'], 440, 12);
  p.fill(disk(250, 120, 54), '#5b8089');
  p.fill(disk(250, 120, 42), '#6d9197');
  p.fill(disk(238, 108, 8, 6), '#61868e');
  p.fill(disk(266, 132, 11, 8), '#61868e');
  for (let x = -10; x < WIDTH; x += p.random(38, 60)) p.pine(x, 470, p.random(200, 300), ['#456875', '#4a6e7a', '#517681']);
  p.below(ridge(p.random, 440, 8, 130), '#496d77', '#527781');
  for (const [x, size, lean] of [[110, 330, 0.05], [330, 380, -0.06], [560, 350, 0.04], [700, 300, -0.05]]) p.bareTree(x, 520, size, '#3f606d', lean);
  for (let i = 0; i < 20; i++) p.bush(i * 43 + p.random(-10, 10), 516, p.random(70, 110), ['#395965', '#3f616c', '#486b75'], 44);
  const near = ridge(p.random, 514, 10, 180);
  p.below(near, '#3e636a', '#4a7076', 4);
  p.below(ridge(p.random, 562, 8, 200), '#385b62', '#44696f', 4);
  p.grass(near, ['#4a7076', '#325259', '#527a7e'], 280, 9);
  p.bough(['#35535f', '#3f606d', '#517681']);
}
function ashValley(p) {
  p.sky(['#627c83', '#6a848b', '#738c91', '#7d9597'], 400);
  for (const [x, y, w] of [[30, 90, 220], [360, 130, 260], [610, 70, 170], [140, 230, 190]]) p.cloud(x, y, w, ['#718b8f', '#7b9496', '#859c9e']);
  p.below(peaks(p.random, 420, 120, 230), '#6f888c', '#7d9597', 4);
  p.below(peaks(p.random, 452, 90, 170), '#667f84', '#758d91', 4);
  // Basalt columns on both sides of the road.
  for (let x = -6; x < WIDTH; x += 21) {
    const middle = Math.abs(x - 400) / 400;
    const top = 470 - middle * 60 + p.random(-12, 12);
    p.shade(polygon([x, top + 4], [x + 5, top], [x + 17, top], [x + 22, top + 4], [x + 22, 540], [x, 540]), ['#5c757c', '#657e84', '#758d91'], 4);
  }
  p.below(ridge(p.random, 490, 6, 200), '#698281', '#79908d', 4);
  p.below(ridge(p.random, 548, 6, 240), '#617a79', '#708885', 4);
  for (let i = 0; i < 40; i++) {
    const x = p.random(0, WIDTH);
    const y = p.random(505, 598);
    const r = p.random(4, 13);
    p.shade(disk(x, y, r, r * 0.55), ['#587173', '#657d7e', '#798f8d'], 2);
  }
}
function dungeon(p) {
  const stone = ['#5b5b6b', '#646474', '#6d6d7c'];
  const joint = '#535363';
  p.below(() => 0, joint);
  for (let row = 0; row * 40 < HEIGHT; row++) {
    for (let x = row % 2 ? -44 : 0; x < WIDTH;) {
      const w = Math.round(p.random(62, 100));
      const tone = p.random() < 0.2 ? 1 : 0;
      p.shade(rect(x + 1, row * 40 + 1, w - 2, 38), [stone[0], tone ? '#686879' : stone[1], stone[2]], 3);
      if (p.random() < 0.25) p.fill(line(x + w * 0.4, row * 40 + 8, x + w * 0.55, row * 40 + 22, 2, 1), joint);
      x += w;
    }
  }
  // Barred windows: the sky outside is as dim as the wall, so nothing hides in them.
  for (const x of [150, 400, 650]) {
    const hole = (grow, y = 130) => join(rect(x - 42 - grow, y, 84 + grow * 2, 110 + grow), disk(x, y, 42 + grow));
    p.shade(hole(14), ['#575767', '#747483', '#838391'], 4);
    p.fill(hole(0), '#4f6078');
    if (x === 400) p.fill(disk(x + 18, 112, 9), '#62738a');
    for (const bar of [-28, -10, 8, 26]) p.shade(rect(x + bar, 88 + (Math.abs(bar + 1) > 20 ? 12 : 1), 6, 152 - (Math.abs(bar + 1) > 20 ? 12 : 1)), ['#454556', '#555566', '#6d6d7c'], 2);
    p.shade(rect(x - 42, 158, 84, 6), ['#454556', '#555566', '#6d6d7c'], 2);
    p.shade(rect(x - 64, 252, 128, 12), ['#575767', '#747483', '#838391'], 3);
  }
  // Chains without prisoners, and the floor.
  for (const x of [40, 276, 524, 760]) {
    for (let y = 300; y < 392; y += 12) p.fill(cut(disk(x, y, 5, 8), disk(x, y, 2, 5)), '#4d4d5e');
    p.fill(cut(disk(x, 402, 12), disk(x, 402, 7)), '#4d4d5e');
  }
  p.below(() => 540, '#5a5a69', '#73737f', 4);
  for (let i = -9; i < 10; i++) p.fill(line(400 + i * 74, 544, 400 + i * 120, 602, 2), joint);
  p.fill(rect(0, 566, WIDTH, 2), joint);
  p.fill(rect(15, 0, 70, HEIGHT), '#565666');
  p.liftPosts(['#4d4d5e', '#6d6d7c', '#838391'], 'rails');
}

// Named by the scene of each level in js/config.js. The number seeds the random details.
const BACKGROUNDS = {
  graveyard: [graveyard, 11],
  village: [village, 22],
  garden: [garden, 33],
  swamp: [swamp, 44],
  tournament_day: [tournamentDay, 55],
  volcano: [volcano, 66],
  skies: [skies, 77],
  windmills: [windmills, 88],
  dark_forest: [darkForest, 99],
  tournament_dusk: [tournamentDusk, 55],
  ash_valley: [ashValley, 111],
  dungeon: [dungeon, 122],
};
function drawBackground(name) {
  const [draw, seed] = BACKGROUNDS[name];
  const picture = createPicture(seed);
  draw(picture);
  return { width: WIDTH, height: HEIGHT, pixels: picture.pixels };
}
module.exports = { BACKGROUNDS, TERRACES, drawBackground };

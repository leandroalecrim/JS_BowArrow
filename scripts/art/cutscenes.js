// Pictures behind the cutscenes, in the same pixel art as the scenes of the levels but darker: nothing is shot here,
// so the light can go where the story is. build-backgrounds.js turns them into images.
// js/cutscenes.js shows them twice as large, 400x210 at a time; the extra width is for the camera to move.
const { createPicture, ridge, disk, rect, polygon, join, cut, line } = require('./backgrounds.js');

const WIDTH = 440;
const HEIGHT = 210;
const TAU = Math.PI * 2;
const NIGHT = ['#1d2136', '#232942', '#2b3350', '#36405f', '#445070'];
const DAWN = ['#3b3a5a', '#574a6c', '#7b5d7a', '#a7797f', '#d0a088'];
const STONE = ['#20233a', '#2c304a', '#3d425f'];
const TIMBER = ['#231f2c', '#342b36', '#4a3a40'];
const TALLOW = ['#6b5a4c', '#97836a', '#c4ad88'];
const EMBER = ['#7c4326', '#c4601c', '#f7a834', '#ffe795'];

const wall = (p, bottom, tones) => {
  for (let row = 0; row * 17 < bottom; row++) for (let x = row % 2 ? -16 : 0; x < WIDTH; x += 32) if (p.random() < 0.55) p.shade(rect(x + 1, row * 17 + 1, 30, 15), tones, 1);
};
// A painted candle, small and far: its flame does not move.
const taper = (p, x, y, tall, lit) => {
  p.shade(rect(x, y - tall, 4, tall), TALLOW, 1);
  if (!lit) return;
  p.fill(disk(x + 2, y - tall - 3, 1.6, 3.2), EMBER[2]);
  p.fill(rect(x + 1, y - tall - 3, 2, 2), EMBER[3]);
};
const castle = (p, x, y, tones, lit) => {
  const tower = (left, wide, tall, roof) => {
    p.shade(rect(x + left, y - tall, wide, tall + 20), tones, 1);
    p.shade(polygon([x + left - 2, y - tall], [x + left + wide / 2, y - tall - roof], [x + left + wide + 2, y - tall]), [tones[0], tones[0], tones[1]], 1);
    if (lit) p.fill(rect(x + left + wide / 2 - 1, y - tall + 6, 2, 4), EMBER[2]);
  };
  p.shade(rect(x - 26, y - 16, 56, 36), tones, 1);
  tower(-32, 9, 28, 14);
  tower(24, 9, 32, 16);
  tower(-14, 8, 40, 18);
  tower(-3, 13, 58, 26);
  if (lit) for (const [dx, dy] of [[-20, -8], [8, -10], [16, -6]]) p.fill(rect(x + dx, y + dy, 2, 3), EMBER[2]);
};

// The king's hall a hundred years ago, with people, colors and daylight still in it.
const COURT = ['#3a2430', '#50333c', '#6e4a4a'];
function court(p) {
  p.below(() => 0, COURT[1]);
  wall(p, 178, ['#452c37', '#573941', '#64434a']);
  // A round window of colored glass, and its light
  p.shade(disk(292, 44, 50), [COURT[0], '#7c5a4c', '#a5835c'], 3);
  p.fill(disk(292, 44, 43), '#8a5a3c');
  const glass = ['#c98a4b', '#93304a', '#e3a53a', '#4a75a8'];
  for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 12; i++) {
    const at = (r, k) => [292 + Math.cos((i + k) / 6 * Math.PI) * r, 44 + Math.sin((i + k) / 6 * Math.PI) * r];
    const [from, to] = [[14, 27], [29, 42]][ring];
    p.fill(polygon(at(from, 0.08), at(to, 0.05), at(to, 0.95), at(from, 0.92)), glass[(i + ring * 2) % 4]);
  }
  p.fill(disk(292, 44, 12), '#ffe08a');
  p.shade(polygon([0, 60], [0, 96], [230, 190], [310, 190]), ['#5c3c42', '#5c3c42', '#674649'], 1);
  for (const x of [26, 122, 408]) {
    p.shade(rect(x, 0, 16, 184), [COURT[0], '#7c5a4c', '#a5835c'], 2);
    p.shade(rect(x - 4, 0, 24, 9), [COURT[0], '#7c5a4c', '#a5835c'], 2);
    p.shade(rect(x - 4, 176, 24, 10), [COURT[0], '#7c5a4c', '#a5835c'], 2);
  }
  for (const x of [74, 170, 372]) {
    p.shade(polygon([x - 15, 14], [x + 15, 14], [x + 15, 112], [x, 128], [x - 15, 112]), ['#5e1f33', '#93304a', '#c4566a'], 2);
    p.fill(join(rect(x - 15, 20, 30, 3), rect(x - 15, 102, 30, 3)), '#e3a53a');
    // His sign, before the candles: a crown over a sun
    p.fill(join(disk(x, 66, 8), polygon([x - 9, 50], [x - 9, 40], [x - 4, 45], [x, 38], [x + 4, 45], [x + 9, 40], [x + 9, 50])), '#e3a53a');
  }
  // The throne, whole and gilded
  p.shade(polygon([238, 196], [242, 62], [256, 40], [292, 26], [328, 40], [342, 62], [346, 196]), ['#3a2424', '#5f3524', '#935632'], 3);
  p.shade(polygon([250, 190], [253, 70], [292, 44], [331, 70], [334, 190]), ['#4a1a2c', '#5e1f33', '#7a2a40'], 2);
  for (const [x, y] of [[242, 58], [292, 24], [342, 58]]) p.shade(disk(x, y, 6), ['#935632', '#e3a53a', '#ffe08a'], 1);
  p.below(() => 184, '#3e2832', '#7c5a4c', 1);
  p.shade(rect(160, 180, 236, 8), ['#50333c', '#6e4a4a', '#8a6650'], 1);
  p.shade(rect(140, 188, 276, 10), ['#452c37', '#64434a', '#7c5a4c'], 1);
  p.fill(polygon([214, 180], [366, 180], [384, 210], [196, 210]), '#7a2a40');
  p.fill(join(polygon([214, 180], [219, 180], [203, 210], [196, 210]), polygon([361, 180], [366, 180], [384, 210], [377, 210])), '#c98a4b');
}
// Where Oswin listens to his candles, a hundred years later: niches in the wall, one flame in each.
// js/cutscenes.js lights them; both use the same places.
const NICHES = Array.from({ length: 15 }, (_, i) => [24 + i % 5 * 42, 54 + Math.floor(i / 5) * 54]);
function gallery(p) {
  p.below(() => 0, STONE[1]);
  wall(p, 190, ['#262a42', '#2f3450', '#383d59']);
  NICHES.forEach(([x, y], i) => {
    const hole = grow => join(rect(x - 11 - grow, y - 22, 22 + 2 * grow, 26 + grow), disk(x, y - 22, 11 + grow, 12 + grow));
    p.shade(hole(4), [STONE[0], STONE[2], '#4d5371'], 1);
    p.fill(hole(0), '#191b2c');
    p.shade(rect(x - 3, y - 12, 7, 16), TALLOW, 1);
    for (let k = 0; k < 3; k++) p.shade(rect(x - 9 + k * 7 + i % 2, y + 5, 3, p.random(4, 17)), TALLOW, 1);
    p.shade(rect(x - 14, y + 3, 28, 4), TALLOW, 1);
  });
  // A broken arch on the other side, and tallow that came down through it
  p.shade(polygon([236, 0], [262, 0], [256, 60], [250, 190], [234, 190]), [STONE[0], '#3a3f5c', '#525877'], 2);
  p.fill(polygon([262, 0], [440, 0], [440, 190], [252, 190], [258, 60]), '#1d2035');
  p.shade(rect(414, 0, 26, 190), [STONE[0], '#3a3f5c', '#525877'], 2);
  for (let x = 264; x < 414; x += p.random(6, 15)) p.shade(rect(x, 0, 4, 8 + p.random(0, 46)), TALLOW, 1);
  p.below(() => 188, '#2a2e48', '#4d5371', 1);
  for (let i = 0; i < 9; i++) p.fill(line(220 + (i - 4) * 40, 190, 220 + (i - 4) * 74, 210, 1), STONE[0]);
  for (let i = 0; i < 16; i++) { const x = p.random(4, 226); p.shade(rect(x, 196 - p.random(3, 12), 4, 16), TALLOW, 1); }
}
// The same hall on the last night, from the foot of the steps: the glass is gone and the moon comes in.
function ruin(p) {
  p.below(() => 0, '#23263c');
  wall(p, 170, ['#1e2136', '#282c45', '#31364f']);
  p.shade(disk(300, 50, 58), [STONE[0], '#3a3f5c', '#525877'], 3);
  p.fill(disk(300, 50, 50), '#33405f');
  p.fill(disk(318, 40, 20), '#566482');
  p.shade(disk(318, 40, 15), ['#8d9bb0', '#a3b0c0', '#aebac6'], 3);
  for (let i = 0; i < 6; i++) {
    const [dx, dy] = [Math.cos(i / 6 * Math.PI + 0.3), Math.sin(i / 6 * Math.PI + 0.3)];
    p.fill(line(300 - dx * 50, 50 - dy * 50, 300 - dx * (12 + i * 5), 50 - dy * (12 + i * 5), 3, 1.5), STONE[0]);
    if (i % 2) p.fill(line(300 + dx * 50, 50 + dy * 50, 300 + dx * 24, 50 + dy * 24, 3, 1.5), STONE[0]);
  }
  for (const [x, top, lean] of [[18, 0, 0], [150, 74, 5], [398, 0, 0]]) {
    p.shade(polygon([x + lean, top], [x + 9 + lean, top + (top ? 9 : 0)], [x + 20 + lean, top], [x + 20, 184], [x, 184]), [STONE[0], '#3a3f5c', '#525877'], 2);
    for (let i = 0; i < 5; i++) p.shade(rect(x + lean + i * 4, top + 6, 3, p.random(12, 60)), TALLOW, 1);
  }
  // Torn banners
  for (const x of [88, 222]) p.shade(polygon([x - 13, 8], [x + 13, 8], [x + 13, 62], [x + 7, 82], [x + 3, 64], [x - 3, 100], [x - 8, 70], [x - 13, 88]), ['#33202f', '#40283f', '#5a3a50'], 1);
  p.below(() => 172, '#262a42', '#4d5371', 1);
  p.shade(rect(188, 170, 252, 12), [STONE[0], '#3a3f5c', '#5a6080'], 1);
  p.shade(rect(170, 182, 270, 12), [STONE[0], '#333853', '#525877'], 1);
  p.shade(rect(150, 194, 290, 18), [STONE[0], '#2c304a', '#454b69'], 1);
  // Moonlight down the steps, and all the dead candles
  p.fill(polygon([256, 170], [348, 170], [330, 182], [232, 182]), '#454b69');
  p.fill(polygon([232, 184], [330, 184], [312, 194], [208, 194]), '#3f4562');
  for (let i = 0; i < 40; i++) {
    const x = i % 2 ? p.random(140, 214) : p.random(0, 430);
    const y = x > 188 ? [172, 184, 198][i % 3] : p.random(182, 208);
    const tall = p.random(4, 14);
    p.shade(rect(Math.round(x), Math.round(y - tall), 4, Math.round(tall)), TALLOW, 1);
  }
}
// For the close shots: only lights out of focus, warm or cold.
const lights = (ground, tones) => p => {
  p.below(() => 0, ground);
  p.below(ridge(p.random, 120, 24, 150), tones[0]);
  for (let i = 0; i < 46; i++) {
    const [x, y, r] = [p.random(0, WIDTH), p.random(0, HEIGHT), p.random(3, 15)];
    p.fill(disk(x, y, r), tones[1 + i % 3]);
    if (r > 8) p.fill(disk(x, y, r * 0.55), tones[2 + i % 3]);
  }
};
// Where the candles are made: shelves of souls, a cauldron and a long table in front.
const TABLE = 152;
function workshop(p) {
  p.below(() => 0, TIMBER[0]);
  for (let x = 0; x < WIDTH; x += 22) p.shade(rect(x, 0, 21, 170), ['#1e1b28', '#28232f', '#312a36'], 1);
  for (const y of [44, 84, 122]) {
    for (let x = 142; x < 424; x += p.random(9, 16)) if (x < 274 || x > 290) taper(p, Math.round(x), y, Math.round(p.random(10, 24)), p.random() < 0.55);
    p.shade(rect(134, y, 300, 5), TIMBER, 1);
  }
  for (const x of [134, 280, 428]) p.shade(rect(x, 0, 6, 160), TIMBER, 1);
  // Candles just dipped, hung by their wicks
  p.shade(rect(8, 22, 112, 4), TIMBER, 1);
  for (let x = 16; x < 116; x += 11) { p.fill(rect(x + 1, 26, 1, 8), TALLOW[0]); p.shade(rect(x, 34, 4, Math.round(p.random(18, 30))), TALLOW, 1); }
  // The cauldron over its fire
  p.fill(disk(58, 156, 56, 40), '#3a2630');
  p.fill(disk(58, 158, 42, 30), '#553028');
  p.shade(join(disk(58, 118, 34, 30), rect(24, 96, 68, 20)), ['#161624', '#262739', '#414459'], 3);
  p.shade(rect(20, 92, 76, 7), ['#262739', '#414459', '#5d617a'], 1);
  p.fill(disk(58, 93, 33, 3), TALLOW[2]);
  for (const [x, size] of [[30, 26], [40, 60], [66, 48], [80, 70]]) p.shade(rect(x, 90, 4, size * 0.5), TALLOW, 1);
  // Table
  p.shade(rect(0, TABLE, WIDTH, 12), ['#3a2c34', '#573f40', '#7c5a4c'], 2);
  p.below(() => TABLE + 12, '#1d1925');
  for (let x = 8; x < WIDTH; x += 46) p.shade(rect(x, TABLE + 13, 44, 50), ['#1a1722', '#241f2b', '#2d2631'], 1);
  for (const x of [20, 150, 330, 402]) p.shade(disk(x, TABLE + 9, 12, 3), TALLOW, 1);
}
// A poor kitchen at night. The candle on the table is the only light; js/cutscenes.js sets its flame (WIDOW_FLAME).
const BOARD = 158;
function kitchen(p) {
  p.below(() => 0, '#211d2b');
  for (const [r, tone] of [[128, '#2a2330'], [94, '#382a33'], [62, '#4b3434'], [36, '#644434']]) p.fill(disk(258, 100, r, r * 0.9), tone);
  // Uneven stones, some of them caught by the light
  for (let row = 0; row < 11; row++) for (let x = row % 2 ? -14 : 0; x < WIDTH; x += 34) {
    if (p.random() < 0.5) continue;
    const near = Math.hypot(x + 16 - 258, row * 15 + 7 - 100);
    p.shade(rect(x + 1, row * 15 + 1, 31, 13), near < 70 ? ['#4b3434', '#5a3e38', '#745040'] : near < 125 ? ['#2a2330', '#3a2d36', '#4b3a3e'] : ['#1d1a27', '#262130', '#302a39'], 1);
  }
  // Window: the moon, and bars
  p.shade(rect(40, 26, 50, 62), TIMBER, 2);
  p.fill(rect(45, 31, 40, 52), '#2b3350');
  p.fill(disk(72, 47, 8), '#93a1b4');
  p.fill(join(rect(64, 31, 3, 52), rect(45, 56, 40, 3)), TIMBER[0]);
  // Shelf with bowls, and herbs hung to dry
  p.shade(rect(322, 66, 104, 5), TIMBER, 1);
  for (const [x, wide, tall] of [[330, 20, 11], [358, 14, 19], [380, 22, 9], [408, 12, 15]]) { p.shade(rect(x, 66 - tall, wide, tall), ['#3a2c34', '#5d4540', '#856350'], 2); p.shade(rect(x - 1, 64 - tall, wide + 2, 3), ['#3a2c34', '#6b4d40', '#97725a'], 1); }
  p.shade(rect(0, 8, WIDTH, 9), TIMBER, 2);
  for (const [x, size] of [[132, 26], [152, 34], [340, 22], [372, 28]]) { p.fill(rect(x, 17, 1, 9), TIMBER[2]); for (let i = -3; i <= 3; i++) p.fill(line(x, 25, x + i * 2.4, 25 + size - Math.abs(i) * 3, 2, 1), ['#3d4a42', '#55604c'][Math.abs(i) % 2]); }
  // An empty chair across the table, and the bowl nobody uses
  p.shade(join(rect(330, 92, 6, 90), rect(384, 92, 6, 90)), ['#2b2028', '#4a3632', '#6b4d40'], 2);
  for (const y of [97, 113]) p.shade(rect(335, y, 50, 7), ['#2b2028', '#4a3632', '#6b4d40'], 1);
  for (const x of [346, 358, 370]) p.shade(rect(x, 120, 4, 60), ['#2b2028', '#4a3632', '#6b4d40'], 1);
  // Table
  p.shade(rect(0, BOARD, WIDTH, 13), ['#3a2c34', '#6b4a3c', '#97725a'], 2);
  p.fill(disk(258, BOARD + 5, 64, 4), '#b08560');
  p.below(() => BOARD + 13, '#1b1722');
  for (let x = 8; x < WIDTH; x += 52) p.shade(rect(x, BOARD + 14, 50, 40), ['#181420', '#211c29', '#2a2431'], 1);
  p.shade(polygon([340, 147], [374, 147], [367, 160], [347, 160]), ['#3a2c34', '#5d4540', '#856350'], 2);
  p.shade(rect(338, 145, 38, 4), ['#5d4540', '#856350', '#b08a68'], 1);
  // The candle, in a clay dish
  p.shade(disk(258, BOARD + 4, 21, 5), ['#5d4540', '#856350', '#b08a68'], 2);
  p.shade(rect(249, 118, 18, 42), TALLOW, 3);
  for (const [x, tall] of [[247, 22], [254, 12], [264, 28]]) p.shade(join(rect(x, 119, 5, tall), disk(x + 2.5, 119 + tall, 2.5, 3)), TALLOW, 1);
  p.fill(disk(258, 118, 9, 2.4), '#e2cfa4');
  p.fill(rect(257, 112, 2, 6), '#231f2c');
}
// The oldest grave of the hill, close, with its candle. js/cutscenes.js lights its letters, which have the same places.
const FIRST_NAME = { x: 262, y: 88, size: 3, step: 18 };
const LETTERS = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'], T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
};
function firstGrave(p) {
  p.sky(NIGHT, 150);
  p.moon(78, 46, 21, ['#2c3553', '#36415f', '#46526f']);
  p.cloud(170, 40, 92, ['#29304b', '#364060', '#465273']);
  p.cloud(396, 26, 60, ['#232942', '#2f3856', '#3d4868']);
  p.below(ridge(p.random, 136, 12, 110), '#262d47');
  for (let x = -4; x < WIDTH; x += p.random(16, 34)) p.pine(x, 160 + p.random(-3, 4), p.random(26, 48), ['#171b2d', '#1c2137', '#242a43']);
  p.below(ridge(p.random, 162, 5, 140), '#1c2236', '#2b334d', 1);
  const far = ['#1f2439', '#2f3652', '#465070'];
  for (const [x, tall, wide] of [[12, 26, 17], [44, 34, 19], [86, 22, 16], [206, 30, 18], [412, 28, 19]]) p.shade(join(rect(x, 172 - tall, wide, tall), disk(x + wide / 2, 172 - tall, wide / 2, 7)), far, 2);
  p.bareTree(420, 176, 128, '#151928', -0.14);
  p.below(ridge(p.random, 180, 1.6, 120), '#252b42', '#3b4563', 1);
  // The stone: a round head, a worn edge, moss and a crack
  const tones = ['#343a55', '#50587a', '#7a86a6'];
  const shape = grow => join(rect(243 - grow, 74, 140 + 2 * grow, 118), disk(313, 74, 70 + grow, 40 + grow));
  p.shade(shape(0), tones, 4);
  p.fill({ box: [248, 40, 378, 190], has: (x, y) => shape(-7).has(x, y) && !shape(-9).has(x, y) }, tones[0]);
  for (let i = 0; i < 70; i++) { const [x, y] = [p.random(258, 368), p.random(46, 186)]; if (shape(-10).has(x, y)) p.fill(rect(Math.round(x), Math.round(y), 1 + i % 3, 1), i % 2 ? '#454d6d' : '#5f6888'); }
  p.fill(join(rect(311, 50, 4, 26), rect(303, 57, 20, 4)), tones[0]);
  p.fill(join(rect(312, 51, 1, 25), rect(304, 58, 19, 1)), '#2a2f47');
  [...'ALDITH'].forEach((letter, i) => LETTERS[letter].forEach((row, dy) => [...row].forEach((dot, dx) => {
    if (dot !== '#') return;
    const [x, y] = [FIRST_NAME.x + i * FIRST_NAME.step + dx * 3, FIRST_NAME.y + dy * 3];
    p.fill(rect(x + 1, y + 1, 3, 3), '#8d98b6');
    p.fill(rect(x, y, 3, 3), '#23283e');
  })));
  for (const [y, wide] of [[122, 72], [131, 54]]) for (let x = 313 - wide / 2; x < 313 + wide / 2; x += p.random(4, 9)) p.fill(rect(Math.round(x), y + Math.round(p.random(0, 2)), 3, 2), tones[0]);
  p.fill(join(line(383, 112, 362, 122, 2, 1), line(362, 122, 365, 136, 1), line(365, 136, 350, 152, 1)), '#2a2f47');
  for (let i = 0; i < 40; i++) p.fill(disk(p.random(244, 296), p.random(168, 188), p.random(1, 4), 2), ['#3f4a48', '#4d5b4e'][i % 2]);
  p.shade(rect(234, 184, 158, 10), ['#2a2f47', '#434b6a', '#69749a'], 2);
  p.below(ridge(p.random, 192, 1.2, 90), '#222840', '#36405c', 1);
  p.grass(() => 188, ['#28304a', '#303a55', '#1c2236'], 170, 6);
}
// The road to the house, at night. The window is still lit.
const ROAD = 186;
function road(p) {
  p.sky(NIGHT, 150);
  p.moon(330, 42, 17, ['#2c3553', '#36415f', '#46526f']);
  p.cloud(250, 34, 80, ['#29304b', '#364060', '#465273']);
  p.below(ridge(p.random, 126, 14, 120), '#252c46');
  for (let x = -4; x < WIDTH; x += p.random(13, 24)) p.pine(x, 152 + p.random(-3, 4), p.random(34, 62), ['#171b2d', '#1c2137', '#242a43']);
  p.below(ridge(p.random, 150, 4, 160), '#1c2236', '#2b334d', 1);
  // The house
  p.shade(rect(26, 112, 92, 74), ['#1b1c2c', '#2b2b3d', '#3b3a4d'], 2);
  for (const x of [26, 70, 114]) p.shade(rect(x, 112, 5, 74), TIMBER, 1);
  p.shade(rect(26, 142, 92, 4), TIMBER, 1);
  p.shade(polygon([14, 116], [40, 72], [104, 72], [130, 116]), ['#171826', '#24253a', '#373a55'], 2);
  for (let y = 80; y < 114; y += 8) p.fill(line(38 - (y - 72) * 0.55, y, 106 + (y - 72) * 0.55, y, 1), '#1b1c2c');
  p.shade(rect(92, 58, 11, 22), ['#1b1c2c', '#2b2b3d', '#3b3a4d'], 1);
  p.fill(rect(40, 122, 20, 16), '#7c4326');
  p.fill(rect(42, 124, 16, 12), EMBER[2]);
  p.fill(rect(46, 127, 8, 9), EMBER[3]);
  p.fill(join(rect(49, 124, 2, 12), rect(42, 129, 16, 1)), '#231f2c');
  p.shade(rect(82, 150, 22, 36), ['#1e1822', '#33262a', '#4a3632'], 1);
  p.fill(rect(98, 168, 2, 2), EMBER[1]);
  p.bareTree(160, 186, 100, '#151928', -0.08);
  p.below(ridge(p.random, ROAD, 1.4, 90), '#262b40', '#38405a', 2);
  for (let i = 0; i < 80; i++) p.fill(rect(Math.round(p.random(0, WIDTH)), Math.round(p.random(ROAD + 4, HEIGHT)), Math.round(p.random(4, 14)), 1), ['#1f2436', '#31384f'][i % 2]);
  p.fill(polygon([34, ROAD + 2], [66, ROAD + 2], [84, HEIGHT], [20, HEIGHT]), '#3f3438');
}
// The brother's room. He sleeps; the door is open.
function cottage(p) {
  p.below(() => 0, '#262333');
  for (let x = -8; x < WIDTH; x += 26) p.shade(rect(x, 0, 25, 178), ['#1f1c2b', '#2b2737', '#363143'], 1);
  p.shade(rect(0, 18, WIDTH, 9), TIMBER, 2);
  for (const x of [14, 250, 372]) p.shade(rect(x, 0, 11, 180), TIMBER, 2);
  // Window and moonlight
  p.shade(rect(112, 40, 66, 62), TIMBER, 2);
  p.fill(rect(117, 45, 56, 52), '#33405f');
  p.fill(disk(152, 62, 9), '#93a1b4');
  p.fill(join(rect(144, 45, 3, 52), rect(117, 69, 56, 3)), TIMBER[0]);
  // The open door, with the night behind it
  p.shade(rect(282, 60, 80, 122), TIMBER, 2);
  p.fill(rect(289, 67, 66, 115), '#222a43');
  p.fill(rect(289, 128, 66, 54), '#1a2034');
  for (const [x, size] of [[300, 50], [324, 64], [346, 44]]) p.pine(x, 150, size, ['#171b2d', '#1b2035', '#212740']);
  p.below(() => 180, '#2b2430', '#43363d', 1);
  for (let y = 187; y < HEIGHT; y += 9) p.fill(rect(0, y, WIDTH, 1), '#201b27');
  p.fill(polygon([292, 181], [352, 181], [330, HEIGHT], [240, HEIGHT]), '#363349');
  // Bed: headboard, mattress, pillow, the sleeper and his blanket
  p.shade(rect(40, 104, 9, 82), ['#2b2028', '#4a3632', '#6b4d40'], 2);
  p.shade(rect(214, 134, 8, 52), ['#2b2028', '#4a3632', '#6b4d40'], 2);
  p.shade(rect(48, 158, 168, 16), ['#2b2028', '#4a3632', '#6b4d40'], 2);
  p.shade(rect(48, 146, 168, 14), ['#5b586e', '#807d92', '#a5a3b2'], 2);
  p.shade(disk(72, 144, 21, 7), ['#7c7a8f', '#a5a3b2', '#c9c8d0'], 2);
  // Face to the ceiling: chin to the right
  p.shade(join(disk(80, 134, 11, 9), disk(90, 136, 7, 6), polygon([83, 128], [88, 121], [90, 130])), ['#7a5550', '#b08578', '#d3a994'], 2);
  p.fill(join(disk(70, 135, 9, 9), polygon([64, 132], [70, 124], [79, 124], [76, 131], [72, 136])), '#3a2a30');
  p.fill(join(rect(80, 129, 4, 1), rect(92, 131, 1, 3)), '#3a2a30');
  p.fill({ box: [90, 118, 216, 162], has: (x, y) => x > 90 + (y < 140 ? (140 - y) * 0.7 : 0) && y > 128 - 8 * Math.sin((x - 96) / 120 * Math.PI) - (x > 190 ? 5 : 0) && y < 162 }, '#2f4d78');
  p.fill({ box: [90, 118, 216, 162], has: (x, y) => { const top = 128 - 8 * Math.sin((x - 96) / 120 * Math.PI) - (x > 190 ? 5 : 0); return x > 100 && y > top && y < top + 3; } }, '#6c8fb8');
  for (const [x, lean] of [[122, 8], [150, -4], [178, 6], [200, 3]]) p.fill(line(x, 126, x + lean, 160, 3, 1), '#243b60');
  p.fill(polygon([92, 141], [104, 129], [112, 128], [104, 146], [94, 150]), '#8db4d6');
}
// From the cemetery over the valley to the king's castle.
function valley(dawn) {
  const tones = dawn ? DAWN : NIGHT;
  const [far, middle, near] = dawn ? ['#6b5674', '#4c4562', '#363550'] : ['#2c3552', '#232a43', '#1a2036'];
  return p => {
    p.sky(tones, 132);
    if (dawn) { p.fill(disk(318, 112, 62), '#dcae90'); p.fill(disk(318, 112, 44), '#e8c29b'); p.fill(disk(318, 112, 27), '#f8e3b8'); }
    else p.moon(318, 48, 20, ['#2c3553', '#36415f', '#46526f']);
    p.cloud(64, 46, 96, dawn ? ['#6b5674', '#93707f', '#c4958a'] : ['#29304b', '#364060', '#465273']);
    p.cloud(208, 26, 60, dawn ? ['#574a6c', '#7b5d7a', '#a7797f'] : ['#232942', '#2f3856', '#3d4868']);
    p.below(ridge(p.random, 122, 12, 90), far);
    p.fill(polygon([262, 150], [300, 100], [352, 98], [396, 150]), middle);
    castle(p, 322, 102, dawn ? ['#3a3753', '#4c4562', '#7b6478'] : ['#12162a', '#1a2036', '#2b334f'], !dawn);
    p.below(ridge(p.random, 144, 7, 110), middle);
    for (let x = 0; x < WIDTH; x += p.random(11, 26)) p.pine(x, 158 + p.random(-6, 4), p.random(16, 32), dawn ? ['#2f2e47', '#3a3853', '#5a4f69'] : ['#141829', '#1a1f34', '#232a43']);
    // The road goes down from the gate and up to the castle
    const path = dawn ? '#8a6c74' : '#38415c';
    p.fill(polygon([150, HEIGHT], [252, HEIGHT], [226, 180], [240, 166], [286, 154], [300, 138], [314, 122], [319, 118], [323, 118], [320, 126], [310, 141], [296, 158], [250, 170], [236, 180], [204, 194]), path);
    const hill = x => 186 - 12 * Math.max(0, 1 - x / 150) - 10 * Math.max(0, (x - 290) / 150);
    p.fill({ box: [0, 160, WIDTH, HEIGHT], has: (x, y) => y > hill(x) && (x < 176 + (y - 186) * -0.7 || x > 236 + (y - 186) * 0.7) }, near);
    p.grass(x => hill(x) - 7, dawn ? ['#4c4562', '#5a4f69'] : ['#28304a', '#303a55'], 150, 5);
    // Graves, and the gate left open
    const slab = dawn ? ['#3a3853', '#57506c', '#93798a'] : ['#181c2e', '#2b3149', '#444d6b'];
    for (const [x, tall, wide] of [[14, 34, 18], [48, 24, 20], [382, 32, 19], [414, 22, 18]]) p.shade(join(rect(x, hill(x) - tall + 8, wide, tall), disk(x + wide / 2, hill(x) - tall + 8, wide / 2, 7)), slab, 2);
    for (const x of [84, 344]) {
      p.shade(rect(x, hill(x) - 64, 13, 72), slab, 2);
      p.shade(rect(x - 3, hill(x) - 68, 19, 6), slab, 1);
      p.shade(disk(x + 6.5, hill(x) - 73, 5, 5), slab, 1);
    }
    for (let i = 0; i < 6; i++) p.fill(join(rect(328 - i * 5, hill(330) - 52 + i, 2, 58 - i), polygon([326 - i * 5, hill(330) - 51 + i], [329 - i * 5, hill(330) - 57 + i], [332 - i * 5, hill(330) - 51 + i])), slab[0]);
    p.fill(join(line(302, hill(330) - 38, 344, hill(330) - 44, 2), line(302, hill(330) - 6, 344, hill(330) - 8, 2)), slab[0]);
  };
}
// Black water. The bank is on the right, out of sight until the camera moves.
const SHORE = 98;
function lake(p) {
  p.sky(NIGHT, SHORE);
  p.moon(96, 34, 14, ['#2c3553', '#36415f', '#46526f']);
  p.below(ridge(p.random, SHORE - 16, 8, 90), '#1d2338');
  for (const [x, size, lean] of [[30, 70, 0.1], [168, 60, -0.1], [226, 82, 0.08], [300, 66, -0.12], [402, 88, 0.05]]) p.bareTree(x, SHORE, size, '#151a2b', lean);
  p.below(() => SHORE, '#161b2d', '#3c4766', 1);
  p.fill(polygon([88, SHORE + 2], [104, SHORE + 2], [122, 186], [70, 186]), '#222a43');
  for (let i = 0; i < 90; i++) {
    const y = Math.round(SHORE + 4 + p.random() ** 1.4 * 108);
    p.fill(rect(Math.round(p.random(-20, WIDTH)), y, Math.round(p.random(8, 16 + (y - SHORE) * 0.4)), 1), ['#2a334e', '#10141f', '#36415f'][i % 3]);
  }
  p.fill({ box: [300, 150, WIDTH, HEIGHT], has: (x, y) => y > 178 + 26 * Math.max(0, (344 - x) / 34) ** 1.5 + Math.sin(x / 9) }, '#1f2536');
  p.fill({ box: [310, 150, WIDTH, HEIGHT], has: (x, y) => { const top = 178 + 26 * Math.max(0, (344 - x) / 34) ** 1.5 + Math.sin(x / 9); return y > top && y < top + 2; } }, '#3c4766');
  for (let i = 0; i < 34; i++) {
    const x = i % 3 ? p.random(0, 70) : p.random(300, 336);
    const top = p.random(160, 190);
    p.fill(line(x, 214, x + p.random(-5, 5), top, 2, 1), ['#0f1322', '#1b2136'][i % 2]);
    if (i % 3 === 0) p.fill(disk(x, top + 4, 2, 5), '#3a2a34');
  }
}
// The cemetery at first light, with nothing burning on the graves. js/cutscenes.js sets the stones.
function rest(p) {
  p.sky(DAWN, 128);
  p.fill(disk(86, 120, 58), '#dcae90');
  p.fill(disk(86, 120, 40), '#e8c29b');
  p.fill(disk(86, 120, 24), '#f8e3b8');
  p.cloud(180, 42, 110, ['#574a6c', '#7b5d7a', '#a7797f']);
  p.cloud(330, 66, 74, ['#6b5674', '#93707f', '#c4958a']);
  p.below(ridge(p.random, 126, 9, 100), '#6b5674');
  // Church
  p.shade(rect(352, 84, 46, 70), ['#3f3a56', '#544b66', '#8b6f7f'], 2);
  p.shade(polygon([346, 88], [375, 58], [404, 88]), ['#363550', '#443f5b', '#7b6478'], 2);
  p.shade(rect(338, 66, 18, 88), ['#3f3a56', '#544b66', '#8b6f7f'], 2);
  p.shade(polygon([334, 68], [347, 26], [360, 68]), ['#363550', '#443f5b', '#7b6478'], 2);
  p.fill(join(rect(344, 78, 6, 12), disk(347, 78, 3, 5)), '#2f2e47');
  p.below(ridge(p.random, 146, 4, 130), '#4c4562', '#7b6478', 1);
  p.bareTree(214, 158, 118, '#2f2e47', 0.1);
  for (let x = 0; x < WIDTH; x += 13) p.fill(join(rect(x, 132, 2, 30), polygon([x - 1.5, 133], [x + 1, 126], [x + 3.5, 133])), '#363550');
  p.fill(join(rect(0, 139, WIDTH, 2), rect(0, 154, WIDTH, 2)), '#363550');
  p.below(ridge(p.random, 162, 2, 150), '#3d3a55', '#6d5b72', 1);
  p.grass(() => 160, ['#4c4562', '#5f526c', '#322f49'], 170, 5);
}

// A passage of the castle: tall windows on one side, and the wax he loses as he walks.
function passage(p) {
  p.below(() => 0, '#23263c');
  wall(p, 176, ['#1f2238', '#292d46', '#333852']);
  for (const x of [52, 160, 268, 376]) {
    const hole = grow => join(rect(x - 17 - grow, 48, 34 + 2 * grow, 82 + grow), disk(x, 48, 17 + grow, 30 + grow));
    p.shade(hole(6), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.fill(hole(0), '#33405f');
    p.fill({ box: hole(0).box, has: (px, py) => hole(0).has(px, py) && py > 92 + 6 * Math.sin(px / 9) }, '#2b3350');
    for (let i = 0; i < 5; i++) p.fill(rect(x - 14 + p.random(0, 28), 26 + p.random(0, 60), 1, 1), '#a3b0c0');
    p.fill(join(rect(x - 1, 20, 2, 110), rect(x - 17, 62, 34, 2), rect(x - 17, 96, 34, 2)), STONE[0]);
  }
  p.below(() => 176, '#2a2e48', '#4d5371', 1);
  // Light on the floor
  for (const x of [52, 160, 268, 376]) p.fill(polygon([x - 17, 178], [x + 17, 178], [x - 12, HEIGHT], [x - 58, HEIGHT]), '#3a4465');
  for (const x of [-2, 106, 214, 322, 430]) {
    p.shade(rect(x - 8, 0, 16, 180), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.shade(rect(x - 12, 170, 24, 10), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.shade(polygon([x - 40, 0], [x + 40, 0], [x + 12, 14], [x + 8, 34], [x - 8, 34], [x - 12, 14]), [STONE[0], '#333853', '#454b69'], 1);
  }
  for (let x = 0; x < 200; x += p.random(12, 30)) p.shade(disk(x, 199 + p.random(-3, 4), p.random(5, 13), 2.4), TALLOW, 1);
}
// Where he is poured again: a round hall of brick with a furnace at each side, and chains over the vat.
function foundry(p) {
  p.below(() => 0, '#2a1f28');
  wall(p, 190, ['#231a24', '#33252b', '#402c2e']);
  p.shade(disk(216, 150, 150, 142), ['#33252b', '#3e2a2c', '#4c322e'], 2);
  p.fill(disk(216, 156, 134, 130), '#3a2526');
  p.fill(disk(216, 170, 106, 104), '#4a2c26');
  p.fill(disk(216, 186, 78, 78), '#643725');
  p.fill(disk(216, 200, 52, 54), '#7c4326');
  for (const x of [38, 398]) {
    p.shade(polygon([x - 40, 200], [x - 34, 84], [x - 18, 62], [x - 14, 0], [x + 14, 0], [x + 18, 62], [x + 34, 84], [x + 40, 200]), ['#1b1620', '#33262c', '#4a3432'], 3);
    p.fill(join(rect(x - 20, 124, 40, 46), disk(x, 124, 20, 18)), '#1b1620');
    p.fill(join(rect(x - 16, 132, 32, 38), disk(x, 132, 16, 16)), EMBER[0]);
    p.fill(polygon([x - 14, 170], [x - 12, 146], [x - 5, 156], [x - 1, 130], [x + 5, 152], [x + 11, 140], [x + 14, 170]), EMBER[1]);
    p.fill(polygon([x - 8, 170], [x - 4, 156], [x, 146], [x + 5, 158], [x + 8, 170]), EMBER[2]);
    for (let i = -2; i < 3; i++) p.fill(rect(x + i * 8 - 1, 116, 2, 54), '#1b1620');
    p.shade(rect(x - 26, 170, 52, 6), ['#1b1620', '#4a3432', '#6b4a3e'], 1);
  }
  for (const [x, long] of [[112, 92], [140, 58], [292, 66], [324, 104]]) {
    for (let y = 0; y < long; y += 7) p.fill(y % 2 ? rect(x - 1, y, 2, 7) : join(rect(x - 2, y, 1, 6), rect(x + 2, y, 1, 6), rect(x - 2, y, 4, 1)), '#17131c');
    p.shade(polygon([x - 11, long], [x + 11, long], [x + 8, long + 14], [x - 8, long + 14]), ['#1b1620', '#3a2d33', '#5a4441'], 1);
    for (let i = 0; i < 2; i++) p.shade(rect(x - 6 + i * 8, long + 2, 3, p.random(14, 30)), TALLOW, 1);
  }
  // The crucible that pours him, right over the vat
  p.fill(join(rect(190, 0, 3, 12), rect(239, 0, 3, 12)), '#17131c');
  p.shade(polygon([184, 8], [248, 8], [240, 26], [226, 34], [206, 34], [192, 26]), ['#1b1620', '#3a2d33', '#5a4441'], 2);
  p.shade(rect(180, 5, 72, 5), ['#1b1620', '#4a3432', '#6b4a3e'], 1);
  for (const x of [192, 202, 228, 238]) p.shade(rect(x, 9, 4, p.random(8, 20)), TALLOW, 1);
  p.below(() => 192, '#231a22', '#6b4a3e', 1);
  for (let i = 0; i < 26; i++) { const x = p.random(0, 430); p.shade(rect(x, 198 - p.random(3, 9), 5, 14), TALLOW, 1); }
}
// The rendering pits from above: ledges of rock, vats on them and the fire at the bottom.
function pits(p) {
  p.sky(['#211a2a', '#2c2029', '#3f2828', '#5c3426', '#874825'], 200);
  p.below(ridge(p.random, 74, 30, 120), '#2a1f2a');
  for (let i = 0; i < 7; i++) { const x = 130 + i * 48; p.shade(polygon([x - p.random(8, 20), 0], [x + p.random(8, 20), 0], [x + p.random(-4, 4), p.random(18, 62)]), ['#1b1620', '#2a1f28', '#3b2a2e'], 1); }
  p.below(x => 174 + 5 * Math.sin(x / 17), EMBER[0]);
  p.below(x => 183 + 4 * Math.sin(x / 12 + 1), EMBER[1]);
  p.below(x => 194 + 3 * Math.sin(x / 9 + 2), EMBER[2]);
  const ledge = (x, y, wide) => p.shade(polygon([x, y], [x + wide, y - 2], [x + wide - 8, y + 12], [x + wide * 0.6, y + 24], [x + wide * 0.3, y + 15]), ['#1b1620', '#33262c', '#6b4532'], 2);
  for (const [x, y, wide] of [[196, 92, 62], [300, 70, 58], [380, 116, 70], [250, 142, 74], [352, 164, 66]]) {
    ledge(x, y, wide);
    const c = x + wide / 2;
    p.shade(polygon([c - 13, y - 21], [c + 13, y - 21], [c + 11, y], [c - 11, y]), ['#17131c', '#332a33', '#54444a'], 2);
    p.shade(rect(c - 15, y - 24, 30, 4), ['#17131c', '#4a3c42', '#6b5a5a'], 1);
    p.fill(rect(c - 5, y - 14, 10, 8), EMBER[1]);
    p.fill(rect(c - 3, y - 11, 6, 5), EMBER[2]);
    for (let i = 0; i < 3; i++) p.shade(rect(c - 12 + i * 9, y - 21, 3, p.random(5, 15)), TALLOW, 1);
  }
  // The rock where Edran stands
  p.shade(polygon([-4, 150], [96, 148], [146, 153], [128, 168], [112, 172], [96, 196], [70, 214], [-4, 214]), ['#1b1620', '#2c222a', '#7c4a30'], 2);
  for (let i = 0; i < 12; i++) p.fill(line(p.random(0, 90), p.random(160, 200), p.random(0, 90), p.random(160, 206), 1), '#1b1620');
  for (let i = 0; i < 50; i++) p.fill(rect(Math.round(p.random(120, 438)), Math.round(p.random(20, 176)), 1, 1 + i % 2), EMBER[1 + i % 3]);
}
// Before the throne room: the doorway, with the light of a great many candles behind it.
function doors(p) {
  p.below(() => 0, '#1d2034');
  wall(p, 190, ['#191b2c', '#24273c', '#2e324a']);
  p.shade(join(rect(108, 34, 208, 160), disk(212, 40, 104, 40)), [STONE[0], '#333853', '#454b69'], 4);
  p.shade(join(rect(120, 36, 184, 160), disk(212, 40, 92, 32)), [STONE[0], '#3a3f5c', '#525877'], 2);
  // Beyond
  p.fill(rect(128, 20, 168, 176), '#7c4326');
  p.fill(disk(212, 110, 74, 88), '#a85a22');
  p.fill(disk(212, 116, 46, 66), '#e08c2a');
  p.fill(disk(212, 124, 24, 44), EMBER[2]);
  p.fill(polygon([190, 196], [194, 100], [203, 84], [212, 76], [221, 84], [230, 100], [234, 196]), '#5c3426');
  p.fill(rect(128, 14, 168, 12), '#3a3f5c');
  for (const x of [54, 370]) {
    p.shade(rect(x - 16, 150, 32, 44), [STONE[0], '#333853', '#525877'], 2);
    // A king of stone at each side, with the face run off
    p.shade(polygon([x - 14, 150], [x - 17, 96], [x - 9, 80], [x + 9, 80], [x + 17, 96], [x + 14, 150]), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.shade(disk(x, 68, 9, 12), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.fill(polygon([x - 10, 60], [x - 10, 48], [x - 5, 55], [x, 46], [x + 5, 55], [x + 10, 48], [x + 10, 60]), '#525877');
    for (let i = 0; i < 6; i++) p.shade(rect(x - 14 + i * 5, 62 + (i % 2) * 20, 4, p.random(14, 60)), TALLOW, 1);
  }
  for (let x = 108; x < 312; x += p.random(7, 15)) p.shade(rect(x, 4 + p.random(0, 6), 5, p.random(10, 30)), TALLOW, 1);
  p.below(() => 190, '#262a42', '#4d5371', 1);
  p.fill(polygon([190, 192], [234, 192], [262, 210], [162, 210]), '#4a3a40');
}
// Behind the wall of tallow: a heap that goes up to the vault, with old things caught in it.
function heap(p) {
  p.below(() => 0, '#1a1c2c');
  for (let i = 0; i < 9; i++) p.fill(line(220, -40, 220 + (i - 4) * 74, 120, 3), '#262a40');
  p.below(ridge(p.random, 92, 40, 130), '#3d3a44');
  p.below(ridge(p.random, 124, 34, 90), '#54493f', '#6b5a4c', 2);
  p.below(ridge(p.random, 158, 22, 70), '#6b5a4c', '#97836a', 2);
  for (let i = 0; i < 70; i++) { const x = p.random(-4, WIDTH); p.shade(rect(x, p.random(80, 170), 4, p.random(10, 50)), ['#54493f', '#6b5a4c', '#97836a'], 1); }
  // A chair, a shield, a banner pole
  p.fill(join(rect(24, 92, 5, 52), rect(48, 84, 5, 60), rect(24, 112, 29, 5), rect(26, 98, 25, 3)), '#2a2430');
  p.shade(disk(398, 118, 17, 21), ['#33202f', '#5a3a50', '#7b6478'], 2);
  p.fill(join(rect(396, 98, 3, 40), rect(382, 114, 32, 3)), '#97836a');
  p.fill(line(330, 150, 362, 20, 4), '#2a2430');
  p.fill(polygon([360, 24], [396, 34], [388, 48], [398, 62], [350, 58]), '#40283f');
  for (let i = 0; i < 22; i++) { const x = Math.round(p.random(0, 430)); const y = Math.round(p.random(150, 205)); taper(p, x, y, p.random(6, 16), i % 3 === 0); }
  p.below(ridge(p.random, 196, 8, 60), '#97836a', '#c4ad88', 1);
}
// The vault over the throne, seen from the floor: every line goes up to the same point.
function vault(p) {
  p.below(() => 0, '#20233a');
  for (let i = 0; i < 24; i++) {
    const [a, b] = [i / 24 * TAU, (i + 1) / 24 * TAU];
    const at = (angle, r) => [220 + Math.cos(angle) * r, 58 + Math.sin(angle) * r];
    p.fill(polygon([220, 58], at(a, 360), at(b, 360)), i % 2 ? '#262a42' : '#2e324c');
    if (i % 4 === 0) p.fill(line(220, 58, ...at(a, 330), 7, 2), '#454b69');
  }
  for (const r of [150, 100, 60]) p.fill({ box: [0, 0, WIDTH, HEIGHT], has: (x, y) => Math.abs(Math.hypot(x - 220, y - 58) - r) < 2.5 }, '#3a3f5c');
  p.shade(disk(220, 58, 32), [STONE[0], '#454b69', '#5f6687'], 2);
  p.fill(disk(220, 58, 26), '#566482');
  p.fill(disk(220, 58, 18), '#8d9bb0');
  for (let i = 0; i < 40; i++) {
    const angle = p.random(0, TAU);
    const r = p.random(64, 250);
    const [x, y] = [220 + Math.cos(angle) * r, 58 + Math.sin(angle) * r];
    p.shade(rect(x, y, 4, p.random(8, 34)), TALLOW, 1);
  }
}
// A slab of the crypt with the lantern on it, for the arrow.
function slab(p) {
  p.below(() => 0, '#1d1c28');
  wall(p, 90, ['#191823', '#24222d', '#2c2932']);
  for (const [r, tone] of [[104, '#2a2430'], [76, '#3a2c30'], [50, '#553a2c'], [30, '#7c5230']]) p.fill(disk(76, 62, r), tone);
  p.below(() => 96, '#33303c', '#5a4c48', 2);
  p.fill({ box: [0, 98, WIDTH, HEIGHT], has: (x, y) => y > 98 && Math.hypot((x - 76) / 2.2, y - 98) < 62 }, '#453a3c');
  p.fill({ box: [0, 98, WIDTH, HEIGHT], has: (x, y) => y > 98 && Math.hypot((x - 76) / 2.2, y - 98) < 34 }, '#5f4a3e');
  // Names cut in the stone, worn away
  for (let row = 0; row < 4; row++) for (let x = 14 + row * 5; x < 430; x += p.random(6, 12)) if (p.random() < 0.8) p.fill(p.random() < 0.5 ? rect(Math.round(x), 120 + row * 24, 1, 8) : join(rect(Math.round(x), 120 + row * 24, 5, 1), rect(Math.round(x), 120 + row * 24, 1, 8)), '#262430');
  // The lantern
  p.fill(disk(76, 98, 26, 4), '#262430');
  p.shade(rect(58, 88, 36, 8), ['#17161f', '#3a3440', '#5f5560'], 1);
  p.fill(rect(61, 38, 30, 50), EMBER[1]);
  p.fill(rect(65, 44, 22, 44), EMBER[2]);
  p.fill(disk(76, 70, 6, 14), EMBER[3]);
  for (const x of [59, 75, 91]) p.fill(rect(x, 36, 2, 54), '#17161f');
  p.shade(polygon([56, 38], [66, 24], [86, 24], [96, 38]), ['#17161f', '#3a3440', '#5f5560'], 1);
  p.fill({ box: [62, 6, 90, 28], has: (x, y) => y < 26 && Math.abs(Math.hypot(x - 76, y - 20) - 10) < 1.4 }, '#17161f');
}

// The street of the village at midnight. js/cutscenes.js lights the windows; both use the same places.
const LANE_WINDOWS = [[34, 70], [62, 70], [34, 116], [146, 92], [172, 92], [159, 132], [262, 60], [288, 60], [262, 104], [314, 104], [382, 86], [408, 86], [382, 128]];
function lane(p) {
  p.sky(NIGHT, 140);
  p.moon(218, 34, 15, ['#2c3553', '#36415f', '#46526f']);
  p.cloud(236, 44, 90, ['#29304b', '#364060', '#465273']);
  p.below(ridge(p.random, 128, 12, 110), '#1d2338');
  const plaster = ['#23253a', '#343750', '#474b66'];
  for (const [x, wide, top, peak] of [[10, 88, 56, 14], [126, 70, 78, 42], [240, 100, 46, 4], [364, 80, 72, 34]]) {
    p.shade(rect(x, top, wide, 122), plaster, 2);
    for (const post of [0, wide / 2 - 2, wide - 5]) p.shade(rect(x + post, top, 5, 122), TIMBER, 1);
    for (const beam of [0, 40, 84]) p.shade(rect(x, top + beam, wide, 4), TIMBER, 1);
    p.fill(line(x + 4, top + 40, x + wide / 2, top + 4, 3), TIMBER[1]);
    p.shade(polygon([x - 9, top + 3], [x + wide / 2, peak], [x + wide + 9, top + 3]), ['#171826', '#24253a', '#373a55'], 2);
    for (let y = peak + 10; y < top; y += 8) p.fill(rect(x + wide / 2 - (y - peak) * (wide / 2 + 6) / (top - peak), y, (y - peak) * (wide + 12) / (top - peak), 1), '#1a1b2b');
    p.shade(rect(x + wide - 24, peak + 4, 9, 24), plaster, 1);
  }
  for (const [x, y] of LANE_WINDOWS) { p.shade(rect(x - 2, y - 2, 18, 21), TIMBER, 1); p.fill(rect(x, y, 14, 17), '#171927'); }
  for (const [x, y] of [[70, 140], [336, 138]]) { p.shade(rect(x - 2, y - 2, 22, 44), TIMBER, 1); p.shade(rect(x, y, 18, 42), ['#1e1822', '#33262a', '#4a3632'], 1); p.fill(rect(x + 13, y + 22, 2, 2), '#7c7a8f'); }
  p.below(ridge(p.random, 176, 1.5, 100), '#262b40', '#3d4663', 1);
  for (let i = 0; i < 150; i++) { const y = p.random(180, 208); p.fill(disk(p.random(0, WIDTH), y, 3 + (y - 178) * 0.12, 1.4), ['#1f2436', '#31384f', '#3a425c'][i % 3]); }
  // A well, and drops of wax on the stones: something has been here
  p.shade(rect(206, 158, 34, 22), STONE, 2);
  p.shade(rect(203, 154, 40, 6), STONE, 1);
  p.fill(join(rect(207, 122, 3, 34), rect(236, 122, 3, 34)), TIMBER[1]);
  p.shade(polygon([199, 126], [223, 112], [247, 126]), TIMBER, 1);
  for (let i = 0; i < 13; i++) p.shade(disk(96 + i * 25 + p.random(-6, 6), 196 + p.random(-6, 6), p.random(2, 5), 1.6), TALLOW, 1);
}
// A kitchen where nobody goes to bed.
const VIGIL_TABLE = 170;
function vigil(p) {
  p.below(() => 0, '#241f2b');
  for (let x = -6; x < WIDTH; x += 24) p.shade(rect(x, 0, 23, 180), ['#1e1a26', '#2a2430', '#342c38'], 1);
  p.shade(rect(0, 12, WIDTH, 9), TIMBER, 2);
  p.shade(rect(30, 40, 62, 70), TIMBER, 2);
  p.fill(rect(36, 46, 50, 58), '#26304c');
  p.fill(disk(70, 62, 9), '#8d9bb0');
  p.fill(join(rect(59, 46, 3, 58), rect(36, 72, 50, 3)), TIMBER[0]);
  // The door is ajar
  p.shade(rect(120, 34, 74, 150), TIMBER, 2);
  p.fill(rect(127, 41, 60, 143), '#100f18');
  p.shade(polygon([187, 41], [204, 48], [204, 190], [187, 184]), ['#1e1822', '#33262a', '#4a3632'], 1);
  // The hearth, almost out, and what hangs there
  p.shade(rect(326, 70, 114, 112), ['#1b1b29', '#2d2c3c', '#403d50'], 3);
  p.shade(rect(318, 62, 122, 10), TIMBER, 2);
  p.fill(join(rect(344, 104, 78, 70), disk(383, 104, 39, 18)), '#15131c');
  p.fill(disk(383, 170, 30, 9), EMBER[0]);
  p.fill(disk(383, 172, 18, 5), EMBER[1]);
  for (const [x, long] of [[232, 16], [252, 24], [282, 14], [300, 22]]) { p.fill(rect(x, 21, 1, long), '#17131c'); p.shade(disk(x, 21 + long + 7, 6, 8), ['#1b1620', '#3a2d33', '#5a4441'], 1); }
  for (const [x, tall] of [[336, 12], [350, 5], [362, 8], [406, 4], [420, 10]]) p.shade(rect(x, 62 - tall, 5, tall), TALLOW, 1);
  // A cradle in the corner
  p.shade(polygon([20, 144], [88, 144], [80, 170], [28, 170]), ['#2b2028', '#4a3632', '#6b4d40'], 2);
  p.shade(disk(36, 143, 11, 5), ['#5b586e', '#807d92', '#a5a3b2'], 1);
  p.shade(rect(0, VIGIL_TABLE, WIDTH, 10), ['#3a2c34', '#573f40', '#7c5a4c'], 2);
  p.below(() => VIGIL_TABLE + 10, '#1a1620');
  for (let x = 6; x < WIDTH; x += 52) p.shade(rect(x, VIGIL_TABLE + 11, 50, 40), ['#17141d', '#211c27', '#2a232e'], 1);
}
// The garden on the night of the feast. The guests at the back have already been served.
function feast(p) {
  p.sky(NIGHT, 110);
  for (let i = 0; i < 46; i++) p.fill(rect(Math.round(p.random(0, WIDTH)), Math.round(p.random(0, 64)), 1, 1), '#8d9bb0');
  const hedge = ['#1a2834', '#22343c', '#2f4648'];
  for (let x = -10; x < WIDTH + 20; x += 32) p.bush(x, 132, 60, hedge, 60);
  p.shade(rect(0, 104, WIDTH, 36), hedge, 3);
  for (const x of [66, 372]) { p.shade(rect(x - 4, 76, 8, 60), hedge, 1); p.shade(disk(x, 62, 20), hedge, 3); p.shade(disk(x, 34, 11), hedge, 2); }
  // Lanterns on a string
  for (let x = 0; x < WIDTH; x += 2) p.fill(rect(x, 22 + 14 * Math.sin((x % 110) / 110 * Math.PI), 2, 1), '#17131c');
  for (let x = 22; x < WIDTH; x += 33) { const y = 23 + 14 * Math.sin((x % 110) / 110 * Math.PI); p.fill(disk(x, y + 8, 11), '#3a3340'); p.shade(disk(x, y + 8, 6, 7), [EMBER[1], EMBER[2], EMBER[3]], 1); }
  // Table and guests of stone
  const guest = (x, y, gown, up) => {
    const tones = ['#454f68', '#66718a', '#8a95aa'];
    p.shade(gown ? polygon([x - 6, y - 40], [x + 6, y - 40], [x + 17, y], [x - 17, y]) : polygon([x - 9, y - 42], [x + 9, y - 42], [x + 10, y], [x - 10, y]), tones, 2);
    p.shade(disk(x, y - 50, 7, 8), tones, 2);
    p.fill(line(x + 6, y - 38, x + 17, y - (up ? 58 : 26), 5, 4), tones[1]);
    p.fill(line(x - 6, y - 38, x - 15, y - 26, 5, 4), tones[2]);
    if (up) p.shade(polygon([x + 13, y - 66], [x + 21, y - 66], [x + 18, y - 58], [x + 16, y - 58]), tones, 1);
  };
  guest(28, 158, true, true); guest(76, 154, false, false); guest(322, 156, true, false); guest(362, 154, false, true); guest(408, 160, true, true);
  p.below(() => 156, '#232c3c', '#3a475a', 1);
  p.shade(rect(-2, 146, 116, 7), ['#5b586e', '#a5a3b2', '#c9c8d0'], 1);
  p.shade(polygon([0, 152], [112, 152], [108, 172], [0, 172]), ['#4a475c', '#6d6a80', '#8b879c'], 2);
  for (const x of [12, 44, 84]) taper(p, x, 146, 14, true);
  p.shade(disk(62, 144, 11, 4), ['#6b4a2c', '#a87a3c', '#e0b868'], 1);
  p.grass(() => 160, ['#2b3a48', '#34464f', '#1d2836'], 130, 5);
  for (let i = 0; i < 9; i++) p.shade(disk(150 + p.random(0, 120), 200 + p.random(-5, 6), p.random(5, 15), 2.6), TALLOW, 1);
}
// Leaves and stone wings out of focus, under a cold moon.
function statuary(p) {
  p.sky(['#1a2234', '#202b3e', '#263448', '#2d3d50'], 210);
  p.fill(disk(330, 50, 62), '#36485c');
  p.fill(disk(330, 50, 42), '#4a5d72');
  p.fill(disk(330, 50, 26), '#7f8fa4');
  for (const [x, y, size] of [[40, 210, 1.1], [396, 216, 1]]) {
    p.fill(polygon([x - 40 * size, y], [x - 24 * size, y - 90 * size], [x + 24 * size, y - 90 * size], [x + 40 * size, y]), '#39495e');
    p.fill(disk(x, y - 108 * size, 19 * size, 24 * size), '#39495e');
    for (const side of [-1, 1]) p.fill(polygon([x + side * 18 * size, y - 80 * size], [x + side * 58 * size, y - 160 * size], [x + side * 54 * size, y - 60 * size]), '#334256');
  }
  for (let i = 0; i < 230; i++) { const y = p.random(0, HEIGHT); const edge = Math.abs(p.random(-1, 1)) ** 0.5 * 215; const x = 220 + (i % 2 ? edge : -edge); p.shade(disk(x, y, p.random(3, 8), p.random(3, 6)), ['#16242c', '#1f343a', '#2c484a'], 1); }
}
// The mill on its hill. The sails are a sprite, hung at 286, 86.
function millHill(p) {
  p.sky(NIGHT, 150);
  p.moon(96, 52, 24, ['#2c3553', '#36415f', '#46526f']);
  p.cloud(150, 60, 110, ['#29304b', '#364060', '#465273']);
  p.cloud(20, 96, 80, ['#29304b', '#323b5a', '#3d4868']);
  p.below(ridge(p.random, 140, 12, 90), '#232a43');
  p.shade(polygon([254, 176], [264, 74], [308, 74], [320, 176]), ['#1d1f32', '#2f334c', '#464c69'], 3);
  for (let i = 0; i < 34; i++) { const y = p.random(82, 170); p.fill(rect(Math.round(p.random(264, 304)), Math.round(y), Math.round(p.random(5, 11)), 1), ['#22253a', '#3a3f5c'][i % 2]); }
  p.shade(polygon([256, 76], [286, 42], [316, 76]), ['#171826', '#24253a', '#373a55'], 2);
  for (const [x, y] of [[279, 112], [283, 136]]) { p.fill(rect(x - 1, y - 1, 12, 15), '#171826'); p.fill(rect(x, y, 10, 13), EMBER[0]); p.fill(rect(x + 2, y + 3, 6, 10), EMBER[1]); }
  p.shade(rect(276, 154, 22, 26), ['#1e1822', '#33262a', '#4a3632'], 1);
  p.below(x => 200 - 26 * Math.exp(-(((x - 290) / 110) ** 2)) + 1.5 * Math.sin(x / 11), '#1a2036', '#38415c', 2);
  p.fill(polygon([0, 200], [190, 193], [276, 180], [298, 180], [214, 200], [0, 208]), '#2f3750');
  // A fence of thigh bones and things the carts dropped
  for (let x = 6; x < 240; x += 19) { const y = 194 - Math.max(0, x - 150) * 0.12; p.shade(rect(x, y - 17, 3, 18), ['#5a5560', '#8a8378', '#b8b09c'], 1); p.fill(disk(x + 1.5, y - 18, 3, 2), '#b8b09c'); }
  for (let i = 0; i < 22; i++) p.fill(line(p.random(10, 430), 206, p.random(10, 430), 206, 1), '#1a2036');
  for (let i = 0; i < 16; i++) { const x = p.random(320, 432); p.fill(rect(Math.round(x), Math.round(p.random(196, 206)), Math.round(p.random(4, 9)), 2), '#8a8378'); }
  p.bareTree(398, 196, 92, '#12162a', -0.15);
}
// Inside: the great wheel, sacks and a floor white with meal.
function millFloor(p) {
  p.below(() => 0, '#211d29');
  wall(p, 190, ['#1c1a26', '#28242f', '#332d38']);
  for (const x of [24, 122, 322, 420]) p.shade(rect(x, 0, 12, 190), TIMBER, 2);
  p.shade(rect(0, 8, WIDTH, 11), TIMBER, 2);
  // Gears
  const gear = (x, y, r, teeth) => {
    for (let i = 0; i < teeth; i++) { const a = i / teeth * TAU; p.fill(line(x + Math.cos(a) * r * 0.9, y + Math.sin(a) * r * 0.9, x + Math.cos(a) * (r + 8), y + Math.sin(a) * (r + 8), 7, 5), '#4a3a40'); }
    p.shade(disk(x, y, r), ['#2b2028', '#4a3a40', '#6b5048'], 3);
    p.fill(disk(x, y, r * 0.7), '#1c1a26');
    for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI + 0.3; p.fill(line(x - Math.cos(a) * r * 0.75, y - Math.sin(a) * r * 0.75, x + Math.cos(a) * r * 0.75, y + Math.sin(a) * r * 0.75, 6), '#4a3a40'); }
    p.shade(disk(x, y, r * 0.2), ['#262739', '#414459', '#5d617a'], 1);
  };
  gear(74, 78, 42, 14);
  gear(376, 52, 30, 11);
  p.shade(rect(214, 0, 16, 60), TIMBER, 2);
  for (let i = 0; i < 7; i++) { const x = [18, 44, 66, 90, 366, 392, 418][i]; const y = i % 2 ? 176 : 192; p.shade(join(disk(x, y - 14, 17, 18), rect(x - 5, y - 38, 10, 10)), ['#4a4048', '#766a68', '#a09484'], 3); p.fill(rect(x - 6, y - 31, 12, 2), '#4a4048'); }
  p.below(ridge(p.random, 188, 3, 70), '#6d6a72', '#b8b4ae', 2);
  for (let i = 0; i < 60; i++) p.fill(rect(Math.round(p.random(0, WIDTH)), Math.round(p.random(192, HEIGHT)), Math.round(p.random(3, 12)), 1), ['#8a868a', '#57545e'][i % 2]);
}
// The king's kennel, with a gutter of tallow over the place where they are poured.
function kennel(p) {
  p.below(() => 0, '#1f2031');
  wall(p, 180, ['#1a1b2a', '#282a3e', '#34374e']);
  for (const x of [6, 330]) {
    p.fill(rect(x, 66, 96, 116), '#12121b');
    // Others wait in the cages
    const bone = '#8a8378';
    p.fill(line(x + 26, 128, x + 72, 124, 4), bone);
    for (let i = 0; i < 6; i++) p.fill(line(x + 34 + i * 6, 127, x + 31 + i * 6, 146, 2), '#6b6660');
    for (const [a, b] of [[30, 24], [38, 42], [64, 60], [70, 76]]) p.fill(line(x + a, 128, x + b, 176, 3), bone);
    p.fill(polygon([x + 28, 122], [x + 10, 128], [x + 10, 133], [x + 28, 134]), bone);
    p.fill(rect(x + 20, 125, 3, 3), '#12121b');
    for (let i = 0; i <= 96; i += 12) p.shade(rect(x + i - 1, 62, 4, 122), ['#262739', '#414459', '#5d617a'], 1);
    for (const y of [62, 116, 178]) p.shade(rect(x - 3, y, 102, 5), ['#262739', '#414459', '#5d617a'], 1);
  }
  // Trophies and collars
  for (const [x, long] of [[126, 26], [142, 36], [306, 30], [318, 20]]) { p.fill(rect(x, 0, 1, long), '#0f0f18'); p.fill({ box: [x - 8, long - 2, x + 8, long + 16], has: (a, b) => Math.abs(Math.hypot(a - x, b - long - 6) - 6) < 1.6 }, '#5d617a'); }
  p.shade(polygon([0, 36], [WIDTH, 28], [WIDTH, 40], [0, 48]), ['#1b1620', '#3a3440', '#5a5060'], 2);
  p.fill(polygon([0, 36], [WIDTH, 28], [WIDTH, 31], [0, 39]), TALLOW[2]);
  for (const x of [190, 232, 270]) p.shade(polygon([x - 8, 36], [x + 8, 36], [x + 5, 58], [x - 5, 58]), ['#1b1620', '#3a3440', '#5a5060'], 1);
  p.below(() => 180, '#2a2632', '#4a4350', 1);
  for (let i = 0; i < 120; i++) { const [x, y] = [p.random(0, WIDTH), p.random(184, 208)]; p.fill(line(x, y, x + p.random(-9, 9), y + p.random(-3, 3), 1), ['#5a4c42', '#75624e', '#3d343a'][i % 3]); }
  p.shade(disk(230, 196, 92, 8), TALLOW, 2);
}
// Between the pines there is only the light he brings.
function pinewood(p) {
  p.below(() => 0, '#0f1220');
  p.fill(disk(216, 92, 178, 150), '#141829');
  p.fill(disk(216, 88, 124, 112), '#1b2134');
  p.fill(disk(214, 84, 78, 80), '#272c40');
  const trunk = (x, wide, tones) => { p.shade(polygon([x - wide * 0.5, 0], [x + wide * 0.5, 0], [x + wide * 0.7, 196], [x - wide * 0.7, 196]), tones, 2); for (let i = 0; i < 12; i++) p.fill(rect(Math.round(x + p.random(-0.4, 0.4) * wide), Math.round(p.random(0, 180)), 1, Math.round(p.random(8, 22))), tones[0]); };
  for (const x of [22, 84, 128, 306, 352, 420]) trunk(x, p.random(8, 14), ['#0c0f1b', '#121626', '#1a2033']);
  for (let i = 0; i < 26; i++) { const x = p.random(0, WIDTH); p.pine(x, p.random(30, 66), p.random(40, 70), ['#0b0e19', '#0f1321', '#151b2d']); }
  trunk(196, 34, ['#1b1a28', '#2f2b38', '#54464a']);
  for (const [x, y, tx, ty] of [[186, 40, 140, 20], [208, 26, 262, 4]]) p.fill(line(x, y, tx, ty, 8, 2), '#2f2b38');
  p.below(ridge(p.random, 190, 2, 90), '#151a2a', '#2b3247', 1);
  p.fill({ box: [100, 188, 330, HEIGHT], has: (x, y) => y > 191 && Math.hypot((x - 214) / 5, y - 194) < 20 }, '#262b3e');
  for (const [x, tx] of [[180, 150], [212, 246], [196, 190]]) p.fill(line(x, 180, tx, 202, 9, 2), '#2f2b38');
  p.grass(() => 186, ['#10141f', '#1c2234', '#272d40'], 140, 4);
}
// The lists: a stand on the far side and the barrier in front. The crowd sits behind the rail.
const RAIL = 116;
function lists(p) {
  p.sky(['#262b48', '#343555', '#4a4061', '#664f68', '#7f6069'], 110);
  p.cloud(40, 34, 120, ['#3a3555', '#4f4564', '#69566e']);
  p.cloud(260, 24, 130, ['#33304f', '#463f5e', '#5c4d69']);
  castle(p, 340, 62, ['#20213a', '#2c2c47', '#3c3a57'], true);
  p.shade(rect(6, 62, 400, 60), ['#1e1a28', '#2c2532', '#3a303b'], 2);
  p.shade(polygon([-4, 58], [10, 40], [402, 40], [416, 58]), ['#4a2438', '#5f2d42', '#75344a'], 2);
  for (let x = 2; x < 414; x += 24) p.fill(join(polygon([x, 58], [x + 24, 58], [x + 24, 66], [x + 12, 74], [x, 66])), x / 24 % 2 < 1 ? '#75344a' : '#9a8b78');
  for (const x of [6, 104, 206, 306, 402]) p.shade(rect(x, 46, 5, 76), TIMBER, 1);
  p.shade(rect(0, RAIL, 420, 9), TIMBER, 1);
  for (let x = 4; x < 414; x += 34) p.shade(polygon([x, RAIL + 9], [x + 32, RAIL + 9], [x + 32, 146], [x + 16, 153], [x, 146]), x / 34 % 2 < 1 ? ['#331b2a', '#4a2438', '#5f2d42'] : ['#2b2a40', '#3c3a4e', '#504d63'], 1);
  p.below(() => 154, '#3a3340', '#5c4d55', 1);
  for (let i = 0; i < 70; i++) p.fill(disk(p.random(0, WIDTH), p.random(160, 208), p.random(3, 9), 1.4), ['#2f2935', '#4a4048'][i % 2]);
  // Broken lances, a shield and the tilt barrier
  p.shade(rect(0, 170, WIDTH, 5), TIMBER, 1);
  for (let x = 14; x < WIDTH; x += 58) p.shade(rect(x, 164, 6, 34), TIMBER, 1);
  p.shade(rect(0, 184, WIDTH, 4), TIMBER, 1);
  for (const [x, y, tx, ty] of [[30, 204, 104, 198], [186, 200, 238, 207], [120, 192, 152, 206]]) p.fill(line(x, y, tx, ty, 3, 1.5), '#8a6650');
  p.shade(disk(66, 200, 11, 6), ['#4a2438', '#75344a', '#a9566a'], 1);
  for (const [x, top] of [[422, 14], [436, 30]]) { p.shade(rect(x, top, 3, 150), TIMBER, 1); p.shade(polygon([x, top + 2], [x - 26, top + 8], [x - 20, top + 14], [x - 28, top + 20], [x, top + 24]), ['#4a2438', '#75344a', '#a9566a'], 1); }
}
// Where the armor stands in rows, and waits to be called.
function armory(p) {
  p.below(() => 0, '#1c1d2d');
  wall(p, 200, ['#181926', '#242639', '#2f3248']);
  for (const x of [48, 116, 326, 396]) {
    const tones = ['#20222f', '#343847', '#4d5366'];
    p.shade(polygon([x - 26, 210], [x - 30, 132], [x - 16, 116], [x + 16, 116], [x + 30, 132], [x + 26, 210]), tones, 2);
    p.shade(join(disk(x, 88, 17, 20), rect(x - 17, 88, 34, 24)), tones, 2);
    p.fill(rect(x - 13, 88, 26, 4), '#0f0f18');
    p.fill(rect(x - 1, 74, 2, 40), '#20222f');
    p.shade(disk(x - 24, 128, 10, 9), tones, 1);
    p.shade(disk(x + 24, 128, 10, 9), tones, 1);
  }
  for (let x = 14; x < WIDTH; x += 21) { p.shade(rect(x, 0, 3, 80), TIMBER, 1); }
  p.shade(rect(0, 52, WIDTH, 5), TIMBER, 1);
  for (const [x, i] of [[84, 0], [360, 1]]) { p.shade(polygon([x - 17, 12], [x + 17, 12], [x + 15, 40], [x, 56], [x - 15, 40]), i ? ['#2b2a40', '#3c3a4e', '#5b586e'] : ['#331b2a', '#4a2438', '#75344a'], 2); p.fill(polygon([x - 8, 34], [x - 8, 22], [x - 4, 27], [x, 20], [x + 4, 27], [x + 8, 22], [x + 8, 34]), '#9a8b78'); }
}
// The road ends in the air. On the other side, very far, it goes on.
function chasm(p) {
  p.sky(NIGHT, 170);
  p.cloud(150, 60, 130, ['#29304b', '#364060', '#465273']);
  p.cloud(290, 34, 110, ['#29304b', '#364060', '#465273']);
  p.below(ridge(p.random, 128, 16, 100), '#2b3350');
  p.below(ridge(p.random, 158, 12, 80), '#36405f');
  p.below(ridge(p.random, 184, 7, 60), '#445070');
  const cliff = ['#161a2b', '#232a40', '#39435f'];
  p.shade(polygon([404, 112], [444, 110], [444, 214], [420, 214], [412, 168]), cliff, 2);
  p.fill(join(rect(392, 108, 50, 5), rect(410, 88, 3, 22), rect(430, 88, 3, 22)), '#4a3a40');
  p.shade(polygon([-4, 176], [128, 176], [140, 182], [122, 194], [118, 214], [-4, 214]), cliff, 3);
  for (let i = 0; i < 16; i++) p.fill(line(p.random(0, 110), p.random(184, 206), p.random(0, 116), p.random(186, 210), 1), '#161a2b');
  // What is left of the bridge
  for (const x of [104, 142]) p.shade(rect(x, 146, 6, 34), TIMBER, 1);
  for (let x = 108; x < 172; x += 10) p.shade(polygon([x, 175 + (x > 150 ? 3 : 0)], [x + 8, 175 + (x > 150 ? 4 : 0)], [x + 8, 180 + (x > 150 ? 4 : 0)], [x, 180 + (x > 150 ? 3 : 0)]), TIMBER, 1);
  p.fill(line(107, 150, 145, 152, 2), '#6b5140');
  p.fill(line(145, 152, 158, 200, 2), '#6b5140');
  p.shade(polygon([172, 186], [180, 190], [177, 194], [169, 190]), TIMBER, 1);
  p.bareTree(18, 178, 120, '#12162a', 0.12);
}
// Only the moon, and the clouds under it.
function moonrise(p) {
  p.sky(['#1a1f33', '#20263e', '#282f4a', '#323b58'], 200);
  for (const [r, tone] of [[112, '#2c3553'], [102, '#3a4564']]) p.fill(disk(220, 96, r), tone);
  p.shade(disk(220, 96, 92), ['#8d9bb0', '#a9b5c4', '#c0cad4'], 5);
  for (const [dx, dy, size] of [[-40, -34, 17], [38, 30, 22], [22, -52, 11], [-52, 26, 14], [-6, 56, 12], [60, -14, 9]]) p.fill(disk(220 + dx, 96 + dy, size, size * 0.8), '#98a5b7');
  for (let i = 0; i < 40; i++) { const x = p.random(0, WIDTH); if (Math.abs(x - 220) > 116) p.fill(rect(Math.round(x), Math.round(p.random(0, 130)), 1, 1), '#8d9bb0'); }
  p.cloud(-20, 172, 170, ['#29304b', '#364060', '#4d5a7c']);
  p.cloud(270, 164, 190, ['#29304b', '#364060', '#4d5a7c']);
  p.cloud(110, 200, 220, ['#232942', '#2f3856', '#445070']);
}
// The open tower where the bell hangs, over a valley of ash.
function belltower(p) {
  p.sky(['#33374f', '#434760', '#575970', '#6d6b7e'], 130);
  p.below(ridge(p.random, 112, 14, 100), '#4a4c62');
  p.below(ridge(p.random, 136, 8, 90), '#3d3f55', '#5a5b70', 1);
  // They are already on their way
  for (let i = 0; i < 24; i++) { const x = 8 + i * 18.5; const y = 160 - 9 * Math.sin(i / 23 * Math.PI) + i % 2; p.fill(polygon([x - 4, y], [x - 3, y - 12], [x, y - 16], [x + 3, y - 12], [x + 4, y]), '#23243a'); if (i % 3) p.fill(rect(x - 6, y - 9, 2, 3), EMBER[2]); }
  p.below(() => 188, '#2a2c40', '#5a5d78', 2);
  for (let x = 0; x < WIDTH; x += 40) p.fill(rect(x, 190, 1, 20), '#1f2032');
  const pillar = ['#1c1e30', '#32354c', '#4e526d'];
  for (const [x, wide] of [[70, 28], [362, 28]]) { p.shade(rect(x, 0, wide, 196), pillar, 3); p.shade(rect(x - 6, 180, wide + 12, 14), pillar, 2); for (let y = 16; y < 180; y += 20) p.fill(rect(x, y, wide, 1), '#1c1e30'); }
  p.shade(cut(rect(70, 0, 320, 40), disk(230, 62, 132, 54)), pillar, 3);
  p.shade(rect(90, 14, 280, 12), TIMBER, 2);
}
// The procession, shoulder to shoulder.
function procession(p) {
  p.sky(['#33374f', '#3d4058', '#4a4b62', '#575669'], 200);
  const figure = (x, y, size, tones, lit) => {
    p.shade(polygon([x - 26 * size, y], [x - 22 * size, y - 62 * size], [x - 9 * size, y - 78 * size], [x + 9 * size, y - 78 * size], [x + 22 * size, y - 62 * size], [x + 26 * size, y]), tones, 2);
    p.shade(join(disk(x, y - 90 * size, 14 * size, 19 * size), rect(x - 14 * size, y - 90 * size, 28 * size, 20 * size)), tones, 2);
    p.fill(join(rect(x - 8 * size, y - 90 * size, 4 * size, 3 * size), rect(x + 3 * size, y - 90 * size, 4 * size, 3 * size)), tones[0]);
    if (!lit) return;
    p.fill(disk(x + 17 * size, y - 58 * size, 13 * size), '#5c4a4c');
    p.shade(rect(x + 14 * size, y - 54 * size, 6 * size, 24 * size), TALLOW, 1);
    p.fill(disk(x + 17 * size, y - 60 * size, 2.6 * size, 6 * size), EMBER[2]);
  };
  for (let i = 0; i < 12; i++) figure(6 + i * 39, 150 + i % 2 * 5, 0.7, ['#35364c', '#404158', '#4e4f66'], i % 3 === 0);
  for (let i = 0; i < 7; i++) if (i !== 3) figure(20 + i * 67, 216, 1.15, ['#2b2a40', '#3c3a4e', '#504d63'], i % 2 === 0);
}
// Steps between two walls of the dead, with what is left of the day at the top.
function stair(p) {
  p.below(() => 0, '#191a28');
  wall(p, 210, ['#161724', '#212334', '#2b2e42']);
  p.shade(join(rect(176, 14, 88, 60), disk(220, 20, 44, 24)), [STONE[0], '#3a3f5c', '#525877'], 3);
  p.fill(join(rect(186, 20, 68, 60), disk(220, 24, 34, 18)), '#575970');
  p.fill(polygon([186, 58], [204, 50], [230, 56], [254, 48], [254, 80], [186, 80]), '#434760');
  // Each step is wider and nearer than the one above
  for (let i = 0; i < 9; i++) {
    const [y, half, tall] = [72 + i * i * 1.45 + i * 5, 36 + i * 13, 7 + i * 2.6];
    p.shade(rect(220 - half, y, half * 2, tall), ['#1f2134', '#30344b', '#454a66'], 1);
    p.fill(rect(220 - half, y, half * 2, 2), i < 3 ? '#6d7089' : '#525877');
    p.fill(rect(220 - half + p.random(6, half), y + 2, 1, tall), '#1f2134');
  }
  for (const side of [-1, 1]) for (let i = 0; i < 7; i++) {
    const x = 220 + side * (92 + i % 3 * 48 + i * 4);
    const y = 30 + Math.floor(i / 3) * 58 + i % 3 * 7;
    p.fill(join(rect(x - 13, y - 6, 26, 26), disk(x, y - 6, 13, 10)), '#0f0f18');
    p.shade(rect(x - 16, y + 19, 32, 4), [STONE[0], '#3a3f5c', '#525877'], 1);
    p.shade(join(disk(x, y + 6, 8, 8), rect(x - 5, y + 10, 10, 8)), ['#5a5560', '#8a8378', '#b8b09c'], 1);
    p.fill(join(rect(x - 5, y + 5, 4, 4), rect(x + 1, y + 5, 4, 4)), '#17131c');
  }
}
// The wall of names. js/cutscenes.js wears some of them away.
function names(p) {
  p.below(() => 0, '#262433');
  for (const [r, tone] of [[190, '#2b2835'], [140, '#342d38'], [96, '#40343a'], [60, '#4d3c3c']]) p.fill(disk(200, 60, r, r * 0.9), tone);
  p.shade(rect(208, 14, 232, 176), ['#252433', '#46424f', '#6b6468'], 3);
  p.fill(rect(216, 22, 224, 160), '#4d4852');
  for (let row = 0; row < 8; row++) for (let x = 224; x < 434; x += p.random(7, 11)) if (p.random() < 0.86) {
    const [at, y] = [Math.round(x), 30 + row * 19];
    p.fill([join(rect(at, y, 1, 9), rect(at, y, 5, 1), rect(at, y + 4, 4, 1)), join(rect(at, y, 1, 9), rect(at + 4, y, 1, 9), rect(at, y + 4, 5, 1)), join(rect(at + 2, y, 1, 9), rect(at, y, 5, 1)), join(rect(at, y, 5, 1), rect(at, y, 1, 9), rect(at, y + 8, 5, 1)), join(rect(at, y, 1, 9), rect(at + 1, y + 2, 1, 2), rect(at + 2, y + 4, 1, 2), rect(at + 4, y, 1, 9))][Math.floor(p.random(0, 5))], '#211f2b');
  }
  p.shade(rect(-4, 0, 34, 200), [STONE[0], '#333853', '#454b69'], 3);
  p.below(() => 190, '#211f2b', '#4a4452', 1);
  for (let i = 0; i < 30; i++) p.fill(disk(p.random(210, 440), 192 + p.random(0, 8), p.random(2, 7), 1.6), ['#57525c', '#6b6468'][i % 2]);
  for (const [x, tall] of [[218, 18], [234, 10], [420, 14], [432, 22]]) taper(p, x, 194, tall, tall > 12);
}
// Slabs from floor to vault. Edran listens at the big one.
const SLAB = [246, 34, 74, 128];
function slabs(p) {
  p.below(() => 0, '#1a1b29');
  const stone = ['#232536', '#363a50', '#4f546e'];
  for (let row = 0; row < 3; row++) for (let i = -1; i < 6; i++) {
    const [x, y] = [2 + i * 80 + 4, 6 + row * 64];
    if (x + 72 > SLAB[0] - 6 && x < SLAB[0] + SLAB[2] + 6 && y < 170) continue;
    p.shade(rect(x, y, 72, 56), stone, 2);
    for (let k = 0; k < 2; k++) p.fill(rect(x + 14 + k * 5, y + 20 + k * 9, 42 - k * 12, 1), stone[0]);
    p.fill(disk(x + 36, y + 11, 4, 4), stone[0]);
  }
  p.shade(rect(SLAB[0] - 7, SLAB[1] - 9, SLAB[2] + 14, SLAB[3] + 18), ['#1f2134', '#30344b', '#454a66'], 2);
  p.fill(rect(SLAB[0] - 2, SLAB[1] - 2, SLAB[2] + 4, SLAB[3] + 4), '#0f0f18');
  p.shade(rect(...SLAB), ['#3a3e55', '#535872', '#767c96'], 3);
  // The name is gone, all but the marks of the scraper
  for (let i = 0; i < 26; i++) { const [x, y] = [SLAB[0] + p.random(12, 52), SLAB[1] + p.random(28, 60)]; p.fill(line(x, y, x + p.random(5, 14), y - p.random(3, 8), 1), i % 2 ? '#3a3e55' : '#767c96'); }
  p.below(() => 190, '#1f2032', '#454a66', 1);
  for (const x of [16, 38, 410]) taper(p, x, 192, Math.round(p.random(8, 20)), false);
}

// The last scene. The road up to the cemetery, at dusk.
const DUSK = ['#262a49', '#373659', '#554663', '#7f5a68', '#aa7868'];
function hill(p) {
  p.sky(DUSK, 140);
  p.cloud(40, 40, 120, ['#373659', '#554663', '#7f5a68']);
  p.cloud(250, 62, 90, ['#41395c', '#665067', '#93686a']);
  for (const [x, y] of [[180, 14], [222, 28], [300, 12], [372, 30], [140, 24], [26, 12]]) p.fill(rect(x, y, 1, 1), '#d8cbae');
  p.below(ridge(p.random, 126, 10, 80), '#453c59');
  p.below(ridge(p.random, 142, 6, 120), '#332f4a');
  for (let x = 0; x < 250; x += p.random(12, 26)) p.pine(x, 154 + p.random(-4, 4), p.random(18, 36), ['#201f35', '#282740', '#38344f']);
  const ground = x => 186 - 26 * Math.max(0, (x - 250) / 190) ** 1.4;
  // The gate of the cemetery, open
  for (const x of [342, 410]) {
    p.shade(rect(x, ground(x) - 62, 15, 70), ['#252440', '#3b385a', '#6a5a72'], 2);
    p.shade(rect(x - 3, ground(x) - 67, 21, 6), ['#252440', '#3b385a', '#6a5a72'], 1);
    p.shade(disk(x + 7.5, ground(x) - 73, 6, 6), ['#252440', '#3b385a', '#6a5a72'], 1);
  }
  p.bareTree(300, 184, 104, '#201f35', -0.12);
  p.below(ground, '#2a2840', '#5a4c66', 1);
  p.grass(x => ground(x) - 6, ['#38344f', '#46405c', '#201f35'], 170, 5);
  // The track of the sledge
  for (let i = 0; i < 40; i++) p.fill(rect(i * 11 + p.random(-3, 3), ground(i * 11) + 12 + p.random(0, 3), p.random(4, 9), 1), '#46405c');
}
// One stone, close. js/cutscenes.js cuts the name on it.
function headstone(p) {
  p.sky(['#1f2340', '#2a2c4c', '#3a3658', '#524560'], 210);
  for (let i = 0; i < 26; i++) p.fill(rect(p.random(0, 440), p.random(0, 90), 1, 1), ['#8f93b0', '#d8cbae'][i % 2]);
  p.below(ridge(p.random, 150, 8, 90), '#26253e');
  const stone = ['#3a3f58', '#5c637e', '#8b93ac'];
  p.shade(join(rect(84, 60, 236, 160), disk(202, 60, 118, 46)), stone, 4);
  p.shade(cut(join(rect(94, 64, 216, 160), disk(202, 64, 108, 40)), join(rect(97, 66, 210, 160), disk(202, 66, 105, 38))), ['#454b66', '#4d536e', '#727a95'], 1);
  for (let i = 0; i < 70; i++) p.fill(rect(p.random(100, 304), p.random(44, 205), p.random(1, 4), 1), ['#525972', '#69708b'][i % 2]);
  // A crow's feather, cut above the name
  p.fill(line(186, 58, 224, 40, 1), '#3a3f58');
  for (let i = 0; i < 6; i++) p.fill(join(line(194 + i * 5, 54 - i * 2.4, 199 + i * 5, 46 - i * 2.4, 1), line(194 + i * 5, 54 - i * 2.4, 202 + i * 5, 56 - i * 2.4, 1)), '#3a3f58');
  for (const [x, y, r] of [[90, 200, 14], [108, 208, 16], [312, 204, 12], [300, 210, 10]]) p.shade(disk(x, y, r, r * 0.6), ['#2f3a38', '#4b5a4b', '#6b7a5c'], 2);
  p.below(ridge(p.random, 202, 2, 60), '#1f2036');
  p.grass(() => 192, ['#2f2f49', '#3c3a55', '#1a1b2e'], 120, 9);
}
// The twelve graves at night. js/cutscenes.js sets the stones and who stands by them.
function twelve(p) {
  p.sky(['#161a30', '#1b203a', '#222847', '#2b3354'], 120);
  for (let i = 0; i < 90; i++) p.fill(rect(p.random(0, 440), p.random(0, 84), 1, 1), ['#6f7898', '#a5adc4', '#f1e0b2'][i % 3]);
  p.moon(338, 34, 14, ['#232a48', '#2a3252', '#333d60']);
  p.below(ridge(p.random, 92, 8, 100), '#1b2038');
  for (let x = 0; x < WIDTH; x += p.random(16, 30)) p.pine(x, 104 + p.random(-3, 3), p.random(20, 40), ['#12162a', '#171c33', '#222944']);
  p.below(ridge(p.random, 106, 2, 140), '#20263f', '#37415f', 1);
  p.below(ridge(p.random, 154, 2, 120), '#1b2037', '#303955', 1);
  p.grass(() => 104, ['#2b334f', '#37415f', '#151a2e'], 220, 4);
}
// The twelfth stone, under the great tree, as the sun comes up.
function lastStone(p) {
  p.sky(['#3f4468', '#6a5c7c', '#a07e88', '#d3a58f', '#ecc9a0'], 150);
  p.fill(disk(330, 142, 54), '#efcfa2');
  p.fill(disk(330, 142, 36), '#f6dfb4');
  p.fill(disk(330, 142, 20), '#fdf0cf');
  p.cloud(210, 36, 110, ['#6a5c7c', '#a07e88', '#d8ab95']);
  p.below(ridge(p.random, 142, 8, 90), '#7a6680');
  p.below(ridge(p.random, 158, 4, 110), '#584f6e');
  // Only its trunk and lower branches are in sight, with the first leaves in a hundred years.
  p.fill(polygon([22, 190], [36, 120], [30, 0], [66, 0], [64, 110], [82, 190]), '#352f49');
  p.fill(polygon([28, 186], [40, 120], [34, 0], [42, 0], [47, 120], [40, 186]), '#574a63');
  p.fill(join(line(60, 60, 128, 22, 9, 3), line(100, 38, 150, 40, 4, 1), line(34, 40, -6, 14, 8, 4), line(120, 26, 168, 6, 3, 1)), '#352f49');
  for (let i = 0; i < 80; i++) { const at = p.random(); p.fill(disk(70 + at * 100 + p.random(-8, 8), 50 - at * 40 + p.random(-9, 9), p.random(1.5, 3.2)), ['#4d6156', '#6f8767', '#a3ab78'][i % 3]); }
  p.below(ridge(p.random, 184, 2, 120), '#433d58', '#a3838a', 1);
  p.grass(() => 180, ['#5d5670', '#7b6b7c', '#353049'], 190, 6);
  // The stone: plain, and smaller than a king would want
  const stone = ['#565a76', '#858aa2', '#c9b8b2'];
  p.shade(rect(238, 122, 76, 66), stone, 3);
  p.shade(rect(231, 184, 90, 9), stone, 2);
  p.shade(rect(234, 118, 84, 7), stone, 1);
  p.fill(rect(246, 162, 60, 1), stone[0]);
}

const CUTSCENE_PICTURES = {
  hill: [hill, 248],
  headstone: [headstone, 249],
  twelve: [twelve, 250],
  last_stone: [lastStone, 251],
  lane: [lane, 231],
  vigil: [vigil, 232],
  feast: [feast, 233],
  statuary: [statuary, 234],
  mill_hill: [millHill, 235],
  mill_floor: [millFloor, 236],
  kennel: [kennel, 237],
  pinewood: [pinewood, 238],
  lists: [lists, 239],
  armory: [armory, 240],
  chasm: [chasm, 241],
  moonrise: [moonrise, 242],
  belltower: [belltower, 243],
  procession: [procession, 244],
  stair: [stair, 245],
  names: [names, 246],
  slabs: [slabs, 247],
  passage: [passage, 212],
  foundry: [foundry, 213],
  pits: [pits, 214],
  doors: [doors, 215],
  heap: [heap, 216],
  vault: [vault, 217],
  slab: [slab, 218],
  court: [court, 201],
  gallery: [gallery, 208],
  ruin: [ruin, 209],
  embers: [lights('#1c1822', ['#221b26', '#2e212a', '#3d2a2c', '#553528', '#7c4326']), 210],
  gloom: [lights('#171a2a', ['#1b1f32', '#212740', '#29314e', '#34405f', '#445274']), 211],
  workshop: [workshop, 202],
  kitchen: [kitchen, 248],
  first_grave: [firstGrave, 249],
  road: [road, 203],
  cottage: [cottage, 204],
  valley: [valley(false), 205],
  valley_dawn: [valley(true), 205],
  lake: [lake, 206],
  rest: [rest, 207],
};
function drawCutscenePicture(name) {
  const [draw, seed] = CUTSCENE_PICTURES[name];
  const picture = createPicture(seed, WIDTH, HEIGHT);
  draw(picture);
  return { width: WIDTH, height: HEIGHT, pixels: picture.pixels };
}
module.exports = { CUTSCENE_PICTURES, NICHES, FIRST_NAME, LETTERS, drawCutscenePicture };

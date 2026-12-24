// Pictures behind the cutscenes, in the same pixel art as the scenes of the levels but darker: nothing is shot here,
// so the light can go where the story is. build-backgrounds.js turns them into images.
// js/cutscenes.js shows them twice as large, 400x210 at a time; the extra width is for the camera to move.
const { createPicture, ridge, disk, rect, polygon, join, line } = require('./backgrounds.js');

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

const CUTSCENE_PICTURES = {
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
module.exports = { CUTSCENE_PICTURES, NICHES, drawCutscenePicture };

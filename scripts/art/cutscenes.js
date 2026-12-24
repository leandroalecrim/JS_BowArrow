// Pictures behind the cutscenes, in the same pixel art as the scenes of the levels but darker: nothing is shot here,
// so the light can go where the story is. build-backgrounds.js turns them into images.
// js/cutscenes.js shows them twice as large, 400x210 at a time; the extra width is for the camera to move.
const { createPicture, ridge, disk, rect, polygon, join, line } = require('./backgrounds.js');

const WIDTH = 440;
const HEIGHT = 210;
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

// The king's hall: moonlit windows, columns buried in tallow and the throne that rises behind him.
function hall(p) {
  p.below(() => 0, STONE[1]);
  wall(p, 178, ['#262a42', '#2f3450', '#383d59']);
  for (const x of [78, 168]) {
    const hole = grow => join(rect(x - 17 - grow, 44, 34 + 2 * grow, 84 + grow), disk(x, 44, 17 + grow, 30 + grow));
    p.shade(hole(5), [STONE[0], STONE[2], '#4d5371'], 2);
    p.fill(hole(0), '#48577a');
    p.fill({ box: hole(0).box, has: (px, py) => hole(0).has(px, py) && py > 84 }, '#3c4969');
    p.fill(join(rect(x - 1, 14, 2, 114), rect(x - 17, 56, 34, 2), rect(x - 17, 92, 34, 2)), STONE[0]);
    // Moonlight on the floor
    p.fill(polygon([x - 14, 180], [x + 18, 180], [x + 52, 210], [x + 2, 210]), '#363c5a');
  }
  p.shade(polygon([216, 210], [226, 40], [248, 12], [270, 26], [300, -10], [328, 26], [352, 10], [374, 40], [386, 210]), ['#1d2035', '#272b43', '#3a3f5b'], 3);
  p.fill(polygon([240, 210], [246, 52], [300, 26], [354, 52], [362, 210]), '#1f2238');
  for (const x of [22, 122, 408]) {
    p.shade(rect(x, 0, 16, 182), [STONE[0], '#3a3f5c', '#525877'], 2);
    p.shade(rect(x - 4, 0, 24, 9), [STONE[0], '#3a3f5c', '#525877'], 2);
    for (let i = 0; i < 5; i++) p.shade(rect(x + i * 3.2, 7, 3, 10 + p.random(4, 58)), TALLOW, 1);
    p.shade(join(disk(x + 8, 181, 17, 8), disk(x + 2, 174, 8, 10)), TALLOW, 2);
  }
  p.below(() => 180, '#2a2e48', '#4d5371', 1);
  for (const x of [78, 168]) p.fill(polygon([x - 14, 181], [x + 18, 181], [x + 52, 210], [x + 2, 210]), '#363c5a');
  p.fill(polygon([0, 192], [WIDTH, 192], [WIDTH, 206], [0, 206]), '#40283f');
  p.fill(rect(0, 192, WIDTH, 1), '#5e3a55');
}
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

const CUTSCENE_PICTURES = {
  hall: [hall, 201],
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
module.exports = { CUTSCENE_PICTURES, drawCutscenePicture };

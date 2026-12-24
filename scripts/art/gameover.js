// The Game Over screen: the king keeps Edran as one more of his candles. The picture is the niche where he burns,
// with the light of his flame already on it; js/gameover.js covers it with night until the flame is lit.
// build-backgrounds.js draws the picture and build-sprites.js the sprites. Shown at twice their size.
const { createPicture, disk, rect, polygon, join, line } = require('./backgrounds.js');

const WIDTH = 400;
const HEIGHT = 300;
// Where the flame burns and where the ledge starts. js/gameover.js places the sprites by them.
const FLAME = { x: 82, y: 58 };
const LEDGE = 264;
const WALL = ['#141729', '#1c2036', '#262b45'];
const EDGE = ['#1a1e33', '#2f3551', '#474f70'];
const DULL = ['#2b2a38', '#403d48', '#5a5456'];

// Another of the king's candles, too far to tell who it was: head, shoulders and a flame.
function figure(p, x, ground, tall, lit) {
  p.shade(join(polygon([x - 11, ground], [x - 9, ground - tall * 0.42], [x - 4, ground - tall * 0.56], [x + 5, ground - tall * 0.56], [x + 10, ground - tall * 0.42], [x + 12, ground]), disk(x + 0.5, ground - tall * 0.72, 5.5, 7.5)), DULL, 1);
  for (let i = 0; i < 5; i++) p.shade(rect(Math.round(x - 11 + i * 5), ground - 3, 3, Math.round(p.random(4, 13))), DULL, 1);
  p.fill(rect(x, Math.round(ground - tall) - 2, 1, 4), WALL[0]);
  if (!lit) return;
  const top = Math.round(ground - tall) - 5;
  p.fill(disk(x + 0.5, top, 2, 4), '#a8592a');
  p.fill(disk(x + 0.5, top + 1, 1.2, 2.4), '#e8a040');
}
function niche(p) {
  p.below(() => 0, WALL[1]);
  for (let row = 0; row * 19 < HEIGHT; row++) for (let x = row % 2 ? -18 : 0; x < WIDTH; x += 36) if (p.random() < 0.6) p.shade(rect(x + 1, row * 19 + 1, 34, 17), WALL, 1);
  // The pointed niche of the new candle
  const arch = grow => join(rect(12 - grow, 92, 140 + 2 * grow, 200), {
    box: [12 - grow, 0, 152 + grow, 93],
    has: (x, y) => Math.hypot(x - 152, y - 92) < 140 + grow && Math.hypot(x - 12, y - 92) < 140 + grow && y < 93,
  });
  p.shade(arch(10), EDGE, 2);
  for (let i = 0; i < 9; i++) { p.fill(rect(2, 102 + i * 19, 10, 1), EDGE[0]); p.fill(rect(152, 102 + i * 19, 10, 1), EDGE[0]); }
  p.fill(arch(0), '#10121f');
  p.fill(arch(-7), '#161a2c');
  for (let row = 0; row < 15; row++) for (let x = row % 2 ? 24 : 38; x < 134; x += 28) if (p.random() < 0.55) p.shade(rect(x, 14 + row * 17, 26, 15), ['#121525', '#191d31', '#20253c'], 1);
  // The others, on shelves that go away into the dark
  for (const [y, from, tall] of [[86, 186, 30], [172, 196, 32], [250, 206, 32]]) {
    for (let x = from + 8, i = 0; x < WIDTH; x += 31 + (i++ % 2) * 5) figure(p, x, y, tall + i % 3 * 3, p.random() < 0.62);
    p.shade(rect(from - 8, y, WIDTH, 6), EDGE, 1);
    for (let x = from; x < WIDTH; x += p.random(12, 34)) p.shade(rect(Math.round(x), y + 3, 3, Math.round(p.random(5, 18))), DULL, 1);
  }
  // The ledge in front
  p.shade(rect(-4, LEDGE, WIDTH + 8, 9), EDGE, 2);
  p.shade(rect(-4, LEDGE + 9, WIDTH + 8, 40), WALL, 2);
  for (const x of [58, 142, 236, 318]) p.fill(line(x, LEDGE + 10, x - 3, HEIGHT, 1), WALL[0]);
  for (const [x, size] of [[24, 13], [38, 22], [60, 10], [96, 25], [111, 14], [130, 19]]) p.shade(join(rect(x, LEDGE + 2, 5, size), disk(x + 2.5, LEDGE + 2 + size, 2.8)), ['#6b5a4c', '#97836a', '#c4ad88'], 1);
}
// Candle light in steps, woven at their borders like the rest of the pixel art.
const WEAVE = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function warm(pixels) {
  const steps = 5;
  return pixels.map((color, at) => {
    const [x, y] = [at % WIDTH, Math.floor(at / WIDTH)];
    const near = Math.max(0, 1 - Math.hypot(x - FLAME.x, (y - FLAME.y) * 0.8) / 175);
    const level = Math.min(steps, Math.floor(near * steps + (WEAVE[y % 4 * 4 + x % 4] + 0.5) / 16)) / steps;
    if (!level) return color;
    const rgb = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16));
    return '#' + rgb.map((value, i) => Math.min(255, Math.round((value * (1 + [1.5, 0.75, 0.1][i] * level) + [30, 12, 0][i] * level) / 3) * 3).toString(16).padStart(2, '0')).join('');
  });
}
function drawGameOverPicture() {
  const picture = createPicture(1313, WIDTH, HEIGHT);
  niche(picture);
  return { width: WIDTH, height: HEIGHT, pixels: warm(picture.pixels) };
}

// drawings.js lends its brushes and collects the sprites.
const gameOverSprites = ({
  INK, white, WAX, CROW, BONE, LEATHER, STRAP, IRON, AMBER, WOOD, GOLD, SPIRIT, STEEL,
  n, wave, ease, path, ellipse, line: stroke, polygon: shape, rect: box, shaded, ball, plume,
}) => {
  const step = (t, from, to) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));
  const move = (x, y, art) => `<g transform="translate(${n(x)} ${n(y)})">${art}</g>`;
  // A thread of tallow, thin where it leaves the rest and with a drop at its end.
  const run = (x, y, size, half = 2) => size < 1 ? '' : shaded(
    `M ${n(x)} ${n(y - 5)} Q ${n(x + half * 0.5)} ${n(y + size * 0.4)} ${n(x + half)} ${n(y + size - half)} Q ${n(x + half + 0.8)} ${n(y + size + 1)} ${n(x)} ${n(y + size + 1.4)} Q ${n(x - half - 0.8)} ${n(y + size + 1)} ${n(x - half)} ${n(y + size - half)} Q ${n(x - half * 0.5)} ${n(y + size * 0.4)} ${n(x)} ${n(y - 5)} Z`,
    WAX[1], [[`M ${n(x + half * 0.2)} ${n(y - 1)} L ${n(x + half + 2)} ${n(y - 1)} L ${n(x + half + 2)} ${n(y + size + 3)} L ${n(x + half * 0.2)} ${n(y + size + 3)} Z`, WAX[0]], [`M ${n(x - half)} ${n(y)} L ${n(x - half * 0.3)} ${n(y)} L ${n(x - half * 0.3)} ${n(y + size)} L ${n(x - half)} ${n(y + size)} Z`, WAX[2]]], 0) +
    (half > 2.3 || half < 1.6 ? ball(x, y + size - 1, half + 0.6, half + 1.4, WAX, 'none') : '');

  // Edran made into a candle, asleep. Only the crow feathers and the bow were not wax. A tear of tallow leaves his eye
  // when the flame starts to burn, and the threads around him grow.
  function edranCandle(t) {
    const tear = step(t, 0.1, 0.85);
    const grown = step(t, 0, 1);
    const bow = [[24, 74], [17, 88], [13, 106], [15, 126], [23, 146], [27, 168], [24, 192]];
    return (
      // The bow behind him, unstrung, stuck in the wax
      stroke(bow, INK, 6.4) + stroke(bow, BONE[0], 4.4) + stroke(bow, BONE[1], 3.2) + stroke(bow.map(([x, y]) => [x - 0.8, y - 0.4]), BONE[2], 1.2) +
      stroke([[24, 76], [31, 92], [28, 108], [33, 120]], white, 0.9) + stroke([[15, 101], [15, 113]], STRAP, 5) +
      // Shoulders, chest and cloak run together down to the ledge
      shaded('M 60 92 Q 40 97 31 112 Q 27 130 30 150 Q 27 176 17 196 L 3 210 L 151 210 L 139 197 Q 128 176 126 150 Q 129 130 125 112 Q 116 97 96 92 Z', WAX[1], [
        ['M 96 90 L 132 104 L 154 212 L 92 212 Q 108 150 96 90 Z', WAX[0]],
        ['M 40 108 Q 34 130 38 152 Q 34 180 22 204 L 12 206 Q 28 178 30 150 Q 27 126 34 109 Z', WAX[2]],
        ['M 62 128 Q 58 160 50 208 L 45 208 Q 53 160 56 128 Z', WAX[0]], ['M 70 134 Q 70 168 66 208 L 60 208 Q 65 166 66 134 Z', WAX[2]],
        ['M 86 134 Q 88 170 93 208 L 87 208 Q 82 170 82 134 Z', WAX[0]],
      ]) +
      // His hands, one over the other, still on the end of an arrow
      shaded('M 60 148 Q 70 141 80 145 L 97 150 Q 101 157 95 163 L 74 165 Q 61 162 60 148 Z', WAX[1], [['M 60 156 L 102 154 L 102 168 L 60 168 Z', WAX[0]], ['M 63 149 Q 72 143 82 147 L 80 150 Q 70 148 64 153 Z', WAX[2]]]) +
      [[78, 150, 90, 153], [77, 154, 89, 157], [76, 158, 87, 161]].map(([x, y, tx, ty]) => stroke([[x, y], [tx, ty]], INK, 0.9)).join('') +
      stroke([[72, 114], [72, 146]], INK, 3) + shape([[72, 118], [67, 113], [67, 127], [72, 134], [77, 127], [77, 113]], BONE[1]) + [118, 122, 126].map(y => stroke([[68, y], [72, y + 4], [76, y]], BONE[0], 1)).join('') + stroke([[72, 113], [72, 146]], WOOD[2], 1.4) + run(71, 162, 24 + 12 * grown, 2.2) +
      // Feathers of the collar, half under the tallow
      [[[50, 100], [27, 100]], [[52, 103], [30, 113]], [[56, 105], [39, 124]], [[64, 107], [53, 129]], [[92, 107], [103, 129]], [[100, 105], [117, 124]], [[104, 103], [126, 113]], [[106, 100], [129, 100]]].map(([from, to]) => plume(from, to, 4)).join('') +
      [[[58, 101], [42, 113]], [[66, 103], [60, 120]], [[90, 103], [96, 120]], [[98, 101], [114, 113]]].map(([from, to]) => plume(from, to, 3.6)).join('') +
      shaded('M 55 90 Q 78 104 101 90 L 108 101 Q 104 109 98 103 Q 95 113 90 105 Q 86 112 82 106 Q 78 118 73 106 Q 69 111 66 105 Q 60 113 57 103 Q 51 108 48 101 Z', WAX[1], [['M 82 88 L 112 88 L 112 118 L 80 118 Z', WAX[0]], ['M 52 95 Q 64 103 76 104 L 74 107 Q 60 106 50 100 Z', WAX[2]]]) +
      // Hair behind the ears, tied on one side
      shaded('M 51 34 Q 43 50 47 70 L 41 84 L 50 82 L 54 92 L 64 86 L 92 86 L 101 93 L 105 82 L 113 86 L 109 70 Q 113 50 105 34 Z', WAX[0], [['M 50 38 Q 46 52 50 68 L 46 82 L 52 80 L 55 88 L 57 40 Z', WAX[1]]]) +
      // Face, bowed: closed eyes, the scar and the beard
      shaded('M 55 38 Q 78 24 101 38 L 102 62 Q 101 78 92 88 L 78 96 L 64 88 Q 55 78 54 62 Z', WAX[1], [
        ['M 88 28 L 106 32 L 106 92 L 80 98 Q 94 70 88 28 Z', WAX[0]], ['M 57 46 Q 66 42 74 43 L 72 48 L 58 52 Z', WAX[2]], ['M 59 66 Q 64 64 70 66 L 68 71 L 61 71 Z', WAX[2]],
      ]) +
      shaded('M 56 53 Q 65 48 75 54 L 74 57 Q 65 53 57 57 Z', WAX[0], [['M 56 52 Q 65 48 74 53 L 73 54.4 Q 65 50 57 55 Z', WAX[2]]], 0.8) + shaded('M 100 53 Q 91 48 81 54 L 82 57 Q 91 53 99 57 Z', WAX[0], [], 0.8) +
      stroke([[58, 61], [62, 64], [68, 64.4], [73, 62]], INK, 1.7) + stroke([[98, 61], [94, 64], [88, 64.4], [83, 62]], INK, 1.7) + [[60, 65], [64, 66.4], [69, 66.4]].map(([x, y]) => box(x, Math.round(y), 1, 2, INK)).join('') + [[96, 65], [92, 66.4], [87, 66.4]].map(([x, y]) => box(x, Math.round(y), 1, 2, INK)).join('') +
      stroke([[95, 57], [93, 62], [95, 70], [93, 75]], WAX[2], 1.4) +
      shaded('M 75 55 L 81 55 L 85 72 Q 84 76 78 76 Q 72 76 71 72 Z', WAX[1], [['M 79 54 L 88 54 L 88 78 L 78 78 Z', WAX[0]], ['M 75 57 L 77.4 57 L 75 71 L 72.6 71 Z', WAX[2]]], 0.8) +
      shaded('M 56 71 Q 63 80 70 78 Q 78 74 86 78 Q 93 80 100 71 Q 101 86 93 95 L 86 102 L 78 107 L 70 102 L 63 95 Q 55 86 56 71 Z', WAX[1], [['M 82 74 L 104 70 L 104 100 L 78 110 Q 88 92 82 74 Z', WAX[0]], ['M 58 76 Q 64 82 69 81 Q 66 90 70 100 L 66 97 Q 58 88 58 76 Z', WAX[2]]]) +
      [[66, 85, 69, 97], [73, 87, 74, 103], [83, 87, 82, 103], [90, 85, 87, 97]].map(([x, y, tx, ty]) => stroke([[x, y], [tx, ty]], WAX[0], 1)).join('') + stroke([[70, 83], [78, 81.6], [86, 83]], INK, 1.6) +
      // Hair swept back, open on top around the wick
      shaded('M 53 50 L 49 40 L 52 34 L 50 27 L 58 25 L 60 18 L 67 20 L 73 15 L 79 18 L 86 14 L 90 20 L 98 19 L 99 26 L 107 28 L 104 35 L 107 41 L 103 50 Q 100 40 92 38 Q 86 41 78 37 Q 70 41 64 38 Q 56 41 53 50 Z', WAX[1], [
        ['M 82 12 L 110 16 L 110 54 L 100 54 Q 98 34 82 12 Z', WAX[0]], ['M 55 30 L 61 27 L 63 21 L 66 22 L 65 30 L 57 36 L 53 44 L 51 40 Z', WAX[2]],
      ]) + [[62, 36, 66, 23], [70, 37, 73, 20], [85, 37, 85, 20], [93, 36, 92, 24], [99, 40, 100, 30]].map(([x, y, tx, ty]) => stroke([[x, y], [tx, ty]], INK, 0.9)).join('') +
      ellipse(78, 20, 9, 3.4, WAX[2], INK) + ellipse(78, 20.4, 5.4, 1.8, AMBER[2]) + stroke([[78, 20], [78, 11]], INK, 2) +
      // Tallow over the forehead, the tear, and the threads that keep growing
      run(57, 34, 12 + 5 * grown, 1.8) + run(101, 32, 20 + 8 * grown, 2.2) + run(88, 26, 7 + 4 * grown, 1.6) + run(49, 78, 14 + 10 * grown, 2) + run(107, 80, 22 + 8 * grown, 2.4) +
      (tear > 0.03 ? run(64, 66, 3 + 22 * tear, 1.5) : '') +
      run(37, 118, 26 + 14 * grown, 2.8) + run(119, 116, 38 + 14 * grown, 3) + run(108, 134, 28 + 18 * grown, 2.4) + run(51, 134, 36 + 12 * grown, 2.4) + run(131, 176, 12 + 8 * grown, 2.4) +
      // The pool on the ledge
      shaded('M 0.8 213 Q 4 203 18 204 Q 34 196 50 202 Q 76 194 98 202 Q 120 196 134 203 Q 150 203 155.2 213 Z', WAX[1], [['M 60 207 L 158 204 L 158 216 L 20 216 Z', WAX[0]], ['M 14 206 Q 34 199 50 204 L 34 207 Z', WAX[2]]])
    );
  }

  // The crow that stayed with him. It breathes, looks down at him and lowers its head again.
  function crowWaits(t) {
    const look = step(t, 0.4, 0.5) - step(t, 0.78, 0.9);
    const breath = 0.5 * wave(t * 2);
    const blink = t > 0.6 && t < 0.66;
    return (
      stroke([[19, 36], [18, 42]], INK, 1.8) + stroke([[24, 36], [25, 42]], INK, 1.8) + stroke([[15, 42.4], [28, 42.4]], INK, 1.4) +
      shape([[9, 29], [1, 41], [5, 42], [8, 39], [10, 42], [17, 34]], CROW[0]) +
      shaded(`M 8 31 Q 9 ${n(17 - breath)} 21 ${n(13 - breath)} Q 32 ${n(13 - breath)} 33 23 Q 33 34 23 38 Q 13 39 8 31 Z`, CROW[1], [['M 18 30 Q 28 30 35 20 L 35 42 L 10 42 Z', CROW[0]], ['M 12 22 Q 16 16 22 15 L 18 21 L 12 28 Z', CROW[2]]]) +
      plume([20, 19], [4, 36], 4.4) + plume([22, 21], [8, 38], 3.8) + plume([24, 24], [14, 38], 3.2) +
      move(2.4 * look, 5 - 5 * look + breath * 0.6,
        shape([[34, 7], [45, 11.6], [34, 12.6]], CROW[0]) + stroke([[35, 10], [42, 11.2]], CROW[2], 0.9) +
        ball(29, 10, 7, 6.6, CROW) + shape([[23, 14], [21, 21], [26, 18], [28, 22], [31, 17], [34, 14]], CROW[1]) +
        (blink ? box(30, 9, 3, 1, INK) : box(30, 8, 3, 3, INK) + box(31, 8, 2, 2, AMBER[1])))
    );
  }

  // What he had with him when he fell, one frame for each way to lose: the time, the arrows or a hit.
  const LEFT_BEHIND = [
    // An hourglass on its side, all its sand run out
    () => shaded('M 10 14 L 24 14 Q 31 20 35 22 Q 40 20 47 14 L 60 14 L 60 34 L 47 34 Q 40 28 35 26 Q 31 28 24 34 L 10 34 Z', IRON[0], [['M 10 27 L 24 27 L 33 25 L 26 34 L 10 34 Z', GOLD[1]], ['M 10 27 L 24 27 L 31 25.4 L 24 29 L 10 29 Z', GOLD[2]], ['M 12 16 L 23 16 L 27 19 L 12 19 Z', IRON[2]], ['M 48 16 L 58 16 L 58 18 L 45 19 Z', IRON[2]], ['M 48 31 L 60 31 L 60 35 L 47 35 Z', IRON[1]]]) +
      [5, 59].map(x => shaded(`M ${x} 10 L ${x + 6} 10 L ${x + 6} 38 L ${x} 38 Z`, WOOD[1], [[`M ${x + 3} 9 L ${x + 7} 9 L ${x + 7} 39 L ${x + 3} 39 Z`, WOOD[0]], [`M ${x} 10 L ${x + 2} 10 L ${x + 2} 24 L ${x} 24 Z`, WOOD[2]]])).join('') + stroke([[11, 12], [59, 12]], INK, 3) + stroke([[11, 12], [59, 12]], WOOD[1], 1.4) + stroke([[11, 36.6], [59, 36.6]], INK, 3) + stroke([[11, 36.6], [59, 36.6]], WOOD[0], 1.4),
    // His quiver, empty, and one arrow broken in two
    () => shaded('M 14 20 L 54 12 Q 60 21 57 31 L 17 37 Q 9 29 14 20 Z', LEATHER[1], [['M 12 30 L 60 23 L 60 36 L 14 40 Z', LEATHER[0]], ['M 16 21 L 53 13.6 L 54 16.4 L 16 24 Z', LEATHER[2]]]) + ellipse(55.6, 21.6, 4, 10, INK, BONE[0], 2) + stroke([[24, 19], [22, 35]], BONE[0], 1.6) + stroke([[38, 16.4], [38, 33]], BONE[0], 1.6) +
      stroke([[3, 37], [20, 38]], INK, 3) + stroke([[3, 37], [20, 38]], WOOD[2], 1.2) + shape([[1, 34], [8, 35], [9, 39], [1, 39.4]], BONE[1]) + stroke([[26, 38.6], [44, 36]], INK, 3) + stroke([[26, 38.6], [44, 36]], WOOD[2], 1.2) + shape([[43, 33.6], [52, 35.4], [43.6, 38.4]], BONE[2]),
    // His lantern, broken and dark, and the last feathers
    () => `<g transform="rotate(68 34 26)">` + stroke([[28, 12], [34, 5], [40, 12]], INK, 2.6) + stroke([[28, 12], [34, 5], [40, 12]], IRON[2], 1) + shaded('M 25 12 L 43 12 L 45 36 L 23 36 Z', IRON[0], [['M 27 15 L 33 15 L 32 34 L 26 34 Z', IRON[1]], ['M 35 15 L 41 15 L 42 34 L 36 34 Z', INK]]) + shape([[22, 9], [46, 9], [44, 14], [24, 14]], IRON[1]) + shape([[21, 34], [47, 34], [47, 39], [21, 39]], IRON[1]) + stroke([[34, 14], [34, 34]], INK, 2) + stroke([[27, 17], [31, 24], [28, 31]], SPIRIT[2], 1) + '</g>' +
      shape([[50, 38], [54, 33], [56, 38]], SPIRIT[1]) + shape([[58, 38.6], [61, 36], [64, 38.6]], SPIRIT[0]) + plume([2, 30], [18, 39], 3.4) + plume([64, 24], [50, 31], 3),
  ];
  return {
    drawings: {
      edran_candle: (t, frame, frames) => edranCandle(frame / (frames - 1)),
      crow_waits: crowWaits,
      left_behind: (t, frame) => LEFT_BEHIND[frame](),
    },
    palettes: {
      edran_candle: [WAX, BONE, CROW, AMBER, STRAP, WOOD, white],
      crow_waits: [CROW, AMBER],
      left_behind: [IRON, GOLD, WOOD, LEATHER, BONE, CROW, SPIRIT, STEEL],
    },
  };
};

module.exports = { FLAME, LEDGE, drawGameOverPicture, gameOverSprites };

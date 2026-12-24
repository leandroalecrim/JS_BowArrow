// Drawings of every sprite in the style of the original Windows 3.x game: flat colors from the
// 16-color palette, black outlines and checkerboard mixes. build-sprites.js turns them into pixels.
// Coordinates are canvas pixels. t runs from 0 to just below 1: loops wrap around, one-shot
// animations go from start to end.
const TAU = Math.PI * 2;
const PALETTE = {
  black: '#000000', maroon: '#800000', green: '#008000', olive: '#808000', navy: '#000080', purple: '#800080',
  teal: '#008080', silver: '#c0c0c0', gray: '#808080', red: '#ff0000', lime: '#00ff00', yellow: '#ffff00',
  blue: '#0000ff', pink: '#ff00ff', cyan: '#00ffff', white: '#ffffff',
};
// Colors the palette lacks are checkerboards of two palette colors. Keys are placeholders in the drawings.
const MIXES = {
  '#ffd0a0': ['yellow', 'white'],
  '#a06060': ['maroon', 'olive'],
  '#ff8020': ['red', 'yellow'],
  '#c04000': ['red', 'olive'],
  '#c00000': ['red', 'maroon'],
};
const BARK = '#c04000';
const EMBER = '#c00000';
const { black, maroon, green, silver, gray, red, lime, yellow, blue, pink, cyan, white } = PALETTE;
const [SKIN, TUNIC, ORANGE] = Object.keys(MIXES);

const n = value => Number(value.toFixed(2));
const lerp = (a, b, t) => a + (b - a) * t;
const wave = (t, offset = 0) => Math.sin((t + offset) * TAU);
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));
const points = list => list.map(([x, y]) => n(x) + ' ' + n(y)).join(' L ');

function path(d, fill, stroke = black, width = 1) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
function ellipse(x, y, rx, ry, fill, stroke = 'none', width = 1) {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}
function line(list, color, width = 1) {
  return path('M ' + points(list), 'none', color, width);
}
function polygon(list, fill, stroke = black, width = 1) {
  return path('M ' + points(list) + ' Z', fill, stroke, width);
}
function rect(x, y, width, height, fill) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}"/>`;
}
// A limb is a thick line with an outline around it.
function limb(list, color, width) {
  return line(list, black, width + 2) + line(list, color, width);
}
// Pieces that fly outward from a point while shrinking.
function burst(t, { x, y, count, from, to, size, colors, stroke = black }) {
  const reach = 1 - (1 - t) ** 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + 0.35 * (i % 2)) / count * TAU;
    const far = lerp(from, to * (i % 2 ? 0.75 : 1), reach);
    const radius = Math.max(0.6, size * (i % 3 ? 0.75 : 1) * (1 - t));
    return ellipse(x + Math.cos(angle) * far, y + Math.sin(angle) * far + 3 * t * t, radius, radius, colors[i % colors.length], radius > 1.5 ? stroke : 'none');
  }).join('');
}

function arrowArt(x, y) {
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">` + rect(0, 0, 8, 5, red) + rect(0, 2, 48, 1, black) + rect(48, 2, 2, 1, silver) + '</g>';
}
// The archer's arm holding the string: where the hand and the elbow are in each key pose.
const CHIN = { hand: [53, 45], elbow: [28, 47] };
const QUIVER = { hand: [36, 29], elbow: [25, 41] };
const STRING = { hand: [77, 43.5], elbow: [47, 47] };
function poseBetween(a, b, t) {
  return { hand: mix(a.hand, b.hand, ease(t)), elbow: mix(a.elbow, b.elbow, ease(t)) };
}
// string is the x of the string's middle, 80.5 at rest. arrow is the x of its tail, or null.
function archerArt({ pose = CHIN, string = 80.5, arrow = null, breath = 0, loose = false }) {
  const bend = Math.max(0, 80.5 - string) / 26;
  const tip = [80.5 - 2 * bend, 5.5 + 3 * bend];
  const flutter = 1.3 * wave(breath, 0.2);
  const head = Math.round(0.8 * wave(breath));
  const limbOf = side => {
    const at = (x, y) => [x - (y < 20 ? 2 * bend : 0), 46 - side * (46 - y - (y < 20 ? 3 * bend : 0))];
    return line([at(92.5, 42), at(92.5, 35), at(90, 26), at(84.5, 16)], black, 2.6) + line([at(84.5, 16), at(82, 10), at(82.2, 4.5)], black, 1.8) + line([at(82.2, 4.5), at(84.5, 0), at(89, -1.5)], black, 1.1);
  };
  const { hand, elbow } = pose;
  return '<g transform="translate(0 6)">' + [
    // Quiver on the back, with spare arrows
    rect(31, 28, 5, 8, red) + rect(37, 28, 3, 8, red) + rect(41, 32, 3, 5, red) + line([[33.5, 27.5], [33.5, 38]], black) + line([[38.5, 27.5], [38.5, 38]], black),
    polygon([[32.5, 40.5], [35, 38], [43.5, 37.5], [43.5, 41], [33, 41]], gray, black, 0.8),
    // Shins and pointed shoes
    polygon([[39.5, 80], [45.5, 82], [43.5, 90], [37, 93], [35.5, 90]], SKIN),
    polygon([[52.5, 82], [59, 82], [59, 93.5], [52.5, 93.5]], SKIN),
    polygon([[33.5, 89], [33.5, 95], [20.5, 97], [15, 99.5], [18.5, 101.5], [34.5, 101.5], [41.5, 99], [43.5, 93], [45, 90], [41, 92], [36.5, 92.5]], lime),
    polygon([[49.5, 91], [49, 100], [51.5, 102.5], [57.5, 103.4], [70.5, 103.5], [75.5, 101.5], [72, 99], [61, 97], [60, 90.5], [58.5, 93.5], [52.5, 93.5]], lime),
    // Torn shorts with a patch
    polygon([[40, 68], [50.5, 70], [49.5, 82], [46.5, 82.5], [44.5, 79.5], [42.5, 81.5], [40.5, 79.5], [36.5, 82], [35.5, 79], [38.5, 74]], lime),
    polygon([[51, 72], [62, 72], [59.8, 84.5], [56.5, 82.5], [55, 84.5], [53, 82], [51, 83.5]], lime),
    rect(40, 73, 4, 4, TUNIC),
    // Tunic, pockets, seam with buttons and quiver strap
    polygon([[43, 42], [55, 39.5], [60, 41.5], [70.5, 41.5], [70.5, 53.5], [62.5, 53.5], [62.5, 66.5], [59.5, 73.5], [51.5, 73.5], [49.5, 71], [42.5, 70], [36.5, 68.5], [35, 61], [34.8, 49]], TUNIC),
    polygon([[41, 61.5], [48.3, 61.5], [48.3, 64.5], [46.5, 66.8], [42.8, 66.8], [41, 64.5]], green),
    polygon([[56.5, 62.5], [62.5, 62.5], [62.5, 66.8], [59, 66.8], [56.5, 64.5]], green),
    line([[51.5, 45], [51.5, 58], [53.5, 61], [53.5, 73]], black) + [[50, 48.5], [50, 52.5], [50.5, 56.5], [52, 67.5], [52, 71.5]].map(([x, y]) => line([[x, y], [x + 4, y]], black)).join(''),
    line([[39.5, 48.5], [63, 71.5]], black, 2.2) + polygon([[62, 69], [66.5, 70.5], [66, 73.5], [62.5, 73]], 'none', black, 1.4),
    // Bow arm
    polygon([[70.5, 43.5], [91, 43.5], [91, 51], [80, 51], [78, 51.8], [70.5, 51.8]], SKIN),
    // Neck and head
    `<g transform="translate(0 ${head})">`,
    polygon([[47, 30], [47.5, 36], [50, 40], [58, 40], [60, 36]], SKIN),
    polygon([[46.5, 25], [67.5, 25], [67.5, 30.5], [69.5, 33.5], [69.5, 36], [67.5, 38.2], [58, 39], [52, 38], [46.5, 35]], SKIN),
    polygon([[40, 21.5], [69.5, 21.5], [69.5, 25], [53, 25], [52, 31], [49.5, 32], [44, 26], [44, 33.5], [41.5, 33], [40, 30]], yellow),
    polygon([[43.8, 25.5], [50.5, 31.8], [49, 35.5], [46.5, 36], [44.5, 32.5]], SKIN) + line([[46.5, 32], [48, 33.5]], black),
    // Eyes under slanted brows, nose and mouth, pixel by pixel
    rect(58, 29, 1, 2, black) + rect(59, 28, 2, 1, black) + rect(59, 29, 1, 2, white) + rect(60, 29, 1, 2, blue) +
    rect(62, 28, 1, 3, black) + rect(63, 27, 2, 1, black) + rect(65, 26, 2, 1, black) + rect(63, 28, 1, 2, white) + rect(64, 28, 1, 1, white) + rect(65, 27, 1, 2, blue),
    rect(65, 31, 3, 1, black) + rect(63, 33, 4, 1, black) + rect(63, 34, 1, 1, black) + rect(63, 35, 5, 1, black) + rect(59, 37, 4, 1, black),
    polygon([[37, 2.5], [38.2, 9], [38.8, 21.5], [72.5, 21.5], [72.5, 20.8], [58, 14.5]], lime) + line([[38.5, 21.7], [72.5, 21.7]], black, 1.4),
    polygon([[4.5, -0.5 + flutter], [15.5, 0.8 + flutter * 0.8], [24, 3.8 + flutter * 0.5], [36, 8.5], [45, 15.5], [36, 15.2], [24, 13 + flutter * 0.4], [15.5, 9.5 + flutter * 0.7], [9.5, 5 + flutter * 0.9]], red),
    line([[7, 1.5 + flutter], [22, 7.5 + flutter * 0.5], [42, 14]], black) + line([[44, 15.5], [47.5, 17.5]], black) + line([[16, 6.2 + flutter * 0.7], [24, 10.8 + flutter * 0.4], [32, 12.8]], black, 0.8),
    '</g>',
    // Bow, string, arrow and the hand on the grip
    limbOf(1) + limbOf(-1) + rect(90, 41, 5, 11, maroon),
    line([tip, [string, 42.5], [tip[0], 92 - tip[1]]], white),
    arrow === null ? '' : arrowArt(arrow, 40),
    rect(91, 43, 5, 6, white) + rect(91, 42, 5, 1, black) + rect(90, 43, 1, 6, black) + rect(96, 44, 1, 4, black) + rect(91, 49, 4, 1, black) + rect(95, 48, 1, 1, black) + rect(92, 45, 1, 2, black) + rect(93, 44, 1, 2, black) + rect(93, 47, 2, 1, black),
    // Drawing arm and its fingers
    limb([elbow, mix(elbow, hand, 0.5)], SKIN, 8) + limb([mix(elbow, hand, 0.3), hand], SKIN, 5.6) + line([elbow, mix(elbow, hand, 0.5)], SKIN, 8),
    loose ? line([[hand[0] + 1, hand[1] - 3], [hand[0] + 4, hand[1] - 5]], black) + line([[hand[0] + 2, hand[1] + 1], [hand[0] + 5, hand[1] + 2]], black)
      : [-3, -1, 1].map(dy => rect(Math.round(hand[0]) - 3, Math.round(hand[1]) + dy, 5, 1, black)).join(''),
  ].join('') + '</g>';
}
// Reload: reach back to the quiver, bring an arrow to the string and draw it to the chin.
function archerDrawArt(t) {
  if (t < 0.2) return archerArt({ pose: poseBetween(CHIN, QUIVER, t / 0.2) });
  if (t < 0.5) {
    const pose = poseBetween(QUIVER, STRING, (t - 0.2) / 0.3);
    return archerArt({ pose, arrow: Math.min(80, pose.hand[0] + 3) });
  }
  const pose = poseBetween(STRING, { hand: [54, 43.5], elbow: [27, 45] }, (t - 0.5) / 0.5);
  return archerArt({ pose, string: pose.hand[0] + 3, arrow: pose.hand[0] + 3 });
}
function balloonArt(fill, t) {
  const sway = i => wave(t, -i / 14) * 0.012 * i * i;
  const rest = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 1, 1, 1, 1, 1.4, 2, 2.6];
  return line(rest.map((x, i) => [12.5 + x + sway(i), 26 + i * 1.12]), black) + line([[11, 26.5], [14, 26.5]], black) +
    polygon([[9.5, 0.5], [15.5, 0.5], [19.5, 2], [22.5, 4.8], [24.5, 8.5], [24.5, 13.5], [22.5, 17.5], [18.5, 20.2], [14, 24.5], [11, 24.5], [6.5, 20.5], [2.5, 17.5], [0.5, 13.5], [0.5, 8.5], [2.5, 4.8], [5.5, 2]], fill);
}
function balloonPopArt(fill, t) {
  const shards = Array.from({ length: 7 }, (_, i) => {
    const angle = i / 7 * TAU + 0.4;
    const far = 4 + 6 * (1 - (1 - t) ** 2);
    const [x, y] = [12.5 + Math.cos(angle) * far, 12.5 + Math.sin(angle) * far + 7 * t * t];
    const s = 1.2 * (1 - t) + 0.25;
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle * 57 + t * 200)}) scale(${n(s)})">` + path('M -3 -2 Q 1 -4 3 0 Q 0 1 -1 4 Z', fill, black, t < 0.6 ? 0.9 : 0) + '</g>';
  }).join('');
  const length = Math.max(2, Math.round(11 * (1 - t)));
  return line(Array.from({ length }, (_, i) => [12.5 + wave(t, -i / 7) * (0.5 + i * 0.12), 27 + 5 * t + i * 1.5]), black) + shards;
}
function bubbleArt(t) {
  const [rx, ry] = [14.4 + 0.6 * wave(t), 15.3 - 0.6 * wave(t)];
  const glint = Math.round(0.8 * wave(t, 0.25));
  return ellipse(16, 16, rx, ry, cyan, white) +
    `<g transform="translate(${glint} 0)">` + rect(18, 7, 3, 1, white) + rect(20, 8, 3, 1, white) + rect(19, 9, 5, 1, white) + rect(16, 10, 4, 1, white) + rect(21, 10, 4, 1, white) + rect(20, 11, 2, 1, white) +
    rect(20, 24, 3, 2, white) + rect(19, 26, 3, 1, white) + rect(17, 27, 3, 1, white) + '</g>';
}
function bubblePopArt(t) {
  const reach = 13.5 + 1.5 * t;
  const drops = Array.from({ length: 14 }, (_, i) => {
    const [cos, sin] = [Math.cos(i / 14 * TAU), Math.sin(i / 14 * TAU)];
    const inner = reach - 4 * (1 - t);
    return line([[16 + cos * inner, 16 + sin * inner], [16 + cos * reach, 16 + sin * reach]], i % 2 ? white : cyan, t < 0.6 ? 1.6 : 1);
  });
  return drops.filter((_, i) => i % 2 || t < 0.7).join('');
}
// Seen from the side, like the original: the wings close toward the body and open again.
function butterflyArt(t) {
  const open = 0.62 + 0.38 * Math.cos(t * TAU);
  const spot = (x, y) => rect(x - 1.5, y - 0.5, 3, 1, black) + rect(x - 0.5, y - 1.5, 1, 3, black);
  return `<g transform="translate(9 10) rotate(${n((1 - open) * -28)}) scale(${n(open)} 1) translate(-9 -10)">` +
    polygon([[8.5, 9.5], [8.5, 6.5], [13, 1.8], [15.5, 0.8], [17.5, 2], [17.5, 5], [16.5, 8.5]], ORANGE) + polygon([[9, 9.5], [16.5, 9], [18, 11], [17.8, 14], [15.8, 15.5], [12, 15.5]], ORANGE) +
    spot(14, 5.5) + ellipse(14, 12, 1.2, 1.2, black) + '</g>' +
    line([[0.8, 4.5 + 0.6 * wave(t)], [5.5, 9.5]], black) + line([[6.5, 2.5 - 0.6 * wave(t)], [6.5, 9]], black) +
    line([[6.5, 10.5], [9.5, 14]], black, 2.6) + line([[9.5, 14], [11.5, 18]], black, 1.6) + line([[4.5, 12.5], [6.5, 12.5]], black) + line([[6.5, 13], [6.5, 15]], black);
}
// The original has a single pose. Here both wings beat and the legs trail behind.
function fairyArt(t) {
  const beat = 0.5 - 0.5 * Math.cos(t * TAU);
  const kick = 0.6 * wave(t, 0.3);
  const wing = angle => `<g transform="translate(6.5 13) rotate(${n(angle)})">` +
    path('M 0 0 C 2 -3.6 11 -3.6 13 0 C 11 3.6 2 3.6 0 0 Z', SKIN) + '</g>';
  return wing(lerp(-68, -40, beat)) + wing(lerp(28, 6, beat)) +
    limb([[8.8, 20], [12, 24.5 + kick]], silver, 2) + line([[12, 25 + kick], [13.5, 28 + kick]], black, 1.4) + line([[9.5, 22], [10, 26 - kick]], black, 1.4) +
    line([[5, 15.5], [1.5, 18 + kick], [2.5, 20.5 + kick]], black, 1.4) +
    limb([[5, 13], [6.8, 17], [9, 21]], pink, 3.2) + line([[7.4, 15], [10, 20.5]], PALETTE.purple, 1) +
    ellipse(4.6, 9, 3.4, 3.4, yellow, black) + rect(2, 9, 3, 3, SKIN) + rect(2, 9, 1, 1, black) + rect(4, 12, 2, 1, red);
}
// A white pile of puffs, narrow at the top. The puffs swell in turn; the original's do not move.
function cloudArt(t) {
  const puff = (x, y, rx, ry, k) => ellipse(x, y, rx + 0.5 * wave(t, k), ry + 0.4 * wave(t, k + 0.2), white, black, 1.6);
  const fill = (x, y, rx, ry) => ellipse(x, y, rx, ry, white);
  const curl = 0.5 * wave(t, 0.4);
  const mark = d => path(d, 'none', black, 1.2);
  return puff(7.6, 35.5, 6, 5.5, 0) + puff(15, 36.5, 9, 5, 0.3) + puff(21.5, 34, 6.6, 6.6, 0.6) +
    puff(7.5, 25.5, 5.8, 7, 0.75) + puff(21.5, 24, 6.2, 8, 0.15) + puff(10.5, 14, 4, 4.5, 0.5) + puff(19, 15.5, 5.2, 6, 0.9) + puff(15.5, 7.4, 6, 6, 0.35) +
    // The puffs run into each other: only a few creases remain of the outlines between them.
    fill(14.5, 13.5, 5.6, 5) + fill(14.5, 24, 9.4, 9.5) + fill(14.5, 34, 10.5, 5.5) + fill(8, 31, 4, 4) + fill(9, 35.5, 5, 3.5) + fill(21.5, 30, 4, 4) +
    mark(`M 12.5 8.2 C 13.5 5.8 17.5 5.8 18.5 ${n(8.4 + curl)}`) + mark('M 11 14 C 13 13.2 15 14.5 17.5 13.6') + mark('M 11.5 15.5 C 10.5 18.5 12 20.5 14 21') +
    mark(`M 14 23.5 C 15.5 20.5 21.5 20 23 ${n(23.5 + curl)} L 23.3 27`) + mark('M 9 28.5 L 13 28.7') +
    mark(`M 19 30.5 C 21.5 32.5 20.5 37 ${n(17.5 + curl)} 36.8 C 16 36.7 15.3 35.6 16 34.5`);
}
function slimeArt(t) {
  const sway = 0.9 * wave(t);
  const lift = 0.7 * wave(t, 0.25);
  const puff = (x, y, rx, ry, k) => ellipse(x, y + 0.6 * wave(t, k), rx + 0.4 * wave(t, k), ry, lime, black);
  const mark = (list, k) => line(list.map(([x, y]) => [x, y + 0.6 * wave(t, k)]), black);
  return puff(27.5, 29, 6, 5.3, 0.1) + puff(31, 36, 7.6, 6, 0.25) + puff(31, 43, 7.5, 4.8, 0.45) +
    puff(5.7, 43.3, 5.2, 4.7, 0.65) + puff(22.5, 43.7, 5, 4.4, 0.55) + puff(14, 43.3, 6, 5, 0.8) +
    path(`M 1.5 40 L 1.5 28 L 0.6 25 L 0.6 14 C 0.6 ${n(6 + lift)} ${n(5 + sway)} ${n(1.2 + lift)} ${n(12.5 + sway)} ${n(1.2 + lift)} C ${n(20 + sway)} ${n(1.2 + lift)} ${n(22.5 + sway)} ${n(6 + lift)} 24 13 L 26 22 L 27 38`, lime) +
    // The body runs into the puffs: only a few creases remain of the outlines between them.
    polygon([[3, 34], [30, 34], [34, 38], [30, 41], [20, 43], [4, 42], [2, 38]], lime, 'none') +
    mark([[2.5, 34], [5, 32.5]], 0.65) + mark([[2.5, 38.5], [6.5, 36.5]], 0.7) + mark([[9, 37.5], [11, 39], [12.5, 37.5]], 0.8) + mark([[14.5, 33.5], [16.5, 32.5]], 0.85) + mark([[23.5, 37], [23.8, 38.8], [25.5, 39.2]], 0.5) + mark([[28.5, 30], [34, 30.5]], 0.2) + mark([[33, 40.5], [38, 40.5]], 0.4) +
    [6.6, 12.8].map(x => rect(x - 1.5 + sway, 9.5 + lift, 3, 8.5, black) + rect(x - 0.5 + sway, 8.5 + lift, 1, 10.5, black)).join('') +
    ellipse(11 + sway * 0.6, 26 + lift * 0.6, 7, 3.3 + 0.9 * wave(t, 0.5), black);
}
function fireballArt(t) {
  // One-pixel rows of red and yellow slide along the tail; every row moves a whole pattern per loop.
  const rows = Array.from({ length: 18 }, (_, i) => {
    const y = i + 2;
    const start = 9 + Math.abs(i - 8.5) * 0.4;
    const end = Math.round(47 - Math.abs(i - 6.5) * 0.9 - (i * 7 % 5) - (i > 13 ? 3 : 0) + 1.6 * wave(t, i * 0.31));
    const pattern = 16;
    const slide = (i * 5 + (i % 3) * 3 + t * pattern) % pattern;
    let row = rect(start, y, end - start, 1, yellow);
    for (let x = start - pattern + slide; x < end; x += pattern) {
      const [from, to] = [Math.max(14, x), Math.min(end, x + 8 + (i % 4))];
      if (to > from) row += rect(from, y, to - from, 1, red);
    }
    return row;
  }).join('');
  const flicker = Math.round(wave(t));
  return rows + polygon([[4, 5], [8, 2], [16, 2], [19, 6], [17, 12], [19, 16], [14, 19.5], [8, 18.5], [3, 14.5], [2, 9]], yellow, 'none') +
    rect(4, 5, 5, 2, red) + rect(5, 7, 4, 3, red) + rect(2, 13, 6, 2, red) + rect(5, 15, 6, 1, red) + rect(9 + flicker, 8, 2, 1, red) + rect(11, 10 - flicker, 3, 1, red) + rect(14 + flicker, 4, 4, 1, red) + rect(13, 13, 3, 1, red) + rect(15, 16 + flicker, 3, 1, red) +
    rect(2, 7, 3, 6, TUNIC) + rect(3, 14, 3, 1, TUNIC) + rect(11, 15, 4, 2, TUNIC) + rect(10, 9, 2, 2, TUNIC) + rect(15, 3, 2, 1, TUNIC) +
    rect(1, 7, 1, 6, black) + rect(6, 2, 1, 1, black) + rect(8, 1, 4, 1, black) + rect(12, 1, 4, 1, red) + rect(4, 17, 1, 1, black) + rect(8, 20, 7, 1, black);
}
// Wings are given raised, as in the original's dove, and flap by folding over their root.
// The birds bob by whole pixels, so that eyes and beaks stay sharp.
function flap(list, root, lift) {
  return list.map(([x, y]) => [x + (1 - Math.abs(lift)) * (root - y) * 0.25, root - (root - y) * lift]);
}
// Slower on the way up than on the way down.
function wingLift(t) {
  return 0.2 + 0.8 * Math.cos((t < 0.55 ? t / 1.1 : 0.5 + (t - 0.55) / 0.9) * TAU);
}
const FAR_WING = [[9.2, 12], [7.4, 10], [7.1, 7], [5.6, 4], [5.5, 1.3], [8, 1.3], [10.6, 3.6], [11.6, 6], [11, 12]];
const NEAR_WING = [[10.5, 15], [11.3, 10.7], [12.1, 5.8], [12.6, 0.6], [14.6, 0.6], [16.8, 3.6], [17.7, 6.6], [18.6, 9.6], [19.4, 15]];
function doveArt(t) {
  const lift = wingLift(t);
  // The original faces left; here it leaves to the right.
  return `<g transform="translate(28 ${Math.round(1.5 - 0.7 * lift)}) scale(-1 1)">` +
    polygon(flap(FAR_WING, 12, lift), white) +
    polygon([[3, 12], [4.5, 10.5], [8, 10.5], [10.5, 12.5], [19.5, 12.5], [21.3, 13.6], [23, 11.5], [25.3, 11.7], [25.5, 14.5], [26.8, 15.5], [26, 17], [23, 17.6], [20, 18.8], [16, 19.8], [9, 19.8], [5, 18.5], [3, 16.5]], white) +
    line([[23.2, 14.5], [25, 13.2]], black) + rect(0, 13, 3, 3, black) + rect(0, 14, 2, 1, yellow) + rect(4, 12, 1, 2, blue) +
    polygon(flap(NEAR_WING, 15, lift), white) + polygon([[11.2, 14.4], [18.7, 14.4], [18.7, 16.5], [11.2, 16.5]], white, 'none') + '</g>';
}
// Black with a white head and neck, a yellow beak and yellow feet, as in the original's level 7.
function vultureArt(t) {
  const lift = wingLift(t);
  const wing = (list, x, y) => list.map(([px, py]) => [x + (px - 10) * 1.35, y + (py - 13) * 1.02]);
  const near = flap(wing(NEAR_WING, 17.5, 15.5), 17, lift);
  return `<g transform="translate(0 ${Math.round(1 - 0.8 * lift)})">` +
    polygon(flap(wing(FAR_WING, 16, 14), 13, lift), black) +
    polygon([[26, 19], [32, 18], [32, 20], [30, 21.5], [26, 21.5]], yellow, 'none') +
    polygon([[13, 15], [16, 13.2], [27, 13.2], [31, 15.2], [38.5, 14.5], [38.5, 19.5], [33, 18.5], [27, 20], [17, 20], [13.5, 18.5]], black) +
    polygon([[5, 11], [8.5, 10], [10.5, 11.5], [10.5, 14], [13.5, 14], [14.5, 17], [11, 17], [7.5, 15], [5, 14.5]], white, 'none') +
    polygon([[5.5, 11.8], [2, 12.5], [0, 14], [0.5, 15], [5.5, 15]], yellow, 'none') + rect(6, 11, 2, 2, black) +
    polygon(near, black) + line(near.slice(0, 4), gray) + '</g>';
}
// Three curved blades around a hub. A third of a turn brings the drawing back to its start.
function whirlBlades(turn, { away = 0, size = 1 } = {}) {
  return [0, 120, 240].map(angle => `<g transform="translate(16 16) rotate(${n(angle + turn)}) translate(${n(away)} ${n(-away * 0.4)}) scale(${n(size)})">` +
    path('M 0 0 C -1 -6 2 -11 7.5 -11 C 13 -10.5 16 0 12.5 7.8 C 11 3 9.5 -2 5.5 -2.4 C 3 -2.6 1 -1.5 0 0 Z', white, pink, 1.1) + '</g>').join('');
}
function whirlArt(t) {
  return whirlBlades(-120 * t);
}
// A hit breaks the hub, as in the original; here the loose blades also drift apart.
function whirlPopArt(t) {
  return whirlBlades(-50 * t, { away: 2 + 6 * t, size: 0.8 - 0.5 * t });
}
// The original's target at its own size: a side view with a white center. swing turns the face a little.
function targetArt(swing) {
  const x = 7 + 1.4 * swing;
  const turn = 1 + 0.22 * swing;
  const ring = (rx, ry, fill) => ellipse(x, 20, rx * turn, ry, fill);
  return ellipse(x + 4.2, 20, 5.6, 19.4, silver, black) + ring(5.4, 19.8, black) + ring(4, 14, red) + ring(2.7, 7, blue) + rect(Math.round(x) - 1, 18, 2, 4, white);
}

function appleArt(x, y, tilt = 0) {
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt)})">` +
    path('M 0 -3.4 C -2 -5.6 -5.6 -4.6 -5.6 -0.6 C -5.6 3 -3.4 5.6 -1.4 5.6 L 0 5 L 1.4 5.6 C 3.4 5.6 5.6 3 5.6 -0.6 C 5.6 -4.6 2 -5.6 0 -3.4 Z', red, 'none') +
    line([[0, -3], [0.8, -6]], black) + '</g>';
}
// One throw: the arms hang, the right one lifts an apple, shakes it and hurls it to the left.
// The two poses are the original's; the frames between them are new.
function treeArt(t) {
  const lift = t < 0.42 ? 0 : t < 0.54 ? ease((t - 0.42) / 0.12) : t < 0.93 ? 1 : 1 - ease((t - 0.93) / 0.07);
  const shake = lift === 1 ? wave(t * 8) : 0;
  const sway = 0.5 * wave(t * 2);
  const at = (hanging, raised) => mix(hanging, raised, lift);
  const twigs = ([x, y], list) => list.map(([dx, dy]) => line([[x, y], [x + dx, y + dy]], black, 2.6) + line([[x, y], [x + dx, y + dy]], BARK, 1.1)).join('');
  const leftArm = [at([35, 36], [20, 38]), at([18, 44], [10, 40]), at([5, 49], [4, 46 + shake])];
  const rightArm = [[39, 36], at([47, 38], [48, 33]), at([51, 45], [50, 23 + shake])];
  const nose = at([9.5, 37], [16, 36.5]);
  const blink = t > 0.2 && t < 0.24;
  const eye = x => (blink ? line([[x, 28], [x + 4, 28]], black) : rect(x, 23, 4, 8, white) + rect(x + 1, 25, 2, 6, black));
  const thrown = Math.max(0, (t - 0.93) / 0.07);
  return twigs(rightArm[2], lift > 0.5 ? [[3, -3], [-3, -2]] : [[3, 4], [0, 5], [-2, 3]]) + limb(rightArm, BARK, 3.4) +
    polygon([[19.5, 40], [19.5, 12], [19 + sway, 1], [23, 8], [26 + sway, 2.5], [28.5, 9.5], [33 + sway, 5], [34.5, 9], [40.5 + sway, 0.8], [40.5, 40], [44, 50], [50, 58], [55.5, 63.5], [43, 62], [36, 64.3], [27, 62], [18, 64.3], [1, 63.8], [10, 58.5], [16, 51]], BARK) +
    line([[38, 52], [34, 56], [33, 60]], maroon) + line([[24, 13], [24, 17]], maroon) + line([[36, 12], [36, 20]], maroon) + line([[21, 53], [18, 58]], maroon) +
    eye(21) + eye(29) + line([[20.5, 20], [25.5, 23]], black, 1.5) + line([[28.5, 23], [34, 19]], black, 1.5) +
    (lift > 0.5 ? path('M 22.5 48.5 Q 23 43.5 29.5 43.5 Q 36 43.5 36.5 48.5 Q 29.5 45.5 22.5 48.5 Z', black) : ellipse(27.5, 45.5, 2.6, 2.4, black)) +
    twigs(leftArm[2], [[-4, 0], [-3, 3], [0, 4]]) + limb(leftArm, BARK, 3.2) +
    limb([at([28, 33.5], [28, 35]), nose], BARK, 4) + ellipse(nose[0], nose[1], 1.6, 2, lift > 0.5 ? BARK : black, black) +
    (t >= 0.5 ? appleArt(lerp(49, 2, thrown), lerp(17 + shake, 42, thrown)) : '');
}
// A burning arrow leaves a charred snag with small flames, which then falls apart.
function treePopArt(t) {
  const fall = Math.max(0, (t - 0.55) / 0.45);
  const twig = (list, width, i) => line(list.map(([x, y]) => [x + fall * (i % 2 ? 5 : -5), y + fall * fall * (10 + 4 * i)]), i % 3 ? gray : black, width * (1 - 0.6 * fall));
  const fire = (x, y, size) => {
    const s = size * (1 - t) * (1 + 0.15 * wave(t * 4, x / 10));
    return polygon([[x - 2.5 * s, y], [x - 2 * s, y - 5 * s], [x, y - 10 * s], [x + 2 * s, y - 5 * s], [x + 2.5 * s, y]], red, 'none') + polygon([[x - s, y], [x, y - 6 * s], [x + s, y]], yellow, 'none');
  };
  return [
    [[[30, 6], [29, 20], [30, 34], [29, 48]], 2.4], [[[28, 6], [27, 20], [28, 34], [27, 48]], 2.4], [[[28, 47], [22, 56], [15, 60]], 2.6], [[[28, 47], [36, 56], [43, 59]], 2.4], [[[28, 48], [29, 62]], 2.4],
    [[[28, 30], [18, 32], [6, 30]], 2.4], [[[29, 31], [40, 30], [51, 25]], 2.4], [[[13, 32], [9, 37]], 1.4], [[[44, 29], [48, 33]], 1.4], [[[28, 18], [23, 10]], 1.6], [[[29, 14], [34, 6]], 1.6],
  ].map(([list, width], i) => twig(list, width, i)).join('') + fire(33, 14, 1.1) + fire(13, 31, 0.9) + fire(45, 29, 0.7) + fire(27, 48, 0.8);
}
function flameArt(t) {
  const lick = (offset, size = 1.2) => size * wave(t, offset);
  return polygon([[8, 26.5], [3, 23], [0.6, 17], [1.5, 11], [3.6 + lick(0.1), 4], [6, 9.5], [8 + lick(0.4), 6], [11 + lick(0.7), 0.6], [14, 7], [15.6, 9.5], [18 + lick(0.3), 3.4], [19.6, 9], [21.4, 14], [20.4, 20], [17, 25], [13.5, 26.5]], red, 'none') +
    polygon([[8, 26], [6, 21], [6.5, 15 + lick(0.2)], [8.5, 17], [11 + lick(0.6, 0.8), 9 + lick(0.5)], [13, 16], [15 + lick(0.8, 0.6), 13.5], [16, 20], [14, 26]], yellow, 'none') +
    polygon([[9, 26], [8.6, 21], [11, 15 + lick(0.9)], [13.4, 21], [13, 26]], white, 'none') + polygon([[9.4, 26], [9.6, 22], [11, 19 + lick(0.9)], [12.4, 22], [12.6, 26]], cyan, 'none') + rect(10, 24, 2, 3, blue);
}
// Rows of red and yellow slide back along the burning tip.
function arrowFireArt(t) {
  const tongues = Array.from({ length: 11 }, (_, i) => {
    const reach = 45 - Math.abs(i - 5) * 1.3 + 3 * wave(t, i * 0.37);
    const start = 14 + Math.abs(i - 5) * 0.7 + 1.2 * wave(t, i * 0.23);
    const slide = (i * 5 + (1 - t) * 12) % 12;
    let row = rect(start, i + 1, 13, 1, red) + rect(start + 13, i + 1, Math.max(0, reach - start - 13), 1, yellow);
    for (let x = 18 + slide; x < reach - 2; x += 12) row += rect(x, i + 1, 4, 1, x < start + 13 ? yellow : red);
    return row;
  }).join('');
  return tongues + rect(0, 4, 8, 5, red) + rect(0, 6, 22, 1, black);
}

// A Pyronian facing left. stride goes from 0, standing with the forearm across the body, to 1, legs apart:
// the original's two poses. lift raises the foot that is moving: positive for the front one.
function pyronianParts(stride, lift = 0) {
  const at = (standing, walking) => mix(standing, walking, stride);
  const raise = ([x, y], by) => [x, y - Math.max(0, by)];
  return [
    [[[17.5, 8], [17.5, 13]], 12.5],
    [[[17.5, 18], [17.5, 31]], 11.5],
    [[[13.5, 19.5], at([10.5, 25], [8.5, 21.5]), at([7.5, 26.5], [3.5, 23.5])], 4],
    [[[21.5, 19.5], at([25, 24], [26, 23]), at([27, 27.5], [28.5, 28.5])], 4],
    [[[15, 31], at([14.7, 38], [11.5, 38]), raise(at([14.2, 44], [6.5, 44]), lift)], 5],
    [[[20, 31], at([20.3, 38], [22.5, 37]), raise(at([20.8, 44], [26.5, 44]), -lift)], 5],
  ];
}
function pyronianCreases(stride, color) {
  return stride < 0.5
    ? line([[20.5, 21.5], [14, 24.5], [9, 28.5]], color) + line([[20.5, 26], [13.5, 29]], color) + (stride < 0.1 ? line([[17.5, 40], [17.5, 46]], color) : '')
    : line([[19.5, 21.5], [22.5, 26.5]], color) + line([[12.5, 34], [19.5, 29.5]], color);
}
function pyronianArt(t) {
  const stride = ease(0.5 - 0.5 * wave(t));
  const lift = 2.5 * wave(t, 0.25) * (1 - Math.abs(2 * stride - 1));
  const parts = pyronianParts(stride, lift);
  return parts.map(([list, width]) => line(list, yellow, width + 2)).join('') +
    parts.map(([list, width]) => line(list, t < 0.5 ? EMBER : red, width)).join('') + pyronianCreases(stride, yellow);
}
// A hit puts the fire out: only the outline is left, as in the original. Here it also crumbles in rows.
function pyronianPopArt(t, frame) {
  const parts = pyronianParts(0.6);
  const gone = Math.max(0, (t - 0.35) / 0.65) * 3.4;
  const rows = Array.from({ length: 12 }, (_, i) => rect(0, i * 4, 32, gone, black)).join('');
  return `<mask id="pyronian${frame}" maskUnits="userSpaceOnUse" x="0" y="0" width="32" height="48">` +
    parts.map(([list, width]) => line(list, white, width + 2)).join('') + parts.map(([list, width]) => line(list, black, width)).join('') +
    pyronianCreases(0.6, white) + rows + `</mask><g mask="url(#pyronian${frame})">` + rect(0, 0, 32, 48, yellow) + '</g>';
}

const DRAWINGS = {
  arrow: () => arrowArt(0, 0),
  archer_draw: (t, frame, frames) => archerDrawArt(frame / (frames - 1)),
  archer_release: t => archerArt({ string: 80.5 + 4.5 * Math.cos(t * TAU * 2) * (1 - t) ** 1.6, loose: t < 0.4, pose: poseBetween({ hand: [50, 45], elbow: [25, 47] }, CHIN, t) }),
  archer_empty: t => archerArt({ breath: t }),
  balloon_red: t => balloonArt(red, t),
  balloon_yellow: t => balloonArt(yellow, t),
  balloon_red_pop: t => balloonPopArt(red, t),
  balloon_yellow_pop: t => balloonPopArt(yellow, t),
  bubble: bubbleArt,
  bubble_pop: bubblePopArt,
  butterfly: butterflyArt,
  fairy: fairyArt,
  cloud: cloudArt,
  slime: slimeArt,
  slime_pop: t => burst(t, { x: 19, y: 25, count: 13, from: 5, to: 16, size: 7, colors: [lime] }),
  fireball: fireballArt,
  fireball_pop: t => burst(t, { x: 13, y: 10, count: 12, from: 3, to: 11, size: 4, colors: [yellow, TUNIC, red], stroke: 'none' }),
  vulture: vultureArt,
  vulture_pop: t => burst(t, { x: 20, y: 13, count: 12, from: 3, to: 13, size: 4, colors: [black, white, yellow] }),
  whirl: whirlArt,
  whirl_pop: whirlPopArt,
  pyronian: pyronianArt,
  pyronian_pop: pyronianPopArt,
  tree: treeArt,
  tree_pop: treePopArt,
  apple: t => appleArt(6, 6.8, 14 * wave(t)),
  flame: flameArt,
  arrow_fire: arrowFireArt,
  dove: doveArt,
  target: (t, frame, frames) => targetArt(Math.cos(t * TAU * 3) * (1 - frame / (frames - 1)) ** 1.5),
};
module.exports = { DRAWINGS, PALETTE, MIXES };

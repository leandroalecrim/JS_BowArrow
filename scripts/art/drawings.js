// Drawings of every sprite: pixel art with dark outlines and shaded colors, lit from the upper left.
// build-sprites.js turns them into pixels.
// Coordinates are canvas pixels. t runs from 0 to just below 1: loops wrap around, one-shot
// animations go from start to end.
const TAU = Math.PI * 2;
const white = '#ffffff';
// Each material has a shadow, a middle tone and a light.
const INK = '#1a1626';
const CLOTH = ['#1f6b4a', '#35a05a', '#86d672'];
const LEATHER = ['#5f3524', '#935632', '#c98a4b'];
const LINEN = ['#a99a8c', '#ddd0b4', '#fbf4de'];
const PANTS = ['#2f3350', '#4a5278', '#7480a6'];
const FACE = ['#b8694c', '#eda878', '#ffd2a3'];
const HAIR = ['#6e2f1c', '#b9552a', '#ea8f43'];
const FEATHER = ['#a81f38', '#e23c43', '#ff8a70'];
const WOOD = ['#5f3524', '#b06a35', '#eab268'];
const GOLD = ['#935632', '#e3a53a', '#ffe08a'];
const STRAP = '#3f2430';
const HIDE = ['#5a2038', '#8a3350', '#c0607a'];
const STEEL = ['#5f6f8a', '#a9b8cc', '#f2f7ff'];
const IRIS = '#2c6fb0';
const ASH = ['#4a4d60', '#6f7388', '#a0a5b6'];
const CROW = ['#20202e', '#363a52', '#66709a'];
const SOOTY = ['#2c2d3d', '#444759', '#6b6f85'];
const BONE = ['#9a8b78', '#d8cbae', '#f8f1dc'];
const SKIN = ['#94614f', '#c99478', '#ecc3a2'];
const LOCKS = ['#33262a', '#5d4540', '#b0a59c'];
const AMBER = ['#c4601c', '#f7a834', '#ffe795'];
const WAX = ['#a88a62', '#dcc394', '#f8ebc8'];
const STONE = ['#4a5168', '#6e7790', '#9aa3b8'];
const SPIRIT = ['#7fa6c4', '#b9dcea', '#f0fbff'];
// The arrow shares this palette, so the arrow in the archer's hand is the one that flies.
const ARCHER_PALETTE = [...new Set([INK, ASH, CROW, SOOTY, BONE, SKIN, LOCKS, AMBER, LEATHER, STRAP, STEEL, WOOD, '#3f2430', white].flat())];
// Deep shadow, shadow, middle tone, light and shine of each balloon.
const RED_SKIN = ['#7a1236', '#b3203f', '#e8383f', '#ff7a5e', '#fff0e0'];
const YELLOW_SKIN = ['#a8621a', '#dc9420', '#fcc92e', '#ffe978', '#fffdea'];
const CORD = '#3f2430';
// From shadow to light, one line per material.
const SOAP = ['#235a94', '#4fb0dc', '#86dcf2', '#c2f3fa', '#ffffff', '#e9b4ec'];
const MONARCH = ['#b84a1e', '#f0842a', '#ffbd52', '#fff3d0'];
const GAUZE = ['#c3b0ee', '#ebe0ff', '#ffffff'];
const CURLS = ['#c98324', '#ffcb3d', '#fff2a0'];
const DRESS = ['#a02c7c', '#ec5aa6', '#ffa9d2'];
const MIST = ['#7d87b8', '#aab6dc', '#dfe7f8', '#ffffff'];
const JELLY = ['#1a6b43', '#2fa04a', '#62d64c', '#aef56e', '#f6ffd8'];
const FIRE = ['#7a1a2c', '#d2352a', '#f5762a', '#ffbe3c', '#fff3a8'];
const GAS = ['#2f5fd0', '#62cdf2'];
const ROCK = ['#3d2b42', '#65495a', '#9a7474'];
const DOWN = ['#7f90ba', '#b4c3e0', '#e2eaf8', '#ffffff'];
const BEAK = ['#d97a24', '#ffc637', '#ffec9c'];
const CHEEK = '#ffb3b8';
const SOOT = ['#262334', '#3b3850', '#7a7898'];
const BLADE = ['#7a1f80', '#d164c8', '#f7b5ee', '#ffffff'];
const SLATE = ['#262334', '#3b3850', '#5d5a78'];
const RING_BLUE = ['#23408f', '#3b6fd8', '#7fb0ff'];
const BARK = ['#4a2630', '#74402f', '#a35f36', '#d0914f'];
const CHAR = ['#332d3d', '#565062', '#8d879a'];
// Outline, shadow, middle tone, light and cracks.
const COAL = [INK, '#3f1024', '#66182c', '#8c2a38', '#d8482c'];
const BLAZE = ['#fff08a', '#e8371f', '#ff6a26', '#ffb03a'];
// What carries the archer. Quieter than the archer and the targets, so it does not draw the eye.
const HEMP = ['#6b5140', '#a5835c', '#d0b183'];
const IRON = ['#3b4252', '#667085', '#9aa6ba'];
const GRANITE = ['#4f566b', '#7b8398', '#a5adbf'];
const TIMBER = ['#5a4038', '#8a6650', '#b8926c'];
const LEAF = ['#2f6b34', '#55a045', '#9ad468'];
const MOSS = ['#3f4a48', '#66735a', '#8f9b76'];
const HERALDRY = ['#2f4a86', '#4f78c0', '#e9e2cc'];
const PLUMAGE = ['#46506e', '#6f7f9f', '#a9b8cc', '#eef2f8'];

const n = value => Number(value.toFixed(2));
const lerp = (a, b, t) => a + (b - a) * t;
const wave = (t, offset = 0) => Math.sin((t + offset) * TAU);
const ease = t => t * t * (3 - 2 * t);
const mix = (a, b, t) => a.map((value, i) => lerp(value, b[i], t));
const points = list => list.map(([x, y]) => n(x) + ' ' + n(y)).join(' L ');

function path(d, fill, stroke = INK, width = 1) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
function ellipse(x, y, rx, ry, fill, stroke = 'none', width = 1) {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
}
function line(list, color, width = 1) {
  return path('M ' + points(list), 'none', color, width);
}
function polygon(list, fill, stroke = INK, width = 1) {
  return path('M ' + points(list) + ' Z', fill, stroke, width);
}
function rect(x, y, width, height, fill) {
  return `<rect x="${n(x)}" y="${n(y)}" width="${n(width)}" height="${n(height)}" fill="${fill}"/>`;
}
const closed = list => 'M ' + points(list) + ' Z';
function oval(x, y, rx, ry) {
  return `M ${n(x - rx)} ${n(y)} a ${n(rx)} ${n(ry)} 0 1 0 ${n(2 * n(rx))} 0 a ${n(rx)} ${n(ry)} 0 1 0 ${n(-2 * n(rx))} 0 Z`;
}
// The art shows only where the shape, drawn in white, has pixels.
function inside(shape, art) {
  const id = 'mask' + clips++;
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-20" y="-20" width="120" height="120">${shape}</mask><g mask="url(#${id})">${art}</g>`;
}
// A round shape lit from the upper left. Without a stroke it leaves room for the outline drawn before.
function ball(x, y, rx, ry, [dark, base, light], stroke = INK) {
  const [a, b] = stroke === 'none' ? [rx - 0.5, ry - 0.5] : [rx, ry];
  return shaded(oval(x, y, a, b), dark, [[oval(x - a * 0.16, y - b * 0.2, a * 0.92, b * 0.88), base], [oval(x - a * 0.32, y - b * 0.42, a * 0.46, b * 0.34), light]], stroke === 'none' ? 0 : 1);
}
// Drops that fly outward from a point, fall and shrink. The last ones are single pixels.
function splash(t, { x, y, count, from, to, size, fall, turn = 0 }, tones, stroke = INK) {
  const reach = 1 - (1 - t) ** 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + turn + 0.35 * (i % 2)) / count * TAU;
    const far = lerp(from, to * (i % 2 ? 0.7 : 1), reach);
    const radius = size * (i % 3 ? 0.7 : 1) * (1 - t) ** 0.8;
    const [px, py] = [x + Math.cos(angle) * far, y + Math.sin(angle) * far + fall * t * t];
    return radius > 1.6 ? ball(px, py, radius, radius, tones, t < 0.5 ? stroke : 'none') : rect(Math.round(px), Math.round(py), radius > 0.8 ? 2 : 1, radius > 0.8 ? 2 : 1, tones[1 + i % 2]);
  }).join('');
}
// The instant of a hit: rays around a bright core, gone after a third of the animation.
function flash(t, { x, y, reach }, light, shine) {
  const rays = t > 0.32 ? '' : Array.from({ length: 10 }, (_, i) => {
    const [cos, sin] = [Math.cos((i + 0.2) / 10 * TAU), Math.sin((i + 0.2) / 10 * TAU)];
    const [from, to] = [2 + 30 * t, i % 2 ? reach * 0.7826 : reach];
    return from < to ? line([[x + cos * from, y + sin * from], [x + cos * to, y + sin * to]], i % 2 ? light : shine, 1.6) : '';
  }).join('');
  return rays + (t < 0.13 ? ellipse(x, y, 5 - 14 * t, 5 - 14 * t, shine) : '');
}

// Pixel by pixel, as it is only five pixels tall: pale swept feathers, a hawthorn shaft and a bone point.
function fletchingArt() {
  return rect(0, 0, 6, 1, BONE[2]) + rect(1, 1, 7, 1, ASH[2]) + rect(1, 3, 7, 1, ASH[1]) + rect(0, 4, 6, 1, ASH[1]) + rect(0, 2, 2, 1, BONE[2]);
}
function arrowArt(x, y) {
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">` + rect(2, 2, 42, 1, WOOD[2]) + rect(8, 3, 35, 1, INK) + fletchingArt() +
    rect(41, 1, 5, 1, BONE[2]) + rect(43, 2, 7, 1, BONE[2]) + rect(41, 3, 5, 1, BONE[0]) + '</g>';
}
// The end of an arrow that waits in the quiver, feathers up.
function spareArrow(x, y) {
  return `<g transform="translate(${x + 5} ${y}) rotate(90)">` + rect(2, 2, 12, 1, WOOD[2]) + fletchingArt() + '</g>';
}
// Edran, the last grave warden: a ragged ash-gray cloak, a collar of crow feathers, a bone bow, a quiver at the
// hip and a lantern on the belt. He stands wide, with the back foot braced.
// The arm holding the string: where the hand and the elbow are in each key pose.
const ANCHOR = { hand: [55, 44.5], elbow: [31, 41] };
const QUIVER = { hand: [31, 58], elbow: [29, 45] };
const STRING = { hand: [77, 43.5], elbow: [50, 50] };
function poseBetween(a, b, t) {
  return { hand: mix(a.hand, b.hand, ease(t)), elbow: mix(a.elbow, b.elbow, ease(t)) };
}
// A shape with shadows and lights painted only inside its outline.
let clips = 0;
function shaded(d, fill, shades, width = 1, stroke = INK) {
  const id = 'clip' + clips++;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, fill, 'none') +
    `<g clip-path="url(#${id})">${shades.map(([shade, color]) => path(shade, color, 'none')).join('')}</g>` + path(d, 'none', stroke, width);
}
// A sleeve or bracer: a limb lit from above.
function sleeve(list, [dark, base, light], width) {
  const shift = (dy, color, size) => line(list.map(([x, y]) => [x, y + dy]), color, size);
  return line(list, INK, width + 2) + line(list, dark, width) + shift(-width * 0.12, base, width * 0.76) + shift(-width * 0.3, light, width * 0.22);
}
// A crow's feather from its root to its tip.
function plume([x, y], [tx, ty], wide) {
  const [dx, dy] = [tx - x, ty - y];
  const size = Math.hypot(dx, dy);
  const [nx, ny] = [-dy / size * wide, dx / size * wide];
  const at = (along, side) => [x + dx * along + nx * side, y + dy * along + ny * side];
  return polygon([at(0, 0.6), at(0.55, 1), at(1, 0), at(0.55, -1), at(0, -0.6)], CROW[1]) + line([at(0.1, 0), at(0.8, 0)], CROW[2], 0.9);
}
// Half of the bow: a long curved bone that thins toward the tip, with spurs along its back.
function boneLimb(side, bend) {
  const at = (x, y) => [x - bend * 2.4 * (42 - y) / 42, 46 - side * (46 - y - bend * 3 * (42 - y) / 42)];
  const curve = [at(93, 41), at(94.5, 32), at(92.5, 23), at(87.5, 14), at(82.5, 7), at(79.5, 2)];
  const spur = (x, y, tx, ty) => polygon([at(x, y + 2.2), at(tx, ty), at(x, y - 2.2)], BONE[1]);
  return spur(95.5, 31, 100, 27) + spur(93, 22, 97, 17.5) + spur(88, 13, 91, 8.5) +
    line(curve, INK, 5.4) + line(curve.slice(0, 4), BONE[0], 3.6) + line(curve, BONE[1], 3) + line(curve.map(([x, y]) => [x - 0.7, y - 0.3]), BONE[2], 1.2) +
    line([at(92.6, 37), at(97, 36.4)], CORD, 1.8) + line([at(92.8, 34.6), at(97, 34)], CORD, 1.2) + line([at(78.6, 4.4), at(82.6, 3)], CORD, 1.6);
}
function lanternArt(x, y) {
  return line([[x, y - 4], [x, y]], INK, 1.4) + rect(x - 3, y, 7, 2, INK) + rect(x - 4, y + 2, 9, 9, INK) + rect(x - 3, y + 3, 7, 7, AMBER[1]) + rect(x - 1, y + 4, 3, 5, AMBER[2]) + rect(x, y + 5, 1, 3, white) +
    rect(x - 3, y + 3, 1, 7, AMBER[0]) + rect(x + 3, y + 3, 1, 7, AMBER[0]) + rect(x - 3, y + 11, 7, 1, INK);
}
// string is the x of the string's middle, 80.5 at rest. arrow is the x of its tail, or null.
// The string, the arrow and the grip have fixed places: js/game.js shoots from them.
function archerArt({ pose = ANCHOR, string = 80.5, arrow = null, breath = 0, loose = false }) {
  const bend = Math.max(0, 80.5 - string) / 26;
  const tip = [79.5 - 2.4 * bend, 2 + 3 * bend];
  const wind = 2 * wave(breath, 0.45);
  const lift = 1.3 * wave(breath, 0.7);
  const head = Math.round(0.7 * wave(breath));
  const { hand, elbow } = pose;
  const wrist = mix(elbow, hand, 0.8);
  return '<g transform="translate(0 6)">' + [
    // The cloak falls to the calves, torn at the hem
    shaded(`M 50 38 Q 36 42 31 56 Q 26 72 ${n(11 + wind)} ${n(88 + lift)} L ${n(17 + wind)} ${n(88 + lift)} L ${n(14 + wind)} ${n(96 + lift)} L ${n(22 + wind * 0.8)} ${n(91 + lift)} L ${n(23 + wind * 0.7)} 99 L ${n(30 + wind * 0.5)} 91 L ${n(34 + wind * 0.4)} 97 L ${n(39 + wind * 0.3)} 89 L ${n(45 + wind * 0.2)} 93 L 54 74 L 60 42 Z`, ASH[1], [
      [`M 47 44 Q 42 66 ${n(24 + wind)} 100 L 60 100 L 62 40 Z`, ASH[0]],
      [`M 38 47 Q 33 56 31 66 Q 27 78 ${n(15 + wind)} ${n(87 + lift)} L ${n(19 + wind)} ${n(87 + lift)} Q 31 77 35 64 Q 37 54 43 46 Z`, ASH[2]],
      [`M 40 64 Q 36 78 ${n(28 + wind * 0.6)} 92 L ${n(30 + wind * 0.6)} 92 Q 39 78 43 64 Z`, ASH[1]],
    ]),
    // Back leg, braced behind, and front leg, bent
    shaded('M 44 66 L 55 68 L 48 80 L 40 92 L 31 89 L 37 78 Z', SOOTY[1], [['M 50 66 L 58 68 L 42 94 L 37 92 L 45 79 Z', SOOTY[0]], ['M 43 69 L 45.5 69 L 39 80 L 35 87 L 33 86.5 L 38 78 Z', SOOTY[2]]]),
    shaded('M 50 66 L 63 66 L 70 79 L 68.5 91 L 59.5 91 L 60 81 L 52 74 Z', SOOTY[1], [['M 50 68 L 54 68 L 62 80 L 62.5 92 L 58 92 L 59 81 L 50 75 Z', SOOTY[0]], ['M 61 69 L 63 69 L 68.5 79.5 L 67.5 87 L 65.5 87 L 66 80 Z', SOOTY[2]]]),
    // Boots wrapped in straps
    shaded('M 31.5 86 L 42 90 L 38 97 L 39.5 103.4 L 18 103.4 Q 17 100.5 21 99 L 28 95.5 Z', LEATHER[0], [['M 30.5 88 L 33.5 89 L 30.5 96 L 22 100.6 L 20 100.4 L 28 95 Z', LEATHER[1]]]),
    shaded('M 58.8 88 L 69.5 88 L 69.8 96 L 78 99.3 Q 82 101 80.5 103.4 L 58.5 103.4 Z', LEATHER[0], [['M 64 88 L 67.5 88 L 68 97 L 76 100 L 74 101 L 65 98.5 Z', LEATHER[1]]]),
    line([[31, 91.5], [38.5, 94.5]], BONE[0], 1.2) + line([[29, 95.5], [38, 98.4]], BONE[0], 1.2) + line([[59.5, 92], [69, 92]], BONE[0], 1.2) + line([[59.5, 96], [69.5, 96]], BONE[0], 1.2),
    // Long coat, split at the front, with a dark belt
    shaded('M 43 62 L 64 62 L 68 76 L 62 82 L 58 75 L 52 84 L 47 79 L 39 85 L 40.5 73 Z', SOOTY[1], [['M 52 62 L 58 62 L 57 76 L 50 88 L 45 80 Z', SOOTY[0]], ['M 45 64 L 47.5 64 L 44 78 L 41.5 80 L 42.5 73 Z', SOOTY[2]], ['M 61 64 L 63 64 L 66 75 L 63.5 78 Z', SOOTY[2]]]),
    shaded('M 44 42 Q 50 39 57 39.5 L 67 42 L 67 50 Q 64 54 64 60 L 64 65 L 42.5 65 Q 43 56 42 50 Z', SOOTY[1], [['M 40 42 L 48 45 Q 47 56 50 66 L 40 66 Z', SOOTY[0]], ['M 59 43 L 65 44 Q 62 51 61 58 L 58.5 57 Z', SOOTY[2]]]),
    [48, 52, 56].map(y => rect(54, y, 5, 1, INK) + rect(55, y - 1, 2, 1, BONE[1])).join(''),
    polygon([[42, 62], [64.6, 62], [64.6, 66.6], [42, 66.6]], STRAP) + rect(55, 63, 5, 3, BONE[0]) + rect(56, 64, 3, 1, INK),
    lanternArt(66, 71 + Math.round(0.6 * wave(breath, 0.2))),
    // The quiver at the hip: arrows lean back, within reach of a lowered hand
    `<g transform="translate(32 60) rotate(24)">` + spareArrow(-6, -14) + spareArrow(1, -12) + spareArrow(-3, -16) +
      shaded('M -6 -3 L 7 -3 L 5.5 24 Q 0 27 -4.5 24 Z', LEATHER[0], [['M -5 -3 L -1.5 -3 L -1.5 24 L -4 24 Z', LEATHER[1]]]) + polygon([[-7, -5], [8, -5], [8, -1], [-7, -1]], BONE[0]) + line([[-5.5, 12], [6, 12]], BONE[0], 1.4) + '</g>',
    // Bow arm
    sleeve([[65, 46], [78, 47]], SOOTY, 7) + sleeve([[79, 47], [89, 46.4]], LEATHER, 5.8) + line([[82, 44], [82, 50]], BONE[0], 1.1) + line([[86, 44], [86, 49.6]], BONE[0], 1.1),
    `<g transform="translate(0 ${head})">`,
    // Hair tied behind the neck
    shaded(`M 49 22 Q 42 23 ${n(37 + wind * 0.5)} ${n(29 - lift)} Q ${n(33 + wind)} ${n(32 - lift)} ${n(29 + wind)} ${n(31 - lift)} Q ${n(35 + wind * 0.7)} ${n(37 - lift)} 43 33 L 51 29 Z`, LOCKS[0], [[`M 49 23 Q 42 24.5 ${n(37 + wind * 0.5)} ${n(30 - lift)} L ${n(38 + wind * 0.5)} ${n(31.5 - lift)} Q 43 27 50 26 Z`, LOCKS[2]]]),
    // Face
    shaded('M 52 14 L 66 13 L 68 21 L 68.4 24.5 L 71.4 29 L 69 30.6 L 69 34 L 67 39 L 54 40 L 51 28 Z', SKIN[1], [['M 50 12 L 59 12 L 58 28 L 61 40 L 50 41 Z', SKIN[0]], ['M 66.8 24 L 71.4 29 L 67.5 29.4 Z', SKIN[2]], ['M 62 17 L 67 17 L 67.4 20 L 62 20 Z', SKIN[2]], ['M 60 29 L 64.5 28.5 L 63 31 L 60 31 Z', SKIN[2]]]),
    // Brows, tired eyes and a scar over the cheek, pixel by pixel
    rect(61, 21, 5, 1, LOCKS[0]) + rect(67, 21, 2, 1, LOCKS[0]) + rect(61, 23, 4, 1, INK) + rect(62, 24, 1, 1, white) + rect(63, 24, 1, 1, INK) + rect(67, 23, 2, 1, INK) + rect(67, 24, 1, 1, INK) + rect(62, 26, 3, 1, SKIN[0]) + rect(59, 25, 1, 2, SKIN[2]) + rect(60, 27, 1, 2, SKIN[2]),
    // Short beard, going gray
    shaded('M 53.5 27 L 58 28 L 60 32 L 64 32.5 L 69.4 31.5 L 69.4 36 Q 68 42 62.5 42.5 Q 55 41.5 53 34 Z', LOCKS[1], [['M 52 27 L 57 30 L 59 40 L 64 44 L 52 44 Z', LOCKS[0]], ['M 62 36.5 L 67 36 L 65.5 41 L 62.5 41 Z', LOCKS[2]]]) + rect(64, 34, 5, 1, INK),
    // Hair swept back, with a gray streak
    shaded('M 55 31 L 51 34 L 49 29 L 46.5 27 L 48 23 L 45.5 20 L 48.5 16 L 48 11.5 L 52.5 10.5 L 54 6.5 L 58.5 8 L 63 5.5 L 65 8.5 L 70 9.5 L 68.6 13 L 70 17 L 65 14.5 L 62.5 16.5 L 61 15.5 L 59 20 L 58.5 25 L 56.5 25.5 Z', LOCKS[1], [['M 45 20 L 52 20 L 58 23 L 58 36 L 45 36 Z', LOCKS[0]]]),
    // Loose strands, some of them gray, and the ear
    line([[50, 26], [51.5, 19], [56, 13]], LOCKS[0], 1.2) + line([[54, 21], [57, 15], [62, 11.5]], LOCKS[0], 1.2) + line([[50, 16], [54, 11.5], [59, 9.5]], LOCKS[2], 1.3) + line([[56, 18], [59.5, 13.5], [65, 11.5]], LOCKS[2], 1.2) + line([[48.5, 21], [50, 18]], LOCKS[2]),
    ellipse(56, 26.5, 2.4, 3.2, SKIN[1], INK) + rect(56, 26, 1, 2, SKIN[0]),
    '</g>',
    // Collar of crow feathers, over the shoulders
    [[[48, 41], [33, 38]], [[46, 43], [29, 45]], [[46, 45], [31, 52]], [[49, 46], [38, 57]], [[53, 46], [46, 57]], [[58, 45], [55, 55]], [[62, 44], [64, 53]], [[64, 42], [72, 48]]].map(([from, to], i) => plume(from, [to[0] + 0.5 * wave(breath, i / 8), to[1]], 3)).join(''),
    [[[52, 38], [41, 41]], [[54, 39], [46, 47]], [[58, 40], [54, 48]], [[61, 40], [62, 47]], [[62, 39], [69, 43]]].map(([from, to]) => plume(from, to, 2.6)).join(''),
    // Bow, string, arrow and the hand on the grip
    boneLimb(1, bend) + boneLimb(-1, bend) + polygon([[90.4, 39], [96, 39], [97, 43], [97, 49], [96, 53], [90.4, 53]], STRAP) + rect(91, 40, 5, 1, LEATHER[2]) + rect(91, 51, 5, 1, LEATHER[2]),
    line([tip, [string, 42.5], [tip[0], 92 - tip[1]]], white),
    arrow === null ? '' : arrowArt(arrow, 40),
    shaded('M 89.5 43 L 95 42.5 L 97.4 44.5 L 97.4 48.5 L 95 50.4 L 89.5 50 Z', LEATHER[1], [['M 89 47.5 L 98 47.5 L 98 51 L 89 51 Z', LEATHER[0]], ['M 91 43.5 L 95 43.5 L 95 44.6 L 91 44.6 Z', LEATHER[2]]]) + line([[93, 46.5], [96.5, 46.5]], INK, 0.9),
    // Drawing arm
    sleeve([[47, 46], elbow], SOOTY, 7) + sleeve([elbow, mix(elbow, hand, 0.55)], SOOTY, 6.6) + sleeve([mix(elbow, hand, 0.42), wrist], LEATHER, 5.6),
    line([wrist, hand], INK, 6.4) + line([wrist, hand], SKIN[1], 4.4) + line([[wrist[0], wrist[1] - 1.4], [hand[0], hand[1] - 1.4]], SKIN[2], 1.2),
    loose ? line([[hand[0] + 1, hand[1] - 3], [hand[0] + 4, hand[1] - 5]], INK) + line([[hand[0] + 2, hand[1] + 1], [hand[0] + 5, hand[1] + 2]], INK)
      : [-1, 1].map(dy => rect(Math.round(hand[0]) - 1, Math.round(hand[1]) + dy, 4, 1, INK)).join(''),
  ].join('') + '</g>';
}
// Reload: lower the hand to the quiver, bring an arrow to the string and draw it back.
function archerDrawArt(t) {
  if (t < 0.2) return archerArt({ pose: poseBetween(ANCHOR, QUIVER, t / 0.2) });
  if (t < 0.5) {
    const pose = poseBetween(QUIVER, STRING, (t - 0.2) / 0.3);
    return archerArt({ pose, arrow: Math.min(80, pose.hand[0] + 3) });
  }
  const pose = poseBetween(STRING, { hand: [54, 43.5], elbow: [28, 41] }, (t - 0.5) / 0.5);
  return archerArt({ pose, string: pose.hand[0] + 3, arrow: pose.hand[0] + 3 });
}

// Level 1. A candle of tallow: a steady flame that gutters low for a moment, once per loop.
// Only the flame, above row 24, can be shot out; the wax below it stops arrows.
const WICK = 23;
function waxArt() {
  return shaded('M 5.5 27 Q 5.5 24.5 10 24.5 Q 14.5 24.5 14.5 27 L 14.5 31 Q 16.5 32 16 35 L 15.5 39.5 L 4.5 39.5 L 4.5 34 Q 3.8 32 5.5 31 Z', WAX[1], [['M 11.5 24 L 17 24 L 17 40 L 10.5 40 Z', WAX[0]], ['M 6 26 L 8 26 L 8 33 L 6.8 36 L 5.5 36 L 6.2 31 Z', WAX[2]]]);
}
function flameHeight(t) {
  const low = Math.max(0, 1 - Math.abs(t - 0.8) / 0.16);
  return lerp(18, 7, ease(Math.min(1, low * 1.6))) + 1.2 * wave(t * 5);
}
function candleArt(t) {
  const size = flameHeight(t);
  const lean = 1.8 * wave(t * 2, 0.1) + 0.8 * wave(t * 5);
  const tongue = (scale, color, stroke = 'none') => {
    const [tall, wide] = [size * scale, (3 + size * 0.13) * scale];
    return path(`M ${n(10 + lean)} ${n(WICK - tall)} Q ${n(10 + wide * 1.1 + lean * 0.5)} ${n(WICK - tall * 0.45)} ${n(10 + wide * 0.8)} ${n(WICK - tall * 0.16)} Q 10 ${n(WICK + 1.5 * scale)} ${n(10 - wide * 0.8)} ${n(WICK - tall * 0.16)} Q ${n(10 - wide * 1.1 + lean * 0.5)} ${n(WICK - tall * 0.45)} ${n(10 + lean)} ${n(WICK - tall)} Z`, color, stroke, 1);
  };
  return waxArt() + tongue(1, AMBER[0], AMBER[0]) + tongue(0.86, AMBER[1]) + tongue(0.58, AMBER[2]) + tongue(0.3, white) + rect(10, 23, 1, 2, INK);
}
// Snuffed: a spark, then a thread of smoke. The last frame, a cold candle, stays on the grave.
function candlePopArt(t, last) {
  const smoke = Array.from({ length: 12 }, (_, i) => [10.5 + wave(t, i / 9) * (0.4 + i * 0.28), 22 - i * 1.7]).slice(0, Math.max(2, Math.round(14 * Math.min(1, t * 2.4))));
  return waxArt() + rect(10, 22, 1, 3, INK) + (last ? '' : t < 0.18 ? flash(t, { x: 10, y: 13, reach: 9 }, AMBER[1], AMBER[2]) : line(smoke, SPIRIT[t < 0.6 ? 1 : 0], t < 0.6 ? 2 : 1.2));
}
// Three headstones, standing on the bottom edge: a low slab, a rounded stone and a tall broken pillar.
function graveArt(kind) {
  const moss = (x, y, wide) => rect(x, y, wide, 2, MOSS[1]) + rect(x + 1, y - 1, wide - 3, 1, MOSS[2]);
  const words = (y, count) => Array.from({ length: count }, (_, i) => rect(13 + i % 2, y + i * 4, 14 - i % 2 * 3, 1, STONE[0])).join('');
  const base = shaded('M 3.5 48.5 L 36.5 48.5 L 38.5 55.5 L 1.5 55.5 Z', STONE[1], [['M 24 48 L 40 48 L 40 56 L 20 56 Z', STONE[0]], ['M 3 48 L 30 48 L 30 50 L 3 50 Z', STONE[2]]]);
  const slab = d => shaded(d, STONE[1], [['M 29 0 L 40 0 L 40 56 L 27 56 Z', STONE[0]], ['M 0 0 L 10 0 L 10 56 L 0 56 Z', STONE[2]]]);
  if (kind === 0) return slab('M 6.5 26.5 L 33.5 26.5 L 33.5 48.5 L 6.5 48.5 Z') + words(33, 3) + rect(8, 27, 25, 1, STONE[2]) + base + moss(5, 53, 11);
  if (kind === 1) return slab('M 7.5 48.5 L 7.5 22 Q 8 14.5 20 14.5 Q 32 14.5 32.5 22 L 32.5 48.5 Z') + words(30, 4) + ellipse(20, 23, 3, 3, 'none', STONE[0], 1.4) + base + moss(24, 53, 10) + line([[28, 17], [26, 24], [29, 30]], INK, 0.9);
  return slab('M 9.5 48.5 L 11.5 2.5 L 28.5 2.5 L 30.5 48.5 Z') + rect(9, 8, 22, 2, STONE[0]) + words(18, 6) + line([[27, 12], [24, 18], [27, 24]], INK, 0.9) + base + moss(7, 53, 14);
}
// The soul a candle held: a pale wisp with closed eyes, going up.
function soulArt(t) {
  const tail = i => 2.6 * wave(t, -i / 6);
  return shaded(`M 12 1.5 Q 20 2 20 11 Q 20 18 ${n(16 + tail(1))} 23 Q ${n(14 + tail(2))} 27 ${n(13 + tail(3))} 31 Q ${n(9 + tail(2))} 27 ${n(8 + tail(1))} 22 Q 4 17 4 11 Q 4 2 12 1.5 Z`, SPIRIT[1], [['M 15 0 L 24 0 L 24 32 L 13 32 L 16 16 Z', SPIRIT[0]], [oval(10, 9, 4, 5.4), SPIRIT[2]]], 1, SPIRIT[0]) +
    rect(8, 10, 3, 1, INK) + rect(14, 10, 3, 1, INK) + rect(11, 15, 2, 1, INK);
}
function glowArt(frame) {
  return ellipse(60, 60, [58, 40, 24][frame], [58, 40, 24][frame], AMBER[1]);
}
// The counterweight of the grave hoist.
function coffinArt() {
  return line([[12, 0], [12, 6]], INK, 4) + line([[12, 0], [12, 6]], IRON[2], 1.6) +
    shaded('M 8 5.5 L 16 5.5 L 21 13 L 17 33.3 L 7 33.3 L 3 13 Z', TIMBER[1], [['M 14 4 L 24 4 L 24 34 L 13 34 Z', TIMBER[0]], ['M 8 6 L 10 6 L 6 13 L 9 32 L 7 32 L 3 13 Z', TIMBER[2]]]) + rect(11, 11, 2, 12, IRON[2]) + rect(8, 14, 8, 2, IRON[2]);
}
// Arrows hit what is inside it.
const BALLOON = [[9.5, 0.5], [15.5, 0.5], [19.5, 2], [22.5, 4.8], [24.5, 8.5], [24.5, 13.5], [22.5, 17.5], [18.5, 20.2], [14, 24.5], [11, 24.5], [6.5, 20.5], [2.5, 17.5], [0.5, 13.5], [0.5, 8.5], [2.5, 4.8], [5.5, 2]];
// Lit from the upper left, with light bouncing back on the lower right. The shine slides as the balloon sways.
function balloonArt([deep, dark, base, light, shine], t) {
  const sway = i => wave(t, -i / 14) * 0.012 * i * i;
  const rest = [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0.6, 1, 1, 1, 1, 1.4, 2, 2.6];
  const slide = Math.round(0.8 * wave(t, 0.25));
  return line(rest.map((x, i) => [12.5 + x + sway(i), 26 + i * 1.12]), CORD) +
    shaded('M ' + points(BALLOON) + ' Z', deep, [
      ['M 0 0 L 25 0 L 25 9 Q 23.5 16 17 19 Q 14 21 13 25 L 0 25 Z', dark],
      ['M 0 0 L 23 0 Q 23.5 11 17 15.5 Q 12.5 18.5 7.5 18.5 L 0 14 Z', base],
      [`M 3 11 Q 2.5 4.5 9 2.5 Q 15 1.5 ${17 + slide} 4.5 Q ${15 + slide} 9.5 10 11.5 Q 6 13.5 4.5 14 Z`, light],
      ['M 23 11 L 24 11 L 24 13.5 L 21.5 17 L 18.5 19 L 18 18 L 21 16 Z', base],
    ]) +
    rect(6 + slide, 5, 3, 1, shine) + rect(5 + slide, 6, 3, 2, shine) + rect(5 + slide, 8, 2, 1, shine) + rect(5 + slide, 11, 1, 1, shine) +
    rect(11, 23, 3, 1, INK) + rect(11, 24, 1, 2, INK) + rect(12, 24, 1, 1, light) + rect(13, 24, 1, 2, INK) + rect(12, 25, 1, 1, dark) + rect(11, 26, 3, 1, INK);
}
// The skin splits with a flash, its scraps fly off curling, and the string drops.
const SCRAPS = [
  { angle: 0.3, size: 1.1, shape: 'M -4 -2 Q 0 -4 4 -1 Q 2 0 3 3 Q -1 1 -3 3 Z' },
  { angle: 1.25, size: 0.8, shape: 'M -3 -2 L 3 -3 Q 1 1 2 3 L -2 2 Z' },
  { angle: 2.2, size: 1, shape: 'M -4 0 Q -1 -4 4 -2 L 2 1 L 3 3 Q -1 2 -4 0 Z' },
  { angle: 3.2, size: 0.8, shape: 'M -3 -3 Q 2 -3 3 1 L 0 0 L -1 3 Z' },
  { angle: 4.1, size: 1.1, shape: 'M -4 -1 Q 0 -4 4 -2 Q 3 1 4 3 L 0 1 L -3 3 Z' },
  { angle: 5.2, size: 0.9, shape: 'M -3 -2 L 3 -2 Q 2 1 3 3 Q -1 3 -3 -2 Z' },
];
function balloonPopArt([deep, dark, base, light, shine], t) {
  const reach = 1 - (1 - t) ** 2;
  const scraps = SCRAPS.map(({ angle, size, shape }, i) => {
    const far = 5.5 + 3.5 * reach;
    const [x, y] = [12.5 + Math.cos(angle) * far, 12 + Math.sin(angle) * far + 14 * t * t];
    const s = size * (1.35 - 0.75 * t);
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle * 57 + t * (i % 2 ? 220 : -180))}) scale(${n(s)} ${n(s * (0.75 + 0.25 * Math.cos(t * 9 + i)))})">` +
      // Small scraps lose the outline, or nothing else would be left of them.
      (t < 0.45 ? path(shape, INK, INK, n(1.8 / s)) : '') + shaded(shape, base, [['M -5 0.8 L 5 0.2 L 5 5 L -5 5 Z', i % 2 ? dark : deep], ['M -5 -5 L 5 -5 L 2 -1.6 L -4 -0.8 Z', light]], 0) + '</g>';
  }).join('');
  const length = Math.max(2, Math.round(17 * (1 - t * 0.8)));
  const cord = Array.from({ length }, (_, i) => [12.5 + wave(t, -i / 7) * (0.4 + (0.08 + 0.12 * t) * i), 26 + 6 * t + i * 1.12]);
  return line(cord, CORD) + scraps + flash(t, { x: 12.5, y: 12, reach: 11.5 }, light, shine);
}
// A bubble of soap: darker toward the lower right, with pink and yellow light on its skin.
function bubbleArt(t) {
  const [rx, ry] = [14.4 + 0.6 * wave(t), 15.3 - 0.6 * wave(t)];
  const glint = Math.round(0.8 * wave(t, 0.25));
  const [deep, dark, base, light, shine, pink] = SOAP;
  return shaded(oval(16, 16, rx, ry), dark, [
    [oval(15, 14.8, rx - 1.2, ry - 1.2), base],
    [`M 4 ${n(19 + glint)} Q 6.5 27.5 15 28.5 Q 21 28.5 24 26 Q 20 31 13 30 Q 4 28 3 19 Z`, pink],
    [oval(14, 13, rx - 4.4, ry - 4.4), light],
  ], 1, deep) +
    `<g transform="translate(${glint} 0)">` + rect(8, 6, 5, 1, shine) + rect(7, 7, 5, 1, shine) + rect(6, 8, 4, 1, shine) + rect(5, 9, 3, 2, shine) + rect(5, 12, 1, 2, shine) +
    rect(25, 21, 1, 3, shine) + rect(24, 24, 1, 1, shine) + '</g>';
}
// The skin tears into a ring of shreds that turn to drops.
function bubblePopArt(t) {
  const [, dark, base, light, shine, pink] = SOAP;
  const reach = 13.5 + 2 * t;
  const shreds = Array.from({ length: 14 }, (_, i) => {
    const from = i / 14 * TAU;
    const wide = 0.3 * (1 - t);
    const drop = 3 * t * t;
    const arc = [-wide, 0, wide].map(step => [16 + Math.cos(from + step) * reach, 16 + drop + Math.sin(from + step) * reach]);
    if (t > 0.55) return i % 2 ? rect(Math.round(arc[1][0]), Math.round(arc[1][1]), 1, t < 0.8 ? 2 : 1, i % 4 === 1 ? shine : base) : '';
    return line(arc, i % 3 ? dark : pink, 2.4) + line(arc, i % 2 ? shine : light, 1.2);
  }).join('');
  return shreds + flash(t * 1.6, { x: 16, y: 16, reach: 11 }, light, shine);
}
// Seen from the side, like the original: the wings close toward the body and open again.
function butterflyArt(t) {
  const [dark, base, light, dot] = MONARCH;
  const open = 0.62 + 0.38 * Math.cos(t * TAU);
  const wing = (list, shades) => shaded(closed(list), base, shades);
  return `<g transform="translate(9 10) rotate(${n((1 - open) * -28)}) scale(${n(open)} 1) translate(-9 -10)">` +
    wing([[9, 9.5], [16.5, 9], [18, 11], [17.8, 14], [15.8, 15.5], [12, 15.5]], [['M 9 13 L 19 12 L 19 17 L 9 17 Z', dark], ['M 9 9 L 14 9 L 14 11 L 11 12 Z', light]]) +
    wing([[8.5, 9.5], [8.5, 6.5], [13, 1.8], [15.5, 0.8], [17.5, 2], [17.5, 5], [16.5, 8.5]], [['M 8 10 L 9 6 L 14 1.5 L 15 3 L 11.5 8 Z', light], ['M 13 9.5 L 18 4 L 18 9.5 Z', dark]]) +
    line([[9.5, 9], [15.5, 3.5]], INK, 0.8) + rect(15, 2, 1.4, 1, dot) + rect(16, 4, 1.4, 1, dot) + rect(16, 12, 1.4, 1, dot) + rect(14, 14, 1.4, 1, dot) + '</g>' +
    line([[1.5, 5 + 0.6 * wave(t)], [5.5, 9.5]], INK) + line([[6.5, 3.5 - 0.6 * wave(t)], [6.5, 9]], INK) +
    line([[6.5, 10.5], [9.5, 14]], INK, 2.8) + line([[9.5, 14], [11.5, 18]], INK, 1.8) + rect(6, 10, 1, 1, light) + rect(7, 12, 1, 1, dark) + rect(9, 14, 1, 1, dark);
}
// The original has a single pose. Here both wings beat, the legs trail behind and dust glitters.
function fairyArt(t) {
  const beat = 0.5 - 0.5 * Math.cos(t * TAU);
  const kick = 0.6 * wave(t, 0.3);
  const [veil, gauze, glow] = GAUZE;
  const wing = angle => `<g transform="translate(6.5 13) rotate(${n(angle)})">` +
    shaded('M 0 0 C 2 -3.6 11 -3.6 13 0 C 11 3.6 2 3.6 0 0 Z', gauze, [['M 0 0.6 L 14 0.6 L 14 4 L 0 4 Z', veil], ['M 5 -2.6 L 11 -2.2 L 11 -0.8 L 5 -1 Z', glow]]) + '</g>';
  const dust = [[17, 23, 0], [14, 28, 0.35], [19, 27, 0.7]].map(([x, y, k]) => (wave(t, k) > 0.2 ? rect(x, y, 1, 1, CURLS[2]) : '')).join('');
  return wing(lerp(-68, -40, beat)) + wing(lerp(28, 6, beat)) +
    sleeve([[8.8, 20], [12, 24.5 + kick]], FACE, 2) + line([[12, 25 + kick], [13.3, 27.8 + kick]], DRESS[0], 1.8) + line([[9.5, 22], [10, 26 - kick]], FACE[0], 1.3) +
    line([[5, 15.5], [1.5, 18 + kick], [2.5, 20.5 + kick]], FACE[0], 1.4) +
    sleeve([[5, 13], [6.8, 17], [9, 21]], DRESS, 3.4) + rect(6, 16, 3, 1, CURLS[1]) +
    shaded(oval(4.6, 8.6, 3.6, 3.8), CURLS[1], [['M 5.5 9 L 9 6 L 9 13 L 4 13 Z', CURLS[0]], ['M 2 5 L 6 4.5 L 5.5 6.6 L 2 7.2 Z', CURLS[2]]]) +
    rect(2, 8, 3, 4, FACE[1]) + rect(2, 8, 2, 1, FACE[2]) + rect(2, 9, 1, 2, INK) + rect(4, 11, 1, 1, FACE[0]) + dust;
}
// A pile of puffs, narrow at the top, each lit from the upper left. They swell in turn; the original's do not move.
const PUFFS = [[7.6, 35.5, 6, 5.5, 0], [21.5, 34, 6.6, 6.6, 0.6], [15, 36.5, 9, 5, 0.3], [21.5, 24, 6.2, 8, 0.15], [7.5, 25.5, 5.8, 7, 0.75], [19, 15.5, 5.2, 6, 0.9], [10.5, 14, 4, 4.5, 0.5], [15.5, 7.4, 6, 6, 0.35]];
function cloudArt(t) {
  const [deep, dark, base, light] = MIST;
  const puffs = PUFFS.map(([x, y, rx, ry, k]) => [x, y, rx + 0.5 * wave(t, k), ry + 0.4 * wave(t, k + 0.2)]);
  const curl = 0.5 * wave(t, 0.4);
  const fill = (x, y, rx, ry) => ellipse(x, y, rx, ry, dark);
  return puffs.map(([x, y, rx, ry]) => ellipse(x, y, rx, ry, dark, INK, 1.6)).join('') +
    // The puffs run into each other: no outline remains between them.
    fill(14.5, 13.5, 5.6, 5) + fill(14.5, 24, 9.4, 9.5) + fill(14.5, 34, 10.5, 5.5) + fill(8, 31, 4, 4) + fill(9, 35.5, 5, 3.5) + fill(21.5, 30, 4, 4) +
    puffs.map(([x, y, rx, ry]) => ellipse(x, y, rx - 0.8, ry - 0.8, dark) + ellipse(x - 0.7, y - 0.9, rx - 1.5, ry - 1.7, base) + ellipse(x - 1.2, y - 1.6, rx * 0.6, ry * 0.52, light)).join('') +
    [`M 14 24 C 15.5 20.8 21.5 20.4 23 ${n(23.5 + curl)} L 23.3 27`, `M 19 31 C 21.5 32.5 20.5 37 ${n(17.5 + curl)} 36.8 C 16 36.7 15.3 35.6 16 34.5`, 'M 11.5 16 C 10.5 18.5 12 20.5 14 21']
      .map(d => path(d, 'none', deep, 1.1)).join('');
}
// Translucent jelly: drips slide down its back and bubbles rise inside.
function slimeArt(t) {
  const [deep, dark, base, light, shine] = JELLY;
  const sway = 0.9 * wave(t);
  const lift = 0.7 * wave(t, 0.25);
  const puff = (x, y, rx, ry, k, stroke) => ball(x, y + 0.6 * wave(t, k), rx + 0.4 * wave(t, k), ry, [dark, base, light], stroke);
  const feet = stroke => puff(5.7, 43.3, 5.2, 4.7, 0.65, stroke) + puff(22.5, 43.7, 5, 4.4, 0.55, stroke) + puff(14, 43.3, 6, 5, 0.8, stroke);
  const [dx, dy] = [Math.round(sway), Math.round(lift)];
  const swell = Math.sin(t * Math.PI);
  return puff(27.5, 29, 6, 5.3, 0.1) + puff(31, 36, 7.6, 6, 0.25) + puff(31, 43, 7.5, 4.8, 0.45) + feet(INK) +
    shaded(`M 1.5 40 L 1.5 28 L 0.6 25 L 0.6 14 C 0.6 ${n(6 + lift)} ${n(5 + sway)} ${n(1.2 + lift)} ${n(12.5 + sway)} ${n(1.2 + lift)} C ${n(20 + sway)} ${n(1.2 + lift)} ${n(22.5 + sway)} ${n(6 + lift)} 24 13 L 26 22 L 27 38`, base, [
      [`M ${n(17 + sway)} 0 Q 20 12 20.5 24 L 21.5 42 L 30 42 L 28 0 Z`, dark], ['M 24 16 L 28 16 L 28 42 L 25 42 Z', deep],
      [`M ${n(3 + sway)} ${n(9 + lift)} Q ${n(6 + sway)} ${n(3 + lift)} ${n(13 + sway)} ${n(2.6 + lift)} Q ${n(17 + sway)} ${n(3.4 + lift)} ${n(17.5 + sway)} ${n(6.4 + lift)} Q ${n(9 + sway)} ${n(5 + lift)} 5 13 L 3.4 22 L 2 22 Z`, light],
    ]) +
    // The body runs into the puffs, without outlines between them.
    polygon([[3, 34], [25, 34], [27, 38], [28, 41], [20, 43], [4, 42], [2, 38]], dark, 'none') + polygon([[2, 32], [21, 32], [20, 37], [15, 39], [9, 38], [4, 40], [2, 38]], base, 'none') + feet('none') +
    line([[21.5, 12], [21.5, 12 + 14 * t]], light, 1) + rect(21, Math.round(12 + 14 * t), 2, 2, light) +
    ellipse(20, 38 - 10 * t, 1.7 * swell, 1.7 * swell, light) + ellipse(15, 37 - 6 * t, 1.1 * swell, 1.1 * swell, light) +
    rect(8 + dx, 4 + dy, 4, 1, shine) + rect(6 + dx, 5 + dy, 3, 1, shine) + rect(5 + dx, 6 + dy, 1, 2, shine) +
    [5, 11].map(x => rect(x + dx, 9 + dy, 3, 9, INK) + rect(x + 1 + dx, 8 + dy, 1, 11, INK) + rect(x + dx, 10 + dy, 1, 3, shine) + rect(x + 1 + dx, 16 + dy, 1, 1, dark)).join('') +
    ellipse(11 + sway * 0.6, 26 + lift * 0.6, 7, 3.3 + 0.9 * wave(t, 0.5), INK) + ellipse(11 + sway * 0.6, 27.3 + lift * 0.6, 4.6, 1.7 + 0.8 * wave(t, 0.5), deep);
}
function slimePopArt(t) {
  return splash(t, { x: 18, y: 26, count: 13, from: 6, to: 17, size: 6.4, fall: 9 }, JELLY.slice(1, 4)) + flash(t, { x: 18, y: 25, reach: 17 }, JELLY[3], JELLY[4]);
}
// A row of fire from its tail to its hot end. Each step is where the next hotter color starts.
function fireRow(y, from, to, steps) {
  const edges = [from, ...steps, to].map(x => Math.round(Math.min(Math.max(x, Math.min(from, to)), Math.max(from, to))));
  return edges.slice(1).map((x, i) => rect(Math.min(x, edges[i]), y, Math.abs(x - edges[i]), 1, FIRE[i + 1])).join('');
}
// A cracked lava rock ahead of its flames. The outline of the flames is the one arrows hit.
function fireballArt(t) {
  const rows = Array.from({ length: 18 }, (_, i) => {
    const start = 9 + Math.abs(i - 8.5) * 0.4;
    const end = Math.round(47 - Math.abs(i - 6.5) * 0.9 - (i * 7 % 5) - (i > 13 ? 3 : 0) + 1.6 * wave(t, i * 0.31));
    return { y: i + 2, start, end, cool: (Math.abs(i - 8) / 9) ** 2 };
  });
  const rock = [[4, 5], [8, 2], [16, 2], [19, 6], [17, 12], [19, 16], [14, 19.5], [8, 18.5], [3, 14.5], [2, 9]];
  const shape = rows.map(({ y, start, end }) => rect(start, y, end - start, 1, white)).join('') + polygon(rock, white, 'none') +
    rect(1, 7, 4, 6, white) + rect(2, 13, 6, 2, white) + rect(5, 15, 6, 1, white) + rect(6, 2, 1, 1, white) + rect(8, 1, 8, 1, white) + rect(4, 17, 1, 1, white) + rect(8, 20, 7, 1, white);
  const fire = rows.map(({ y, start, end, cool }, i) => {
    const lick = k => 2.4 * wave(t * 2, i * 0.29 + k) + 1.4 * wave(t, i * 0.53 + k);
    const at = part => lerp(start, end, part - 0.42 * cool);
    // Sparks of the hotter color slide along the tail.
    const spark = start + 14 + (i * 11 + t * 32) % 32;
    return fireRow(y, end, start, [at(0.86) + lick(0), at(0.66) + lick(0.2), at(0.42) + lick(0.4)]) + (i % 3 === 1 && spark < end - 2 ? rect(Math.round(spark), y, 3, 1, FIRE[3]) : '');
  }).join('');
  const glow = wave(t * 2) > 0 ? FIRE[4] : FIRE[3];
  return inside(shape, rect(0, 0, 50, 22, INK) + rect(9, 2, 41, 18, FIRE[1]) + fire +
    shaded(closed(rock), ROCK[1], [
      ['M 20 5 L 14 9 L 12 14 L 5 15 L 8 21 L 20 21 Z', ROCK[0]], ['M 4 6 L 8 2.5 L 14 2.5 L 11 5 L 7 6 L 4.5 10 L 2 10 Z', ROCK[2]],
      ['M 17 3 L 19.5 6 L 17.6 12 L 19.5 16 L 16 19 L 17 15 L 15.6 11.5 L 17 7 Z', FIRE[1]],
    ], 1.6) +
    line([[8, 4.5], [9.5, 8], [7, 11], [9.5, 14], [8.5, 17.5]], FIRE[1], 2) + line([[9.5, 8], [14, 9.5], [15.5, 13]], FIRE[1], 1.8) +
    line([[8.4, 5.5], [9.5, 8], [7.4, 11], [9.5, 14]], glow, 1) + line([[9.5, 8], [13.5, 9.5]], glow, 1) + rect(4, 12, 1, 1, FIRE[2]) + rect(12, 16, 2, 1, FIRE[2]));
}
function fireballPopArt(t) {
  return splash(t, { x: 14, y: 10, count: 9, from: 3, to: 13, size: 4.6, fall: 0 }, [FIRE[1], FIRE[2], FIRE[3]], 'none') +
    splash(t, { x: 14, y: 10, count: 6, from: 2, to: 10, size: 3.4, fall: 5, turn: 0.5 }, ROCK) + flash(t, { x: 14, y: 10, reach: 11 }, FIRE[3], FIRE[4]);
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
// The leading edge catches the light and the long feathers are in the shade.
const WING_LIGHT = [[10.5, 15], [11.3, 10.7], [12.1, 5.8], [12.6, 0.6], [14, 0.6], [14, 6], [13.4, 11], [13.4, 15]];
const WING_SHADE = [[16, 15], [16, 10], [15.4, 5], [14.6, 0.6], [16.8, 3.6], [17.7, 6.6], [18.6, 9.6], [19.4, 15]];
const FEATHER_GAPS = [[[14.4, 11], [15.4, 3.4]], [[16.2, 12.5], [17.2, 6.4]]];
function doveArt(t) {
  const [deep, dark, base, light] = DOWN;
  const lift = wingLift(t);
  const fold = list => flap(list, 15, lift);
  // The original faces left, and so does the dove, which leaves through the top.
  return `<g transform="translate(0 ${Math.round(1.5 - 0.7 * lift)})">` +
    shaded(closed(flap(FAR_WING, 12, lift)), dark, [[closed(flap([[9, 12], [5, 1], [8, 1], [9.6, 12]], 12, lift)), base]]) +
    shaded('M ' + points([[3, 12], [4.5, 10.5], [8, 10.5], [10.5, 12.5], [19.5, 12.5], [21.3, 13.6], [23, 11.5], [25.3, 11.7], [25.5, 14.5], [26.8, 15.5], [26, 17], [23, 17.6], [20, 18.8], [16, 19.8], [9, 19.8], [5, 18.5], [3, 16.5]]) + ' Z', light, [
      ['M 2 16.4 Q 10 18.4 19 16.6 L 27 15 L 27 21 L 2 21 Z', base], ['M 5 18 Q 13 19 20 17.4 L 27 16 L 27 21 L 5 21 Z', dark],
    ]) +
    line([[22.5, 15], [25, 13.4]], deep) + rect(0, 13, 3, 3, INK) + rect(0, 14, 2, 1, BEAK[1]) + rect(2, 14, 1, 1, BEAK[0]) + rect(4, 12, 1, 2, IRIS) + rect(5, 12, 1, 2, INK) + rect(5, 15, 1, 1, CHEEK) +
    shaded(closed(fold(NEAR_WING)), base, [[closed(fold(WING_SHADE)), dark], [closed(fold(WING_LIGHT)), light]]) + FEATHER_GAPS.map(gap => line(fold(gap), deep, 0.9)).join('') +
    polygon([[11.2, 14.4], [18.7, 14.4], [18.7, 16.5], [11.2, 16.5]], light, 'none') + rect(13, 16, 5, 1, base) + '</g>';
}
// Black with a white head and neck, a yellow beak and yellow feet, as in the original's level 7.
function vultureArt(t) {
  const [shade, plume, sheen] = SOOT;
  const lift = wingLift(t);
  const wing = (list, x, y) => list.map(([px, py]) => [x + (px - 10) * 1.35, y + (py - 13) * 1.02]);
  const near = list => flap(wing(list, 17.5, 15.5), 17, lift);
  return `<g transform="translate(0 ${Math.round(1 - 0.8 * lift)})">` +
    shaded(closed(flap(wing(FAR_WING, 16, 14), 13, lift)), INK, [[closed(flap(wing([[8.2, 12], [6.4, 1.3], [8, 1.3], [9.4, 12]], 16, 14), 13, lift)), shade]]) +
    polygon([[26, 19], [32, 18], [32, 20], [30, 21.5], [26, 21.5]], BEAK[1], 'none') + rect(27, 21, 3, 1, BEAK[0]) +
    shaded(closed([[13, 15], [16, 13.2], [27, 13.2], [31, 15.2], [38.5, 14.5], [38.5, 19.5], [33, 18.5], [27, 20], [17, 20], [13.5, 18.5]]), shade, [
      ['M 14 13 L 27 13 L 32 15 L 32 16.4 L 26 15.6 L 15 16 Z', plume], ['M 33 15.6 L 39 15 L 39 16 L 33 16.6 Z', plume], ['M 33 17.5 L 39 17.5 L 39 18.3 L 33 18.3 Z', plume],
    ]) +
    polygon([[5, 11], [8.5, 10], [10.5, 11.5], [10.5, 14], [13.5, 14], [14.5, 17], [11, 17], [7.5, 15], [5, 14.5]], white, 'none') +
    polygon([[6, 14], [9, 14], [11.5, 15.6], [15, 16], [15, 17], [11, 17], [7.5, 15]], DOWN[1], 'none') + rect(11, 14, 1, 1, DOWN[1]) + rect(13, 15, 1, 1, DOWN[1]) +
    polygon([[5.5, 11.8], [2, 12.5], [0, 14], [0.5, 15], [5.5, 15]], BEAK[1], 'none') + rect(1, 14, 5, 1, BEAK[0]) + rect(2, 13, 2, 1, BEAK[2]) + rect(6, 11, 2, 2, INK) + rect(6, 12, 1, 1, FEATHER[1]) +
    shaded(closed(near(NEAR_WING)), plume, [[closed(near(WING_SHADE)), shade]]) + FEATHER_GAPS.map(gap => line(near(gap), INK, 0.9)).join('') + line(near(NEAR_WING.slice(0, 4)), sheen) + '</g>';
}
// Feathers flutter down where the vulture was.
function vulturePopArt(t) {
  const feathers = Array.from({ length: 10 }, (_, i) => {
    const angle = (i + 0.4 * (i % 2)) / 10 * TAU;
    const far = 4 + 12 * (1 - (1 - t) ** 2) * (i % 2 ? 0.7 : 1);
    const pale = i % 4 === 1;
    const size = (i % 3 ? 0.95 : 1.25) * (1 - 0.45 * t);
    return `<g transform="translate(${n(19 + Math.cos(angle) * far + wave(t, i / 5))} ${n(13 + Math.sin(angle) * far * 0.7 + 7 * t * t)}) rotate(${n(angle * 57 + 130 * t * (i % 2 ? 1 : -1))}) scale(${n(size)})">` +
      shaded('M -5 0 Q -1 -3 5 -0.5 Q 1 2.8 -5 0 Z', pale ? white : SOOT[1], [['M -5 0 L 6 0 L 6 3 L -5 3 Z', pale ? DOWN[1] : SOOT[0]]], t < 0.5 ? 1 : 0) + (pale ? '' : line([[-4, 0], [3, -0.4]], SOOT[2], 0.9)) + '</g>';
  }).join('');
  return feathers + flash(t, { x: 19, y: 13, reach: 13 }, DOWN[2], white);
}
// Three curved blades around a hub. A third of a turn brings the drawing back to its start.
function whirlBlades(turn, { away = 0, size = 1 } = {}) {
  const [edge, dark, base, light] = BLADE;
  return [0, 120, 240].map(angle => `<g transform="translate(16 16) rotate(${n(angle + turn)}) translate(${n(away)} ${n(-away * 0.4)}) scale(${n(size)})">` +
    shaded('M 0 0 C -1 -6 2 -11 7.5 -11 C 13 -10.5 16 0 12.5 7.8 C 11 3 9.5 -2 5.5 -2.4 C 3 -2.6 1 -1.5 0 0 Z', base, [
      ['M 0 0 L 1 -4.5 Q 5 -7.6 9 -4.6 Q 12 -1 12.8 9 L 9 6 L 4 0 Z', dark], ['M 1.4 -6.5 Q 3 -10.6 7.5 -10.6 Q 12 -9.6 13.2 -4 Q 9.5 -9 5.6 -8.4 Q 3 -7.8 1.4 -6.5 Z', light],
    ], 1.1, edge) + '</g>').join('');
}
function whirlArt(t) {
  return whirlBlades(-120 * t) + rect(15, 15, 2, 2, BLADE[3]);
}
// A hit breaks the hub, as in the original; here the loose blades also drift apart.
function whirlPopArt(t) {
  return whirlBlades(-50 * t, { away: 2 + 6 * t, size: 0.8 - 0.5 * t }) + flash(t, { x: 16, y: 16, reach: 13 }, BLADE[2], BLADE[3]);
}
// The original's target at its own size: a side view with a white center. swing turns the face a little.
// The rings keep the sizes that js/targets/bullseye.js scores.
function targetArt(swing) {
  const x = 7 + 1.4 * swing;
  const turn = 1 + 0.22 * swing;
  const ring = (rx, ry, [dark, base, light]) => shaded(oval(x, 20, rx * turn, ry), dark, [
    [oval(x - 0.8, 20 - ry * 0.12, rx * turn, ry * 0.97), base], [`M ${n(x - rx * turn)} ${n(20 - ry * 0.3)} Q ${n(x - rx * turn * 0.7)} ${n(20 - ry)} ${n(x + 1)} ${n(20 - ry)} L ${n(x)} ${n(20 - ry * 0.8)} Q ${n(x - rx * turn * 0.4)} ${n(20 - ry * 0.7)} ${n(x - rx * turn * 0.6)} ${n(20 - ry * 0.2)} Z`, light],
  ], 0);
  const straw = Array.from({ length: 9 }, (_, i) => rect(x + 5, 4 + i * 4, 5, 1, WOOD[1])).join('');
  return shaded(oval(x + 4.2, 20, 5.6, 19.4), WOOD[2], [[`M ${n(x + 7.6)} 0 L 20 0 L 20 40 L ${n(x + 7.6)} 40 Z`, WOOD[1]], [`M 0 31 L 20 28 L 20 40 L 0 40 Z`, WOOD[1]]]) + inside(ellipse(x + 4.2, 20, 5, 18.8, white), straw) +
    ellipse(x, 20, 5.4 * turn, 19.8, INK) + ring(4.7, 18.8, SLATE) + ring(4, 14, [FEATHER[0], FEATHER[1], FEATHER[2]]) + ring(2.7, 7, RING_BLUE) + rect(Math.round(x) - 1, 18, 2, 4, white);
}

function appleArt(x, y, tilt = 0) {
  const skin = 'M 0 -3.4 C -2 -5.6 -5.6 -4.6 -5.6 -0.6 C -5.6 3 -3.4 5.6 -1.4 5.6 L 0 5 L 1.4 5.6 C 3.4 5.6 5.6 3 5.6 -0.6 C 5.6 -4.6 2 -5.6 0 -3.4 Z';
  const [deep, dark, base, light, shine] = RED_SKIN;
  return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(tilt)})">` +
    inside(path(skin, white, 'none'), shaded(skin, deep, [
      ['M -6 -6 L 6 -6 L 5 1 Q 3 4 0 4.4 L -6 5 Z', dark], ['M -6 -6 L 4 -6 Q 4.6 0 1 2 Q -2 3.4 -5 2 Z', base], ['M -4.8 0 Q -4.6 -4 -1.6 -4 Q -0.4 -2 -2.6 -0.6 Z', light],
    ], 1.6)) + rect(-3.4, -2.8, 1.2, 1.2, shine) + line([[0, -3], [0.8, -6]], INK) + '</g>';
}
// One throw: the arms hang, the right one lifts an apple, shakes it and hurls it to the left.
// The two poses are the original's; the frames between them are new.
function treeArt(t) {
  const [deep, dark, base, light] = BARK;
  const lift = t < 0.42 ? 0 : t < 0.54 ? ease((t - 0.42) / 0.12) : t < 0.93 ? 1 : 1 - ease((t - 0.93) / 0.07);
  const shake = lift === 1 ? wave(t * 8) : 0;
  const sway = 0.5 * wave(t * 2);
  const at = (hanging, raised) => mix(hanging, raised, lift);
  const twigs = ([x, y], list) => list.map(([dx, dy]) => line([[x, y], [x + dx, y + dy]], INK, 2.6) + line([[x, y], [x + dx, y + dy]], base, 1.1)).join('');
  const branch = (list, width) => sleeve(list, [dark, base, light], width);
  const leftArm = [at([35, 36], [20, 38]), at([18, 44], [10, 40]), at([5, 49], [4, 46 + shake])];
  const rightArm = [[39, 36], at([47, 38], [48, 33]), at([51, 45], [50, 23 + shake])];
  const nose = at([9.5, 37], [16, 36.5]);
  const blink = t > 0.2 && t < 0.24;
  const eye = x => (blink ? line([[x, 28], [x + 4, 28]], INK) : rect(x - 1, 23, 5, 8, INK) + rect(x, 23, 4, 8, white) + rect(x, 23, 4, 1, DOWN[1]) + rect(x + 1, 25, 2, 6, INK) + rect(x + 1, 27, 1, 2, FEATHER[1]));
  const thrown = Math.max(0, (t - 0.93) / 0.07);
  return twigs(rightArm[2], lift > 0.5 ? [[3, -3], [-3, -2]] : [[3, 4], [0, 5], [-2, 3]]) + branch(rightArm, 3.4) +
    shaded(closed([[19.5, 40], [19.5, 12], [19 + sway, 1], [23, 8], [26 + sway, 2.5], [28.5, 9.5], [33 + sway, 5], [34.5, 9], [40.5 + sway, 0.8], [40.5, 40], [44, 50], [50, 58], [55.5, 63.5], [43, 62], [36, 64.3], [27, 62], [18, 64.3], [1, 63.8], [10, 58.5], [16, 51]]), base, [
      ['M 35.5 0 L 42 0 L 41 40 L 45 50 L 57 65 L 42 65 L 37 52 L 34.5 40 Z', dark], ['M 38.6 0 L 42 0 L 41 40 L 45 50 L 57 65 L 50 63 L 41 50 L 38.6 38 Z', deep],
      ['M 0 65 L 12 60.5 L 24 61.5 L 36 60 L 44 62 L 44 66 L 0 66 Z', dark],
      ['M 19 10 L 21.6 10 L 21.8 40 L 18.6 52 L 11 60 L 6 61.5 L 16 51 L 19 40 Z', light], ['M 19 2 L 22 7 L 21 11 L 19 11 Z', light],
      ['M 24 10 L 25.4 10 L 25.2 18 L 24 17 Z', dark], ['M 31 9 L 32.2 9 L 32.6 17 L 31.4 18 Z', dark], ['M 27.6 11 L 28.4 11 L 28.6 20 L 27.6 21 Z', light],
      ['M 24 50 L 25 50 L 22 58 L 17 62 L 21 57 Z', dark], ['M 31 51 L 32.4 51 L 33 58 L 37 62.5 L 32 59 Z', dark], ['M 28 52 L 29 52 L 28.6 59 L 27.6 59 Z', light], ['M 35 53 L 36 53 L 40 60 L 38.6 60 Z', light],
      // A knot in the wood
      [oval(36.5, 14, 2.4, 3), deep], [oval(36.3, 14.2, 1.2, 1.7), base],
    ]) +
    eye(21) + eye(29) + line([[20.5, 20], [25.5, 23]], INK, 1.9) + line([[28.5, 23], [34, 19]], INK, 1.9) +
    (lift > 0.5 ? path('M 22.5 48.5 Q 23 43.5 29.5 43.5 Q 36 43.5 36.5 48.5 Q 29.5 45.5 22.5 48.5 Z', INK, INK) + rect(26, 45, 2, 1, white) + rect(31, 45, 2, 1, white) : ellipse(27.5, 45.5, 2.6, 2.4, INK) + rect(27, 47, 2, 1, deep)) +
    twigs(leftArm[2], [[-4, 0], [-3, 3], [0, 4]]) + branch(leftArm, 3.2) +
    branch([at([28, 33.5], [28, 35]), nose], 4) + ellipse(nose[0], nose[1], 1.6, 2, lift > 0.5 ? dark : INK, INK) +
    (t >= 0.5 ? appleArt(lerp(49, 2, thrown), lerp(17 + shake, 42, thrown)) : '');
}
// A burning arrow leaves a charred snag with small flames, which then falls apart.
function treePopArt(t) {
  const [ash, coal, dust] = CHAR;
  const fall = Math.max(0, (t - 0.55) / 0.45);
  const twig = (list, width, i) => {
    const moved = list.map(([x, y]) => [x + fall * (i % 2 ? 5 : -5), y + fall * fall * (10 + 4 * i)]);
    const size = width * (1 - 0.6 * fall);
    return line(moved, INK, size + 1.6) + line(moved, i % 3 ? coal : ash, size) + line(moved.map(([x, y]) => [x - 0.5, y - 0.5]), i % 3 ? dust : coal, size * 0.4);
  };
  const fire = (x, y, size) => {
    const s = size * (1 - t) * (1 + 0.15 * wave(t * 4, x / 10));
    const tongue = (wide, tall, color) => polygon([[x - 2.5 * wide * s, y], [x - 2 * wide * s, y - 5 * tall * s], [x + wave(t * 3, x / 7), y - 10 * tall * s], [x + 2 * wide * s, y - 5 * tall * s], [x + 2.5 * wide * s, y]], color, 'none');
    return tongue(1.25, 1.2, FIRE[1]) + tongue(1, 0.95, FIRE[2]) + tongue(0.65, 0.65, FIRE[3]) + tongue(0.35, 0.35, FIRE[4]);
  };
  const sparks = [[10, 26, 0], [22, 20, 0.4], [36, 24, 0.7], [47, 22, 0.2]].map(([x, y, k]) => rect(Math.round(x + 2 * wave(t, k)), Math.round(y - 18 * t), 1, t < 0.7 ? 2 : 1, k > 0.3 ? FIRE[3] : FIRE[2])).join('');
  return [
    [[[30, 6], [29, 20], [30, 34], [29, 48]], 2.4], [[[28, 6], [27, 20], [28, 34], [27, 48]], 2.4], [[[28, 47], [22, 56], [15, 60]], 2.6], [[[28, 47], [36, 56], [43, 59]], 2.4], [[[28, 48], [29, 62]], 2.4],
    [[[28, 30], [18, 32], [6, 30]], 2.4], [[[29, 31], [40, 30], [51, 25]], 2.4], [[[13, 32], [9, 37]], 1.4], [[[44, 29], [48, 33]], 1.4], [[[28, 18], [23, 10]], 1.6], [[[29, 14], [34, 6]], 1.6],
  ].map(([list, width], i) => twig(list, width, i)).join('') + fire(33, 15, 1.1) + fire(13, 32, 0.9) + fire(45, 30, 0.7) + fire(27, 49, 0.8) + sparks;
}
function flameArt(t) {
  const lick = (offset, size = 1.2) => size * wave(t, offset);
  return shaded(closed([[8, 26.5], [3, 23], [0.6, 17], [1.5, 11], [3.6 + lick(0.1), 4], [6, 9.5], [8 + lick(0.4), 6], [11 + lick(0.7), 0.6], [14, 7], [15.6, 9.5], [18 + lick(0.3), 3.4], [19.6, 9], [21.4, 14], [20.4, 20], [17, 25], [13.5, 26.5]]), FIRE[1], [
    [closed([[8, 26.5], [4.4, 23], [2.4, 17], [3, 12], [4 + lick(0.15), 7.5], [6.2, 12], [8.6 + lick(0.45), 9], [11 + lick(0.75), 4], [13.4, 9.5], [15.8, 12], [17.6 + lick(0.35), 7], [18.6, 11], [19.4, 15], [18.4, 20], [16, 24.6], [13.5, 26.5]]), FIRE[2]],
    [closed([[8, 26.5], [5.6, 21], [6, 14.5 + lick(0.2)], [8.4, 16.5], [11 + lick(0.6, 0.8), 8.5 + lick(0.5)], [13.2, 15.5], [15.4 + lick(0.8, 0.6), 13], [16.4, 20], [14, 26.5]]), FIRE[3]],
    [closed([[8.8, 26.5], [8, 21], [11, 14 + lick(0.9)], [14, 21], [13.2, 26.5]]), FIRE[4]],
    [closed([[9, 27], [9.2, 23], [11, 20 + lick(0.9)], [12.8, 23], [13, 27]]), GAS[1]], ['M 10 24 L 12 24 L 12 27 L 10 27 Z', GAS[0]],
  ], 0);
}
// The same fire on the arrow's tip, blown back by the flight.
function arrowFireArt(t) {
  const tongues = Array.from({ length: 11 }, (_, i) => {
    const side = Math.abs(i - 5);
    const from = 13 + side * 1.6 + 3 * wave(t, i * 0.37) + (i % 2 ? 4 : 0);
    const to = 48 - side * side * 0.35 + 0.6 * wave(t, i * 0.23);
    const lick = k => 1.6 * wave(t * 2, i * 0.31 + k);
    return fireRow(i + 1, from, to, [from + 4 + side + lick(0), from + 11 + side * 2 + lick(0.3), from + 19 + side * 5 + lick(0.6)]);
  }).join('');
  return tongues + '<g transform="translate(0 4)">' + rect(2, 2, 20, 1, WOOD[2]) + rect(8, 3, 14, 1, INK) + fletchingArt() + '</g>';
}

// A Pyronian facing left. stride goes from 0, standing with the forearm across the body, to 1, legs apart:
// the original's two poses. lift raises the foot that is moving: positive for the front one.
function pyronianParts(stride, lift = 0) {
  const at = (standing, walking) => mix(standing, walking, stride);
  const raise = ([x, y], by) => [x, y - Math.max(0, by)];
  return [
    [[[21.5, 19.5], at([25, 24], [26, 23]), at([27, 27.5], [28.5, 28.5])], 4],
    [[[20, 31], at([20.3, 38], [22.5, 37]), raise(at([20.8, 44], [26.5, 44]), -lift)], 5],
    [[[15, 31], at([14.7, 38], [11.5, 38]), raise(at([14.2, 44], [6.5, 44]), lift)], 5],
    [[[17.5, 18], [17.5, 31]], 11.5],
    [[[17.5, 8], [17.5, 13]], 12.5],
    [[[13.5, 19.5], at([10.5, 25], [8.5, 21.5]), at([7.5, 26.5], [3.5, 23.5])], 4],
  ];
}
function pyronianBody(parts, [edge, dark, base, light]) {
  const shift = (list, dx, dy) => list.map(([x, y]) => [x + dx, y + dy]);
  return parts.map(([list, width]) => line(list, edge, width + 2)).join('') +
    parts.map(([list, width]) => line(list, dark, width) + line(shift(list, -width * 0.1, -width * 0.06), base, width * 0.78) + line(shift(list, -width * 0.24, -width * 0.12), light, width * 0.26)).join('');
}
// Cool, it is dark coal with embers in its cracks. Burning, it is bright all over with a glowing outline.
// The rules of level 11 depend on which one it is, so the two must look nothing alike.
function pyronianArt(t) {
  const stride = ease(0.5 - 0.5 * wave(t));
  const lift = 2.5 * wave(t, 0.25) * (1 - Math.abs(2 * stride - 1));
  const parts = pyronianParts(stride, lift);
  // Where the original's arm and legs leave a gap when they are together, the outline fills it.
  const gaps = color => (stride < 0.5 ? line([[14, 24.5], [9, 28.5]], color) : '') + (stride < 0.1 ? line([[17.5, 40], [17.5, 46]], color) : '');
  if (t < 0.5) {
    return gaps(COAL[0]) + pyronianBody(parts, COAL) + line([[20.5, 4.5], [19, 7], [21, 10]], COAL[4]) + line([[15, 21], [17.5, 23.5], [16.5, 27], [19.5, 30]], COAL[4]) + line([[17.5, 23.5], [21, 22.5]], COAL[4]) +
      rect(12, 9, 3, 1, FIRE[3]) + rect(17, 9, 3, 1, FIRE[3]);
  }
  const shape = parts.map(([list, width]) => line(list, white, width)).join('');
  // Tongues of fire climb the body, a whole pattern per half loop.
  const tongues = Array.from({ length: 12 }, (_, i) => {
    const y = 48 - (i * 17 + (t - 0.5) * 2 * 24) % 48;
    const x = 8 + i * 7 % 19;
    return polygon([[x - 1.6, y + 3], [x, y - 3], [x + 1.6, y + 3]], i % 2 ? FIRE[4] : FIRE[3], 'none');
  }).join('');
  return gaps(BLAZE[0]) + pyronianBody(parts, BLAZE) + inside(shape, tongues) + rect(12, 8, 3, 3, INK) + rect(17, 8, 3, 3, INK) + rect(12, 9, 2, 1, white) + rect(17, 9, 2, 1, white);
}
// A hit puts the fire out: the coal glows for an instant and crumbles in rows, while sparks rise.
function pyronianPopArt(t) {
  const parts = pyronianParts(0.6);
  const gone = Math.max(0, (t - 0.25) / 0.75) * 3.6;
  const shape = parts.map(([list, width]) => line(list, white, width + 2)).join('') + Array.from({ length: 12 }, (_, i) => rect(0, i * 4, 32, gone, '#000000')).join('');
  const sparks = Array.from({ length: 9 }, (_, i) => rect(Math.round(5 + i * 11 % 24 + 2 * wave(t, i / 4)), Math.round(12 + i * 7 % 30 - 14 * t), 1, t < 0.6 ? 2 : 1, FIRE[2 + i % 3])).join('');
  return inside(shape, pyronianBody(parts, t < 0.15 ? BLAZE : [INK, ...CHAR])) + (t > 0.15 ? sparks : '');
}

// The floor of a lift: planks on a beam, with a bracket on each guide post. trim hangs below the beam.
function platformArt([dark, base, light], metal, trim = '') {
  const planks = Array.from({ length: 6 }, (_, i) => rect(3 + i * 15, 1, 14, 4, base) + rect(3 + i * 15, 1, 14, 1, light) + rect(17 + i * 15, 1, 1, 4, dark)).join('');
  const bracket = x => rect(x, 3, 9, 13, INK) + rect(x + 1, 4, 7, 11, metal[1]) + rect(x + 1, 4, 7, 2, metal[2]) + rect(x + 1, 13, 7, 2, metal[0]) + rect(x + 3, 8, 3, 3, INK);
  return trim + rect(2, 0, 92, 6, INK) + planks + rect(93, 1, 1, 4, dark) + rect(10, 6, 76, 6, INK) + rect(11, 6, 74, 5, dark) + rect(11, 7, 74, 1, base) + bracket(4) + bracket(83);
}
// Cloth in the colors of the tournament, cut in points.
function clothTrim() {
  return Array.from({ length: 6 }, (_, i) => {
    const x = 14 + i * 11.4;
    return polygon([[x, 11], [x + 11.4, 11], [x + 11.4, 18], [x + 5.7, 24.5], [x, 18]], HERALDRY[i % 2 ? 2 : 1]);
  }).join('') + rect(14, 11, 68, 2, HERALDRY[0]);
}
function grateTrim() {
  return Array.from({ length: 5 }, (_, i) => line([[18 + i * 15, 11], [18 + i * 15, 20]], INK, 3) + line([[18 + i * 15, 11], [18 + i * 15, 19]], IRON[1], 1)).join('') + line([[14, 20], [82, 20]], INK, 4) + line([[14, 20], [82, 20]], IRON[2], 1.4);
}
// The wheel at the top of a lift, below the beam that holds it. It turns a quarter per loop: it has four spokes.
function pulleyArt([dark, base, light], t) {
  const spokes = [0, 1].map(i => {
    const [x, y] = [Math.cos((t / 4 + i / 4) * TAU) * 10, Math.sin((t / 4 + i / 4) * TAU) * 10];
    return line([[20 - x, 20 - y], [20 + x, 20 + y]], INK, 4) + line([[20 - x, 20 - y], [20 + x, 20 + y]], base, 2);
  }).join('');
  return ellipse(20, 20, 13, 13, 'none', INK, 5) + ellipse(20, 20, 13, 13, 'none', dark, 3) + ellipse(19.6, 19.6, 13, 13, 'none', light, 1.2) + spokes +
    polygon([[16, 0], [24, 0], [22.5, 22], [17.5, 22]], base) + rect(17, 0, 2, 18, light) + ellipse(20, 20, 2, 2, INK);
}
// A piece of rope or chain; pieces are stacked, so each one ends where the next begins.
function ropeArt() {
  return rect(2, 0, 4, 24, HEMP[1]) + rect(5, 0, 1, 24, HEMP[0]) + Array.from({ length: 6 }, (_, i) => rect(2, i * 4, 1, 2, HEMP[2]) + rect(3, i * 4 + 1, 1, 1, HEMP[0]) + rect(4, i * 4 + 2, 1, 1, HEMP[0])).join('');
}
function chainArt() {
  return [0, 12].map(y => rect(3, y + 7, 2, 6, IRON[0]) + rect(3, y + 7, 1, 5, IRON[2])).join('') + rect(3, 0, 2, 1, IRON[0]) +
    [0, 12].map(y => rect(1, y + 1, 6, 7, IRON[0]) + rect(1, y + 1, 5, 6, IRON[1]) + rect(2, y + 1, 3, 1, IRON[2]) + rect(3, y + 3, 2, 3, IRON[0])).join('');
}
function vineArt([dark, base, light], leaves) {
  const stem = Array.from({ length: 24 }, (_, y) => {
    const x = Math.round(8 + 1.6 * wave(y / 24));
    return rect(x, y, 4, 1, base) + rect(x + 3, y, 1, 1, dark) + (y % 6 < 3 ? rect(x, y, 1, 1, light) : '');
  }).join('');
  const leaf = (x, y, side) => shaded(`M ${x} ${y} Q ${x + side * 3} ${y - 5} ${x + side * 8} ${y - 2} Q ${x + side * 5} ${y + 3} ${x} ${y} Z`, base, [[`M ${x} ${y} L ${x + side * 8} ${y - 2} L ${x + side * 4} ${y - 6} Z`, light]], 0.8, dark);
  return stem + (leaves ? leaf(11, 8, 1) + leaf(9, 19, -1) : rect(6, 5, 2, 6, dark) + rect(12, 14, 1, 7, dark) + rect(7, 5, 1, 3, base));
}
// A log tied to the vine for the feet, with the loose end below. The end sways; the log does not.
function perchArt(tones, t, { leaves = false, wood = TIMBER } = {}) {
  const [dark, base, light] = tones;
  const tail = Array.from({ length: 13 }, (_, i) => [35 + 0.045 * i * i * wave(t, -i / 16), 10 + i * 4]);
  const end = tail[tail.length - 1];
  const side = (i, reach) => polygon([tail[i], [tail[i][0] + reach, tail[i][1] - 3], [tail[i][0] + reach * 0.7, tail[i][1] + 3]], light, dark, 0.8);
  return line(tail, INK, 5) + line(tail, dark, 3.4) + line(tail.map(([x, y]) => [x - 0.6, y]), base, 1.8) +
    (leaves ? side(4, 9) + side(7, -9) + side(10, 8) : line([end, [end[0] - 2.5, end[1] + 5]], dark, 1.4) + line([end, [end[0] + 2.5, end[1] + 5]], base, 1.4)) +
    shaded('M 4 1 L 66 1 Q 69 5 66 9.5 L 4 9.5 Q 1 5 4 1 Z', wood[1], [['M 0 6.5 L 70 6.5 L 70 11 L 0 11 Z', wood[0]], ['M 0 0 L 70 0 L 70 3 L 0 3 Z', wood[2]]]) +
    ellipse(65, 5.2, 2.4, 3.8, wood[2], INK) + line([[14, 5], [24, 5]], wood[0]) + line([[46, 6], [57, 6]], wood[0]) +
    [29, 33, 37].map(x => rect(x, 0, 4, 11, dark) + rect(x, 1, 3, 9, base) + rect(x, 1, 1, 8, light)).join('');
}
function weightArt(kind) {
  const hook = line([[12, 0], [12, 8]], INK, 4) + line([[12, 0], [12, 8]], IRON[2], 1.6);
  if (kind === 'sack') {
    return hook + shaded('M 8 7 L 16 7 L 15 11 Q 23 15 22 27 Q 21 33 12 33 Q 3 33 2 27 Q 1 15 9 11 Z', HEMP[1], [['M 14 12 Q 21 20 16 34 L 26 34 L 26 10 Z', HEMP[0]], ['M 8 13 Q 3 18 4.5 26 L 7 26 Q 6 19 10 13 Z', HEMP[2]]]) + rect(8, 10, 8, 2, STRAP);
  }
  const tones = kind === 'iron' ? IRON : GRANITE;
  return hook + shaded('M 5 8 L 19 8 L 22.5 13 L 22.5 32.5 L 1.5 32.5 L 1.5 13 Z', tones[1], [['M 17 6 L 24 6 L 24 34 L 0 34 L 0 28 L 17 28 Z', tones[0]], ['M 5 8 L 17 8 L 15 11 L 5 13 L 5 26 L 2 26 L 2 13 Z', tones[2]]]) + rect(1, 19, 22, 3, INK) + rect(2, 20, 20, 1, kind === 'iron' ? GRANITE[2] : IRON[1]);
}
// The balloon's cloth and ropes, all behind the archer. The basket goes in front of the legs.
function airshipArt(t) {
  const sway = 1.5 * wave(t);
  const cloth = 'M 54 2 Q 104 4 105 50 Q 104 82 72 116 L 36 116 Q 4 82 3 50 Q 4 4 54 2 Z';
  const gore = (a, b, color) => [`M 54 0 Q ${54 + a * 1.1} 4 ${54 + a} 50 Q ${54 + a * 0.95} 82 ${54 + a * 0.36} 118 L ${54 + b * 0.36} 118 Q ${54 + b * 0.95} 82 ${54 + b} 50 Q ${54 + b * 1.1} 4 54 0 Z`, color];
  const rope = (x1, x2) => line([[x1, 118], [x2, 206]], INK, 2.4) + line([[x1, 118], [x2, 206]], HEMP[1], 1.1);
  return rope(38, 24) + rope(70, 84) +
    shaded(cloth, CLOTH[0], [gore(-51, -33, CLOTH[1]), gore(-33, -12, HEMP[2]), gore(-12, 12, CLOTH[1]), gore(12, 33, HEMP[1]), ['M 20 20 Q 9 34 9 52 L 14 54 Q 14 36 25 20 Z', CLOTH[2]]]) +
    line([[4, 58], [30, 64], [54, 66], [78, 64], [104, 58]], INK, 6) + line([[4, 58], [30, 64], [54, 66], [78, 64], [104, 58]], GOLD[1], 3.6) + line([[5, 57], [30, 63], [54, 65]], GOLD[2], 1) +
    polygon([[35, 114], [73, 114], [70, 121], [38, 121]], LEATHER[1]) + rect(37, 115, 33, 1, LEATHER[2]) +
    [18, 90].map((x, i) => shaded(oval(x + sway * (i ? 1 : -1) * 0.4, 222, 4.5, 6), HEMP[1], [[oval(x + 2, 225, 4, 6), HEMP[0]]]) + line([[x, 210], [x + sway * (i ? 1 : -1) * 0.4, 217]], INK, 1.4)).join('');
}
function basketArt() {
  const weave = Array.from({ length: 5 }, (_, row) => Array.from({ length: 11 }, (_, i) => rect(4 + i * 6 + row % 2 * 3, 7 + row * 5, 4, 3, row < 2 ? HEMP[2] : HEMP[1]) + rect(4 + i * 6 + row % 2 * 3, 10 + row * 5, 4, 1, HEMP[0])).join('')).join('');
  const body = 'M 3 4 L 69 4 L 65 31 Q 64 33.5 61 33.5 L 11 33.5 Q 8 33.5 7 31 Z';
  return path(body, HEMP[0]) + inside(`<path d="${body}" fill="#ffffff"/>`, weave + polygon([[56, 0], [74, 0], [74, 36], [52, 36]], HEMP[0], 'none')) + path(body, 'none') +
    path('M 3 0.8 L 69 0.8 L 71 3.5 L 69 6.5 L 3 6.5 L 1 3.5 Z', LEATHER[1]) + rect(3, 2, 65, 1, LEATHER[2]) + rect(30, 7, 3, 26, LEATHER[0]) + rect(41, 7, 3, 26, LEATHER[0]);
}
// A great gray eagle, seen from its right side. The archer stands on the saddlecloth.
function eagleArt(t) {
  const flap = 0.08 + 0.92 * wave(t);
  const wing = (dx, far) => {
    const up = (x, y) => [x + dx, 51 - y * flap + (1 - Math.abs(flap)) * (72 - x) * 0.14];
    const edge = [[76 + dx, 53], up(70, 22), up(50, 40), up(24, 50)];
    const back = [up(8, 49), up(13, 41), up(3, 38), up(10, 30), up(2, 25), up(13, 19), up(9, 13), up(22, 9), [36 + dx, 55]];
    const [dark, base, light] = far ? [PLUMAGE[0], PLUMAGE[0], PLUMAGE[1]] : PLUMAGE;
    return polygon([...edge, ...back], base) + polygon([up(66, 10), up(48, 34), up(26, 46), up(20, 34), up(28, 14)], far ? base : light, 'none') +
      [[12, 43], [8, 32], [9, 21]].map(([x, y]) => line([up(x + 24, y * 0.78), up(x, y)], dark)).join('') + (far ? '' : line([[74, 51], up(68, 21), up(49, 38.5), up(26, 48.5)], PLUMAGE[3], 1.4));
  };
  return wing(9, true) + shaded('M 34 53 L 6 55 L 1 60 L 8 61 L 3 65 L 11 66 L 9 70 L 36 65 Z', PLUMAGE[1], [['M 0 62 L 36 60 L 36 72 L 0 72 Z', PLUMAGE[0]], ['M 8 55.5 L 34 53.5 L 34 56 L 6 58 Z', PLUMAGE[2]]]) +
    line([[56, 68], [48, 75], [42, 75]], INK, 4) + line([[56, 68], [48, 75], [42, 75]], BEAK[0], 2) + line([[64, 68], [56, 76], [50, 76]], INK, 4) + line([[64, 68], [56, 76], [50, 76]], BEAK[1], 2) +
    shaded('M 28 56 Q 40 48 70 48 Q 86 47 94 41 L 104 52 Q 96 68 76 71 Q 44 75 28 62 Z', PLUMAGE[1], [['M 26 62 Q 60 68 98 54 L 104 74 L 26 76 Z', PLUMAGE[0]], ['M 74 47 Q 88 46 96 40 L 106 52 Q 98 62 86 64 Q 90 54 74 47 Z', PLUMAGE[2]]]) +
    shaded('M 91 45 Q 90 33 101 32 Q 110 32.5 112 40 Q 111 49 103 53 L 98 50 L 95 55 L 92 50 L 88 51 Z', PLUMAGE[3], [['M 90 47 Q 102 50 112 42 L 112 56 L 86 56 Z', PLUMAGE[2]]]) +
    shaded('M 109.5 37 Q 118 36 119.5 45 Q 115 43 110 44 Z', BEAK[1], [['M 108 41 L 120 41 L 120 47 L 108 47 Z', BEAK[0]]]) + rect(103, 38, 4, 1, INK) + rect(104, 39, 2, 2, BEAK[1]) + rect(105, 39, 1, 2, INK) +
    wing(0, false) +
    shaded('M 32 49.5 L 82 46.5 L 81 57 Q 56 63 34 59.5 Z', CLOTH[1], [['M 30 55 L 84 52 L 84 64 L 30 64 Z', CLOTH[0]], ['M 32 49 L 84 46 L 84 48.4 L 32 51.6 Z', CLOTH[2]]]) + line([[34, 58], [56, 58.8], [80, 55.4]], GOLD[1], 1.4);
}

const DRAWINGS = {
  lift_timber: () => platformArt(TIMBER, IRON),
  lift_cloth: () => platformArt(TIMBER, GOLD, clothTrim()),
  lift_iron: () => platformArt(IRON, GRANITE, grateTrim()),
  pulley_wood: t => pulleyArt(TIMBER, t),
  pulley_iron: t => pulleyArt(IRON, t),
  weight_stone: () => weightArt('stone'),
  weight_sack: () => weightArt('sack'),
  weight_iron: () => weightArt('iron'),
  rope: ropeArt,
  chain: chainArt,
  vine: () => vineArt(LEAF, true),
  vine_dry: () => vineArt(MOSS, false),
  perch_vine: t => perchArt(LEAF, t, { leaves: true }),
  perch_dry: t => perchArt(MOSS, t),
  perch_rope: t => perchArt(HEMP, t),
  airship: airshipArt,
  basket: basketArt,
  eagle: eagleArt,
  arrow: () => arrowArt(0, 0),
  archer_draw: (t, frame, frames) => archerDrawArt(frame / (frames - 1)),
  archer_release: t => archerArt({ string: 80.5 + 4.5 * Math.cos(t * TAU * 2) * (1 - t) ** 1.6, loose: t < 0.4, pose: poseBetween({ hand: [51, 45], elbow: [26, 40] }, ANCHOR, t) }),
  archer_empty: t => archerArt({ breath: t }),
  candle: candleArt,
  candle_pop: (t, frame, frames) => candlePopArt(t, frame === frames - 1),
  grave: (t, frame) => graveArt(frame),
  soul: soulArt,
  glow: (t, frame) => glowArt(frame),
  weight_coffin: coffinArt,
  balloon_red: t => balloonArt(RED_SKIN, t),
  balloon_yellow: t => balloonArt(YELLOW_SKIN, t),
  balloon_red_pop: t => balloonPopArt(RED_SKIN, t),
  balloon_yellow_pop: t => balloonPopArt(YELLOW_SKIN, t),
  bubble: bubbleArt,
  bubble_pop: bubblePopArt,
  butterfly: butterflyArt,
  fairy: fairyArt,
  cloud: cloudArt,
  slime: slimeArt,
  slime_pop: slimePopArt,
  fireball: fireballArt,
  fireball_pop: fireballPopArt,
  vulture: vultureArt,
  vulture_pop: vulturePopArt,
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
// Colors each sprite may use, besides the outline. A sprite and its _pop share them.
const PALETTES = {
  arrow_fire: [ARCHER_PALETTE, FIRE],
  candle: [WAX, AMBER, SPIRIT, white],
  grave: [STONE, MOSS],
  soul: [SPIRIT],
  glow: [AMBER],
  weight_coffin: [TIMBER, IRON],
  balloon_red: [RED_SKIN, CORD],
  balloon_yellow: [YELLOW_SKIN, CORD],
  bubble: [SOAP],
  butterfly: [MONARCH],
  fairy: [GAUZE, CURLS, DRESS, FACE],
  cloud: [MIST],
  slime: [JELLY],
  fireball: [FIRE, ROCK],
  vulture: [SOOT, DOWN, BEAK, FEATHER],
  dove: [DOWN, BEAK, IRIS, CHEEK],
  whirl: [BLADE],
  pyronian: [COAL, BLAZE, FIRE, CHAR, white],
  tree: [BARK, CHAR, FIRE, RED_SKIN, DOWN, FEATHER],
  apple: [RED_SKIN],
  flame: [FIRE, GAS],
  lift_timber: [TIMBER, IRON],
  lift_cloth: [TIMBER, GOLD, HERALDRY],
  lift_iron: [IRON, GRANITE],
  pulley_wood: [TIMBER],
  pulley_iron: [IRON],
  weight_stone: [GRANITE, IRON],
  weight_sack: [HEMP, IRON, STRAP],
  weight_iron: [IRON, GRANITE],
  rope: [HEMP],
  chain: [IRON],
  vine: [LEAF],
  vine_dry: [MOSS],
  perch_vine: [LEAF, TIMBER],
  perch_dry: [MOSS, TIMBER],
  perch_rope: [HEMP, TIMBER],
  airship: [CLOTH, GOLD, LEATHER, HEMP],
  basket: [HEMP, LEATHER],
  eagle: [PLUMAGE, BEAK, CLOTH, GOLD],
  target: [WOOD, SLATE, FEATHER, RING_BLUE, white],
};
function paletteOf(name) {
  return [...new Set([INK, ...(PALETTES[name.replace('_pop', '')] ?? ARCHER_PALETTE)].flat())];
}
module.exports = { DRAWINGS, paletteOf };

// Drawings of every sprite: pixel art with dark outlines and shaded colors, lit from the upper left.
// build-sprites.js turns them into pixels.
// Coordinates are canvas pixels. t runs from 0 to just below 1: loops wrap around, one-shot
// animations go from start to end.
const TAU = Math.PI * 2;
const white = '#ffffff';
// Each material has a shadow, a middle tone and a light.
const INK = '#1a1626';
const LEATHER = ['#5f3524', '#935632', '#c98a4b'];
const WOOD = ['#5f3524', '#b06a35', '#eab268'];
const GOLD = ['#935632', '#e3a53a', '#ffe08a'];
const STRAP = '#3f2430';
const STEEL = ['#5f6f8a', '#a9b8cc', '#f2f7ff'];
const ASH = ['#4a4d60', '#6f7388', '#a0a5b6'];
const CROW = ['#20202e', '#363a52', '#66709a'];
const SOOTY = ['#2c2d3d', '#444759', '#6b6f85'];
const BONE = ['#9a8b78', '#d8cbae', '#f8f1dc'];
// Bones that were in the ground, or under wax, for a hundred years.
const OLD_BONE = ['#51474f', '#948982', '#d2c9b6'];
const SKIN = ['#94614f', '#c99478', '#ecc3a2'];
const LOCKS = ['#33262a', '#5d4540', '#b0a59c'];
const AMBER = ['#c4601c', '#f7a834', '#ffe795'];
const WAX = ['#a88a62', '#dcc394', '#f8ebc8'];
const STONE = ['#4a5168', '#6e7790', '#9aa3b8'];
// Dark cloth, night clothes, wax that never burned, still water, moth dust, faded cloth of the court and bell metal.
const SHROUD = ['#3c3a4e', '#5b586e', '#8b879c'];
const GOWN = ['#2f4d78', '#4a75a8', '#8db4d6'];
const COLD = ['#6c7488', '#98a1b2', '#c6ccd6'];
const POND = ['#5f6f86', '#8296ac', '#b4c6d4'];
const DUST = ['#5d4c58', '#9a8478', '#d3c0a4'];
const TABARD = ['#4a2438', '#75344a', '#a9566a'];
const BRONZE = ['#6b4a2c', '#a87a3c', '#e0b868'];
const SPIRIT = ['#7fa6c4', '#b9dcea', '#f0fbff'];
// The arrow shares this palette, so the arrow in the archer's hand is the one that flies.
const ARCHER_PALETTE = [...new Set([INK, ASH, CROW, SOOTY, BONE, SKIN, LOCKS, AMBER, LEATHER, STRAP, STEEL, WOOD, '#3f2430', white].flat())];
const CORD = '#3f2430';
// From shadow to light, one line per material.
const FIRE = ['#7a1a2c', '#d2352a', '#f5762a', '#ffbe3c', '#fff3a8'];
// What carries the archer. Quieter than the archer and the targets, so it does not draw the eye.
const HEMP = ['#6b5140', '#a5835c', '#d0b183'];
const IRON = ['#3b4252', '#667085', '#9aa6ba'];
const GRANITE = ['#4f566b', '#7b8398', '#a5adbf'];
const TIMBER = ['#5a4038', '#8a6650', '#b8926c'];
const LEAF = ['#2c5140', '#477a5a', '#79a77c'];
const MOSS = ['#3f4a48', '#66735a', '#8f9b76'];
const HERALDRY = ['#4a2438', '#75344a', '#d8cbae'];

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
// Parts of Edran that his poses share: cloak, legs and coat; the head; the collar.
function edranBody(wind, lift) {
  return [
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
  ].join('');
}
// Face, hair and beard, turned to the right.
function edranHead(wind, lift) {
  return [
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
  ].join('');
}
// Crow feathers.
function edranCollar(breath) {
  return [
    // Collar of crow feathers, over the shoulders
    [[[48, 41], [33, 38]], [[46, 43], [29, 45]], [[46, 45], [31, 52]], [[49, 46], [38, 57]], [[53, 46], [46, 57]], [[58, 45], [55, 55]], [[62, 44], [64, 53]], [[64, 42], [72, 48]]].map(([from, to], i) => plume(from, [to[0] + 0.5 * wave(breath, i / 8), to[1]], 3)).join(''),
    [[[52, 38], [41, 41]], [[54, 39], [46, 47]], [[58, 40], [54, 48]], [[61, 40], [62, 47]], [[62, 39], [69, 43]]].map(([from, to]) => plume(from, to, 2.6)).join(''),
  ].join('');
}
// What Edran wears: the old cloak, or the one of the names, a pale shroud stitched with the names he gave back,
// with a bow of black hawthorn in bloom. The names are won in the game (js/game.js); only the look changes.
const LINEN = ['#8d8794', '#cbc3bb', '#f3ecdc'];
const THREAD = '#8c3346';
const THORN = ['#2c1f2a', '#4d333c', '#8a6262'];
const BLOSSOM = ['#d99aa6', '#fbe9e6'];
const tint = (art, from, to) => from.reduce((text, color, i) => text.split(color).join(to[i]), art);
const OLD_GARB = { body: edranBody, limb: boneLimb };
const NAMED_GARB = {
  body(wind, lift) {
    // Lines of stitches that follow the fall of the cloth, up to where the legs and the quiver cover it.
    const names = [[37, 50, 9], [31, 56, 10], [28, 62, 10], [25, 68, 10], [21, 74, 12], [17, 80, 14], [15, 86, 14]].map(([x, y, wide], i) => {
      const sway = wind * i / 7;
      return Array.from({ length: Math.floor(wide / 3) }, (_, k) => rect(Math.round(x + sway - 5 + k * 3), Math.round(y + lift * i / 7), 2, k % 2 ? 1 : 2, THREAD)).join('');
    }).join('');
    // Longer than the old one, and a band of the same cloth hangs from the belt.
    const cloak = shaded(`M 50 38 Q 30 43 23 58 Q 15 74 ${n(3 + wind)} ${n(86 + lift)} L ${n(10 + wind)} ${n(87 + lift)} L ${n(6 + wind)} ${n(96 + lift)} L ${n(15 + wind)} ${n(92 + lift)} L ${n(17 + wind * 0.8)} ${n(101 + lift)} L ${n(26 + wind * 0.6)} 94 L ${n(32 + wind * 0.4)} 100 L 40 92 L 54 74 L 60 42 Z`, LINEN[1], [
      [`M 46 44 Q 40 66 ${n(25 + wind)} 102 L 60 102 L 62 40 Z`, LINEN[0]],
      [`M 34 46 Q 26 56 23 68 Q 16 80 ${n(6 + wind)} ${n(86 + lift)} L ${n(11 + wind)} ${n(86 + lift)} Q 24 76 28 64 Q 31 54 39 45 Z`, LINEN[2]],
    ]);
    const band = shaded(`M 52 66 L 60 66 L ${n(59 + wind * 0.4)} 87 L ${n(55.5 + wind * 0.4)} 84 L ${n(51 + wind * 0.4)} 88 Z`, LINEN[1], [[`M 57 66 L 62 66 L 60 90 L 56 90 Z`, LINEN[0]]]) + [70, 74, 78].map(y => rect(54, y, 4, 1, THREAD)).join('');
    return cloak + names + edranBody(wind, lift).replace(/^<clipPath.*?(?=<clipPath)/, '') + band;
  },
  limb(side, bend) {
    const flower = (x, y) => {
      const [px, py] = [Math.round(x - bend * 2.4 * (42 - y) / 42), Math.round(46 - side * (46 - y - bend * 3 * (42 - y) / 42))];
      return rect(px - 2, py - 1, 5, 3, BLOSSOM[0]) + rect(px - 1, py - 2, 3, 5, BLOSSOM[0]) + rect(px - 1, py - 1, 3, 3, BLOSSOM[1]) + rect(px, py, 1, 1, AMBER[1]);
    };
    return tint(boneLimb(side, bend), BONE, THORN) + flower(96, 25) + flower(89.5, 14.5) + flower(82, 8);
  },
};
// string is the x of the string's middle, 80.5 at rest. arrow is the x of its tail, or null.
// The string, the arrow and the grip have fixed places: js/game.js shoots from them.
function archerArt({ garb = OLD_GARB, pose = ANCHOR, string = 80.5, arrow = null, breath = 0, loose = false }) {
  const bend = Math.max(0, 80.5 - string) / 26;
  const tip = [79.5 - 2.4 * bend, 2 + 3 * bend];
  const wind = 2 * wave(breath, 0.45);
  const lift = 1.3 * wave(breath, 0.7);
  const head = Math.round(0.7 * wave(breath));
  const { hand, elbow } = pose;
  const wrist = mix(elbow, hand, 0.8);
  return '<g transform="translate(0 6)">' + [
    garb.body(wind, lift),
    lanternArt(66, 71 + Math.round(0.6 * wave(breath, 0.2))),
    // The quiver at the hip: arrows lean back, within reach of a lowered hand
    `<g transform="translate(32 60) rotate(24)">` + spareArrow(-6, -14) + spareArrow(1, -12) + spareArrow(-3, -16) +
      shaded('M -6 -3 L 7 -3 L 5.5 24 Q 0 27 -4.5 24 Z', LEATHER[0], [['M -5 -3 L -1.5 -3 L -1.5 24 L -4 24 Z', LEATHER[1]]]) + polygon([[-7, -5], [8, -5], [8, -1], [-7, -1]], BONE[0]) + line([[-5.5, 12], [6, 12]], BONE[0], 1.4) + '</g>',
    // Bow arm
    sleeve([[65, 46], [78, 47]], SOOTY, 7) + sleeve([[79, 47], [89, 46.4]], LEATHER, 5.8) + line([[82, 44], [82, 50]], BONE[0], 1.1) + line([[86, 44], [86, 49.6]], BONE[0], 1.1),
    `<g transform="translate(0 ${head})">`,
    edranHead(wind, lift),
    '</g>',
    edranCollar(breath),
    // Bow, string, arrow and the hand on the grip
    garb.limb(1, bend) + garb.limb(-1, bend) + polygon([[90.4, 39], [96, 39], [97, 43], [97, 49], [96, 53], [90.4, 53]], STRAP) + rect(91, 40, 5, 1, LEATHER[2]) + rect(91, 51, 5, 1, LEATHER[2]),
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
function archerReleaseArt(t, garb) {
  return archerArt({ garb, string: 80.5 + 4.5 * Math.cos(t * TAU * 2) * (1 - t) ** 1.6, loose: t < 0.4, pose: poseBetween({ hand: [51, 45], elbow: [26, 40] }, ANCHOR, t) });
}
// Reload: lower the hand to the quiver, bring an arrow to the string and draw it back.
function archerDrawArt(t, garb) {
  if (t < 0.2) return archerArt({ garb, pose: poseBetween(ANCHOR, QUIVER, t / 0.2) });
  if (t < 0.5) {
    const pose = poseBetween(QUIVER, STRING, (t - 0.2) / 0.3);
    return archerArt({ garb, pose, arrow: Math.min(80, pose.hand[0] + 3) });
  }
  const pose = poseBetween(STRING, { hand: [54, 43.5], elbow: [28, 41] }, (t - 0.5) / 0.5);
  return archerArt({ garb, pose, string: pose.hand[0] + 3, arrow: pose.hand[0] + 3 });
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
function candleArt(t, [low, base, light] = AMBER) {
  const size = flameHeight(t);
  const lean = 1.8 * wave(t * 2, 0.1) + 0.8 * wave(t * 5);
  const tongue = (scale, color, stroke = 'none') => {
    const [tall, wide] = [size * scale, (3 + size * 0.13) * scale];
    return path(`M ${n(10 + lean)} ${n(WICK - tall)} Q ${n(10 + wide * 1.1 + lean * 0.5)} ${n(WICK - tall * 0.45)} ${n(10 + wide * 0.8)} ${n(WICK - tall * 0.16)} Q 10 ${n(WICK + 1.5 * scale)} ${n(10 - wide * 0.8)} ${n(WICK - tall * 0.16)} Q ${n(10 - wide * 1.1 + lean * 0.5)} ${n(WICK - tall * 0.45)} ${n(10 + lean)} ${n(WICK - tall)} Z`, color, stroke, 1);
  };
  return waxArt() + tongue(1, low, low) + tongue(0.86, base) + tongue(0.58, light) + tongue(0.3, white) + rect(10, 23, 1, 2, INK);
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
// Logs tied together, seen a little from above, with rings on the water around them.
function raftArt(t) {
  const ring = k => {
    const at = (t + k) % 1;
    return ellipse(62, 25, 50 + 11 * at, 9 + 5 * at, 'none', at < 0.6 ? POND[1] : POND[0], 1.4);
  };
  const log = (y, x) => shaded(`M ${x + 4} ${y} L ${x + 96} ${y} Q ${x + 100} ${y + 4} ${x + 96} ${y + 8} L ${x + 4} ${y + 8} Q ${x} ${y + 4} ${x + 4} ${y} Z`, TIMBER[1], [[`M ${x} ${y + 5} L ${x + 100} ${y + 5} L ${x + 100} ${y + 9} L ${x} ${y + 9} Z`, TIMBER[0]], [`M ${x} ${y} L ${x + 100} ${y} L ${x + 100} ${y + 2} L ${x} ${y + 2} Z`, TIMBER[2]]]) + ellipse(x + 95.5, y + 4, 2.4, 3.4, TIMBER[2], INK);
  const tie = x => rect(x, 7, 5, 24, INK) + rect(x + 1, 7, 3, 23, HEMP[1]) + rect(x + 1, 7, 1, 23, HEMP[2]);
  const lap = Math.round(wave(t));
  return ring(0) + ring(0.5) + log(6, 14) + log(14, 10) + log(22, 13) + tie(26) + tie(88) + line([[14, 31 + lap], [40, 32], [70, 31 - lap], [110, 32]], POND[2], 1.4);
}
function weightArt(kind) {
  const hook = line([[12, 0], [12, 8]], INK, 4) + line([[12, 0], [12, 8]], IRON[2], 1.6);
  if (kind === 'sack') {
    return hook + shaded('M 8 7 L 16 7 L 15 11 Q 23 15 22 27 Q 21 33 12 33 Q 3 33 2 27 Q 1 15 9 11 Z', HEMP[1], [['M 14 12 Q 21 20 16 34 L 26 34 L 26 10 Z', HEMP[0]], ['M 8 13 Q 3 18 4.5 26 L 7 26 Q 6 19 10 13 Z', HEMP[2]]]) + rect(8, 10, 8, 2, STRAP);
  }
  const tones = kind === 'iron' ? IRON : GRANITE;
  return hook + shaded('M 5 8 L 19 8 L 22.5 13 L 22.5 32.5 L 1.5 32.5 L 1.5 13 Z', tones[1], [['M 17 6 L 24 6 L 24 34 L 0 34 L 0 28 L 17 28 Z', tones[0]], ['M 5 8 L 17 8 L 15 11 L 5 13 L 5 26 L 2 26 L 2 13 Z', tones[2]]]) + rect(1, 19, 22, 3, INK) + rect(2, 20, 20, 1, kind === 'iron' ? GRANITE[2] : IRON[1]);
}
// Flames shared by everything made of wax: a tongue of fire from its root, bottom center.
function flameTongue(x, y, tall, t, [low, base, light] = AMBER) {
  const lean = 1.2 * wave(t * 2, 0.1) + 0.6 * wave(t * 5);
  const size = tall * (1 + 0.09 * wave(t * 3, 0.3));
  const part = (scale, color) => {
    const [high, wide] = [size * scale, size * 0.3 * scale];
    return path(`M ${n(x + lean)} ${n(y - high)} Q ${n(x + wide * 1.2 + lean * 0.5)} ${n(y - high * 0.45)} ${n(x + wide * 0.85)} ${n(y - high * 0.16)} Q ${n(x)} ${n(y + scale)} ${n(x - wide * 0.85)} ${n(y - high * 0.16)} Q ${n(x - wide * 1.2 + lean * 0.5)} ${n(y - high * 0.45)} ${n(x + lean)} ${n(y - high)} Z`, color, scale === 1 ? color : 'none');
  };
  return part(1, low) + part(0.82, base) + part(0.54, light) + part(0.28, white);
}
// A figure of wax that loses its fire: it sinks, spreads and turns to drops, with a thread of smoke.
function meltArt(t, { w, h, x = w / 2, art }) {
  const down = ease(Math.min(1, t * 1.25));
  const tall = 1 - 0.82 * down;
  const wide = 1 + 0.18 * down;
  const drip = Array.from({ length: 5 }, (_, i) => ellipse(x + (i - 2) * w * 0.14 * wide, h - 3, 3 + 2 * down, 2.2, WAX[i % 2 ? 0 : 1], INK)).join('');
  const smoke = Array.from({ length: 9 }, (_, i) => [x + wave(t, i / 7) * (0.5 + i * 0.3), h * (1 - tall) - 2 - i * 2.4 + 6]);
  const body = '<g transform="translate(' + n(x) + ' ' + h + ') scale(' + n(wide) + ' ' + n(tall) + ') translate(' + n(-x) + ' ' + -h + ')">' + art + '</g>';
  return (t < 0.75 ? body : '') + (t > 0.2 ? drip : '') + (t < 0.15 ? flash(t, { x, y: 12, reach: 12 }, AMBER[1], AMBER[2]) : t < 0.85 ? line(smoke, SPIRIT[t < 0.5 ? 1 : 0], 1.4) : '');
}
// Tallow running down: short light and dark strokes.
function runs(list) {
  return list.map(([x, y, size, tone]) => rect(x, y, 2, size, WAX[tone]) + rect(x, y + size, 1, 1, WAX[tone])).join('');
}

// Level 2. Half a figure at the window, turned to the left: a bald head of wax, half melted, with a wick in it.
function servantArt(t, lit = true) {
  const nod = Math.round(0.7 * wave(t));
  return shaded('M 1.5 36 L 2 27 Q 4 21.5 10 21 L 19 21 Q 25.5 22 26.5 29 L 27 36 Z', WAX[0], [['M 2 36 L 3 27 Q 5 22.5 10 22 L 13 22 L 11 36 Z', WAX[1]], ['M 17 21 L 28 24 L 28 36 L 21 36 Z', SHROUD[1]]]) +
    '<g transform="translate(0 ' + nod + ')">' + (lit ? flameTongue(14, 8, 8, t) : '') + rect(14, 7, 1, 3, INK) +
    shaded('M 7 14 Q 7 8.5 14 8.5 Q 21 8.5 21.5 14.5 L 21 20 Q 20.5 24 17 24.5 L 11 24.5 Q 8.5 23.5 8 20 L 6 18.5 Z', WAX[1], [['M 17 8 L 23 8 L 23 26 L 15 26 L 18 18 Z', WAX[0]], ['M 8 13 Q 9 9.5 13 9.8 L 12 13 L 9 15 Z', WAX[2]]]) +
    rect(8, 14, 3, 3, INK) + rect(14, 14, 3, 4, INK) + rect(9, 15, 1, 1, AMBER[2]) + rect(15, 15, 1, 2, AMBER[2]) + rect(9, 20, 6, 2, INK) + rect(10, 21, 2, 1, WAX[0]) + runs([[17, 17, 5, 0], [12, 10, 2, 2], [19, 13, 3, 0]]) + '</g>' + runs([[7, 25, 5, 2], [15, 24, 6, 0]]);
}
// Someone who cannot sleep: nightcap, long hair and a small lamp held up. No flame on the head, blue clothes.
function villagerArt(t, scared = false) {
  const nod = scared ? 0 : Math.round(0.6 * wave(t, 0.4));
  return shaded('M 1.5 36 L 2.5 28 Q 4 23 9 22.5 L 19 22.5 Q 25 24 26 30 L 26.5 36 Z', GOWN[1], [['M 18 22 L 28 24 L 28 36 L 20 36 Z', GOWN[0]], ['M 3 34 L 4 28 Q 6 24 10 23.5 L 8 34 Z', GOWN[2]]]) +
    '<g transform="translate(0 ' + nod + ')">' + shaded('M 6 13 Q 8 3 17 4 Q 25 6 25.5 17 L 25 21 L 22.5 21 Q 23 14 20 11.5 L 7 14.5 Z', GOWN[1], [['M 16 3 L 27 5 L 27 22 L 21 22 L 19 10 Z', GOWN[0]], ['M 8 11 Q 10 6 15 5.5 L 15 8 L 9 12.5 Z', GOWN[2]]]) + ellipse(24, 21, 2, 2, GOWN[2], INK) +
    shaded('M 8 13.5 L 20 11.5 L 21 19 Q 20 24.5 15 24.5 Q 9 24 8 19.5 L 6.5 18.5 Z', SKIN[1], [['M 16 11 L 22 11 L 22 25 L 15 25 L 18 19 Z', SKIN[0]], ['M 8.6 15 L 12 14 L 11 18 L 9 18 Z', SKIN[2]]]) +
    (scared ? rect(9, 15, 3, 4, white) + rect(14, 15, 3, 4, white) + rect(10, 16, 1, 2, INK) + rect(15, 16, 1, 2, INK) + rect(10, 21, 4, 3, INK) : rect(9, 16, 2, 2, INK) + rect(14, 16, 2, 2, INK) + rect(10, 21, 4, 1, INK)) + '</g>';
}
// The villager ducks under the sill.
function villagerPopArt(t) {
  return '<g transform="translate(0 ' + n(t < 0.3 ? -2 : 34 * ease((t - 0.3) / 0.75)) + ')">' + villagerArt(0, true) + '</g>';
}

// Level 3. A kneeling-robed angel of wax with its hands before its face; awake, it lifts the head, burns and reaches out.
function statueArt(t, awake, lit = awake) {
  const [dark, base, light] = awake ? WAX : COLD;
  const step = awake ? 1.6 * wave(t) : 0;
  const reach = awake ? 1.2 * wave(t, 0.3) : 0;
  const robe = 'M 13 27 L 25 27 Q 30 38 ' + n(31 + step) + ' 52 L ' + n(33 + step) + ' 61.4 L ' + n(3 - step) + ' 61.4 L ' + n(6 - step) + ' 51 Q 9 38 11 31 Z';
  const wing = shaded('M 24 27 Q 28 17 34.5 14 Q 35.5 28 32 40 L 28 45 L 29 38 L 25.5 40 Z', base, [['M 29 14 L 36 12 L 36 46 L 27 46 L 31 30 Z', dark], ['M 26 26 Q 29 19 33 16.4 L 32.6 19 Q 29 22 27.4 29 Z', light]]) + line([[27, 34], [33, 27]], dark, 1) + line([[27.6, 39], [32.6, 34]], dark, 1);
  const arm = awake ? sleeve([[14, 31], [8, 33 + reach], [1.8, 28 + reach]], [dark, base, light], 4) : sleeve([[14, 31], [8, 31], [10, 22]], [dark, base, light], 4);
  return wing + shaded(robe, base, [['M 22 26 L 36 26 L 36 62 L 22 62 L 25 46 Z', dark], ['M 13 30 L 16 30 L 12 48 L 9 60 L 6 60 L 9 46 Z', light]]) +
    line([[18, 36], [16, 48], [15, 60]], dark, 1.4) + line([[23, 38], [23.5, 50], [25, 60]], INK, 0.8) +
    (lit ? flameTongue(17, 13, 12, t) : '') +
    shaded(oval(17, 19, 6.6, 7.6), base, [['M 18 10 L 26 10 L 26 28 L 17 28 L 21 20 Z', dark], [oval(14.4, 15.6, 3, 2.6), light]]) +
    (awake ? rect(11, 18, 3, 3, INK) + rect(16, 18, 3, 3, INK) + rect(12, 19, 1, 1, AMBER[2]) + rect(17, 19, 1, 1, AMBER[2]) + rect(12, 23, 5, 2, INK) : line([[11.5, 19], [14, 20]], INK, 1) + line([[16.4, 20], [19, 19]], INK, 1)) +
    arm + (awake ? [[8, 40, 8, 2], [21, 33, 7, 0], [27, 50, 7, 0], [13, 52, 5, 2]].map(run => runs([run])).join('') : '');
}
// Molten wax thrown to both sides along the ground.
function waxSplashArt(t) {
  const far = 1 - (1 - t) ** 2;
  return Array.from({ length: 18 }, (_, i) => {
    const side = i % 2 ? 1 : -1;
    const reach = (12 + (i * 37 % 60)) * far;
    const y = 52 - Math.sin(Math.min(1, t * 1.15) * Math.PI) * (12 + i * 13 % 30);
    const size = (3.4 - i % 3) * (1 - 0.55 * t);
    return ellipse(75 + side * reach, y, size + 1, size, WAX[1 + i % 2], t < 0.6 ? INK : 'none');
  }).join('') + (t < 0.9 ? ellipse(75, 57, 10 + 58 * far, 2.4 * (1 - 0.6 * t), WAX[1], INK) : '') + rect(74, 57, 2, 2, WAX[2]);
}

// Level 4. The ring that something leaves on still water.
function rippleArt(t) {
  const ring = k => {
    const at = (t + k) % 1;
    return ellipse(22, 5, 7 + 14 * at, 1.4 + 2.6 * at, 'none', at < 0.6 ? POND[2] : POND[1], 1.2);
  };
  return ring(0) + ring(0.5);
}

// Level 5. A great bone with a joint at each end, tied to its chain.
function boneArt() {
  const end = y => shaded(oval(6.6, y, 5.6, 5.4) + oval(15.4, y, 5.6, 5.4), BONE[1], [[oval(13, y + 3, 11, 3.4), BONE[0]], [oval(5.4, y - 1.6, 2.6, 2.2), BONE[2]]]);
  return end(6.4) + end(69.6) + shaded('M 6.5 9 Q 9.5 20 8 38 Q 7 56 6 67 L 16 67 Q 14 56 14.6 38 Q 15 20 15.5 9 Z', BONE[1], [['M 12 8 L 18 8 L 18 68 L 11.4 68 L 12 38 Z', BONE[0]], ['M 7.4 10 L 9.4 10 L 9.8 38 L 8 64 L 7 64 L 8.6 38 Z', BONE[2]]]) +
    rect(5, 34, 12, 7, INK) + rect(6, 35, 10, 2, IRON[2]) + rect(6, 38, 10, 2, IRON[1]) + line([[12, 48], [10.6, 54], [12, 58]], BONE[0], 1);
}
// A soul with its wrists in a shackle over its head.
function prisonerArt(t, open = 0) {
  const tail = i => 2.4 * wave(t, -i / 6);
  const cuff = (dx, turn) => '<g transform="translate(' + n(dx) + ' ' + n(8 * open * open) + ') rotate(' + n(turn * open) + ' 14 7)">' + rect(6, 5, 16, 5, INK) + rect(7, 6, 14, 1, IRON[2]) + rect(7, 7, 14, 2, IRON[1]) + '</g>';
  const body = shaded('M 14 11 Q 20 11.4 20 17.4 Q 20 21 18.6 22.6 Q 22.4 24 22 29 Q 21.4 33 ' + n(19 + tail(1)) + ' 35 Q ' + n(16 + tail(2)) + ' 40 ' + n(15 + tail(3)) + ' 45 Q ' + n(10 + tail(2)) + ' 40 ' + n(9 + tail(1)) + ' 34 Q 6 32 6 28.6 Q 5.8 24 9.4 22.6 Q 8 21 8 17.4 Q 8 11.4 14 11 Z', SPIRIT[1], [['M 17 10 L 26 10 L 26 46 L 15 46 L 18 26 Z', SPIRIT[0]], [oval(12, 16, 3, 3.4), SPIRIT[2]]], 1, INK) +
    rect(10, 16, 3, 1, INK) + rect(15, 16, 3, 1, INK) + rect(12, 19, 3, 2, INK);
  const arms = open ? '' : line([[7.4, 26], [3.6, 17], [9, 8]], INK, 4) + line([[7.4, 26], [3.6, 17], [9, 8]], SPIRIT[2], 2) + line([[20.6, 26], [24.4, 17], [19, 8]], INK, 4) + line([[20.6, 26], [24.4, 17], [19, 8]], SPIRIT[0], 2);
  return (open ? '' : body) + arms + rect(12, 0, 4, 5, INK) + rect(13, 0, 2, 4, IRON[1]) + (open ? cuff(-5 * open, -70) + cuff(5 * open, 80) + flash(open, { x: 14, y: 10, reach: 12 }, SPIRIT[1], white) : cuff(0, 0));
}

// Level 6. A wax wolf at full stretch, running left. A line of fire burns along its back.
function wolfLeg([x, y], swing, front, tones) {
  const knee = [x + swing * 5 + (front ? -1 : 2), y + 7];
  const foot = [knee[0] + swing * 6 + (front ? -1 : -2), y + 13.5 - Math.max(0, swing) * 2];
  return line([[x, y], knee, foot, [foot[0] - 2.4, foot[1]]], INK, 5) + line([[x, y], knee], tones[1], 3.4) + line([knee, foot, [foot[0] - 2, foot[1]]], tones[0], 2.4);
}
function wolfArt(t, lit = true) {
  const s = wave(t);
  const rise = Math.round(0.9 * wave(t * 2, 0.2));
  const far = [SHROUD[1], WAX[0], WAX[1]];
  return '<g transform="translate(0 ' + rise + ')">' + wolfLeg([20, 21], -s, true, far) + wolfLeg([44, 21], s, false, far) +
    (lit ? [[27, 8, 0], [33, 9, 0.3], [39, 9, 0.6], [45, 11, 0.8]].map(([x, tall, k]) => flameTongue(x, 14, tall, (t + k) % 1)).join('') : '') +
    line([[50, 17], [56, 14 + s], [60.5, 16 + 2 * s]], INK, 5) + line([[50, 17], [56, 14 + s], [60, 16 + 2 * s]], WAX[0], 3) +
    shaded('M 16 14 Q 24 10.5 34 13 Q 46 11 52 17 Q 53 23 47 25.5 L 40 23 Q 32 26 26 27 Q 18 27 15 21 Z', WAX[1], [['M 14 21 Q 30 24 54 17 L 54 28 L 14 28 Z', WAX[0]], ['M 18 14.6 Q 25 12 33 14.6 L 32 16.4 Q 25 14.6 19 17 Z', WAX[2]]]) +
    wolfLeg([19, 22], s, true, WAX) + wolfLeg([46, 22], -s, false, WAX) +
    shaded('M 19 21 L 12 23 L 8.5 21.4 L 1.5 21 L 1 18 L 8 13.6 L 11 10.4 L 11.4 5 L 14.6 9 L 17.6 5.6 L 18.6 11 L 22 15 Z', WAX[1], [['M 1 19.4 L 12 19 L 20 15 L 23 24 L 1 24 Z', WAX[0]], ['M 8 14.6 L 12 11 L 14 11.6 L 9.6 15.6 Z', WAX[2]]]) +
    polygon([[2.5, 21], [4, 24], [5.4, 21]], BONE[2], 'none') + polygon([[6.4, 21.4], [7.6, 23.6], [8.6, 21.6]], BONE[2], 'none') + rect(0, 17, 2, 2, INK) + wolfEyes() + runs([[25, 21, 5, 0], [36, 20, 5, 0], [30, 14, 4, 2]]) + '</g>';
}
function wolfEyes() {
  return rect(9, 14, 4, 2, AMBER[1]) + rect(10, 14, 2, 1, AMBER[2]) + rect(15, 13, 2, 2, AMBER[1]);
}
// Alone in the dark they are all there is to aim at, so they burn larger than on the wolf.
function wolfEyesArt(t) {
  return '<g transform="translate(0 ' + Math.round(0.9 * wave(t * 2, 0.2)) + ')">' +
    rect(8, 11, 5, 7, AMBER[0]) + rect(7, 12, 7, 5, AMBER[0]) + rect(8, 12, 5, 5, AMBER[1]) + rect(9, 13, 3, 3, AMBER[2]) +
    rect(15, 11, 4, 6, AMBER[0]) + rect(15, 12, 3, 4, AMBER[1]) + rect(16, 13, 2, 2, AMBER[2]) + '</g>';
}

// Level 7. Empty armor on a barded horse, charging left. The fire inside shows through the visor.
function horseLeg([x, y], swing, front) {
  const knee = [x + swing * 6 - (front ? 2 : -1), y + 9];
  const hoof = [knee[0] + swing * 6 + (front ? 0 : -3), y + 19 - Math.max(0, swing) * 3];
  return line([[x, y], knee, hoof], INK, 6.4) + line([[x, y], knee], SOOTY[1], 4.4) + line([knee, hoof], SOOTY[0], 3.2) + line([hoof, [hoof[0] - 2.6, hoof[1] + 0.6]], INK, 4.4);
}
function knightArt(t) {
  const s = wave(t);
  const rise = Math.round(1.2 * wave(t, 0.3));
  const [cold, drape, trim] = [IRON, TABARD, BONE];
  return '<g transform="translate(0 ' + rise + ')">' + horseLeg([25, 49], -s, true) + horseLeg([60, 49], s, false) +
    line([[66, 40], [72, 43], [75 + s, 52]], INK, 5) + line([[66, 40], [72, 43], [75 + s, 51]], SOOTY[1], 3) +
    shaded('M 20 38 Q 34 32 52 35 Q 66 33 69 41 Q 70 48 65 51 L 60 60 L 52 53 L 44 60 L 37 53 L 29 59 L 22 50 Z', drape[1], [['M 20 47 Q 44 52 70 42 L 70 62 L 20 62 Z', drape[0]], ['M 23 39 Q 35 34.5 50 37 L 49 39 Q 36 37 25 42 Z', drape[2]]]) +
    line([[23, 49], [29, 56], [37, 50.5], [44, 57], [52, 50.5], [60, 57], [66, 48]], trim[1], 1.3) +
    // Neck and head of the horse, under a chamfron
    shaded('M 32 46 L 20 47 L 16.5 38 L 9 41.5 L 4 40.4 L 2 36.6 L 10 29 L 14 23 L 16 17.6 L 18.6 22.6 Q 28 25 35 37 Z', SOOTY[1], [['M 20 47 L 17 37 L 24 32 L 36 38 L 34 48 Z', SOOTY[0]]]) +
    shaded('M 15.5 22.5 L 19 24.5 L 13 33.4 L 6.4 37.6 L 3 36 L 10 29.4 Z', cold[1], [['M 12 32 L 19 24 L 19 34 L 6 39 Z', cold[0]], ['M 5 35.6 L 11 30 L 15 24 L 16 25 L 12 31 L 6.4 36.4 Z', cold[2]]]) + rect(13, 28, 2, 2, AMBER[2]) +
    line([[19, 21], [25, 25], [31, 32]], INK, 4) + line([[19.6, 21.6], [25, 25.4], [30.6, 32]], AMBER[0], 2) +
    // Lance
    line([[1, 21.5], [62, 31]], INK, 4) + line([[2, 21.6], [62, 31]], TIMBER[2], 2) + polygon([[0, 21], [8, 20.4], [7.4, 24.4]], cold[2]) +
    // Rider
    shaded('M 34 34 L 46 34 L 45 46 L 40 53 L 34 53 L 36 45 Z', cold[0], [['M 35 35 L 40 35 L 39 45 L 36.6 51 L 35 51 L 37 45 Z', cold[1]]]) +
    shaded('M 33 18 L 47 18 L 49 26 L 46 36 L 34 36 L 31 26 Z', cold[1], [['M 42 17 L 51 17 L 50 37 L 41 37 Z', cold[0]], ['M 34 19 L 38 19 L 36 30 L 33 27 Z', cold[2]]]) + rect(38, 22, 1, 12, INK) +
    ball(47, 21, 5, 4.6, cold) + sleeve([[46, 24], [44, 30], [37, 28]], cold, 4) +
    flameTongue(42, 6, 7, t) +
    shaded('M 32.6 9 Q 33 3.6 40 3.4 Q 47 3.6 47.5 10 L 47 18 L 36 18 L 31 14 Z', cold[1], [['M 42 3 L 49 3 L 49 19 L 40 19 Z', cold[0]], ['M 34 8 Q 35 5 39 4.8 L 38 8 L 35 10 Z', cold[2]]]) + rect(32, 10, 9, 3, INK) + rect(33, 11, 7, 1, AMBER[1]) + rect(35, 11, 2, 1, AMBER[2]) + rect(35, 15, 1, 1, INK) + rect(37, 15, 1, 1, INK) + rect(39, 15, 1, 1, INK) + '</g>';
}
// The fire leaves the armor and nothing is left to hold it.
function knightPopArt(t) {
  const pieces = [[40, 10, 7, IRON], [40, 26, 8, IRON], [47, 24, 5, IRON], [38, 44, 6, IRON], [26, 42, 8, TABARD], [44, 46, 9, TABARD], [60, 44, 8, TABARD], [14, 30, 7, IRON], [9, 36, 5, SOOTY], [28, 56, 5, SOOTY], [60, 58, 5, SOOTY]];
  return pieces.map(([x, y, r, tones], i) => {
    const size = r * (1 - 0.75 * t);
    const [px, py] = [Math.max(8, Math.min(70, x + (x - 40) * 0.5 * t)), Math.min(68, y - 8 * t + 46 * t * t)];
    return size > 1.4 ? '<g transform="rotate(' + n(120 * t * (i % 2 ? 1 : -1)) + ' ' + n(px) + ' ' + n(py) + ')">' + shaded(closed([[px - size, py - size * 0.7], [px + size * 0.8, py - size], [px + size, py + size * 0.6], [px - size * 0.6, py + size]]), tones[1], [[closed([[px, py], [px + size, py - size], [px + size, py + size], [px - size, py + size]]), tones[0]]]) + '</g>' : '';
  }).join('') + (t < 0.5 ? flameTongue(40, 22 - 20 * t, 18 * (1 - t * 1.6), t) : '') + rect(39, 40, 2, 2, SPIRIT[1]) + flash(t, { x: 40, y: 20, reach: 18 }, AMBER[1], AMBER[2]);
}
function shieldArt() {
  return shaded('M 2 2 L 10 0.8 L 18 2 L 18.6 13 Q 17 22 10 27 Q 3 22 1.4 13 Z', TABARD[1], [['M 10 0 L 20 0 L 20 28 L 10 28 Z', TABARD[0]], ['M 3 3 L 6 2.4 L 5 16 L 3 13 Z', TABARD[2]]], 1.6) +
    path('M 4.6 9 L 6.6 11 L 8 7.4 L 10 10.6 L 12 7.4 L 13.4 11 L 15.4 9 L 14.4 15 L 5.6 15 Z', BONE[2], INK, 0.9) + rect(6, 17, 8, 1, BONE[1]) + rect(9, 19, 2, 4, BONE[1]);
}

// Level 8. A moth seen from above, flying left, with eyes on its wings and a coal for a body.
function mothArt(t, w, h) {
  const open = 0.35 + 0.65 * Math.abs(Math.cos(t * Math.PI));
  const [dark, base, light] = DUST;
  const wing = side => '<g transform="translate(28 22) scale(1 ' + n(side * open) + ') translate(-28 -22)">' +
    shaded('M 26 21 Q 34 12 46 9.6 Q 52 9 54.6 12 Q 52 18 44 21 Z', dark, [['M 30 20 Q 38 14 50 12 L 46 17 Z', base]]) +
    shaded('M 22 21 Q 13 14 11 5 Q 12 1 18 1.4 Q 32 3 41 10 L 42 13.4 L 38 14.6 Q 33 20 29 21.4 Z', base, [['M 27 21 L 36 8 L 44 11 L 38 16 Z', dark], ['M 13 4 Q 22 2.4 32 7 L 30 9 Q 21 5.4 14 8 Z', light]]) +
    ellipse(24, 10.4, 4.4, 4.2, INK) + ellipse(24, 10.4, 3, 2.8, AMBER[1]) + ellipse(24, 10.4, 1.3, 1.4, INK) + line([[34, 9], [31, 18]], dark, 1.2) + '</g>';
  return '<g transform="scale(' + n(w / 56) + ' ' + n(h / 44) + ')">' + wing(1) + wing(-1) +
    line([[13, 20], [7, 15], [1.6, 13]], INK, 1.8) + line([[13, 24], [7, 29], [1.6, 31]], INK, 1.8) + line([[12, 20], [7, 15.4], [3, 13.8]], light, 0.8) + line([[12, 24], [7, 28.6], [3, 30.2]], light, 0.8) +
    shaded(oval(28, 22, 13, 4.4), SHROUD[1], [[oval(27, 21, 11, 2.6), DUST[0]]]) + [24, 29, 34].map(x => rect(x, 20, 2, 4, AMBER[x === 29 ? 2 : 1])).join('') +
    ball(14.6, 22, 5, 4.6, DUST) + rect(11, 19, 2, 2, AMBER[2]) + rect(11, 23, 2, 2, AMBER[2]) + '</g>';
}
function mothPopArt(t, w, h) {
  const [x, y] = [w / 2, h / 2];
  return splash(t, { x, y, count: 12, from: 3, to: w * 0.42, size: w * 0.075, fall: 3 }, DUST) + splash(t, { x, y, count: 7, from: 1, to: w * 0.28, size: w * 0.04, fall: -5, turn: 0.4 }, AMBER, 'none') + flash(t, { x, y, reach: h * 0.44 }, AMBER[1], AMBER[2]);
}

// Level 9. An iron furnace with a pot of tallow on top. The hatch faces the archer; behind it is the fire.
function vatArt(t, open, dead = 0) {
  const boil = [0, 0.3, 0.6, 0.85].map((k, i) => {
    const at = (t + k) % 1;
    return dead ? '' : ellipse(15 + i * 9, 9 - 4 * at, 2.6 * (1 - at) + 0.8, 2.4 * (1 - at) + 0.8, WAX[2], INK, 0.8);
  }).join('');
  const smoke = Array.from({ length: 6 }, (_, i) => [9 + wave(t, i / 5) * (0.6 + 0.4 * i), 32 - i * 4]);
  return boil + shaded('M 4 8 L 52 8 L 50 20 Q 47 25 42 25 L 14 25 Q 9 25 6 20 Z', IRON[0], [['M 5 9 L 20 9 L 18 24 L 12 24 L 7 19 Z', IRON[1]], ['M 6 11 L 9 11 L 10 20 L 8 19 Z', IRON[2]]]) +
    rect(2, 6, 52, 4, INK) + rect(3, 7, 50, 2, WAX[1]) + rect(5, 7, 14, 1, WAX[2]) + [[8, 6], [23, 9], [37, 5], [47, 8]].map(([x, size]) => rect(x, 9, 3, size, INK) + rect(x, 9, 2, size - 1, WAX[1])).join('') +
    shaded('M 5 25.5 L 51 25.5 L 53 50 L 3 50 Z', IRON[1], [['M 36 25 L 54 25 L 54 51 L 34 51 Z', IRON[0]], ['M 5 26 L 30 26 L 30 28 L 5 28 Z', IRON[2]]]) +
    rect(5, 50, 8, 5.6, INK) + rect(43, 50, 8, 5.6, INK) + rect(6, 50, 5, 4, IRON[0]) + rect(44, 50, 5, 4, IRON[0]) + [30, 38, 46].map(x => rect(x, 30, 2, 2, INK) + rect(x, 44, 2, 2, INK)).join('') +
    // The hatch
    rect(2, 27, 23, 19, INK) + (open
      ? rect(3, 28, 21, 17, dead ? SOOTY[0] : FIRE[1]) + (dead ? rect(6, 42, 14, 2, SOOTY[2]) + (dead < 0.9 ? line(smoke, SPIRIT[0], 1.8) : '') : [[7, 13, 0], [13, 16, 0.35], [19, 12, 0.7]].map(([x, tall, k]) => flameTongue(x, 45, tall, (t + k) % 1, [FIRE[2], FIRE[3], FIRE[4]])).join('')) + rect(2, 45, 23, 2, INK) + polygon([[25, 27], [30, 29.6], [30, 48.4], [25, 46]], IRON[0])
      : rect(3, 28, 21, 17, IRON[0]) + rect(4, 29, 19, 15, IRON[1]) + rect(4, 29, 19, 1, IRON[2]) + [33, 37, 41].map(y => rect(7, y, 12, 1, wave(t, y / 9) > 0 ? FIRE[3] : FIRE[2]) + rect(7, y + 1, 12, 1, INK)).join('') + rect(20, 34, 2, 5, INK));
}
function globArt(t) {
  const size = 5.6 + 0.6 * wave(t);
  return ball(8, 8, size, 11.4 - size, WAX) + rect(5, 5, 2, 1, white) + [0, 1, 2].map(i => rect(Math.round(8 + 6.4 * Math.cos((t + i / 3) * TAU)), Math.round(8 + 6.4 * Math.sin((t + i / 3) * TAU)), 2, 2, i ? WAX[1] : WAX[2])).join('');
}

// Level 10. A bent, veiled figure of gray wax that carries its own flame before its chest.
function penitentArt(t, lit = true) {
  const s = wave(t);
  const rise = Math.abs(s) > 0.7 ? 1 : 0;
  return ellipse(12 - 4 * s, 59.4, 4.4, 2, WAX[0], INK) + ellipse(20 + 4 * s, 59.4, 4.4, 2, WAX[1], INK) + '<g transform="translate(0 ' + rise + ')">' +
    shaded('M 13 15 Q 22 10 27.5 19 Q 32 31 32.4 44 L ' + n(34 + s) + ' 57 L 27 55 L 22 58 L 16 55 L ' + n(9 - s) + ' 58 Q 11 40 9.6 28 Z', SHROUD[1], [['M 22 14 L 36 20 L 36 60 L 24 60 L 25 38 Z', SHROUD[0]], ['M 12 22 L 15 19 L 15.6 36 L 13 54 L 11 54 L 12.6 36 Z', SHROUD[2]]]) + line([[21, 30], [20, 42], [21, 54]], SHROUD[0], 1.4) + line([[27, 34], [28, 53]], INK, 0.8) +
    // Veil over the bowed head
    shaded('M 6 15 Q 6 5 15 3.4 Q 25 3.6 27 14 L 28 25 L 22 22.6 L 17 26 L 12.6 22 L 7 24 Z', SHROUD[2], [['M 17 3 L 29 6 L 29 27 L 19 27 L 21 15 Z', SHROUD[1]]]) + rect(9, 13, 2, 3, INK) + rect(14, 13, 2, 3, INK) + line([[8, 19], [15, 19.6]], SHROUD[1], 1) +
    sleeve([[20, 29], [13, 34], [7.4, 32]], SHROUD, 4.4) + shaded('M 3.5 29 L 9.5 29 L 9 38 L 4 38 Z', WAX[1], [['M 7 28 L 10 28 L 10 39 L 7 39 Z', WAX[0]]]) + (lit ? flameTongue(6.5, 28.6, 11, t) : '') + '</g>';
}
// The ringer: a bigger figure, crowned with fire by the game, under a yoke with a bronze bell.
function ringerArt(t) {
  const swing = 24 * wave(t * 2) * (1 - t);
  return shaded('M 16 14 L 34 14 Q 40 34 42 64.6 L 8 64.6 Q 11 34 16 14 Z', TABARD[0], [['M 30 13 L 44 13 L 44 66 L 28 66 L 31 40 Z', SHROUD[0]], ['M 17 18 L 20 18 L 15 62 L 11 62 Z', TABARD[1]]]) + line([[25, 26], [24, 62]], INK, 0.9) + runs([[18, 20, 12, 0], [30, 18, 16, 0], [23, 17, 7, 1]]) +
    shaded('M 15 8 Q 15 1 24 1 Q 33 1 33.4 9 L 33 16 Q 31 20.6 26 20.6 L 21 20.6 Q 16.6 20 16 15 Z', WAX[1], [['M 27 0 L 35 0 L 35 21 L 25 21 L 28 10 Z', WAX[0]], ['M 16.6 8 Q 17 3 23 2.6 L 21 7 L 18 10 Z', WAX[2]]]) + rect(17, 8, 4, 4, INK) + rect(24, 8, 4, 4, INK) + rect(18, 9, 1, 2, AMBER[2]) + rect(25, 9, 1, 2, AMBER[2]) + rect(18, 15, 8, 2, INK) +
    line([[0.8, 24], [28, 24]], INK, 5) + line([[1.4, 24], [27.6, 24]], TIMBER[1], 3) + sleeve([[33, 23], [27, 31], [18, 25]], WAX, 5) +
    '<g transform="rotate(' + n(swing) + ' 8 25)">' + rect(7, 25, 2, 4, INK) + ellipse(8, 45, 2.2, 2.6, IRON[1], INK) + shaded('M 5 29 L 11 29 Q 13.4 32 13.4 38 L 16 43.6 L 0.6 43.6 L 2.6 38 Q 2.6 32 5 29 Z', BRONZE[1], [['M 9 28 L 17 28 L 17 45 L 9.6 45 Z', BRONZE[0]], ['M 5.4 30.4 L 7 30.4 L 5.4 41 L 3.6 41 L 4.4 35 Z', BRONZE[2]]]) + '</g>';
}

// Level 11. A stone wedge with an iron face; its slope says where the arrow goes.
function wedgeArt(down) {
  return '<g transform="translate(0 ' + (down ? 34 : 0) + ') scale(1 ' + (down ? -1 : 1) + ')">' + shaded('M 1.5 32.5 L 28.5 32.5 L 28.5 3 Z', STONE[1], [['M 16 34 L 30 34 L 30 0 L 22 10 Z', STONE[0]]]) + line([[2, 31], [28, 2.6]], INK, 5) + line([[2.6, 30.4], [27.4, 3.2]], BRONZE[1], 3) + line([[4, 28], [26, 4]], BRONZE[2], 1) + rect(20, 25, 4, 4, INK) + rect(21, 26, 2, 2, BRONZE[1]) + '</g>';
}
// The slab, on the left, faces the archer; the back of the niche is dark.
function nicheArt(broken) {
  const frame = shaded('M 5.5 0.8 L 41.2 0.8 L 41.2 43.2 L 5.5 43.2 Z', STONE[1], [['M 5 0 L 42 0 L 42 4 L 5 4 Z', STONE[2]], ['M 38 4 L 42 4 L 42 44 L 5 44 L 5 40 L 38 40 Z', STONE[0]]]) + rect(8, 4, 30, 36, INK) + rect(9, 5, 28, 34, SOOTY[0]);
  const slab = y => rect(0, y, 8, 44 - y, INK) + rect(1, y + 1, 6, 42 - y, STONE[1]) + rect(1, y + 1, 2, 42 - y, STONE[2]);
  if (broken) return frame + slab(30) + rect(12, 35, 6, 4, STONE[1]) + rect(21, 36, 4, 3, STONE[0]) + rect(28, 34, 7, 5, STONE[1]);
  return frame + slab(0) + [6, 11, 16, 21, 26].map((y, i) => rect(3, y, 3 - i % 2, 2, STONE[0])).join('') + rect(2, 34, 4, 1, MOSS[2]) + rect(2, 35, 5, 2, MOSS[1]);
}

// Level 12. Oswin, turned to the left: a skeleton under the tallow of his candles. Old bone is gray and wax is pale, so
// the skull reads from afar. The game sets the candles on his crown. What an arrow meets, crown, head and robe, is as wide
// as it was when he was all wax.
function kingArt(t) {
  const breath = 1.4 * wave(t);
  const jaw = 2 + 2 * wave(t, 0.4);
  const drop = i => Math.round(((t + i * 0.37) % 1) * 22);
  const stub = (x, y) => shaded('M ' + (x - 6) + ' ' + y + ' L ' + (x + 6) + ' ' + y + ' L ' + (x + 7) + ' 62 L ' + (x - 7) + ' 62 Z', WAX[1], [['M ' + (x + 1) + ' 0 L ' + (x + 9) + ' 0 L ' + (x + 9) + ' 64 L ' + (x + 1) + ' 64 Z', WAX[0]], ['M ' + (x - 5) + ' ' + (y + 1) + ' L ' + (x - 3) + ' ' + (y + 1) + ' L ' + (x - 3) + ' 60 L ' + (x - 5) + ' 60 Z', WAX[2]]]);
  const crown = [[24, 47], [41, 36], [58, 29], [75, 25], [92, 29], [109, 36], [126, 47]].map(([x, y]) => stub(x, y)).join('');
  const rib = (list, tone, width = 3) => line(list, INK, width + 2) + line(list, tone, width);
  const ribs = [0, 1, 2, 3, 4, 5].map(i => {
    const [y, wide] = [156 + i * 11, 21 - Math.abs(i - 2) * 1.6];
    return rib([[80, y + 1], [80 + wide * 0.7, y - 3], [80 + wide, y + 4], [80 + wide * 0.8, y + 9]], OLD_BONE[0]) + rib([[74, y + 1], [74 - wide * 0.7, y - 3], [74 - wide, y + 4], [74 - wide * 0.8, y + 9]], OLD_BONE[1]) + line([[72, y - 0.4], [74 - wide * 0.7, y - 4]], OLD_BONE[2], 1);
  }).join('');
  return crown +
    // The robe, open over the ribs
    shaded('M ' + n(20 - breath) + ' 150 Q 34 124 58 122 L 98 122 Q 126 126 ' + n(138 + breath) + ' 158 Q 146 200 144 252 L 6 252 Q 4 196 ' + n(20 - breath) + ' 150 Z', TABARD[0], [
      ['M 96 120 L 152 130 L 152 254 L 108 254 Q 116 180 96 120 Z', SHROUD[0]], ['M 24 152 Q 36 130 58 126 L 50 140 Q 30 180 28 252 L 12 252 Q 10 190 24 152 Z', TABARD[1]],
    ]) +
    path('M 54 138 L 100 138 Q 110 176 101 214 L 92 236 L 77 249 L 62 236 L 53 214 Q 44 176 54 138 Z', INK, INK) +
    [0, 1, 2, 3, 4, 5, 6, 7, 8].map(i => rect(74, 148 + i * 11, 7, 8, i > 5 ? OLD_BONE[1] : OLD_BONE[0]) + rect(74, 148 + i * 11, 2, 8, OLD_BONE[i > 5 ? 2 : 1])).join('') + ribs + shaded('M 73 140 L 82 140 L 81 186 L 77.5 194 L 74 186 Z', OLD_BONE[1], [['M 78 138 L 84 138 L 84 196 L 78 196 Z', OLD_BONE[0]]]) +
    // Neck
    rect(68, 116, 20, 26, INK) + [120, 127, 134].map(y => rect(71, y, 13, 5, OLD_BONE[0]) + rect(71, y, 5, 5, OLD_BONE[1])).join('') +
    // Tallow over the shoulders
    shaded('M 34 126 Q 48 118 66 120 L 64 134 L 60 146 L 55 204 L 48 164 L 40 152 L 33 168 L 27 144 Z', WAX[1], [['M 60 116 L 68 116 L 64 150 L 56 200 L 52 200 L 54 150 Z', WAX[0]], ['M 38 130 Q 50 122 62 122 L 54 130 L 44 146 L 36 144 Z', WAX[2]]]) +
    shaded('M 90 120 Q 110 119 124 130 L 130 150 L 121 146 L 118 170 L 110 150 L 104 156 L 99 190 L 94 152 L 91 136 Z', WAX[1], [['M 104 116 L 134 120 L 134 200 L 98 200 L 104 150 Z', WAX[0]]]) +
    [[55, 204, 0], [99, 190, 2], [33, 168, 3]].map(([x, y, i]) => ellipse(x, y + 4 + drop(i), 2.4, 3.4, WAX[1], INK)).join('') +
    // The jaw, and the dark of the mouth behind the teeth
    path('M 50 100 L 104 92 L 98 ' + n(114 + jaw) + ' L 56 ' + n(116 + jaw) + ' Z', INK, INK) +
    shaded('M 103 90 L 110 94 L 106 ' + n(110 + jaw) + ' L 92 ' + n(123 + jaw) + ' L 62 ' + n(124 + jaw) + ' L 53 ' + n(119 + jaw) + ' L 51 ' + n(111 + jaw) + ' L 86 ' + n(112 + jaw) + ' L 97 ' + n(106 + jaw * 0.6) + ' Z', OLD_BONE[1], [['M 88 88 L 114 88 L 114 130 L 78 130 Q 96 112 88 88 Z', OLD_BONE[0]], ['M 50 ' + n(116 + jaw) + ' L 76 ' + n(116 + jaw) + ' L 72 ' + n(119 + jaw) + ' L 54 ' + n(119 + jaw) + ' Z', OLD_BONE[2]]]) +
    [53, 59, 65, 71, 77, 83].map((x, i) => rect(x, Math.round(107 + jaw), 5, 6, INK) + rect(x, Math.round(108 + jaw), 4, 4, i > 3 ? OLD_BONE[1] : OLD_BONE[2])).join('') +
    // The skull
    shaded('M 40 64 Q 38 52 58 50 L 96 50 Q 115 53 114 74 Q 113 88 105 92 L 97 95 L 93 104 L 54 105 L 49 98 L 42 93 L 40 86 L 43 80 Z', OLD_BONE[1], [
      ['M 92 48 L 118 48 L 118 110 L 84 110 Q 104 84 92 48 Z', OLD_BONE[0]], ['M 42 62 Q 50 55 70 55 L 62 66 L 48 70 L 45 80 L 42 78 Z', OLD_BONE[2]], ['M 44 88 L 58 92 L 56 96 L 48 96 Z', OLD_BONE[2]], ['M 72 93 L 92 90 L 96 93 L 90 97 L 74 97 Z', OLD_BONE[2]],
    ]) + [53, 59, 65, 71, 77, 83].map((x, i) => rect(x - 1, 101, 6, 7, INK) + rect(x, 101, 4, 6, i > 3 ? OLD_BONE[1] : OLD_BONE[2])).join('') +
    // Sockets that frown, with an ember in each, and the hole of the nose
    path('M 44 74 L 61 80 Q 62 91 53 91 Q 44 89 44 74 Z', INK, INK) + path('M 70 81 L 95 72 Q 97 89 84 91 Q 71 92 70 81 Z', INK, INK) + rect(50, 82, 6, 5, AMBER[0]) + rect(51, 83, 4, 3, AMBER[1]) + rect(52, 83, 2, 2, AMBER[2]) + rect(79, 81, 7, 6, AMBER[0]) + rect(80, 82, 5, 4, AMBER[1]) + rect(81, 82, 3, 3, AMBER[2]) +
    path('M 64 88 L 69 98 L 65.6 97 L 61 99 L 61 95 Z', INK, INK) + line([[101, 76], [104, 82], [102, 87]], INK, 1) +
    // Tallow that runs from the crown over the skull
    shaded('M 38 62 Q 38 50 58 49 L 98 49 Q 116 52 116 68 L 115 98 Q 112 104 109 98 L 108 78 L 104 73 L 101 86 Q 98 90 96 85 L 95 70 L 86 66 L 72 68 L 70 77 Q 67 80 65 76 L 64 67 L 52 66 L 46 70 L 44 84 Q 41 87 39 83 Z', WAX[1], [
      ['M 98 46 L 120 46 L 120 106 L 104 106 L 104 74 L 92 66 Z', WAX[0]], ['M 41 60 Q 46 53 60 53 L 78 53 L 62 60 L 48 64 L 42 74 Z', WAX[2]],
    ]) + runs([[66, 66, 8, 2], [110, 74, 20, 1], [98, 72, 12, 1]]) +
    // The band of the crown
    shaded('M 13 58 Q 74 34 138 58 L 134 69 Q 74 47 17 69 Z', GOLD[1], [['M 80 38 L 140 50 L 140 72 L 84 60 Z', GOLD[0]], ['M 16 59 Q 50 45 78 45 L 78 47.6 Q 48 48 18 62 Z', GOLD[2]]]) + [[32, 57], [53, 51.6], [75, 50], [97, 51.6], [118, 57]].map(([x, y]) => ellipse(x, y, 3, 3, SPIRIT[1], INK)).join('') +
    [[22, 66, 9], [47, 59, 7], [104, 59, 8], [130, 66, 12]].map(([x, y, size]) => path('M ' + (x - 2.4) + ' ' + (y - 4) + ' L ' + (x + 2.4) + ' ' + (y - 4) + ' L ' + (x + 1.8) + ' ' + (y + size) + ' L ' + (x - 1.4) + ' ' + (y + size) + ' Z', WAX[x > 80 ? 0 : 1])).join('') +
    // The hand that throws: two bones, a wrist and long fingers
    rib([[35, 150], [17, 165]], OLD_BONE[0], 5) + rib([[35, 148], [18, 162]], OLD_BONE[1], 3) + rib([[19, 163], [n(12 + breath), 147]], OLD_BONE[0], 4) + rib([[15, 162], [n(8 + breath), 147]], OLD_BONE[2], 2.6) + shaded('M 26 148 L 39 142 L 42 154 L 34 160 L 33 172 L 30 160 L 25 158 Z', WAX[1], [['M 34 140 L 44 140 L 44 176 L 33 176 Z', WAX[0]]]) +
    [[[3, 139], [4, 130]], [[8, 137], [9, 125]], [[13, 138], [15, 127]], [[17, 142], [20, 134]]].map(([a, b]) => rib([[10 + breath, 146], [a[0] + breath, a[1]], [b[0] + breath, b[1]]], OLD_BONE[2], 2)).join('');
}
function kingSkirtArt() {
  return rect(6, 0, 138, 24, TABARD[0]) + rect(108, 0, 36, 24, SHROUD[0]) + rect(12, 0, 16, 24, TABARD[1]) + rect(5, 0, 1, 24, INK) + rect(144, 0, 1, 24, INK) + [44, 66, 92].map(x => rect(x, 0, 1, 24, INK)).join('') + [36, 58, 80, 100, 124].map((x, i) => rect(x, 0, 3 + i % 2, 24, WAX[0]) + rect(x, 0, 1, 24, WAX[1])).join('');
}
// A candle of the crown: flame above row 19, a stub of wax below.
function crownFlameArt(t) {
  return flameTongue(8, 19, 15, t) + shaded('M 3.5 20 L 12.5 20 L 13 25.5 L 3 25.5 Z', WAX[1], [['M 9 19 L 14 19 L 14 26 L 9 26 Z', WAX[0]]]) + rect(8, 18, 1, 2, INK);
}
function crownFlamePopArt(t) {
  const smoke = Array.from({ length: 8 }, (_, i) => [8.5 + wave(t, i / 7) * (0.4 + i * 0.35), 18 - i * 2.2]);
  return shaded('M 3.5 20 L 12.5 20 L 13 25.5 L 3 25.5 Z', WAX[1], [['M 9 19 L 14 19 L 14 26 L 9 26 Z', WAX[0]]]) + (t < 0.2 ? flash(t, { x: 8, y: 11, reach: 8 }, AMBER[1], AMBER[2]) : line(smoke, SPIRIT[t < 0.6 ? 1 : 0], t < 0.6 ? 1.8 : 1.1));
}

// Crows that hold a net under the archer's feet, each beating at its own time.
function crowBird(x, y, t, size) {
  const lift = Math.cos(t * TAU);
  const [dark, base, light] = CROW;
  const wing = (far) => polygon([[x - 3 * size, y], [x - (far ? 2 : 7) * size, y - 11 * lift * size], [x - 12 * size, y - 13 * lift * size + 2], [x + 5 * size, y + 1]], far ? dark : base) + (far ? '' : line([[x - 7 * size, y - 10 * lift * size], [x + 3 * size, y]], light, 1));
  return wing(true) + shaded('M ' + n(x - 13 * size) + ' ' + n(y + 2) + ' Q ' + n(x - 4 * size) + ' ' + n(y - 4 * size) + ' ' + n(x + 5 * size) + ' ' + n(y - 3 * size) + ' L ' + n(x + 12 * size) + ' ' + n(y - 1) + ' L ' + n(x + 6 * size) + ' ' + n(y + 2 * size) + ' Q ' + n(x - 4 * size) + ' ' + n(y + 5 * size) + ' ' + n(x - 13 * size) + ' ' + n(y + 2) + ' Z', base, [['M ' + n(x - 14 * size) + ' ' + n(y + 1.4) + ' L ' + n(x + 13 * size) + ' ' + n(y + 1.4) + ' L ' + n(x + 6) + ' ' + n(y + 7) + ' L ' + n(x - 14) + ' ' + n(y + 7) + ' Z', dark]]) + rect(Math.round(x + 5 * size), Math.round(y - 2), 1, 1, AMBER[2]) + wing(false);
}
function crowsArt(t) {
  const birds = [[20, 38, 0, 0.9], [48, 50, 0.35, 1], [80, 50, 0.7, 1], [106, 38, 0.2, 0.9], [64, 40, 0.55, 0.8]];
  return birds.map(([x, y]) => line([[x, y], [36 + x * 0.42, 29]], INK, 1.2)).join('') + birds.map(([x, y, k, size]) => crowBird(x, y + 1.4 * wave(t, k + 0.25), (t + k) % 1, size)).join('') +
    shaded('M 24 25.5 L 100 25.5 Q 98 31.5 84 32 L 40 32 Q 26 31.5 24 25.5 Z', CROW[1], [['M 24 29 L 100 29 L 98 34 L 26 34 Z', CROW[0]], ['M 26 26 L 98 26 L 97 27.4 L 27 27.4 Z', CROW[2]]]) + [32, 44, 56, 68, 80, 92].map((x, i) => plume([x, 27], [x - 7, 35 + i % 2 * 2], 2.4)).join('');
}

// Cutscenes. Edran from behind, looking at what lies ahead: torn cloak, the bow across his back and the lantern in his hand.
function edranBackArt(t) {
  const wind = 1.8 * wave(t);
  const lift = 1.2 * wave(t, 0.3);
  const sway = 0.7 * wave(t, 0.15);
  // A corner of the cloak: the hem moves with the wind, more at the sides.
  const hem = (x, y, loose = 1) => `${n(x + wind * loose)} ${n(y + lift)}`;
  const boot = x => shaded(`M ${x} 92 L ${x + 9} 92 L ${x + 10} 109.4 L ${x - 1} 109.4 Z`, LEATHER[0], [[`M ${x + 1} 92 L ${x + 4} 92 L ${x + 3} 108 L ${x} 108 Z`, LEATHER[1]]]) + line([[x, 100], [x + 9, 100]], BONE[0], 1.2);
  const bow = [[13, 18], [9, 30], [13, 44], [26, 59], [40, 70], [52, 80], [60, 92]];
  return boot(25) + boot(40) +
    // The arm that holds the lantern
    sleeve([[52, 48], [62, 58], [64, 68]], SOOTY, 7) + sleeve([[63, 62], [64, 69]], LEATHER, 5.4) + ellipse(64, 72, 2.6, 2.6, SKIN[1], INK) + `<g transform="translate(${n(sway)} 0)">` + lanternArt(64, 78) + '</g>' +
    shaded(`M 26 40 Q 17 62 ${hem(12, 93)} L ${hem(17, 92)} L ${hem(19, 101)} L ${hem(26, 94, 0.8)} L ${hem(31, 104, 0.6)} L ${hem(38, 95, 0.6)} L ${hem(45, 103, 0.8)} L ${hem(50, 94)} L ${hem(58, 97)} Q 58 60 50 40 Z`, ASH[1], [
      [`M 42 40 Q 46 70 ${hem(43, 106)} L 68 106 L 60 40 Z`, ASH[0]],
      [`M 27 44 Q 20 64 ${hem(15, 92)} L ${hem(19, 92)} Q 24 66 31 46 Z`, ASH[2]],
      [`M 34 50 Q 31 74 ${hem(28, 96)} L ${hem(31, 97)} Q 35 74 37 50 Z`, ASH[0]],
      [`M 50 52 Q 53 74 ${hem(53, 95)} L ${hem(55, 95)} Q 55 74 52 52 Z`, ASH[1]],
    ]) +
    // Collar of crow feathers
    [[[28, 40], [16, 44]], [[30, 41], [20, 52]], [[33, 42], [27, 57]], [[37, 42], [36, 59]], [[41, 42], [46, 57]], [[45, 41], [54, 52]], [[47, 40], [58, 44]]].map(([from, to], i) => plume(from, [to[0], to[1] + 0.5 * wave(t, i / 7)], 3.2)).join('') +
    [[[31, 37], [23, 44]], [[34, 38], [31, 49]], [[38, 38], [40, 50]], [[42, 38], [48, 46]]].map(([from, to]) => plume(from, to, 2.8)).join('') +
    // The bow, over the cloak and the collar
    line(bow, INK, 5) + line(bow, BONE[1], 3) + line(bow.map(([x, y]) => [x - 0.7, y - 0.7]), BONE[2], 1) + line([bow[0], bow[bow.length - 1]], white, 0.9) + line([[24, 57], [31, 63]], STRAP, 4.4) +
    // Head: ears, then the hair swept back and tied
    ellipse(26.5, 26, 2.4, 3.4, SKIN[1], INK) + ellipse(49.5, 26, 2.4, 3.4, SKIN[0], INK) +
    shaded('M 27 26 L 25.6 18 L 28.4 16 L 28 11 L 32 11.4 L 34 7.4 L 38 9.4 L 42 7 L 44 11 L 48 11.6 L 47.4 16 L 50.4 19 L 49 27 L 47 35 L 43 38 L 41 36 L 38.6 42 L 35 36.6 L 32 38 L 29 34 Z', LOCKS[1], [['M 40 6 L 54 6 L 54 42 L 39 42 Q 45 26 40 6 Z', LOCKS[0]], ['M 31 13 L 34 12 L 32 26 L 33 35 L 31 34 L 29.6 24 Z', LOCKS[2]]]) +
    line([[37, 12], [36, 24], [38, 36]], LOCKS[0], 1.2) + line([[42, 12], [43, 24], [41, 33]], LOCKS[1], 1.2) + rect(35, 31, 7, 2, STRAP);
}
// Oswin and the others who are seen only in the cutscenes.
const STORY = require('./story.js')({
  TAU, INK, white, SKIN, LOCKS, BONE, OLD_BONE, GOLD, WAX, TABARD, SHROUD, COLD, SPIRIT, AMBER, STONE, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, WOOD, TIMBER, STEEL, FIRE,
  n, lerp, wave, ease, path, ellipse, line, polygon, rect, oval, shaded, ball, sleeve, plume, flameTongue, lanternArt, arrowArt, boneLimb, edranHead, edranBody, edranCollar,
});

// Who appears only in the scenes before levels 2, 3, 5, 6, 7, 8, 10 and 11.
const INTERLUDES = require('./interludes.js')({
  INK, white, SKIN, LOCKS, BONE, GOLD, WAX, TABARD, SHROUD, COLD, SPIRIT, AMBER, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, WOOD, TIMBER, STEEL, IRON, GOWN, BRONZE, DUST,
  n, lerp, wave, path, ellipse, line, polygon, rect, oval, shaded, ball, sleeve, plume, flameTongue, lanternArt, edranHead, edranBody, edranCollar,
  ...STORY.helpers,
});

// The last scene, of who won every level in Normal.
const EPILOGUE = require('./epilogue.js')({
  INK, white, SKIN, LOCKS, BONE, GOLD, WAX, SPIRIT, STONE, MOSS, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, AMBER, TIMBER, STEEL, WOOD,
  n, wave, mix, path, ellipse, line, polygon, rect, oval, shaded, sleeve, plume, lanternArt, edranHead, edranBody, edranCollar,
  ...STORY.helpers,
});

// The Game Over screen.
const GAME_OVER = require('./gameover.js').gameOverSprites({
  INK, white, WAX, CROW, BONE, LEATHER, STRAP, IRON, AMBER, WOOD, GOLD, SPIRIT, STEEL,
  n, wave, ease, path, ellipse, line, polygon, rect, shaded, ball, plume,
});

const DRAWINGS = {
  ...GAME_OVER.drawings,
  edran_back: edranBackArt,
  crow: t => crowBird(15, 14, t, 0.95),
  ...STORY.drawings,
  ...INTERLUDES.drawings,
  ...EPILOGUE.drawings,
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
  perch_vine: t => perchArt(LEAF, t, { leaves: true }),
  raft: raftArt,
  perch_rope: t => perchArt(HEMP, t),
  crows: crowsArt,
  arrow: () => arrowArt(0, 0),
  archer_draw: (t, frame, frames) => archerDrawArt(frame / (frames - 1)),
  archer_release: t => archerReleaseArt(t),
  archer_empty: t => archerArt({ breath: t }),
  archer_draw_named: (t, frame, frames) => archerDrawArt(frame / (frames - 1), NAMED_GARB),
  archer_release_named: t => archerReleaseArt(t, NAMED_GARB),
  archer_empty_named: t => archerArt({ garb: NAMED_GARB, breath: t }),
  candle: t => candleArt(t),
  candle_pop: (t, frame, frames) => candlePopArt(t, frame === frames - 1),
  grave: (t, frame) => graveArt(frame),
  soul: soulArt,
  glow: (t, frame) => glowArt(frame),
  weight_coffin: coffinArt,
  servant: t => servantArt(t),
  servant_pop: t => meltArt(t, { w: 28, h: 36, x: 14, art: servantArt(0, false) }),
  villager: t => villagerArt(t),
  villager_pop: villagerPopArt,
  statue: () => statueArt(0, false),
  statue_awake: t => statueArt(t, true),
  statue_awake_pop: t => meltArt(t, { w: 36, h: 62, x: 18, art: statueArt(0, true, false) }),
  splash: waxSplashArt,
  candle_cold: t => candleArt(t, SPIRIT),
  ripple: rippleArt,
  bone: boneArt,
  prisoner: t => prisonerArt(t),
  prisoner_pop: t => prisonerArt(0, 0.02 + t),
  wolf: t => wolfArt(t),
  wolf_eyes: wolfEyesArt,
  wolf_pop: t => meltArt(t, { w: 62, h: 38, x: 30, art: wolfArt(0, false) }),
  knight: knightArt,
  knight_pop: knightPopArt,
  shield: shieldArt,
  moth: t => mothArt(t, 56, 44),
  moth_pop: t => mothPopArt(t, 56, 44),
  mothling: t => mothArt(t, 30, 24),
  mothling_pop: t => mothPopArt(t, 30, 24),
  vat: t => vatArt(t, false),
  vat_open: t => vatArt(t, true),
  vat_open_pop: (t, frame, frames) => vatArt(t, true, frame === frames - 1 ? 1 : 0.1 + 0.7 * t),
  glob: globArt,
  penitent: t => penitentArt(t),
  penitent_pop: t => meltArt(t, { w: 36, h: 62, x: 18, art: penitentArt(0, false) }),
  ringer: ringerArt,
  ringer_pop: t => meltArt(t, { w: 46, h: 66, x: 23, art: ringerArt(0) }),
  wedge: (t, frame) => wedgeArt(frame === 1),
  niche: (t, frame) => nicheArt(frame === 1),
  mote: () => rect(0, 0, 3, 3, AMBER[2]),
  king: kingArt,
  king_skirt: kingSkirtArt,
  crown_flame: crownFlameArt,
  crown_flame_pop: crownFlamePopArt,
};
// Colors each sprite may use, besides the outline. A sprite and its _pop share them.
const NAMED_PALETTE = [...ARCHER_PALETTE, LINEN, THREAD, THORN, BLOSSOM];
const PALETTES = {
  candle: [WAX, AMBER, SPIRIT, white],
  grave: [STONE, MOSS],
  soul: [SPIRIT],
  glow: [AMBER],
  weight_coffin: [TIMBER, IRON],
  servant: [WAX, SHROUD, AMBER, SPIRIT, white],
  villager: [GOWN, SKIN, white],
  statue: [COLD],
  statue_awake: [WAX, AMBER, SPIRIT, white],
  splash: [WAX],
  candle_cold: [WAX, SPIRIT, white],
  ripple: [POND],
  bone: [BONE, IRON],
  prisoner: [SPIRIT, IRON, white],
  wolf: [WAX, SHROUD, AMBER, BONE, SPIRIT, white],
  wolf_eyes: [AMBER],
  knight: [IRON, SOOTY, TABARD, BONE, TIMBER, AMBER, SPIRIT, white],
  shield: [TABARD, BONE],
  moth: [DUST, AMBER, SHROUD, white],
  mothling: [DUST, AMBER, SHROUD, white],
  vat: [IRON, WAX, FIRE],
  vat_open: [IRON, WAX, FIRE, SOOTY, SPIRIT, white],
  glob: [WAX, white],
  penitent: [SHROUD, WAX, AMBER, SPIRIT, white],
  ringer: [TABARD, SHROUD, WAX, AMBER, TIMBER, BRONZE, IRON, SPIRIT, white],
  wedge: [STONE, BRONZE],
  niche: [STONE, MOSS, SOOTY],
  mote: [AMBER],
  king: [WAX, OLD_BONE, TABARD, SHROUD, GOLD, AMBER, SPIRIT],
  king_skirt: [WAX, TABARD, SHROUD],
  crown_flame: [WAX, AMBER, SPIRIT, white],
  crows: [CROW, AMBER],
  crow: [CROW, AMBER],
  ...STORY.palettes,
  ...INTERLUDES.palettes,
  ...EPILOGUE.palettes,
  archer_draw_named: NAMED_PALETTE,
  archer_release_named: NAMED_PALETTE,
  archer_empty_named: NAMED_PALETTE,
  ...GAME_OVER.palettes,
  edran_ledge: [...ARCHER_PALETTE, FIRE],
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
  perch_vine: [LEAF, TIMBER],
  raft: [TIMBER, HEMP, POND],
  perch_rope: [HEMP, TIMBER],
};
function paletteOf(name) {
  return [...new Set([INK, ...(PALETTES[name.replace('_pop', '')] ?? ARCHER_PALETTE)].flat())];
}
module.exports = { DRAWINGS, paletteOf };

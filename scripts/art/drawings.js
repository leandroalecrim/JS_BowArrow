// Drawings of every sprite in the style of the original Windows 3.x game: flat colors from the
// 16-color palette, black outlines and checkerboard mixes. The archer, the arrows and the balloons are the
// exception: a modern design with their own shaded colors. build-sprites.js turns them into pixels.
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
// The archer has its own colors: each material has a shadow, a middle tone and a light.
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
// The arrow and its fire share this palette, so the arrow in the archer's hand is the one that flies.
const ARCHER_PALETTE = [...new Set([INK, CLOTH, LEATHER, LINEN, PANTS, FACE, HAIR, FEATHER, WOOD, GOLD, STRAP, HIDE, STEEL, IRIS, PALETTE.red, PALETTE.yellow, PALETTE.white].flat())];
// Deep shadow, shadow, middle tone, light and shine of each balloon.
const RED_SKIN = ['#7a1236', '#b3203f', '#e8383f', '#ff7a5e', '#fff0e0'];
const YELLOW_SKIN = ['#a8621a', '#dc9420', '#fcc92e', '#ffe978', '#fffdea'];
const CORD = '#3f2430';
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

// Pixel by pixel, as it is only five pixels tall: swept feathers, a wooden shaft and a steel head.
function fletchingArt() {
  return rect(0, 0, 6, 1, FEATHER[2]) + rect(1, 1, 7, 1, FEATHER[1]) + rect(1, 3, 7, 1, FEATHER[0]) + rect(0, 4, 6, 1, FEATHER[0]) + rect(0, 2, 2, 1, LINEN[2]);
}
function arrowArt(x, y) {
  return `<g transform="translate(${Math.round(x)} ${Math.round(y)})">` + rect(2, 2, 42, 1, WOOD[2]) + rect(8, 3, 35, 1, INK) + fletchingArt() +
    rect(42, 0, 3, 1, STEEL[2]) + rect(43, 1, 4, 1, STEEL[2]) + rect(43, 2, 7, 1, STEEL[1]) + rect(43, 3, 4, 1, STEEL[0]) + rect(42, 4, 3, 1, STEEL[0]) + '</g>';
}
// The end of an arrow that waits in the quiver, feathers up.
function spareArrow(x, y) {
  return `<g transform="translate(${x + 5} ${y}) rotate(90)">` + rect(2, 2, 12, 1, WOOD[2]) + fletchingArt() + '</g>';
}
// The archer's arm holding the string: where the hand and the elbow are in each key pose.
const CHIN = { hand: [53, 45], elbow: [28, 47] };
const QUIVER = { hand: [36, 29], elbow: [25, 41] };
const STRING = { hand: [77, 43.5], elbow: [47, 47] };
function poseBetween(a, b, t) {
  return { hand: mix(a.hand, b.hand, ease(t)), elbow: mix(a.elbow, b.elbow, ease(t)) };
}
// A shape with shadows and lights painted only inside its outline.
let clips = 0;
function shaded(d, fill, shades, width = 1) {
  const id = 'clip' + clips++;
  return `<clipPath id="${id}"><path d="${d}"/></clipPath>` + path(d, fill, 'none') +
    `<g clip-path="url(#${id})">${shades.map(([shade, color]) => path(shade, color, 'none')).join('')}</g>` + path(d, 'none', INK, width);
}
// A sleeve or bracer: a limb lit from above.
function sleeve(list, [dark, base, light], width) {
  const shift = (dy, color, size) => line(list.map(([x, y]) => [x, y + dy]), color, size);
  return line(list, INK, width + 2) + line(list, dark, width) + shift(-width * 0.12, base, width * 0.76) + shift(-width * 0.3, light, width * 0.22);
}
// string is the x of the string's middle, 80.5 at rest. arrow is the x of its tail, or null.
// The bow, string, arrow, quiver opening and hands are where the original's archer has them.
function archerArt({ pose = CHIN, string = 80.5, arrow = null, breath = 0, loose = false }) {
  const bend = Math.max(0, 80.5 - string) / 26;
  const tip = [80.5 - 2 * bend, 5.5 + 3 * bend];
  const flutter = 1.3 * wave(breath, 0.2);
  const sway = 1.6 * wave(breath, 0.45);
  const head = Math.round(0.8 * wave(breath));
  const limbOf = side => {
    const at = (x, y) => [x - (y < 20 ? 2 * bend : 0), 46 - side * (46 - y - (y < 20 ? 3 * bend : 0))];
    const belly = [at(92.5, 42), at(92.5, 35), at(90, 26), at(84.5, 16)];
    const end = [at(84.5, 16), at(82, 10), at(82.2, 4.5)];
    const hook = [at(82.2, 4.5), at(84.2, 0.8), at(88, -0.2)];
    // Laminated wood, light outside and dark inside, with gold bands and gold hooked ends
    return line(belly, INK, 4.8) + line(end, INK, 3.6) + line(hook, INK, 3) +
      line(belly, WOOD[0], 2.8) + line(belly.map(([x, y]) => [x + 0.6, y]), WOOD[1], 1.8) + line(belly.map(([x, y]) => [x + 1, y]), WOOD[2], 0.9) +
      line(end, WOOD[1], 1.6) + line(hook, GOLD[1], 1.1) + line([at(90.6, 33), at(94, 32.4)], GOLD[1], 1.6) + line([at(83, 17), at(86.4, 15.4)], GOLD[1], 1.6);
  };
  const { hand, elbow } = pose;
  const wrist = mix(elbow, hand, 0.8);
  return '<g transform="translate(0 6)">' + [
    // Short cloak behind the back
    shaded(`M 47 38 Q 34 44 31 58 Q 29 68 ${n(20 + sway)} 75 L ${n(27 + sway)} 75.5 L ${n(28 + sway * 0.8)} 81 L ${n(35 + sway * 0.5)} 77.5 L ${n(40 + sway * 0.3)} 81 L 50 72 Z`, CLOTH[1], [
      [`M 40 50 Q 37 66 ${n(28 + sway)} 82 L 52 84 L 52 44 Z`, CLOTH[0]],
      [`M 36 46 Q 31 56 30.5 64 Q 28 70 ${n(22 + sway)} 75 L ${n(24.5 + sway)} 75 Q 32 69 33 62 Q 34 53 39 45 Z`, CLOTH[2]],
    ]),
    // Quiver on the back, with spare arrows
    spareArrow(40, 31) + spareArrow(31, 28) + spareArrow(36, 27),
    shaded('M 32.5 40.5 L 43.5 38 L 42.5 66 Q 36 69.5 29.5 65.5 Z', HIDE[1], [['M 38 38 L 45 38 L 44 70 L 36.5 70 Z', HIDE[0]], ['M 33.2 41 L 35.2 41 L 32.8 66 L 30.8 66 Z', HIDE[2]]]),
    polygon([[30.6, 54.5], [43, 55.5], [43, 58.3], [30.4, 57.3]], GOLD[1], 'none') + polygon([[29.6, 63], [42.6, 64.5], [42.4, 66.4], [36, 68.6], [29.5, 65.5]], GOLD[1], INK) + line([[31.4, 64.6], [34, 65.2]], GOLD[2], 0.9),
    polygon([[31.4, 39.5], [43.6, 36.8], [44.6, 40.6], [32.6, 43.4]], GOLD[1], INK, 1) + line([[33, 40.2], [39, 38.9]], GOLD[2], 0.9),
    // Trousers
    shaded('M 40 70 L 52 70 L 50 80 L 46 90 L 37 88 L 39.5 79 Z', PANTS[1], [['M 48 70 L 54 70 L 48 92 L 42.5 90 L 46.5 80 Z', PANTS[0]], ['M 41 72 L 43.5 72 L 41 86 L 38.5 86 Z', PANTS[2]]]),
    shaded('M 50 70 L 62.5 70 L 61.5 80 L 60 92 L 51.5 92 L 51.5 80 Z', PANTS[1], [['M 50 70 L 53.5 70 L 54 92 L 50 92 Z', PANTS[0]], ['M 58 74 L 60.5 74 L 59.5 88 L 57.8 88 Z', PANTS[2]]]),
    // Boots with a folded cuff
    shaded('M 35.5 88 L 46 90 L 43.5 97 L 43 102 Q 34 103.3 22 102.6 Q 19.5 100 24 98.2 L 33 95 Z', LEATHER[1], [['M 40 88 L 48 88 L 44 104 L 20 104 L 20 101.2 L 37 100.5 Z', LEATHER[0]], ['M 36 91 L 38 91.5 L 35.5 96 L 27 98.8 L 26 98 L 33.5 95 Z', LEATHER[2]]]),
    shaded('M 50.5 90 L 60.8 90 L 61.5 96.5 L 71 99.5 Q 75.5 101.3 73.5 103.4 L 50.5 103.4 Z', LEATHER[1], [['M 50 90 L 53 90 L 53.5 101 L 76 101.8 L 76 105 L 50 105 Z', LEATHER[0]], ['M 57.5 92 L 59.5 92 L 60.3 97.2 L 68 99.6 L 66 100 L 58.5 98.5 Z', LEATHER[2]]]),
    polygon([[35, 85.5], [47.8, 87.8], [46.6, 91.8], [33.8, 89.5]], LEATHER[2], INK) + polygon([[49.4, 87.6], [62, 87.6], [62, 91.6], [49.4, 91.6]], LEATHER[2], INK),
    // Tunic skirt, leather jerkin, belt and quiver strap
    shaded('M 39.5 63 L 62.8 63 L 65 75.5 L 58 78.5 L 53.5 75.5 L 46 79 L 36.5 75.5 Z', CLOTH[1], [['M 50 63 L 54 63 L 54 80 L 45 80 Z', CLOTH[0]], ['M 36 72.5 L 46 76 L 53.5 72.5 L 58 75.5 L 66 72.5 L 66 80 L 36 80 Z', CLOTH[0]], ['M 41 65 L 43.5 65 L 41.5 73 L 39 72.5 Z', CLOTH[2]], ['M 58 65 L 60.5 65 L 61.5 73 L 59.5 73.5 Z', CLOTH[2]]]),
    shaded('M 41.5 43 Q 48 39 56 39.5 L 67 41 L 67.5 50 Q 64 53 63.2 58 L 63 66 L 39.8 66 Q 39.5 56 38.5 50 Z', LEATHER[1], [['M 36 40 L 44 46 Q 43.5 56 46 67 L 36 67 Z', LEATHER[0]], ['M 40 60.5 L 64 60.5 L 64 67 L 40 67 Z', LEATHER[0]], ['M 57.5 42 L 65 43 Q 63 49 61 53 L 57.5 52 Z', LEATHER[2]]]),
    line([[54.5, 45], [54.5, 62]], INK),
    line([[42.5, 44.5], [61.5, 63]], INK, 4) + line([[42.5, 44.5], [61.5, 63]], STRAP, 2.1),
    polygon([[39, 62.6], [63.8, 62.6], [63.8, 67.4], [39, 67.4]], STRAP, INK) + polygon([[51.5, 61.8], [57.5, 61.8], [57.5, 68.2], [51.5, 68.2]], GOLD[1], INK) + rect(53, 63, 3, 1, GOLD[2]) + rect(53, 65, 3, 1, STRAP),
    // Bow arm: linen sleeve and leather bracer
    sleeve([[66, 46.6], [77, 47.2]], LINEN, 7.4) + sleeve([[79, 47], [88.5, 46.4]], LEATHER, 6) + line([[81.5, 44], [81.5, 50]], GOLD[1], 1) + line([[86, 44], [86, 49.4]], GOLD[1], 1),
    // Shoulder cape of the hood
    shaded('M 41 43.5 Q 44 37.5 50 36.5 L 61 37 Q 68 38.5 70.5 43 L 70 48.5 L 64 46.5 L 58 50 L 51 46.5 L 45 50 L 39 48 Z', CLOTH[1], [['M 38 45.5 L 45 47 L 51 43.5 L 58 47 L 64 43.5 L 72 46 L 72 52 L 38 52 Z', CLOTH[0]], ['M 62 39.5 Q 66.5 40.5 68.5 43.2 L 64.5 42 Z', CLOTH[2]]]),
    `<g transform="translate(0 ${head})">`,
    // Face, with the shade of the hood on it
    shaded('M 52 18 L 66.5 18 L 67.3 26.5 Q 69.6 29 69.4 31 L 68.4 32 L 68.8 34 L 67.6 38 Q 64 40.6 58.5 39.4 L 52 35 Z', FACE[1], [['M 50 16 L 69 16 L 69 25 L 57.5 25.5 L 57 33 L 61.5 40.5 L 50 41 Z', FACE[0]], ['M 65 28.5 L 67 28 L 69.4 30.6 L 66 30.8 Z', FACE[2]], ['M 60 31.5 L 63.5 31.5 L 63 33.5 L 60.5 33.5 Z', FACE[2]]]),
    // Eyes, brows and mouth, pixel by pixel
    rect(59, 26, 4, 1, HAIR[0]) + rect(65, 26, 2, 1, HAIR[0]) + rect(59, 28, 4, 1, INK) + rect(60, 29, 1, 2, white) + rect(61, 29, 2, 2, IRIS) + rect(65, 28, 2, 1, INK) + rect(65, 29, 1, 2, IRIS),
    rect(64, 35, 4, 1, INK) + rect(63, 34, 1, 1, FACE[0]),
    // Feather held by the hood
    shaded(`M 4.5 ${n(-0.5 + flutter)} Q 15 ${n(-1.5 + flutter * 0.8)} 25 ${n(2.8 + flutter * 0.5)} Q 37 7 46 16 Q 34 16.5 24 ${n(12.6 + flutter * 0.4)} Q 12 ${n(8.5 + flutter * 0.7)} 4.5 ${n(-0.5 + flutter)} Z`, FEATHER[1], [
      [`M 4.5 ${n(-0.5 + flutter)} Q 22 ${n(5 + flutter * 0.5)} 46 16 L 34 18 L 4 ${n(10 + flutter)} Z`, FEATHER[0]],
      [`M 9 ${n(0.4 + flutter)} Q 18 ${n(0.6 + flutter * 0.7)} 27 ${n(5 + flutter * 0.5)} L 24 ${n(5.2 + flutter * 0.5)} Q 16 ${n(1.8 + flutter * 0.7)} 9 ${n(0.4 + flutter)} Z`, FEATHER[2]],
    ]) + line([[17, 9 + flutter * 0.7], [20, 6.4 + flutter * 0.6]], INK, 0.9) + line([[27, 12.6 + flutter * 0.4], [29.5, 9.8 + flutter * 0.4]], INK, 0.9),
    // Hood, its dark inside and a lock of hair
    shaded('M 69.5 21.5 Q 66 8.5 54 5 Q 46 4.3 37.5 4.6 Q 42 9 42 17 Q 42.5 24 44.5 29 Q 44.5 35 44 39.5 Q 50 43 58.5 41 Q 52.5 33 55.5 25 Q 60 19.5 69.5 21.5 Z', CLOTH[1], [
      ['M 36 3 Q 44.5 9 45 17 Q 45.5 24 47.5 29 Q 47.5 36 50 43 L 40 42 Z', CLOTH[0]],
      ['M 53 26 Q 50 34 55 43 L 50 43 Q 46 33 50 23 Q 56 15.5 68 18 L 71 23 L 60 20.5 Z', CLOTH[0]],
      ['M 48 6.5 Q 60 8 65.5 16 Q 58 12 50 13.5 Q 49.5 9 48 6.5 Z', CLOTH[2]],
    ]),
    polygon([[56, 24.5], [60, 20.8], [67.5, 21.5], [63.5, 22.5], [64, 24.8], [60.5, 23.4], [59.5, 26], [57.5, 25], [56.4, 28.5]], HAIR[1], 'none') + line([[58, 23.5], [62, 21.8]], HAIR[2], 0.9),
    rect(43, 14, 5, 5, INK) + rect(44, 15, 3, 3, GOLD[1]) + rect(44, 15, 2, 1, GOLD[2]),
    '</g>',
    // Bow, string, arrow and the gloved hand on the grip
    limbOf(1) + limbOf(-1) + polygon([[89.6, 38.5], [95, 38.5], [96, 42], [96, 50], [95, 53.5], [89.6, 53.5]], STRAP, INK) + rect(91, 39, 4, 1, GOLD[1]) + rect(91, 52, 4, 1, GOLD[1]),
    line([tip, [string, 42.5], [tip[0], 92 - tip[1]]], white),
    arrow === null ? '' : arrowArt(arrow, 40),
    shaded('M 89.5 43 L 95 42.5 L 97 44.5 L 97 48.5 L 95 50 L 89.5 50 Z', LEATHER[1], [['M 89 47.5 L 98 47.5 L 98 51 L 89 51 Z', LEATHER[0]], ['M 91 43.5 L 95 43.5 L 95 44.6 L 91 44.6 Z', LEATHER[2]]]) + line([[93, 46.5], [96.5, 46.5]], INK, 0.9),
    // Drawing arm: linen sleeve, bracer and fingers
    sleeve([[44.5, 47], elbow], LINEN, 7) + sleeve([elbow, mix(elbow, hand, 0.55)], LINEN, 7) + sleeve([mix(elbow, hand, 0.42), wrist], LEATHER, 5.8),
    line([wrist, hand], INK, 6.6) + line([wrist, hand], FACE[1], 4.6) + line([[wrist[0], wrist[1] - 1.4], [hand[0], hand[1] - 1.4]], FACE[2], 1.2),
    loose ? line([[hand[0] + 1, hand[1] - 3], [hand[0] + 4, hand[1] - 5]], INK) + line([[hand[0] + 2, hand[1] + 1], [hand[0] + 5, hand[1] + 2]], INK)
      : [-1, 1].map(dy => rect(Math.round(hand[0]) - 1, Math.round(hand[1]) + dy, 4, 1, INK)).join(''),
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
// The outline is the one of the original's balloon: arrows hit what is inside it.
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
  const rays = t > 0.32 ? '' : Array.from({ length: 10 }, (_, i) => {
    const [cos, sin] = [Math.cos((i + 0.2) / 10 * TAU), Math.sin((i + 0.2) / 10 * TAU)];
    const [from, to] = [2 + 30 * t, i % 2 ? 9 : 11.5];
    return from < to ? line([[12.5 + cos * from, 12 + sin * from], [12.5 + cos * to, 12 + sin * to]], i % 2 ? light : shine, 1.6) : '';
  }).join('');
  const core = t < 0.13 ? ellipse(12.5, 12, 5 - 14 * t, 5 - 14 * t, shine) : '';
  const length = Math.max(2, Math.round(17 * (1 - t * 0.8)));
  const cord = Array.from({ length }, (_, i) => [12.5 + wave(t, -i / 7) * (0.4 + (0.08 + 0.12 * t) * i), 26 + 6 * t + i * 1.12]);
  return line(cord, CORD) + scraps + rays + core;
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
  return `<g transform="translate(0 ${Math.round(1.5 - 0.7 * lift)})">` +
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
  return tongues + '<g transform="translate(0 4)">' + rect(2, 2, 20, 1, WOOD[2]) + rect(8, 3, 14, 1, INK) + fletchingArt() + '</g>';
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
// Colors each sprite may use.
function paletteOf(name) {
  if (/^(archer|arrow)/.test(name)) return ARCHER_PALETTE;
  if (name.startsWith('balloon')) return [...(name.startsWith('balloon_red') ? RED_SKIN : YELLOW_SKIN), INK, CORD];
  return Object.values(PALETTE);
}
module.exports = { DRAWINGS, PALETTE, MIXES, paletteOf };

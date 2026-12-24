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
  '#a06060': ['maroon', 'gray'],
  '#ff8020': ['red', 'yellow'],
  '#604010': ['maroon', 'olive'],
};
const { black, maroon, silver, gray, red, lime, yellow, blue, cyan, white } = PALETTE;
const [SKIN, TUNIC, ORANGE, BROWN] = Object.keys(MIXES);

const n = value => Number(value.toFixed(2));
const lerp = (a, b, t) => a + (b - a) * t;
const wave = (t, offset = 0) => Math.sin((t + offset) * TAU);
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
  return `<g transform="translate(${n(x)} ${n(y)})"><path d="M 0 0 H 6 V 5 H 0 Z" fill="${red}"/><path d="M 0 2 H 30 V 3 H 0 Z" fill="${black}"/>` +
    `<path d="M 28 1 H 30 V 2 H 32 V 3 H 30 V 4 H 28 Z" fill="${silver}"/></g>`;
}
// pull: 0 is a resting string, 1 is fully drawn. shake bends a resting string after a shot.
function archerArt({ pull, armed, shake = 0, breath = 0 }) {
  const tipX = lerp(32.5, 29.5, pull);
  const tipY = lerp(11.5, 13.5, pull);
  const string = lerp(32.5, 18.5, pull) + shake;
  const hand = armed ? [string, 32.5] : [20, 31.5 + 0.6 * wave(breath)];
  const elbow = armed ? [lerp(23, 9, pull), lerp(37, 34, pull)] : [9.5, 34.5 + 0.6 * wave(breath)];
  const head = 0.7 * wave(breath);
  const flutter = 1.2 * wave(breath, 0.2);
  const limbEnd = side => {
    const at = y => n(32.5 + side * (32.5 - y));
    return `M 43.5 ${at(28)} C 43 ${at(22)} ${n(tipX + 1)} ${at(tipY + 6)} ${n(tipX + 0.5)} ${at(tipY)} Q ${n(tipX + 1)} ${at(tipY - 3)} ${n(tipX + 5)} ${at(tipY - 4)}`;
  };
  return [
    // Quiver
    line([[11, 26], [11, 20]], red, 2) + line([[14, 26], [14, 19]], red, 2) + path('M 9 26 H 16 L 18 40 H 14 Z', gray),
    // Legs, torn shorts and pointed shoes
    limb([[18, 48], [16.5, 56]], SKIN, 3) + limb([[26, 48], [27, 56]], SKIN, 3),
    path('M 13.5 55.5 L 20 57 Q 20 61.5 14 61.5 H 4.5 Q 5 59.5 11 59 Z', lime),
    path('M 24.5 57 L 30.5 55.5 L 32 59 Q 39 59.5 39.5 61.5 H 27 Q 24.5 61 24.5 57 Z', lime),
    path('M 14.5 43 H 29.5 L 30 51 L 27.5 49.5 L 25.5 51.5 L 23.5 49 L 22 45.5 L 21 51 L 18.5 49.5 L 16.5 51.5 L 14 49.5 Z', lime),
    // Bow arm and tunic
    limb([[29, 32.5], [41, 32.5]], SKIN, 3),
    path('M 15 29.5 Q 20 27.5 27 28.5 L 32.5 30 L 32 35.5 L 28.5 36 L 28.5 45 H 14 Z', TUNIC),
    line([[23, 30], [23, 44]], black) + line([[15.5, 31], [27, 43]], black, 1.6),
    // Head
    `<g transform="translate(0 ${n(head)})">`,
    path('M 16.5 15 H 31 L 31.5 19 L 33.5 22.5 L 31 24 L 30 27.5 Q 24 30 19 27 Q 16.5 24 16.5 15 Z', SKIN),
    path('M 16.5 14.5 H 31 V 17 L 22 17.5 L 20.5 23 L 18.5 25.5 Q 16 21 16.5 14.5 Z', yellow, black, 0.8),
    path('M 20.5 22.5 L 18 18.5 L 22.5 20.5 Z', SKIN, black, 0.8),
    line([[27, 20], [27, 21]], blue, 1.4) + line([[30, 20], [30, 21]], blue, 1.4) + line([[27.5, 25.5], [30.5, 25]], black),
    path('M 14.5 14.5 L 15.5 3.5 Q 22 8.5 35.5 14.5 Z', lime),
    path(`M 19 12.5 Q 9 12 1.5 ${n(3.5 + flutter)} Q 12 ${n(3 + flutter * 0.5)} 19 12.5 Z`, red) + line([[4, 5 + flutter * 0.8], [18, 11.5]], black, 0.8),
    '</g>',
    // Bow, string and arrow
    path(limbEnd(1), 'none', black, 1.7) + path(limbEnd(-1), 'none', black, 1.7) + line([[43.5, 28], [43.5, 37]], maroon, 2.6),
    line([[tipX, tipY], [string, 32.5], [tipX, 65 - tipY]], white),
    armed ? arrowArt(string - 0.5, 30) : '',
    ellipse(43.5, 32.5, 2.2, 2.2, SKIN, black),
    // Drawing arm, bare like the original's
    limb([[17, 31.5], elbow, hand], SKIN, 3),
    ellipse(hand[0], hand[1], 2.2, 2.2, SKIN, black),
  ].join('');
}
function balloonArt(fill, t) {
  const string = Array.from({ length: 13 }, (_, i) => [12.5 + wave(t, -i / 10) * 0.17 * i, 26 + i * 1.5]);
  return line(string, black) + line([[11, 26.5], [14, 26.5]], black) +
    path('M 12.5 25 L 5.5 19 C 0.5 13.5 1 1.5 12.5 1.5 C 24 1.5 24.5 13.5 19.5 19 Z', fill);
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
  const [rx, ry] = [13.5 + 0.8 * wave(t), 13.5 - 0.8 * wave(t)];
  const shift = wave(t, 0.25);
  return ellipse(16, 16, rx, ry, cyan, white) + line([[19 + shift, 6.5], [22 + shift, 8.5], [24 + shift, 11.5]], white, 1.8) + line([[8 - shift, 22], [10 - shift, 24.5]], white, 1.4);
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
function butterflyArt(t) {
  const open = 0.68 + 0.32 * Math.cos(t * TAU);
  const wing = side => `<g transform="translate(9 9) scale(${n(side * open)} 1)">` +
    path('M 0.5 -1 C 2 -7 7.5 -8 7.5 -5 C 8 -2 5 0.4 0.5 0.6 Z', ORANGE) + path('M 0.5 0.5 C 4 0 6.5 2 5.8 4.6 C 5 7.4 1.8 6 0.5 1.6 Z', ORANGE) + '</g>';
  return wing(-1) + wing(1) + line([[8.5, 6], [6.5, 2.5]], black) + line([[9.5, 6], [11.5, 2.5]], black) + line([[9, 6], [9, 14]], black, 2);
}
function slimeArt(t) {
  const sway = wave(t);
  const top = 2 + 0.9 * wave(t, 0.25);
  const puff = (x, y, r, k) => ellipse(x, y + 0.7 * wave(t, k), r, r, lime, black);
  return puff(24, 27, 4.5, 0.1) + puff(27, 32, 4, 0.4) +
    path(`M 2.5 36 L 3 ${n(top + 12)} C ${n(3 + sway)} ${n(top + 2)} ${n(6 + sway)} ${n(top)} ${n(11 + sway)} ${n(top)} C ${n(17 + sway)} ${n(top)} ${n(19 + sway)} ${n(top + 5)} 20.5 ${n(top + 15)} L 22 36 Z`, lime) +
    puff(6.5, 34.5, 4, 0.7) + puff(26.5, 35, 3.5, 0.9) + puff(13.5, 35, 4.2, 0.2) + puff(20.5, 34.8, 4, 0.55) +
    // Hide the outlines where the puffs meet the body
    path('M 5 28 H 20 V 34 H 5 Z', lime, 'none') + line([[7, 31], [9, 30]], black) + line([[12, 32], [14, 33]], black) +
    line([[7.5 + sway, top + 8], [7.5 + sway, top + 12]], black, 2) + line([[12.5 + sway, top + 8], [12.5 + sway, top + 12]], black, 2) +
    ellipse(10.5 + sway * 0.7, top + 19, 4, 1.9 + 0.7 * wave(t, 0.5), black);
}
function fireballArt(t) {
  // Streaks that slide to the right along the tail, from one frame to the next.
  const streaks = Array.from({ length: 11 }, (_, i) => {
    const y = 4.5 + i * 1.5;
    const reach = 37 - Math.abs(y - 12) * 0.9 + 1.6 * wave(t, i * 0.37);
    const start = 9 + ((i * 7.3 + t * 12) % 12);
    const next = start + 12;
    return line([[start, y], [Math.min(reach, start + 6), y + 0.3]], i % 2 ? red : yellow, 1.2) + (next < reach - 2 ? line([[next, y], [Math.min(reach, next + 6), y + 0.3]], i % 2 ? red : yellow, 1.2) : '');
  }).join('');
  const edge = Array.from({ length: 9 }, (_, i) => [lerp(37, 39, i % 2 ? 0 : 1) - Math.abs(i - 4) * 1.1 - (i % 2 ? 4 : 0) + 1.4 * wave(t, i * 0.29), 4 + i * 2]);
  return path(`M 10 3 Q 22 2.5 ${points(edge)} Q 22 21.5 10 21 Z`, ORANGE, 'none') + path(`M 8 3 H 22 L 28 7 L 25 10 L 31 13 L 24 16 L 27 19 L 20 21 H 8 Z`, yellow, 'none') + streaks +
    // Glowing head with a small dark nose
    path('M 17 3 Q 5 3 2 9 Q 0.5 12 2 15.5 Q 5 21 17 21 L 14 17 L 18 14 L 13 11 L 18 7 Z', yellow, 'none') +
    line([[15, 4], [9, 4.5], [5, 7.5]], red, 1.6) + line([[14, 20], [8, 19.5], [4.5, 16.5]], red, 1.6) + line([[9, 9], [13, 8.5]], red, 1.4) + line([[8, 14.5], [12, 15.5]], red, 1.4) +
    ellipse(4, 12, 3, 4, TUNIC) + line([[3, 7.5], [1.5, 10], [1.5, 14], [3, 16.5]], black, 1.2);
}
// Wing hinged on the back; lift goes from 1 (up) to -1 (down). back is the direction of the tail.
function birdWing({ x, y, lift, back, length, depth, fill }) {
  const at = (along, up) => [x + back * along, y - up * lift * length];
  const trailing = [at(depth * 1.2, 0.8), at(depth, 0.62), at(depth * 1.4, 0.48), at(depth * 1.1, 0.3), at(depth * 1.3, 0.15), at(depth, 0)];
  return path(`M ${points([at(-depth * 0.35, 0)])} Q ${points([at(-depth * 0.25, 0.7)])} ${points([at(depth * 0.75, 1)])} L ${points(trailing)} Z`, fill) +
    (Math.abs(lift) > 0.5 ? line([at(depth * 0.3, 0.3), at(depth * 0.85, 0.6)], black, 0.8) : '');
}
function vultureArt(t) {
  const lift = Math.cos(t * TAU);
  return `<g transform="translate(0 ${n(-0.8 * lift)})">` +
    birdWing({ x: 19, y: 15, lift: lift * 0.9, back: 1, length: 11.5, depth: 7, fill: maroon }) +
    path('M 28 15 L 38.5 14.5 L 36 17 L 38.5 18.5 L 35.5 19.5 L 36.5 21.5 L 27 20 Z', BROWN) +
    line([[22, 21], [23.5, 23.5]], yellow) + line([[25, 21], [26.5, 23.5]], yellow) +
    path('M 12.5 16 Q 17 11.5 25 13 Q 31 14.5 30 18 Q 25 22.5 18 21 Q 13.5 20 12.5 16 Z', BROWN) +
    limb([[13, 16.6], [9.6, 17.6], [7.6, 15.6]], red, 2) + ellipse(13.6, 16.6, 2.4, 3, white, black) + ellipse(7.2, 14.4, 2.8, 2.6, red, black) +
    path('M 4.8 13.5 Q 1.5 13.5 1.5 18 Q 3 16.5 5.2 16.2 Z', yellow) + line([[6.8, 13.8], [6.8, 14.6]], white, 1.4) +
    birdWing({ x: 21, y: 15.4, lift, back: 1, length: 12, depth: 8, fill: BROWN }) + '</g>';
}
function doveArt(t) {
  const lift = Math.cos(t * TAU);
  return `<g transform="translate(0 ${n(-0.6 * lift)})">` +
    birdWing({ x: 17.4, y: 12.4, lift: lift * 0.9, back: -1, length: 9.8, depth: 5.6, fill: silver }) +
    path('M 9 12.5 L 1.5 11 L 3 13.5 L 1.5 15 L 3.5 16 L 3 17.5 L 10 16.5 Z', white) +
    // The message
    path('M 13.5 18.5 H 20.5 V 22.5 H 13.5 Z', yellow) +
    path('M 7.6 14 Q 11 9.6 18 10.4 Q 21.4 7.2 25 7.4 Q 28 8 27.6 10.8 Q 26.6 13.4 23.8 14.6 Q 20 18.8 13.6 18 Q 8.8 17.2 7.6 14 Z', white) +
    path('M 27.5 9 L 31 10.5 L 27.5 11.8 Z', yellow, black, 0.7) + line([[25, 9.6], [25, 10.2]], black, 1.3) +
    birdWing({ x: 15.6, y: 12.8, lift, back: -1, length: 10.6, depth: 6.4, fill: white }) + '</g>';
}
function targetArt(lit) {
  const ring = (scale, fill) => ellipse(37, 40, 16.5 * scale, 39 * scale, fill);
  return ellipse(43, 40, 16.5, 39, silver, black) + path('M 37 1 H 43 V 79 H 37 Z', silver, 'none') + line([[37, 1], [43, 1]], black) + line([[37, 79], [43, 79]], black) +
    ring(1, lit ? gray : black) + ring(0.7, lit ? white : red) + ring(0.45, lit ? cyan : blue) + ring(0.2, yellow);
}

const DRAWINGS = {
  arrow: () => arrowArt(0, 0),
  archer_draw: (t, frame, frames) => archerArt({ pull: 1 - (1 - frame / (frames - 1)) ** 2, armed: true }),
  archer_release: t => archerArt({ pull: 0, armed: false, shake: 3 * Math.cos(t * TAU * 1.5) * (1 - t) ** 1.5 }),
  archer_empty: t => archerArt({ pull: 0, armed: false, breath: t }),
  balloon_red: t => balloonArt(red, t),
  balloon_yellow: t => balloonArt(yellow, t),
  balloon_red_pop: t => balloonPopArt(red, t),
  balloon_yellow_pop: t => balloonPopArt(yellow, t),
  bubble: bubbleArt,
  bubble_pop: bubblePopArt,
  butterfly: butterflyArt,
  slime: slimeArt,
  slime_pop: t => burst(t, { x: 14, y: 21, count: 11, from: 4, to: 13, size: 6, colors: [lime] }),
  fireball: fireballArt,
  fireball_pop: t => burst(t, { x: 14, y: 11, count: 12, from: 3, to: 12, size: 4, colors: [yellow, TUNIC, red], stroke: 'none' }),
  vulture: vultureArt,
  vulture_pop: t => burst(t, { x: 20, y: 13, count: 12, from: 3, to: 13, size: 4, colors: [BROWN, white, maroon] }),
  dove: doveArt,
  target: (t, frame) => targetArt(frame === 1),
};
module.exports = { DRAWINGS, PALETTE, MIXES };

// Vector drawings of every sprite, in canvas pixels. Each entry returns the SVG of one frame.
// t runs from 0 to just below 1: loops wrap around, one-shot animations go from start to end.
// Shared style: light from the top left, soft gradients and one dark outline color.
const INK = '#1d2433';
const TAU = Math.PI * 2;

const n = value => Number(value.toFixed(2));
const lerp = (a, b, t) => a + (b - a) * t;
const wave = (t, offset = 0) => Math.sin((t + offset) * TAU);
const points = list => list.map(([x, y]) => n(x) + ' ' + n(y)).join(' L ');

function path(d, fill, { stroke = INK, width = 0.9, extra = '' } = {}) {
  return `<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round" ${extra}/>`;
}
function ellipse(x, y, rx, ry, fill, { stroke = 'none', width = 0.9, extra = '' } = {}) {
  return `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" stroke="${stroke}" stroke-width="${width}" ${extra}/>`;
}
function line(list, color, width) {
  return `<path d="M ${points(list)}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
// A limb is a thick line with an outline around it.
function limb(list, color, width) {
  return line(list, INK, width + 1.6) + line(list, color, width);
}
function radial(id, stops, at = 'cx="35%" cy="28%" r="80%"') {
  return `<radialGradient id="${id}" ${at}>${stopList(stops)}</radialGradient>`;
}
function linear(id, stops, at = 'x1="0" y1="0" x2="0" y2="1"') {
  return `<linearGradient id="${id}" ${at}>${stopList(stops)}</linearGradient>`;
}
function stopList(stops) {
  return stops.map(([offset, color, opacity = 1]) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${opacity}"/>`).join('');
}
// Pieces that fly outward from a point while shrinking.
function burst(t, { x, y, count, from, to, size, colors, stroke = INK }) {
  const reach = 1 - (1 - t) ** 2;
  return Array.from({ length: count }, (_, i) => {
    const angle = (i + 0.35 * (i % 2)) / count * TAU;
    const far = lerp(from, to * (i % 2 ? 0.75 : 1), reach);
    const radius = size * (i % 3 ? 0.75 : 1) * (1 - t);
    return ellipse(x + Math.cos(angle) * far, y + Math.sin(angle) * far + 3 * t * t, radius, radius, colors[i % colors.length], { stroke, width: 0.6 });
  }).join('');
}

const defs = [
  radial('red', [[0, '#ff9c8f'], [0.35, '#f2443d'], [1, '#a30f24']]),
  radial('yellow', [[0, '#fff6b8'], [0.4, '#ffcf33'], [1, '#d98a06']]),
  radial('soap', [[0, '#ffffff', 0.05], [0.7, '#9fe4ff', 0.12], [1, '#b9a5ff', 0.4]], 'cx="50%" cy="50%" r="50%"'),
  linear('soapRim', [[0, '#ffffff'], [0.4, '#8fe3ff'], [0.7, '#c9a7ff'], [1, '#ffb3dc']], 'x1="0" y1="0" x2="1" y2="1"'),
  radial('slime', [[0, '#dcff8a'], [0.4, '#86d234'], [1, '#2f7d2a']]),
  radial('rock', [[0, '#8d7468'], [0.5, '#4d3a3a'], [1, '#241c26']]),
  linear('flame', [[0, '#ff7a1a'], [1, '#e02413']], 'x1="0" y1="0" x2="1" y2="0"'),
  linear('flameMid', [[0, '#ffc531'], [1, '#ff7a1a']], 'x1="0" y1="0" x2="1" y2="0"'),
  linear('wing', [[0, '#ffb52e'], [1, '#e8541c']]),
  linear('feather', [[0, '#8a5a3c'], [1, '#4b2c23']]),
  linear('white', [[0, '#ffffff'], [1, '#bccbe6']]),
  linear('tunic', [[0, '#55c25a'], [1, '#1f7a41']]),
  linear('wood', [[0, '#e9a455'], [0.5, '#a65a24'], [1, '#e9a455']]),
  linear('steel', [[0, '#f4f8ff'], [1, '#8794ab']]),
  linear('rim', [[0, '#5a4a48'], [1, '#2b2430']]),
].join('');

function arrowArt(x, y) {
  return `<g transform="translate(${n(x)} ${n(y)})">` +
    line([[2, 2.5], [27, 2.5]], INK, 1.7) + line([[2, 2.5], [27, 2.5]], '#d9a066', 0.8) +
    path('M 0.5 0.4 L 5 0.4 L 7 2.5 L 5 4.6 L 0.5 4.6 L 2 2.5 Z', '#f2443d', { width: 0.5 }) +
    path('M 25.6 0.4 L 31.6 2.5 L 25.6 4.6 L 26.8 2.5 Z', 'url(#steel)', { width: 0.5 }) + '</g>';
}
// pull: 0 is a resting string, 1 is fully drawn. shake bends a resting string after a shot.
function archerArt({ pull, armed, shake = 0, breath = 0 }) {
  const tipX = lerp(32, 28.5, pull);
  const tipY = lerp(10, 12.5, pull);
  const string = lerp(32, 18.5, pull) + shake;
  const hand = armed ? [string, 32.5] : [29 + wave(breath), 37 + 0.4 * wave(breath)];
  const elbow = armed ? [lerp(24, 9.5, pull), lerp(37.5, 30.5, pull)] : [21, 39];
  const top = 20.5 + 0.35 * wave(breath);
  return [
    // Quiver behind the back
    `<g transform="rotate(-24 12 34)">` + line([[10.6, 24], [10.6, 20]], '#f2443d', 1.8) + line([[13.4, 24], [13.4, 19]], '#f4f8ff', 1.8) +
      path('M 8.8 24 H 15.2 L 14.4 40 H 9.6 Z', '#a65a24') + '</g>',
    limb([[19.5, 44], [16, 51], [12.5, 57.5]], '#8f8a3e', 4),
    limb([[24, 44], [28, 50.5], [29, 57.5]], '#a7a14a', 4),
    path('M 9.6 54 L 15.4 55.4 L 14.8 58.6 Q 18 59 17.8 61.4 H 8 Z', '#7a3f1d'),
    path('M 26 54.4 H 32 L 31.8 58.2 Q 36 58.8 35.8 61.4 H 26 Z', '#8d4c24'),
    // Bow arm, bow and string
    limb([[25, 31], [33, 33], [41.5, 32.5]], '#3da552', 3.4),
    line([[35, 32.9], [38.5, 32.7]], '#7a3f1d', 3.6),
    `<path d="M ${n(tipX)} ${n(tipY)} Q 42 ${n(tipY + 3)} 43.5 27 L 43.5 38 Q 42 ${n(62 - tipY)} ${n(tipX)} ${n(65 - tipY)}" fill="none" stroke="${INK}" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/>`,
    `<path d="M ${n(tipX)} ${n(tipY)} Q 42 ${n(tipY + 3)} 43.5 27 L 43.5 38 Q 42 ${n(62 - tipY)} ${n(tipX)} ${n(65 - tipY)}" fill="none" stroke="#d98b3f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>`,
    line([[43.5, 28.5], [43.5, 36.5]], '#6b3318', 2.4),
    // Body
    path('M 16.5 29.5 Q 21.5 26.8 27 29.5 L 27 40 L 30 47 Q 22 49.5 13.6 47 L 16.4 40 Z', 'url(#tunic)'),
    line([[16.4, 40.2], [27.2, 40.2]], '#6b3318', 2),
    ellipse(23.4, 40.2, 1.3, 1.3, '#ffcf33', { stroke: INK, width: 0.4 }),
    // Head
    path(`M 17.6 ${n(top - 1)} Q 16.6 ${n(top + 6)} 19.6 ${n(top + 7.4)} L 22 ${n(top + 3)} Z`, '#7a3f1d', { width: 0.7 }),
    ellipse(23.6, top + 2, 5.6, 5.9, '#ffc89a', { stroke: INK }),
    ellipse(26.6, top + 1.6, 0.8, 1.2, INK),
    line([[25.4, top - 0.5], [27.8, top - 0.2]], '#7a3f1d', 0.8),
    line([[25.4, top + 5], [27.4, top + 4.6]], '#a8483a', 0.7),
    path(`M 14.6 ${n(top - 0.6)} Q 15.6 ${n(top - 8.4)} 23 ${n(top - 7.6)} Q 27.6 ${n(top - 6.6)} 34 ${n(top - 1.4)} Q 24 ${n(top - 2.6)} 14.6 ${n(top - 0.6)} Z`, 'url(#tunic)'),
    path(`M 19.4 ${n(top - 4)} Q 13 ${n(top - 9 + wave(breath) * 0.5)} 5 ${n(top - 6.4 + wave(breath))} Q 11.6 ${n(top - 3)} 19.4 ${n(top - 4)} Z`, 'url(#red)', { width: 0.7 }),
    // String, arrow and hands, in front
    line([[tipX, tipY], [string, 32.5], [tipX, 65 - tipY]], INK, 1.3),
    line([[tipX, tipY], [string, 32.5], [tipX, 65 - tipY]], '#eef2f8', 0.7),
    armed ? arrowArt(string, 30) : '',
    ellipse(43, 32.5, 2.1, 2.2, '#ffc89a', { stroke: INK, width: 0.7 }),
    limb([[18.6, 31.4], elbow, hand], '#55c25a', 3.4),
    ellipse(hand[0], hand[1], 2, 2, '#ffc89a', { stroke: INK, width: 0.7 }),
  ].join('');
}
function balloonArt(fill, t) {
  const string = Array.from({ length: 13 }, (_, i) => [12.5 + wave(t, -i / 9) * 0.22 * i, 26 + i * 1.55]);
  return line(string, INK, 1.5) + line(string, '#e8edf5', 0.7) +
    path('M 10.6 26.4 L 12.5 23.6 L 14.4 26.4 Z', fill, { width: 0.7 }) +
    path('M 12.5 24.4 C 6 21 2.9 16 2.9 10.8 C 2.9 4.8 7 0.6 12.5 0.6 C 18 0.6 22.1 4.8 22.1 10.8 C 22.1 16 19 21 12.5 24.4 Z', fill) +
    ellipse(8.4, 7, 1.9, 3.2, '#ffffff', { extra: 'opacity="0.75" transform="rotate(28 8.4 7)"' });
}
function balloonPopArt(fill, light, t) {
  const flash = Math.max(0, 1 - t * 3);
  const shards = Array.from({ length: 7 }, (_, i) => {
    const angle = i / 7 * TAU + 0.4;
    const far = 3 + 7 * (1 - (1 - t) ** 2);
    const [x, y] = [12.5 + Math.cos(angle) * far, 12 + Math.sin(angle) * far + 7 * t * t];
    const s = 4.2 * (1 - t);
    return `<g transform="translate(${n(x)} ${n(y)}) rotate(${n(angle * 57 + t * 200)}) scale(${n(s / 4)})">` + path('M -3 -2 Q 1 -4 3 0 Q 0 1 -1 4 Z', fill, { width: 0.8 }) + '</g>';
  }).join('');
  const string = Array.from({ length: 10 }, (_, i) => [12.5 + wave(t, -i / 7) * (0.6 + i * 0.15), 26 + 4 * t + i * 1.55]);
  return `<g opacity="${n(1 - t * t)}">` + line(string, INK, 1.4) + line(string, '#e8edf5', 0.7) + '</g>' +
    (flash ? ellipse(12.5, 12, 4 + 18 * t, 4 + 18 * t, light, { extra: `opacity="${n(flash)}"` }) : '') + shards;
}
function bubbleArt(t) {
  const [rx, ry] = [13.4 + 0.45 * wave(t), 13.4 - 0.45 * wave(t)];
  return ellipse(16, 16, rx, ry, 'url(#soap)', { stroke: 'url(#soapRim)', width: 1.3 }) +
    `<g transform="rotate(${n(8 * wave(t))} 16 16)">` + line([[7.2, 13], [8.6, 9.8], [11.4, 7.4]], '#ffffff', 1.6) + ellipse(13.8, 6.6, 0.9, 0.7, '#ffffff') +
    line([[20.6, 25.2], [23.4, 23.2]], '#ffd6f0', 1) + '</g>';
}
function butterflyArt(t) {
  const open = 0.66 + 0.34 * Math.cos(t * TAU);
  const wing = side => `<g transform="translate(9 9) scale(${n(side * open)} 1)">` +
    path('M 0.4 -1 C 2 -7 7.6 -8 7.8 -5 C 8 -2 5 0.4 0.4 0.6 Z', 'url(#wing)', { width: 0.8 }) +
    path('M 0.4 0.4 C 4 0 6.6 2 5.8 4.6 C 5 7.4 1.8 6 0.4 1.6 Z', '#ffd257', { width: 0.8 }) + ellipse(5.6, -4.8, 1, 1, '#ffffff') + '</g>';
  return wing(-1) + wing(1) + line([[9, 5.6], [7.4, 3]], INK, 0.6) + line([[9, 5.6], [10.6, 3]], INK, 0.6) + line([[9, 6.4], [9, 13]], INK, 1.7);
}
function slimeArt(t) {
  const squash = wave(t);
  const top = 2.6 - 1.4 * squash;
  const side = 0.7 * squash;
  const eye = x => ellipse(x, 11.4 - squash * 0.6, 2.3, 2.7, '#ffffff', { stroke: INK, width: 0.7 }) + ellipse(x - 0.8, 11.8 - squash * 0.6, 1, 1.4, INK);
  return path(`M ${n(1.4 + side)} 22.6 C ${n(1 + side)} 18 ${n(4.6 + side)} 18 5.4 13 C 6.4 ${n(top + 2)} 11 ${n(top)} 16 ${n(top)} C 22 ${n(top)} 25.6 ${n(top + 3)} 26.6 13 C 27.4 18 ${n(31 - side)} 18 ${n(30.6 - side)} 22.6 Q 27 ${n(21.4 + squash * 0.5)} 23.4 22.8 Q 19.6 ${n(21.4 - squash * 0.5)} 16 23 Q 12 ${n(21.4 + squash * 0.5)} 8.6 22.8 Q 5 21.6 ${n(1.4 + side)} 22.6 Z`, 'url(#slime)') +
    ellipse(19.4, top + 3.6, 3.4, 1.5, '#ffffff', { extra: `opacity="0.65" transform="rotate(16 19.4 ${n(top + 3.6)})"` }) +
    ellipse(22.6, 16.6 + squash * 0.6, 1.4, 1.4, '#dcff8a', { extra: 'opacity="0.7"' }) + ellipse(19.4, 19 - squash * 0.6, 0.9, 0.9, '#dcff8a', { extra: 'opacity="0.7"' }) +
    eye(8.8) + eye(14.4) + path(`M 9 16.4 Q 11.4 ${n(18.6 + squash * 0.4)} 14 16.4 Q 11.4 17 9 16.4 Z`, INK, { width: 0.5 });
}
function flame(t, reach, spread, fill, offset, outlined) {
  const tip = (base, k, amount) => base + amount * wave(t, offset + k);
  return path(`M 10 ${n(12 - spread)} Q 18 ${n(12 - spread * 1.15)} ${n(tip(reach * 0.72, 0, 1.6))} ${n(12 - spread * 0.8)} Q ${n(reach * 0.62)} ${n(12 - spread * 0.42)} ${n(tip(reach, 0.35, 1.8))} ${n(tip(12, 0.6, 1.2))} Q ${n(reach * 0.62)} ${n(12 + spread * 0.42)} ${n(tip(reach * 0.76, 0.7, 1.6))} ${n(12 + spread * 0.78)} Q 18 ${n(12 + spread * 1.15)} 10 ${n(12 + spread)} Z`,
    fill, outlined ? {} : { stroke: 'none' });
}
function fireballArt(t) {
  return flame(t, 37, 9.4, 'url(#flame)', 0, true) + flame(t, 31, 6.8, 'url(#flameMid)', 0.3) + flame(t, 24, 4, '#fff0a0', 0.6) +
    path('M 3 8.6 L 7 3.8 L 12.6 3.2 L 17.4 6.8 L 18.6 12.6 L 16.2 18.2 L 10.8 20.8 L 5 18.8 L 1.6 13.6 Z', 'url(#rock)') +
    line([[5, 11], [8.4, 12.6], [9.6, 16.6]], '#ff8a1f', 1.1) + line([[8.4, 12.6], [12.4, 9.4], [12, 6.4]], '#ffb52e', 1) + line([[12.4, 9.4], [15.8, 11.4]], '#ff8a1f', 0.9);
}
// Wing hinged on the back; lift goes from 1 (up) to -1 (down). back is the direction of the tail.
function birdWing({ x, y, lift, back, length, depth, fill, detail }) {
  const at = (along, up) => [x + back * along, y - up * lift * length];
  const [front, tip] = [at(-depth * 0.35, 0), at(depth * 0.75, 1)];
  const scallops = [at(depth * 1.15, 0.8), at(depth * 1.05, 0.66), at(depth * 1.35, 0.5), at(depth * 1.15, 0.36), at(depth * 1.35, 0.2), at(depth, 0)];
  return path(`M ${points([front])} Q ${points([at(-depth * 0.25, 0.7)])} ${points([tip])} L ${points(scallops)} Z`, fill, { width: 0.8 }) +
    line([at(depth * 0.2, 0.25), at(depth * 0.85, 0.62)], detail, 0.7) + line([at(depth * 0.35, 0.12), at(depth * 0.95, 0.36)], detail, 0.7);
}
function vultureArt(t) {
  const lift = Math.cos(t * TAU);
  const bob = -0.7 * lift;
  return `<g transform="translate(0 ${n(bob)})">` +
    birdWing({ x: 19, y: 15, lift: lift * 0.92, back: 1, length: 11.5, depth: 7, fill: '#3b2522', detail: '#2a1a1a' }) +
    path('M 28 15 L 38.6 14.6 L 36.4 17 L 38.4 18.6 L 35.6 19.6 L 36.6 21.4 L 27 20 Z', 'url(#feather)', { width: 0.8 }) +
    line([[22, 20.6], [24, 23]], '#d9a066', 1) + line([[25, 20.6], [27, 22.8]], '#d9a066', 1) +
    path('M 12.6 16 Q 17 11.4 25 13 Q 31 14.6 30 18 Q 25 22.4 18 21 Q 13.4 19.8 12.6 16 Z', 'url(#feather)') +
    limb([[13, 16.6], [9.6, 17.6], [7.6, 15.6]], '#e2766a', 2) +
    ellipse(13.6, 16.6, 2.3, 3, '#f1e2c4', { stroke: INK, width: 0.7 }) +
    ellipse(7, 14.6, 2.7, 2.4, '#e2766a', { stroke: INK, width: 0.8 }) +
    path('M 4.8 13.6 Q 1.4 13.6 1.4 17.6 Q 3 16 5.2 16 Z', '#ffd257', { width: 0.7 }) +
    ellipse(6.6, 14.2, 0.8, 0.8, '#fff6b8') + ellipse(6.4, 14.3, 0.4, 0.5, INK) + line([[5.4, 12.9], [7.8, 13.4]], INK, 0.7) +
    birdWing({ x: 21, y: 15.4, lift, back: 1, length: 12, depth: 8, fill: 'url(#feather)', detail: '#b98258' }) + '</g>';
}
function doveArt(t) {
  const lift = Math.cos(t * TAU);
  const bob = -0.5 * lift;
  return `<g transform="translate(0 ${n(bob)})">` +
    birdWing({ x: 17.4, y: 12.4, lift: lift * 0.92, back: -1, length: 9.8, depth: 5.6, fill: '#a9bbdb', detail: '#8ea3c8' }) +
    path('M 9 12.6 L 1.2 11 L 2.8 13.2 L 1 14.8 L 3.4 15.8 L 2.8 17.4 L 10 16.4 Z', 'url(#white)', { width: 0.8 }) +
    // The message
    path('M 13.6 18.4 H 20 V 22 H 13.6 Z', '#fff6d8', { width: 0.6 }) + line([[13.8, 18.6], [16.8, 20.4], [19.8, 18.6]], '#c8553d', 0.6) +
    path('M 7.6 14 Q 11 9.6 18 10.4 Q 21.4 7.2 25 7.4 Q 28 8 27.6 10.8 Q 26.6 13.4 23.8 14.6 Q 20 18.8 13.6 18 Q 8.8 17.2 7.6 14 Z', 'url(#white)') +
    path('M 27.2 9 L 30.8 10.4 L 27.2 11.6 Z', '#ff9d2e', { width: 0.6 }) + ellipse(25.2, 9.8, 0.75, 0.9, INK) +
    birdWing({ x: 15.6, y: 12.8, lift, back: -1, length: 10.6, depth: 6.4, fill: 'url(#white)', detail: '#a9bbdb' }) + '</g>';
}
function targetArt(lit) {
  const ring = (scale, fill) => ellipse(37, 40, 16.6 * scale, 39 * scale, fill, { stroke: INK, width: 0.7 });
  return path('M 37 1 H 43 A 16.6 39 0 0 1 43 79 H 37 Z', 'url(#rim)') + ellipse(43, 40, 16.4, 39, 'url(#rim)') +
    ring(1, lit ? '#ffffff' : '#fbf3df') + ring(0.8, lit ? '#5b6580' : '#2d3447') + ring(0.6, lit ? '#7cc8ff' : '#2f8fe8') +
    ring(0.4, lit ? '#ff8d84' : '#ee3f3a') + ring(0.2, lit ? '#fff3a8' : '#ffcf33') +
    `<path d="M 25 18 Q 28 8 35 5" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" opacity="0.7"/>`;
}

const DRAWINGS = {
  arrow: () => arrowArt(0, 0),
  archer_draw: (t, frame, frames) => archerArt({ pull: 1 - (1 - frame / (frames - 1)) ** 2, armed: true }),
  archer_release: t => archerArt({ pull: 0, armed: false, shake: 2.6 * Math.cos(t * TAU * 1.5) * (1 - t) ** 1.5 }),
  archer_empty: t => archerArt({ pull: 0, armed: false, breath: t }),
  balloon_red: t => balloonArt('url(#red)', t),
  balloon_yellow: t => balloonArt('url(#yellow)', t),
  balloon_red_pop: t => balloonPopArt('url(#red)', '#ffd0c8', t),
  balloon_yellow_pop: t => balloonPopArt('url(#yellow)', '#fff6b8', t),
  bubble: bubbleArt,
  bubble_pop: t => ellipse(16, 16, 13.4 + 1.6 * t, 13.4 + 1.6 * t, 'none', { stroke: 'url(#soapRim)', width: 1.2 * (1 - t), extra: `opacity="${n(1 - t)}" stroke-dasharray="${n(5 - 4 * t)} ${n(1 + 5 * t)}"` }) +
    burst(t, { x: 16, y: 15, count: 10, from: 11, to: 15, size: 1.7, colors: ['#ffffff', '#8fe3ff', '#ffb3dc'], stroke: 'none' }),
  butterfly: butterflyArt,
  slime: slimeArt,
  slime_pop: t => burst(t, { x: 16, y: 11, count: 11, from: 3, to: 10, size: 5, colors: ['#86d234', '#dcff8a', '#4ea52f'] }),
  fireball: fireballArt,
  fireball_pop: t => ellipse(14, 12, 6 + 5 * t, 6 + 5 * t, '#fff0a0', { extra: `opacity="${n((1 - t) ** 2)}"` }) +
    burst(t, { x: 14, y: 11, count: 12, from: 3, to: 12, size: 4, colors: ['#ffc531', '#4d3a3a', '#ff7a1a', '#e02413'] }),
  vulture: vultureArt,
  vulture_pop: t => burst(t, { x: 20, y: 13, count: 12, from: 3, to: 14, size: 4, colors: ['#8a5a3c', '#f1e2c4', '#4b2c23'] }),
  dove: doveArt,
  target: (t, frame) => targetArt(frame === 1),
};
module.exports = { DRAWINGS, defs };

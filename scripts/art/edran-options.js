// Samples of a new Edran, to choose from. Nothing here is in the game yet: scripts/preview-edran.js renders it.
// Same places as archerArt in drawings.js: the string, the arrow, the grip and the soles do not move.
module.exports = ({ INK, white, BONE, WOOD, AMBER, CROW, STRAP, n, mix, wave, path, line, polygon, rect, shaded, sleeve, lanternArt, arrowArt, boneLimb, spareArrow }) => {
  const CLOAK = ['#22232d', '#383b49', '#5d6375'];
  const RIM = '#98a3ba';
  const HIDE = ['#33231f', '#5a3f33', '#8d684c'];
  const IRON = ['#3a404d', '#69727f', '#b3bcc6'];
  const WINE = ['#3d1820', '#6e2830', '#9c4240'];
  const FUR = ['#4d4743', '#857b70', '#c0b6a5'];
  const FLESH = ['#7d5548', '#b98768', '#e2b591'];
  const HAIR = ['#1f1a1f', '#3b2f30', '#6a5a55'];
  const GRAY = '#a39b95';
  const PALE = '#c9d3df';
  const PALETTE = [...new Set([INK, white, CLOAK, RIM, HIDE, IRON, WINE, FUR, FLESH, HAIR, GRAY, PALE, BONE, WOOD, AMBER, CROW, STRAP].flat())];

  // A drawing typed pixel by pixel, for what is too small for shapes: the face.
  const KEY = {
    K: INK, h: HAIR[0], H: HAIR[1], L: HAIR[2], G: GRAY, s: FLESH[0], S: FLESH[1], T: FLESH[2], r: '#7d5548', w: PALE, W: white,
    c: CLOAK[0], C: CLOAK[1], D: CLOAK[2], R: RIM, a: AMBER[1], A: AMBER[2], o: AMBER[0], b: HIDE[0], B: HIDE[1], v: WINE[0], V: WINE[1], i: IRON[0], I: IRON[1], J: IRON[2],
  };
  function pixels(x, y, rows) {
    return rows.map((row, j) => [...row.matchAll(/([^.])\1*/g)].map(run => rect(x + run.index, y + j, run[0].length, 1, KEY[run[1]])).join('')).join('');
  }
  const FACE = [
    '........KKKKKKKK........',
    '......KKHLLLHHHHKK......',
    '.....KHLGGLLHHHHHHK.....',
    '....KHLGLLHHHHhHHHHK....',
    '...KHLLLHHHhhHHHhhHhK...',
    '...KHLLHHhhHHhhsTTThK...',
    '..KhLLHHhHHhhsSSTTTTK...',
    '..KHLHHhHHhhsSSSTTTTK...',
    '..KHLHHhHhhsSSSSSTTTK...',
    '..KhLHhHHhsShhhhhShhK...',
    '..KhLHhHhssShKwKsShwK...',
    '..KhHHhHhsSSSsssTSSsK...',
    '..KHHhHHhsSTSSSsTTSSKK..',
    '..KHLhHHhssSTSSsSTTTTK..',
    '.KKhLhHhhssSSTssSTTTSK..',
    'KHhhhHhhhssSSShKssKK....',
    '..KhHhhHhhhsShhHHhhhK...',
    '.KhHHhHhhHhhhKKKKKhK...',
    '..KHLHhHhhHHhhhsSShhK...',
    'KHHhhHhhhHHhHHHGHhK.....',
    '..KhHhHhhhhhHHLGLHhK....',
    '..KKhhHhhhshhhHHHhK.....',
    '...KhKhhhsssKKKKKK......',
    '....K.KhhssssK..........',
    '.......KKsssK...........',
  ];
  // The same man under a hood: brow and eyes in the dark, the lantern lights the cheek and the beard.
  const HOODED = [
    '..........KKKKKK........',
    '.......KKKRRRDDDKK......',
    '.....KKRRDDDDCCCCCKK....',
    '....KRRDDDCCCCCCCCCCK...',
    '...KRDDDCCCCCCcCCCCCCK..',
    '...KRDDCCCCCccccCCCCCDK.',
    '..KRDDCCCCcccCCCCccCCDK.',
    '..KRDCCCCccCCCccccccCCDK',
    '..KRDCCCccCCcchhhhhhcCDK',
    '..KDDCCCcCCchhhhhhhhhcK.',
    '..KDCCCcCCchhsKKKKhKKcK.',
    '..KDCCCcCCchssKwWKsKwK..',
    '..KDCCccCCchsssKKsSsKK..',
    '..KDCCcCCCchsSsssSSSsKK.',
    '..KDCCcCCCchsSTssSTTTSK.',
    '..KDCCcCCCchhsSTssSTTsK.',
    '.KRDCCcCCCchhhsShhKssK..',
    '.KDDCCccCCchhhhhhHHhhK..',
    'KRDDCCCcCCcchHhhKKKKhK..',
    'KRDCCCccCCCchHHhhSShhK..',
    'KDDCCCCcCCCchhHHHLGLhK..',
    'KDCCCCccCCCCchhHLGLhK...',
    '.KDCCCCccCCCCchhhhhK....',
    '.KKDCCCCccCCCCKKKKCK....',
    '...KKKCCCCCCCCCCCCK.....',
  ];
  // An older one: hair cropped at the sides and tied, gray beard to the chest, a cloth band over the lost eye.
  const VETERAN = [
    '.........KKKKKKKK.......',
    '.......KKLGGGLLHHKK.....',
    '......KLGGLLLHHHHHHK....',
    '.KKK.KLGGLLHHHhHHHHhK...',
    'KLGLKKLGLLHHhhhhhhHhhK..',
    'KGLLHKLLHHhhhhhSSTTThK..',
    'KLLHHKhhhhhhssSSTTTTTK..',
    '.KLHHKhhhhhbbSSSSTTTTK..',
    '.KLHKKhhhhssbbbSSSTTTK..',
    '..KK.KhhsShsSbbbbbbShK..',
    '.....KhsTSssSSbbBBbbbK..',
    '.....KhsTsssSSSbbBbSsK..',
    '.....KhssSsSTSSSbbTSSKK.',
    '......KhssSSSTSSsSTTTTK.',
    '......KhhsSSSSTssSTTTSK.',
    '......KhLhSSSSshhKssKK..',
    '......KhLLhSShLGGLhhLK..',
    '......KhLGLhhLLKKKKKLK..',
    '......KKLGGLLLLLsSLLGK..',
    '.......KhLGGLGGLLGGLGK..',
    '.......KhLLGGLGGGGGLK...',
    '.......KshLLGGGWGGGLK...',
    '.......KsshLLGGGWGLK....',
    '........KsshLLGGGGLK....',
    '.........KKsKLLGGLK.....',
    '............KKLGLK......',
    '..............KKK.......',
  ];

  const mail = (d, area) => shaded(d, IRON[0], []) + `<g>${area.map(([x, y, w, h]) => Array.from({ length: h }, (_, j) => Array.from({ length: Math.ceil(w / 2) }, (_, i) => rect(x + i * 2 + j % 2, y + j, 1, 1, IRON[j % 2 ? 1 : 2])).join('')).join('')).join('')}</g>`;
  function feather([x, y], [tx, ty], wide, tones = CROW) {
    const [dx, dy] = [tx - x, ty - y];
    const size = Math.hypot(dx, dy);
    const at = (along, side) => [x + dx * along - dy / size * wide * side, y + dy * along + dx / size * wide * side];
    return polygon([at(0, 0.6), at(0.55, 1), at(1, 0), at(0.55, -1), at(0, -0.6)], tones[1]) + line([at(0.1, 0), at(0.8, 0)], tones[2], 0.9);
  }
  // Heavy cloth to the ankles, in rags, with the light along its back.
  function cloak(wind, lift, tones = CLOAK) {
    const hem = (x, y, loose = 1) => `${n(x + wind * loose)} ${n(y + lift * loose)}`;
    return shaded(`M 52 36 Q 34 37 28 49 Q 21 62 16 74 Q 10 83 ${hem(3, 90)} L ${hem(11, 91)} L ${hem(8, 100)} L ${hem(17, 94, 0.9)} L ${hem(18, 102, 0.8)} L ${hem(25, 96, 0.7)} L ${hem(29, 102.6, 0.4)} L ${hem(34, 94, 0.4)} L ${hem(40, 101, 0.3)} L 45 91 L 50 95 L 56 70 L 60 42 Z`, tones[1], [
      [`M 46 44 Q 42 70 ${hem(27, 104, 0.6)} L 62 104 L 62 40 Z`, tones[0]],
      [`M 32 46 Q 25 58 21 70 Q 15 82 ${hem(6, 90)} L ${hem(12, 91)} Q 23 78 28 66 Q 31 54 40 44 Z`, tones[2]],
      [`M 36 62 Q 32 80 ${hem(20, 97, 0.8)} L ${hem(23, 97, 0.7)} Q 34 82 38 62 Z`, tones[0]],
      [`M 47 62 Q 44 82 ${hem(36, 98, 0.4)} L ${hem(39, 98, 0.3)} Q 47 82 49 62 Z`, tones[1]],
    ]) + line([[30, 48], [26, 56], [20, 69], [15, 78], [n(8 + wind * 0.8), n(86 + lift * 0.8)]], RIM, 1);
  }
  function legs() {
    return shaded('M 45 66 L 56 68 L 50 81 L 43 92 L 33 89 L 39 78 Z', HIDE[0], [['M 45 68 L 48 68 L 42 80 L 37 88 L 35 87.5 L 40 78 Z', HIDE[1]]]) +
      shaded('M 51 66 L 63.5 66 L 69 79 L 68 91 L 59 91 L 60 81 L 53 74 Z', HIDE[0], [['M 59 68 L 63 68 L 67.5 79.5 L 66.5 88 L 63 88 L 63.5 80 Z', HIDE[1]]]) +
      // Boots with iron on the shins
      shaded('M 33 85 L 44 89.5 L 40 97 L 40.5 103.4 L 20 103.4 Q 19 100.5 23 99 L 29.5 95.5 Z', CLOAK[0], [['M 32.5 87 L 36 88.5 L 32 96 L 24 100.6 L 22 100.4 L 29.5 95 Z', CLOAK[2]]]) +
      shaded('M 58.5 86 L 69.5 86 L 69.8 96 L 78 99.3 Q 81 101 80 103.4 L 58.5 103.4 Z', CLOAK[0], [['M 64 97 L 69 97 L 76 100 L 74 101.4 L 65 100 Z', CLOAK[2]]]) +
      shaded('M 62.5 82 L 69 81 L 71 86 L 70.6 95.6 L 64 95.6 Z', IRON[1], [['M 62 82 L 65.4 82 L 66.4 96 L 62 96 Z', IRON[0]], ['M 68 83 L 69.6 86 L 69.4 93 L 68.4 93 Z', IRON[2]]]) +
      line([[59.5, 89], [70, 89]], STRAP, 1.2) + line([[31, 92], [40, 95.5]], STRAP, 1.2);
  }
  // The lead tags of the graves he keeps, a name scratched in each.
  function tags(sway) {
    return [[46, 68, 7], [50, 69, 9]].map(([x, y, drop], i) => {
      const left = Math.round(x + sway * (i ? 1 : 0.6));
      return line([[x + 1.5, y - 3], [left + 1.5, y + drop - 3]], HIDE[2], 1) + rect(left - 1, y + drop - 3, 5, 8, INK) + rect(left, y + drop - 2, 3, 6, IRON[1]) + rect(left, y + drop - 2, 3, 1, IRON[2]) + rect(left, y + drop, 3, 1, IRON[0]) + rect(left, y + drop + 2, 2, 1, IRON[0]);
    }).join('');
  }
  function belt() {
    return polygon([[42, 61.6], [65, 61.6], [65, 66.4], [42, 66.4]], HIDE[0]) + rect(43, 62, 21, 1, HIDE[2]) + rect(56, 62, 5, 4, BONE[1]) + rect(57, 63, 3, 2, INK) +
      shaded('M 46 64 L 53 64 L 53 71 L 46 71 Z', HIDE[1], [['M 46 68 L 54 68 L 54 72 L 46 72 Z', HIDE[0]]]) + rect(49, 66, 2, 2, BONE[1]);
  }

  const OPTIONS = {
    // 1. Bare head, shoulder-length hair, mail and wine cloth under a worn jerkin, fur and crow feathers on the shoulders.
    warden: {
      head: FACE, at: [43, 13], arm: [IRON, HIDE], quiver: HIDE,
      cloak,
      torso: () => shaded('M 42 62 L 65 62 L 69 77 L 65 84 L 61 78 L 55 86 L 50 80 L 42 87 L 41 74 Z', WINE[1], [['M 41 62 L 50 62 L 50 90 L 40 90 Z', WINE[0]], ['M 62 64 L 64.6 64 L 67.6 76 L 65 80 Z', WINE[2]]]) +
        shaded('M 53 64 L 62 64 L 64 79 L 59 84 L 54 77 Z', HIDE[1], [['M 53 64 L 57 64 L 57 86 L 53 86 Z', HIDE[0]]]) +
        shaded('M 44 41 Q 50 38 58 39 L 67.6 42 L 68 51 Q 65 55 65 62 L 65 64 L 42.5 64 Q 43 55 42 49 Z', HIDE[1], [['M 40 40 L 50 42 L 51 66 L 40 66 Z', HIDE[0]], ['M 62 44 L 67 45 Q 64 52 63.6 60 L 61 60 Z', HIDE[2]]]) +
        [51, 55, 59].map(y => rect(52, y, 12, 1, HIDE[0]) + rect(54, y - 1, 1, 1, BONE[1]) + rect(61, y - 1, 1, 1, BONE[1])).join('') +
        line([[47, 44], [64, 60]], INK, 4) + line([[47, 44], [64, 60]], HIDE[2], 2) + rect(55, 51, 4, 4, INK) + rect(56, 52, 2, 2, BONE[1]) + belt(),
      mantle: breath => [[[47, 45], [31, 54]], [[50, 47], [36, 61]], [[53, 47], [43, 62]]].map(([from, to], i) => feather(from, [to[0] + 0.5 * wave(breath, i / 6), to[1]], 3)).join('') +
        shaded('M 58 39 L 65 41 L 69 44 L 67 46.4 L 69 49.4 L 64 48.6 L 62 52 L 58 48 L 55 52.6 L 51 48 Z', FUR[1], [['M 50 46 L 70 46 L 70 54 L 50 54 Z', FUR[0]]]),
      over: () => shaded('M 30 43 L 33 39.6 L 31 37 L 36 35.6 L 36.6 31.6 L 41 32.6 L 44 30.6 L 49 35 L 57 37.4 L 63 40.4 L 60 43 L 62 47 L 57 46.6 L 56 52 L 52 49 L 49 55 L 45.6 50.6 L 42 56 L 39 50.6 L 34 54 L 34 48.6 L 29 49.6 L 32 46 Z', FUR[1], [
        ['M 28 47 L 64 44 L 62 58 L 30 58 Z', FUR[0]], ['M 33 37 L 44 31 L 52 36.6 L 45 37 L 35 41 Z', FUR[2]]]) +
        [[39, 49, 37, 52], [45, 49, 43, 53], [51, 48, 50, 52], [40, 36, 38, 40]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], FUR[2], 1)).join('') + line([[55, 43], [64, 53]], INK, 4) + line([[55, 43], [64, 53]], HIDE[2], 2),
    },
    // 2. A deep hood over the same clothes: the face in shadow, a cape of crow feathers, a lantern that lights him from below.
    hooded: {
      head: HOODED, at: [42, 13], arm: [CLOAK, HIDE], quiver: HIDE, light: true,
      cloak,
      torso: () => shaded('M 42 62 L 65 62 L 69 78 L 65 85 L 61 79 L 55 88 L 50 82 L 42 89 L 41 74 Z', CLOAK[1], [['M 41 62 L 52 62 L 50 90 L 40 90 Z', CLOAK[0]], ['M 61 64 L 64.6 64 L 67.6 77 L 65 80 Z', CLOAK[2]]]) +
        shaded('M 53 64 L 61 64 L 62 77 L 58 82 L 54 77 Z', WINE[1], [['M 53 64 L 56 64 L 56 84 L 53 84 Z', WINE[0]]]) +
        shaded('M 44 41 Q 50 38 58 39 L 67.6 42 L 68 51 Q 65 55 65 62 L 65 64 L 42.5 64 Q 43 55 42 49 Z', HIDE[1], [['M 40 40 L 51 42 L 52 66 L 40 66 Z', HIDE[0]], ['M 62 44 L 67 45 Q 64 52 63.6 60 L 61 60 Z', HIDE[2]]]) +
        [54, 58].map(y => rect(52, y, 12, 1, HIDE[0]) + rect(58, y - 1, 2, 1, BONE[1])).join('') + belt(),
      mantle: breath => [[[45, 44], [29, 50]], [[46, 46], [30, 58]], [[49, 47], [36, 63]], [[53, 48], [44, 64]], [[58, 47], [53, 61]], [[62, 46], [62, 58]], [[64, 44], [71, 53]]].map(([from, to], i) => feather(from, [to[0] + 0.6 * wave(breath, i / 7), to[1]], 3.2)).join('') +
        [[[47, 40], [33, 45]], [[49, 41], [38, 52]], [[53, 42], [46, 54]], [[58, 42], [55, 53]], [[62, 41], [66, 50]]].map(([from, to]) => feather(from, to, 2.8)).join('') +
        shaded('M 46 37 Q 54 41 65 38 L 67 41.6 Q 56 47 44 42 Z', CLOAK[1], [['M 45 37 L 52 39.4 L 50 42 L 44 41 Z', CLOAK[2]]]) + rect(60, 41, 4, 4, INK) + rect(61, 42, 2, 2, BONE[1]),
      over: breath => [[[44, 38], [28, 42]], [[45, 40], [31, 49]], [[48, 41], [38, 52]], [[52, 41], [46, 50]], [[55, 40], [54, 47]]].map(([from, to], i) => feather(from, [to[0] + 0.5 * wave(breath, i / 5), to[1]], 3)).join('') + shaded('M 41 36 Q 50 40 61 38 L 62 41 Q 51 44 41 40 Z', CLOAK[1], [['M 40 35 L 49 38 L 48 41 L 40 40 Z', CLOAK[2]]]),
    },
    // 3. An old veteran: one eye, gray beard, an iron shoulder with dents and a shroud wound around the neck.
    veteran: {
      head: VETERAN, at: [43, 11], arm: [CLOAK, HIDE], quiver: HIDE,
      cloak: (wind, lift) => cloak(wind, lift, ['#30211f', '#4f362f', '#77543f']),
      torso: () => shaded('M 42 62 L 65 62 L 69 77 L 65 84 L 61 78 L 55 86 L 50 80 L 42 87 L 41 74 Z', CLOAK[1], [['M 41 62 L 52 62 L 50 90 L 40 90 Z', CLOAK[0]], ['M 62 64 L 64.6 64 L 67.6 76 L 65 80 Z', CLOAK[2]]]) +
        mail('M 44 41 Q 50 38 58 39 L 67.6 42 L 68 51 Q 65 55 65 62 L 65 64 L 42.5 64 Q 43 55 42 49 Z', [[53, 43, 12, 18]]) +
        shaded('M 53 48 L 66 48 L 65 62 L 54 62 Z', IRON[0], [['M 60 49 L 65 49 L 64 60 L 61 60 Z', IRON[1]], ['M 62 50 L 64 50 L 63.4 57 L 62.4 57 Z', IRON[2]]]) + belt(),
      mantle: breath => shaded(`M 48 41 Q 40 44 37 52 L ${n(31 + wave(breath))} 66 L ${n(35 + wave(breath))} 65 L ${n(36 + wave(breath))} 71 L 43 58 L 48 47 Z`, FUR[2], [['M 46 44 Q 42 56 35 74 L 48 60 L 52 44 Z', FUR[1]]]) +
        [[41, 52], [39, 57], [36, 62]].map(([x, y]) => rect(x, y, 3, 1, WINE[1])).join(''),
      over: () => shaded('M 30 50 Q 28 38 39 34.4 Q 53 33 57 44 L 56 52 Q 51 50 46 52 Q 39 53 34 57 Z', IRON[1], [['M 29 48 Q 44 45 58 49 L 57 58 L 30 60 Z', IRON[0]], ['M 32.6 42 Q 34 37.4 42 35.8 L 45 37 Q 38 38 34.6 43 Z', IRON[2]]]) + line([[35, 47], [45, 43.6], [56, 45]], INK, 1) + rect(39, 46, 1, 1, BONE[1]) + rect(50, 45, 1, 1, BONE[1]) + rect(46, 40, 3, 1, IRON[0]) + rect(48, 41, 2, 1, IRON[0]) +
        shaded('M 43 34.6 Q 52 39 64 37 L 68 41 Q 58 46.4 43 40.6 Z', FUR[2], [['M 42 38.6 Q 56 44 70 39 L 68 46 L 42 46 Z', FUR[1]]]) + line([[47, 38], [56, 41], [64, 40]], FUR[0], 1),
    },
  };

  function archer(name, { pose = { hand: [54, 43.5], elbow: [28, 41] }, string = 57, arrow = 57, breath = 0 } = {}) {
    const option = OPTIONS[name];
    const bend = Math.max(0, 80.5 - string) / 26;
    const tip = [79.5 - 2.4 * bend, 2 + 3 * bend];
    const wind = 2.4 * wave(breath, 0.45);
    const lift = 1.3 * wave(breath, 0.7);
    const head = Math.round(0.7 * wave(breath));
    const { hand, elbow } = pose;
    const wrist = mix(elbow, hand, 0.8);
    const [cloth, guard] = option.arm;
    return '<g transform="translate(0 6)">' + [
      option.cloak(wind, lift), legs(), option.torso(), tags(0.8 * wave(breath, 0.1)),
      lanternArt(66, 71 + Math.round(0.6 * wave(breath, 0.2))),
      `<g transform="translate(32 61) rotate(24)">` + spareArrow(-6, -14) + spareArrow(1, -12) + spareArrow(-3, -16) +
        shaded('M -6 -3 L 7 -3 L 5.5 24 Q 0 27 -4.5 24 Z', option.quiver[0], [['M -5 -3 L -1.5 -3 L -1.5 24 L -4 24 Z', option.quiver[1]]]) + polygon([[-7, -5], [8, -5], [8, -1], [-7, -1]], IRON[1]) + line([[-5.5, 12], [6, 12]], IRON[1], 1.4) + '</g>',
      sleeve([[65, 46], [78, 47]], cloth, 7.4) + sleeve([[78, 47], [89, 46.4]], guard, 6.2) + line([[81, 44], [81, 50]], IRON[2], 1.1) + line([[86, 44], [86, 49.6]], IRON[2], 1.1),
      `<g transform="translate(0 ${head})">` + pixels(...option.at, option.head) + '</g>',
      option.mantle(breath),
      boneLimb(1, bend) + boneLimb(-1, bend) + polygon([[90.4, 39], [96, 39], [97, 43], [97, 49], [96, 53], [90.4, 53]], STRAP) + rect(91, 40, 5, 1, HIDE[2]) + rect(91, 51, 5, 1, HIDE[2]),
      line([tip, [string, 42.5], [tip[0], 92 - tip[1]]], white),
      arrow === null ? '' : arrowArt(arrow, 40),
      shaded('M 89.5 43 L 95 42.5 L 97.4 44.5 L 97.4 48.5 L 95 50.4 L 89.5 50 Z', HIDE[1], [['M 89 47.5 L 98 47.5 L 98 51 L 89 51 Z', HIDE[0]], ['M 91 43.5 L 95 43.5 L 95 44.6 L 91 44.6 Z', HIDE[2]]]) + line([[93, 46.5], [96.5, 46.5]], INK, 0.9),
      sleeve([[47, 46], elbow], cloth, 7.4) + option.over(breath) + sleeve([elbow, mix(elbow, hand, 0.55)], cloth, 7) + sleeve([mix(elbow, hand, 0.42), wrist], guard, 6),
      line([wrist, hand], INK, 6.4) + line([wrist, hand], FLESH[1], 4.4) + line([[wrist[0], wrist[1] - 1.4], [hand[0], hand[1] - 1.4]], FLESH[2], 1.2),
      [-1, 1].map(dy => rect(Math.round(hand[0]) - 1, Math.round(hand[1]) + dy, 4, 1, INK)).join(''),
    ].join('') + '</g>';
  }
  return { archer, PALETTE, names: Object.keys(OPTIONS) };
};

// Edran, the last grave warden: a deep hood, a ragged cloak to the ankles, a cape of crow feathers, a bone bow, a quiver
// at the hip, a lantern and the lead tags of his graves on the belt. He is darker than most scenes, so a cold light
// runs along the hood, the back and the arms. drawings.js gives the tools; the levels and the scenes share the parts.
module.exports = ({ INK, white, BONE, WOOD, AMBER, CROW, STRAP, IRON, ASH, SOOTY, LEATHER, SKIN, LOCKS, n, mix, ease, wave, TAU, path, line, polygon, rect, shaded, sleeve, lanternArt, arrowArt, boneLimb, spareArrow }) => {
  const CLOAK = ['#2b2e3b', '#474d60', '#8491ab'];
  const RIM = '#c3cfe2';
  const COAT = ['#23242f', '#3a3e4e', '#69728a'];
  const HIDE = ['#33231f', '#5a3f33', '#8d684c'];
  const WINE = ['#3d1820', '#6e2830', '#9c4240'];
  const FLESH = ['#7d5548', '#b98768', '#e2b591'];
  const HAIR = ['#1f1a1f', '#3b2f30', '#6a5a55'];
  const GRAY = '#a39b95';
  const PALE = '#c9d3df';
  const PALETTE = [CLOAK, RIM, COAT, HIDE, WINE, FLESH, HAIR, GRAY, PALE, INK, white, BONE, WOOD, AMBER, CROW, STRAP, IRON].flat();
  const tint = (art, from, to) => from.reduce((text, color, i) => text.split(color).join(to[i]), art);
  // The scenes draw him with the materials everyone shares; these are the ones he wears.
  const CLOTHES = [[ASH, CLOAK], [SOOTY, COAT], [LEATHER, HIDE], [SKIN, FLESH], [LOCKS, HAIR]];
  const wear = art => CLOTHES.reduce((text, [from, to]) => tint(text, from, to), art);

  // The face is too small for shapes, so it is typed pixel by pixel: one letter for each color.
  const KEY = { K: INK, h: HAIR[0], H: HAIR[1], L: HAIR[2], G: GRAY, s: FLESH[0], S: FLESH[1], T: FLESH[2], w: PALE, W: white, c: CLOAK[0], C: CLOAK[1], D: CLOAK[2], R: RIM };
  function pixels(x, y, rows) {
    return rows.map((row, j) => [...row.matchAll(/([^.])\1*/g)].map(run => rect(x + run.index, y + j, run[0].length, 1, KEY[run[1]])).join('')).join('');
  }
  // Brow and eyes in the dark, the light on the cheek and the beard.
  const HOODED = [
    '..........KKKKKKK.......',
    '.......KKKRRRRRDDKK.....',
    '.....KKRRRDDDDDDDDDKK...',
    '....KRRDDDDDCCCCCCCDDK..',
    '...KRDDDDCCCCCCCCCCCCDK.',
    '...KRDDCCCCCCCCCCCCCCCDK',
    '..KRDDCCCCCCCCCCCccccCDK',
    '..KRDCCCCCCCCCCcchhhhcCK',
    '..KRDCCCCCCCCCcchhhhhhcK',
    '..KRDCCCCCCCCcchhhhhhhK.',
    '..KRDCCCCCCCCcchsKKKhKK.',
    '..KRCCCCCCchssKwWKsKwK..',
    '..KRCCCCCCchsssKKsSsKK..',
    '..KRCCCCCCchsSsssSSSsKK.',
    '..KRCCCCCCchsSTssSTTTSK.',
    '..KRCCCCCCchhsSTssSTTsK.',
    '.KRDCCCCCCchhhsShhKssK..',
    '.KRDCCCCCCchhhhhhHHhhK..',
    'KRDDCCCcCCcchHhhKKKKhK..',
    'KRDCCCccCCCchHHhhSShhK..',
    'KDDCCCCcCCCchhHHHLGLhK..',
    '.DCCCCccCCCCchhHLGLhK...',
    '..DCCCCccCCCCchhhhhK....',
    '...CCCCCccCCCCKKKKK.....',
  ];
  const ASLEEP = HOODED.map((row, i) => i === 11 ? row.replace(/[KwW]+(?=s)|KwK(?=\.)/g, eye => 's'.repeat(eye.length)) : row);
  // The cloth of the hood falls over the shoulders and closes under the chin, so the head never comes off the body:
  // draw it after the cape, and turn or move it as one piece.
  function edranHead({ closed = false } = {}) {
    return shaded('M 43 29 L 42.6 33 Q 41 37.6 32.6 41.4 Q 38 46.4 47 47 Q 57 48.4 64 45.4 Q 67.6 43.4 66 40.6 Q 62.6 38.6 61.4 34 L 58 29 Z', CLOAK[1], [
      ['M 52 36 Q 53 42 49 49 L 70 49 L 70 34 L 60 34 Z', CLOAK[0]], ['M 57 37 Q 60 41 65 42 L 66 44 Q 58 44 55 38 Z', CLOAK[1]],
      ['M 42 34 Q 41 38.6 34 41.6 L 37.6 43.6 Q 44.6 40 45 34 Z', CLOAK[2]], ['M 47 36 Q 46.4 41 41.4 45 L 43 46 Q 48.4 42 48.6 36 Z', CLOAK[0]],
    ]) + rect(57, 43, 4, 4, INK) + rect(58, 44, 2, 2, BONE[1]) + pixels(42, 13, closed ? ASLEEP : HOODED);
  }
  // The hood from behind, by its middle, its top, its width and its height.
  function hoodBack(x, y, w, h) {
    const at = (dx, dy) => n(x + dx * w) + ' ' + n(y + dy * h);
    return shaded(`M ${at(0, 0)} Q ${at(0.48, 0)} ${at(0.5, 0.42)} Q ${at(0.5, 0.72)} ${at(0.45, 0.8)} L ${at(0.66, 0.98)} Q ${at(0.3, 1.06)} ${at(0.04, 1.16)} Q ${at(-0.3, 1.06)} ${at(-0.66, 0.98)} L ${at(-0.45, 0.8)} Q ${at(-0.5, 0.72)} ${at(-0.5, 0.42)} Q ${at(-0.48, 0)} ${at(0, 0)} Z`, ASH[1], [
      [`M ${at(0.1, -0.1)} Q ${at(0.24, 0.5)} ${at(0.06, 1.2)} L ${at(0.8, 1.2)} L ${at(0.8, -0.1)} Z`, ASH[0]],
      [`M ${at(-0.12, 0.03)} Q ${at(-0.46, 0.08)} ${at(-0.46, 0.44)} Q ${at(-0.46, 0.7)} ${at(-0.4, 0.8)} L ${at(-0.34, 0.76)} Q ${at(-0.38, 0.6)} ${at(-0.36, 0.42)} Q ${at(-0.34, 0.16)} ${at(-0.12, 0.03)} Z`, ASH[2]],
      [`M ${at(-0.16, 0.24)} Q ${at(-0.24, 0.6)} ${at(-0.1, 1)} L ${at(-0.04, 1)} Q ${at(-0.18, 0.6)} ${at(-0.16, 0.24)} Z`, ASH[0]],
    ]);
  }
  function feather([x, y], [tx, ty], wide) {
    const [dx, dy] = [tx - x, ty - y];
    const size = Math.hypot(dx, dy);
    const at = (along, side) => [x + dx * along - dy / size * wide * side, y + dy * along + dx / size * wide * side];
    return polygon([at(0, 0.6), at(0.55, 1), at(1, 0), at(0.55, -1), at(0, -0.6)], CROW[1]) + line([at(0.1, 0), at(0.8, 0)], CROW[2], 0.9);
  }
  // Heavy cloth to the ankles, in rags, with the light along its back. wide moves its back edge out.
  function cloakArt(wind, lift, [dark, base, light], rim, wide) {
    const hem = (x, y, loose = 1) => `${n(x + wind * loose)} ${n(y + lift * loose)}`;
    return shaded(`M 52 36 Q 34 37 ${28 - wide * 0.5} 49 Q ${21 - wide} 62 ${16 - wide} 74 Q ${10 - wide} 83 ${hem(3, 90)} L ${hem(11, 91)} L ${hem(8, 100)} L ${hem(17, 94, 0.9)} L ${hem(18, 102, 0.8)} L ${hem(25, 96, 0.7)} L ${hem(29, 102.6, 0.4)} L ${hem(34, 94, 0.4)} L ${hem(40, 101, 0.3)} L 45 91 L 50 95 L 56 70 L 60 42 Z`, base, [
      [`M 46 44 Q 42 70 ${hem(27, 104, 0.6)} L 62 104 L 62 40 Z`, dark],
      [`M ${32 - wide * 0.5} 46 Q ${25 - wide} 58 ${21 - wide} 70 Q ${15 - wide} 82 ${hem(6, 90)} L ${hem(12, 91)} Q ${23 - wide} 78 ${28 - wide} 66 Q ${31 - wide * 0.5} 54 40 44 Z`, light],
      [`M 36 62 Q 32 80 ${hem(20, 97, 0.8)} L ${hem(23, 97, 0.7)} Q 34 82 38 62 Z`, dark],
      [`M 47 62 Q 44 82 ${hem(36, 98, 0.4)} L ${hem(39, 98, 0.3)} Q 47 82 49 62 Z`, base],
    ]) + line([[30 - wide * 0.5, 48], [26 - wide * 0.8, 56], [20 - wide, 69], [15 - wide, 78], [n(8 - wide * 0.4 + wind * 0.8), n(86 + lift * 0.8)]], rim, 1.3);
  }
  const BOOTS = [
    shaded('M 33 85 L 44 89.5 L 40 97 L 40.5 103.4 L 20 103.4 Q 19 100.5 23 99 L 29.5 95.5 Z', COAT[0], [['M 32.5 87 L 36 88.5 L 32 96 L 24 100.6 L 22 100.4 L 29.5 95 Z', COAT[2]]]) + line([[31, 92], [40, 95.5]], STRAP, 1.2),
    shaded('M 58.5 86 L 69.5 86 L 69.8 96 L 78 99.3 Q 81 101 80 103.4 L 58.5 103.4 Z', COAT[0], [['M 64 97 L 69 97 L 76 100 L 74 101.4 L 65 100 Z', COAT[2]]]) +
      shaded('M 62.5 82 L 69 81 L 71 86 L 70.6 95.6 L 64 95.6 Z', IRON[1], [['M 62 82 L 65.4 82 L 66.4 96 L 62 96 Z', IRON[0]], ['M 68 83 L 69.6 86 L 69.4 93 L 68.4 93 Z', IRON[2]]]) + line([[59.5, 89], [70, 89]], STRAP, 1.2),
  ];
  // His legs alone, from y 62 down, for where he walks away from us or back. Frame 0 stands. The foot on the ground goes
  // back as much as he goes ahead; the other one is in the air. The two are half a turn apart.
  function stepsArt(frame) {
    if (!frame) return '<g transform="translate(0 -62)">' + legs() + '</g>';
    const reach = 9 * (Math.floor((frame - 1) / 20) + 1) / 3;
    const leg = (i, at) => {
      const down = at < 0.5;
      const along = down ? 4 * at - 1 : 3 - 4 * at;
      const rise = down ? 0 : (2 + reach * 0.6) * Math.sin((at - 0.5) * TAU);
      const y = reach * along - rise;
      const [hip, top] = [[[48, 68], [38, 88 + y]], [[59, 68], [64, 88 + y]]][i];
      const [dx, dy] = [top[0] - hip[0], top[1] - hip[1]];
      const far = Math.hypot(dx, dy);
      // The knee comes towards us more than to the side, so little of the bend is seen.
      const out = Math.min(4.5, Math.sqrt(Math.max(1, 12.5 ** 2 - (far / 2) ** 2)));
      const knee = [hip[0] + dx / 2 + dy / far * out, hip[1] + dy / 2 - dx / far * out];
      return sleeve([hip, knee, top], HIDE, 8) + `<g transform="translate(0 ${n(y)})">` + BOOTS[i] + '</g>';
    };
    const at = ((frame - 1) % 20) / 20;
    return '<g transform="translate(0 -62)">' + leg(0, at) + leg(1, (at + 0.5) % 1) + '</g>';
  }
  function legs() {
    return shaded('M 45 66 L 56 68 L 50 81 L 43 92 L 33 89 L 39 78 Z', HIDE[0], [['M 45 68 L 48 68 L 42 80 L 37 88 L 35 87.5 L 40 78 Z', HIDE[1]]]) +
      shaded('M 51 66 L 63.5 66 L 69 79 L 68 91 L 59 91 L 60 81 L 53 74 Z', HIDE[0], [['M 59 68 L 63 68 L 67.5 79.5 L 66.5 88 L 63 88 L 63.5 80 Z', HIDE[1]]]) +
      // Boots with iron on the shins
      shaded('M 33 85 L 44 89.5 L 40 97 L 40.5 103.4 L 20 103.4 Q 19 100.5 23 99 L 29.5 95.5 Z', COAT[0], [['M 32.5 87 L 36 88.5 L 32 96 L 24 100.6 L 22 100.4 L 29.5 95 Z', COAT[2]]]) +
      shaded('M 58.5 86 L 69.5 86 L 69.8 96 L 78 99.3 Q 81 101 80 103.4 L 58.5 103.4 Z', COAT[0], [['M 64 97 L 69 97 L 76 100 L 74 101.4 L 65 100 Z', COAT[2]]]) +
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

  // Cloak, legs, coat and belt. The lantern is apart, because some poses hold it.
  function edranBody(wind, lift, { tones = CLOAK, rim = RIM, wide = 0, over = '', afoot = false } = {}) {
    return cloakArt(wind, lift, tones, rim, wide) + over + (afoot ? '' : legs()) +
      shaded('M 42 62 L 65 62 L 69 78 L 65 85 L 61 79 L 55 88 L 50 82 L 42 89 L 41 74 Z', COAT[1], [['M 41 62 L 52 62 L 50 90 L 40 90 Z', COAT[0]], ['M 61 64 L 64.6 64 L 67.6 77 L 65 80 Z', COAT[2]]]) +
        shaded('M 53 64 L 61 64 L 62 77 L 58 82 L 54 77 Z', WINE[1], [['M 53 64 L 56 64 L 56 84 L 53 84 Z', WINE[0]]]) +
        shaded('M 44 41 Q 50 38 58 39 L 67.6 42 L 68 51 Q 65 55 65 62 L 65 64 L 42.5 64 Q 43 55 42 49 Z', HIDE[1], [['M 40 40 L 51 42 L 52 66 L 40 66 Z', HIDE[0]], ['M 62 44 L 67 45 Q 64 52 63.6 60 L 61 60 Z', HIDE[2]]]) +
        [54, 58].map(y => rect(52, y, 12, 1, HIDE[0]) + rect(58, y - 1, 2, 1, BONE[1])).join('') + belt() + tags(wind * 0.35);
  }
  // The cape of feathers. Its upper part goes over the shoulder that draws the bow.
  const capeArt = breath => [[[45, 44], [29, 50]], [[46, 46], [30, 58]], [[49, 47], [36, 63]], [[53, 48], [44, 64]], [[58, 47], [53, 61]], [[62, 46], [62, 58]], [[64, 44], [71, 53]]].map(([from, to], i) => feather(from, [to[0] + 0.6 * wave(breath, i / 7), to[1]], 3.2)).join('') +
        [[[47, 40], [33, 45]], [[49, 41], [38, 52]], [[53, 42], [46, 54]], [[58, 42], [55, 53]], [[62, 41], [66, 50]]].map(([from, to]) => feather(from, to, 2.8)).join('');
  const shoulderArt = breath => [[[44, 38], [28, 42]], [[45, 40], [31, 49]], [[48, 41], [38, 52]], [[52, 41], [46, 50]], [[55, 40], [54, 47]]].map(([from, to], i) => feather(from, [to[0] + 0.5 * wave(breath, i / 5), to[1]], 3)).join('');
  const edranCollar = breath => capeArt(breath) + shoulderArt(breath);
  // His arm. From the shoulders to the ground he is 57 tall, and a body of that size has 13 or 14 from the shoulder to the
  // elbow and as much from the elbow to the middle of the fist. Every pose uses this arm, so a hand has to be within 28.
  const [UPPER, FORE] = [14, 14];
  // Where the arms start in a side view: the near one, which comes out from under the feathers, and the far one.
  const [NEAR, FAR] = [[50, 47], [63, 46]];
  // The elbow goes where it has to. side chooses to which side it bends, 1 for down when the hand is ahead. Give elbow only
  // for an arm that comes towards the viewer. Returns the upper arm apart from the rest, for edranTop.
  function edranLimb(from, hand, { side = 1, elbow = null } = {}) {
    const [dx, dy] = [hand[0] - from[0], hand[1] - from[1]];
    const far = Math.hypot(dx, dy);
    if (far > UPPER + FORE + 0.6) throw new Error(`Edran's arm would stretch to ${far.toFixed(1)}`);
    const half = Math.min(UPPER, far / 2);
    const out = side * Math.sqrt(UPPER ** 2 - half ** 2);
    const bend = elbow ?? [from[0] + (dx * half - dy * out) / far, from[1] + (dy * half + dx * out) / far];
    return {
      upper: sleeve([from, bend], COAT, 6.4),
      fore: sleeve([bend, mix(bend, hand, 0.9)], COAT, 6) + sleeve([mix(bend, hand, 0.34), mix(bend, hand, 0.8)], HIDE, 5.2) + edranFist(hand),
    };
  }
  const edranFist = ([x, y]) => path(`M ${n(x - 3.3)} ${n(y)} a 3.3 3.1 0 1 0 6.6 0 a 3.3 3.1 0 1 0 -6.6 0 Z`, FLESH[1], INK);
  const edranArm = (from, hand, how) => { const { upper, fore } = edranLimb(from, hand, how); return upper + fore; };
  // Cape, near arm and head: the feathers and the hood fall over the shoulder, and the forearm passes in front.
  const edranTop = (breath, near, head) => capeArt(breath) + near.upper + shoulderArt(breath) + head + near.fore;
  // The arm holding the string: where the hand and the elbow are in each key pose. The shoulder goes ahead to reach the string.
  const ANCHOR = { hand: [55, 44.5], elbow: [40, 40.5] };
  const QUIVER = { hand: [32, 57], elbow: [35, 45] };
  const STRING = { hand: [77, 43.5], elbow: [63.5, 48.4], ahead: 3 };
  function poseBetween(a, b, t) {
    return { hand: mix(a.hand, b.hand, ease(t)), elbow: mix(a.elbow, b.elbow, ease(t)), ahead: mix([a.ahead ?? 0], [b.ahead ?? 0], ease(t))[0] };
  }
  // What Edran wears: the old cloak, or the one of the names, a pale shroud stitched with the names he gave back,
  // with a bow of black hawthorn in bloom. The names are won in the game (js/game.js); only the look changes.
  const LINEN = ['#8d8794', '#cbc3bb', '#f3ecdc'];
  const THREAD = '#8c3346';
  const THORN = ['#2c1f2a', '#4d333c', '#8a6262'];
  const BLOSSOM = ['#d99aa6', '#fbe9e6'];
  const OLD_GARB = { body: edranBody, head: edranHead, limb: boneLimb };
  const NAMED_GARB = {
    body(wind, lift, { afoot } = {}) {
      // Lines of stitches that follow the fall of the cloth, where the legs and the quiver leave it in sight.
      const names = [[23, 54, 9], [18, 60, 10], [15, 66, 10], [13, 72, 10], [11, 78, 10], [9, 84, 12], [13, 90, 16]].map(([x, y, wide], i) => {
        const sway = wind * i / 7;
        return Array.from({ length: Math.floor(wide / 3) }, (_, k) => rect(Math.round(x + sway + k * 3), Math.round(y + lift * i / 7), 2, k % 2 ? 1 : 2, THREAD)).join('');
      }).join('');
      // A band of the same cloth hangs from the belt.
      const band = shaded(`M 53 66 L 61 66 L ${n(60 + wind * 0.4)} 87 L ${n(56.5 + wind * 0.4)} 84 L ${n(52 + wind * 0.4)} 88 Z`, LINEN[1], [[`M 58 66 L 63 66 L 61 90 L 57 90 Z`, LINEN[0]]]) + [70, 74, 78].map(y => rect(55, y, 4, 1, THREAD)).join('');
      return edranBody(wind, lift, { tones: LINEN, rim: white, wide: 7, over: names, afoot }) + band;
    },
    head: () => tint(edranHead(), [...CLOAK, RIM], [...LINEN, white]),
    limb(side, bend) {
      const flower = (x, y) => {
        const [px, py] = [Math.round(x - bend * 2.4 * (42 - y) / 42), Math.round(46 - side * (46 - y - bend * 3 * (42 - y) / 42))];
        return rect(px - 2, py - 1, 5, 3, BLOSSOM[0]) + rect(px - 1, py - 2, 3, 5, BLOSSOM[0]) + rect(px - 1, py - 1, 3, 3, BLOSSOM[1]) + rect(px, py, 1, 1, AMBER[1]);
      };
      return tint(boneLimb(side, bend), BONE, THORN) + flower(96, 25) + flower(89.5, 14.5) + flower(82, 8);
    },
  };
  // The same clothes without the legs, which stepsArt draws.
  const onFoot = (garb = OLD_GARB) => ({ ...garb, body: (wind, lift) => garb.body(wind, lift, { afoot: true }) });
  // string is the x of the string's middle, 80.5 at rest. arrow is the x of its tail, or null.
  // low is how far below the string the arrow still is, in the hand that brings it from the quiver.
  // The string, the arrow and the grip have fixed places: js/game.js shoots from them.
  function archerArt({ garb = OLD_GARB, pose = ANCHOR, string = 80.5, arrow = null, low = 0, breath = 0, loose = false }) {
    const bend = Math.max(0, 80.5 - string) / 26;
    const tip = [79.5 - 2.4 * bend, 2 + 3 * bend];
    const wind = 2.4 * wave(breath, 0.45);
    const lift = 1.3 * wave(breath, 0.7);
    const head = Math.round(0.7 * wave(breath));
    const { hand, elbow, ahead = 0 } = pose;
    const wrist = mix(elbow, hand, 0.8);
    return '<g transform="translate(0 6)">' + [
      garb.body(wind, lift),
      lanternArt(66, 71 + Math.round(0.6 * wave(breath, 0.2))),
      // The quiver at the hip: arrows lean back, within reach of a lowered hand
      `<g transform="translate(32 61) rotate(24)">` + spareArrow(-6, -14) + spareArrow(1, -12) + spareArrow(-3, -16) +
        shaded('M -6 -3 L 7 -3 L 5.5 24 Q 0 27 -4.5 24 Z', HIDE[0], [['M -5 -3 L -1.5 -3 L -1.5 24 L -4 24 Z', HIDE[1]]]) + polygon([[-7, -5], [8, -5], [8, -1], [-7, -1]], IRON[1]) + line([[-5.5, 12], [6, 12]], IRON[1], 1.4) + '</g>',
      // Bow arm
      sleeve([[65, 46], [78, 47]], COAT, 6.4) + sleeve([[78, 47], [89, 46.4]], HIDE, 5.6) + line([[81, 44], [81, 50]], IRON[2], 1.1) + line([[86, 44], [86, 49.6]], IRON[2], 1.1),
      // The cape, the upper half of the arm that draws, with feathers over its shoulder, and the head
      capeArt(breath) + sleeve([[47 + ahead, 46], elbow], COAT, 6.4) + shoulderArt(breath),
      `<g transform="translate(0 ${head})">` + garb.head() + '</g>',
      // Bow, string, arrow and the hand on the grip
      garb.limb(1, bend) + garb.limb(-1, bend) + polygon([[90.4, 39], [96, 39], [97, 43], [97, 49], [96, 53], [90.4, 53]], STRAP) + rect(91, 40, 5, 1, HIDE[2]) + rect(91, 51, 5, 1, HIDE[2]),
      line([tip, [string, 42.5], [tip[0], 92 - tip[1]]], white),
      arrow === null ? '' : `<g transform="rotate(${n(2.2 * low)} ${n(arrow)} ${n(42.5 + low)})">` + arrowArt(arrow, 40 + low) + '</g>',
      shaded('M 89.5 43 L 95 42.5 L 97.4 44.5 L 97.4 48.5 L 95 50.4 L 89.5 50 Z', HIDE[1], [['M 89 47.5 L 98 47.5 L 98 51 L 89 51 Z', HIDE[0]], ['M 91 43.5 L 95 43.5 L 95 44.6 L 91 44.6 Z', HIDE[2]]]) + line([[93, 46.5], [96.5, 46.5]], INK, 0.9),
      // The rest of the drawing arm
      sleeve([elbow, mix(elbow, hand, 0.55)], COAT, 6) + sleeve([mix(elbow, hand, 0.36), wrist], HIDE, 5.2),
      line([wrist, hand], INK, 6.4) + line([wrist, hand], FLESH[1], 4.4) + line([[wrist[0], wrist[1] - 1.4], [hand[0], hand[1] - 1.4]], FLESH[2], 1.2),
      loose ? line([[hand[0] + 1, hand[1] - 3], [hand[0] + 4, hand[1] - 5]], INK) + line([[hand[0] + 2, hand[1] + 1], [hand[0] + 5, hand[1] + 2]], INK)
        : [-1, 1].map(dy => rect(Math.round(hand[0]) - 1, Math.round(hand[1]) + dy, 4, 1, INK)).join(''),
    ].join('') + '</g>';
  }
  function archerReleaseArt(t, garb) {
    return archerArt({ garb, string: 80.5 + 4.5 * Math.cos(t * TAU * 2) * (1 - t) ** 1.6, loose: t < 0.4, pose: poseBetween({ hand: [51, 45], elbow: [36.5, 40] }, ANCHOR, t) });
  }
  // Reload: lower the hand to the quiver, bring an arrow to the string and draw it back.
  function archerDrawArt(t, garb) {
    if (t < 0.2) return archerArt({ garb, pose: poseBetween(ANCHOR, QUIVER, t / 0.2) });
    if (t < 0.5) {
      const pose = poseBetween(QUIVER, STRING, (t - 0.2) / 0.3);
      return archerArt({ garb, pose, arrow: Math.min(80, pose.hand[0] + 3), low: pose.hand[1] - STRING.hand[1] });
    }
    const pose = poseBetween(STRING, { hand: [54, 43.5], elbow: [39, 41] }, (t - 0.5) / 0.5);
    return archerArt({ garb, pose, string: pose.hand[0] + 3, arrow: pose.hand[0] + 3 });
  }
  return { PALETTE, NAMED_PALETTE: [...PALETTE, LINEN, THREAD, THORN, BLOSSOM].flat(), CLOAK, COAT, HIDE, HAIR, wear, hoodBack, edranHead, edranBody, edranCollar, edranArm, edranLimb, edranFist, edranTop, NEAR, FAR, archerArt, archerReleaseArt, archerDrawArt, NAMED_GARB, onFoot, stepsArt };
};

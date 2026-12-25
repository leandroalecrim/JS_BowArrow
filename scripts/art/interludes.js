// Drawings of the scenes between the levels that tell what waits in the next one: levels 2, 3, 5, 6, 7, 8, 10 and 11.
// Each belongs to one shot only. drawings.js lends its brushes, and story.js its helpers.
module.exports = ({
  INK, white, SKIN, LOCKS, BONE, GOLD, WAX, TABARD, SHROUD, COLD, SPIRIT, AMBER, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, WOOD, TIMBER, STEEL, IRON, GOWN, BRONZE, DUST,
  n, lerp, wave, path, ellipse, line, polygon, rect, oval, shaded, ball, sleeve, plume, flameTongue, lanternArt, hoodBack, edranHead, edranBody, edranCollar, edranArm, BOOT,
  ROYAL, SILVER, PALE, step, move, turn, within, drips, stub,
}) => {
  // Before level 2: Edran walks into the village, the lantern held out before him.
  function edranWalks(t) {
    const wind = 2.4 * wave(t, 0.3);
    const bob = Math.abs(wave(t));
    const leg = (phase, tones) => {
      const swing = wave(t, phase);
      const up = Math.max(0, wave(t, phase + 0.25)) * 7;
      const foot = [55 + 17 * swing, 94 - up];
      return sleeve([[55, 68], [59 + 10 * swing + up * 0.5, 81 - up * 0.3], foot], tones, 9) +
        shaded(`M ${n(foot[0] - 5)} ${n(foot[1] - 2)} L ${n(foot[0] + 5)} ${n(foot[1] - 2)} L ${n(foot[0] + 5)} ${n(foot[1] + 5)} L ${n(foot[0] + 13)} ${n(foot[1] + 8)} Q ${n(foot[0] + 14)} ${n(foot[1] + 11.4)} ${n(foot[0] + 12)} ${n(foot[1] + 11.4)} L ${n(foot[0] - 6)} ${n(foot[1] + 11.4)} Z`, BOOT[0], [[`M ${n(foot[0] - 1)} ${n(foot[1] - 2)} L ${n(foot[0] + 3)} ${n(foot[1] - 2)} L ${n(foot[0] + 3)} ${n(foot[1] + 6)} L ${n(foot[0] + 9)} ${n(foot[1] + 9)} L ${n(foot[0])} ${n(foot[1] + 9)} Z`, BOOT[1]]]);
    };
    const bow = [[40, 22], [28, 36], [24, 56], [28, 76], [38, 90]];
    return move(0, 5 + bob,
      line(bow, INK, 6) + line(bow, BONE[1], 3.6) + line([bow[0], bow[4]], white, 1) +
      leg(0.5, [SOOTY[0], SOOTY[0], SOOTY[1]]) +
      shaded(`M 48 38 Q 32 46 28 64 Q 22 80 ${n(8 + wind)} 88 L ${n(16 + wind)} 88 L ${n(14 + wind)} 96 L ${n(24 + wind)} 90 L ${n(30 + wind * 0.6)} 98 L 42 90 L 56 60 L 60 42 Z`, ASH[1], [[`M 48 42 Q 44 68 ${n(28 + wind * 0.5)} 100 L 60 100 L 62 40 Z`, ASH[0]], [`M 38 48 Q 32 58 29 72 Q 22 84 ${n(12 + wind)} 88 L ${n(17 + wind)} 88 Q 32 76 36 60 Z`, ASH[2]]]) +
      leg(0, SOOTY) +
      shaded('M 42 40 Q 52 37 66 42 L 67 62 L 69 78 L 60 75 L 54 80 L 42 77 Z', SOOTY[1], [['M 40 40 L 49 42 L 50 86 L 40 86 Z', SOOTY[0]], ['M 62 42 L 66 44 L 66 62 L 68 78 L 64 76 Z', SOOTY[2]]]) + polygon([[42, 60], [67, 60], [67, 64.6], [42, 64.6]], STRAP) + rect(57, 61, 5, 3, BONE[0]) +
      edranCollar(t) + edranHead() +
      sleeve([[60, 46], [74, 56], [88, 50]], SOOTY, 7) + sleeve([[78, 55], [88, 50]], LEATHER, 5.6) + ellipse(91, 49, 3.4, 3.2, SKIN[1], INK) + move(1.2 * wave(t, 0.1), 0, lanternArt(92, 55)));
  }
  // Before level 2: a woman who must not fall asleep. Her head sinks, and then she hears it.
  function sleepless(t) {
    const droop = step(t, 0.12, 0.6) * (1 - step(t, 0.84, 0.9));
    const fright = step(t, 0.84, 0.9);
    const breath = 0.8 * wave(t * 3);
    const lids = fright ? 0 : droop;
    const eye = x => fright ? ellipse(x, 47, 4.6, 5, white, INK) + ellipse(x, 47, 1.8, 2, INK)
      : lids > 0.65 ? line([[x - 4.5, 47], [x, 49], [x + 4.5, 47]], INK, 1.5) : ellipse(x, 47, 4.4, 3.4, white, INK) + ellipse(x, 47.6, 2, 2.2, INK) + (lids > 0.2 ? path(`M ${x - 5} 42 L ${x + 5} 42 L ${x + 5} 47 L ${x - 5} 47 Z`, SKIN[1], 'none') + line([[x - 5, 47], [x + 5, 47]], INK, 1.2) : '');
    return shaded(`M 12 130 Q 14 ${n(92 - breath)} 38 ${n(84 - breath)} L 78 ${n(84 - breath)} Q 102 ${n(92 - breath)} 106 130 Z`, GOWN[1], [['M 72 82 L 110 90 L 110 132 L 80 132 Q 86 104 72 82 Z', GOWN[0]], ['M 18 128 Q 20 98 40 89 L 48 88 Q 30 102 28 130 Z', GOWN[2]]]) +
      // A wool shawl, crossed
      shaded(`M 30 ${n(88 - breath)} Q 44 76 58 82 Q 72 76 88 ${n(88 - breath)} L 94 104 L 62 118 L 58 112 L 52 118 L 22 104 Z`, HEMP[1], [['M 66 78 L 98 86 L 98 110 L 62 120 Z', HEMP[0]], ['M 30 92 Q 42 82 52 83 L 34 98 L 26 102 Z', HEMP[2]]]) + line([[36, 94], [58, 112]], HEMP[0], 1.4) + line([[82, 94], [62, 112]], INK, 1) +
      move(3 * droop, 13 * droop, turn(9 * droop, 58, 74,
        shaded('M 32 44 Q 30 14 58 13 Q 88 14 86 46 Q 88 74 80 92 L 70 84 L 46 84 L 36 92 Q 28 70 32 44 Z', LOCKS[1], [['M 64 10 L 92 14 L 92 96 L 74 96 Q 82 50 64 10 Z', LOCKS[0]], ['M 35 42 Q 36 22 54 17 L 44 32 L 38 60 Z', LOCKS[2]]]) +
        shaded('M 52 66 L 66 66 L 68 88 L 50 88 Z', SKIN[0], []) +
        shaded('M 39 42 Q 40 24 58 24 Q 78 24 79 43 Q 80 58 72 68 Q 64 76 58 76 Q 52 76 45 68 Q 38 58 39 42 Z', SKIN[1], [['M 66 22 L 84 26 L 84 70 L 60 80 Q 76 56 66 22 Z', SKIN[0]], ['M 42 42 Q 44 28 56 27 L 50 40 L 46 56 Z', SKIN[2]]]) +
        path('M 36 44 Q 38 22 58 20 Q 80 21 82 44 L 77 40 Q 74 30 60 29 Q 46 30 41 42 Z', LOCKS[1], INK) + line([[58, 20], [59, 29]], LOCKS[0], 1.4) +
        eye(49) + eye(69) + line([[43, 53], [49, 55], [54, 53]], SKIN[0], 1.3) + line([[64, 53], [69, 55], [75, 53]], SKIN[0], 1.3) +
        line([[43, 40 - fright], [49, 38 - 3 * fright], [54, 40 - 7 * fright]], LOCKS[0], 1.6) + line([[64, 40 - 7 * fright], [69, 38 - 3 * fright], [75, 40 - fright]], LOCKS[0], 1.6) +
        line([[60, 48], [62, 57], [57, 58]], SKIN[0], 1.6) + (fright ? ellipse(59, 67, 3.6, 4, INK) : line([[54, 66], [59, 65], [64, 66]], INK, 1.4)) +
        // Loose hair over the face
        line([[45, 28], [42, 40], [44, 58]], LOCKS[1], 1.6) + line([[74, 30], [77, 46], [75, 62]], LOCKS[0], 1.6))) +
      // Hands around a cup, on the table
      sleeve([[22, 112], [30, 124], [50, 124]], GOWN, 11) + sleeve([[96, 112], [88, 124], [68, 124]], GOWN, 11) + shaded('M 50 112 L 68 112 L 66 129 L 52 129 Z', IRON[1], [['M 60 110 L 70 110 L 70 130 L 60 130 Z', IRON[0]]]) + [116, 120.6, 125].map(y => sleeve([[45, y], [54, y]], SKIN, 3.8) + sleeve([[73, y], [64, y]], SKIN, 3.8)).join('');
  }
  // Before level 2: what comes for her. It rises behind the chair, and its wick catches fire.
  function servantLooms(t) {
    const up = step(t, 0.3, 0.78);
    const reach = step(t, 0.66, 0.96);
    const lit = step(t, 0.7, 0.86);
    const sway = 1.2 * wave(t * 3);
    return move(sway, 150 * (1 - up),
      shaded('M 18 176 Q 14 104 40 84 Q 56 72 72 76 Q 100 78 110 104 Q 120 140 118 176 Z', SHROUD[0], [['M 22 172 Q 20 108 44 88 L 58 82 Q 38 108 38 176 Z', SHROUD[1]], ['M 24 150 Q 26 112 42 93 L 46 92 Q 32 118 31 160 Z', SHROUD[2]]]) + [[52, 96, 48, 174], [72, 92, 74, 174], [92, 96, 98, 174]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], INK, 1.2)).join('') +
      shaded('M 34 92 Q 50 72 70 74 Q 92 74 104 94 L 98 106 L 90 98 L 84 122 L 76 100 L 66 98 L 58 116 L 52 98 L 42 104 Z', WAX[1], [['M 76 70 L 108 88 L 104 126 L 78 126 Z', WAX[0]], ['M 38 92 Q 50 79 62 78 L 48 92 Z', WAX[2]]]) +
      (lit > 0.05 ? flameTongue(66, 15, 4 + 9 * lit, t * 6) : '') + rect(65, 12, 2, 8, INK) +
      shaded('M 42 40 Q 42 17 66 16 Q 90 17 92 42 Q 93 58 86 66 L 80 80 L 58 82 L 50 72 Q 41 60 42 40 Z', WAX[1], [['M 74 14 L 98 20 L 98 72 L 70 86 Q 86 48 74 14 Z', WAX[0]], ['M 45 40 Q 47 22 62 20 L 54 34 L 50 52 Z', WAX[2]]]) +
      path('M 48 42 Q 56 36 64 44 Q 63 54 55 54 Q 48 52 48 42 Z', INK, INK) + path('M 72 44 Q 80 36 87 42 Q 87 52 80 54 Q 73 53 72 44 Z', INK, INK) + (lit > 0.4 ? [[56, 47], [79, 47]].map(([x, y]) => ellipse(x, y, 3.2, 3.2, AMBER[1]) + ellipse(x, y, 1.6, 1.8, AMBER[2])).join('') : '') +
      path(`M 56 66 Q 68 ${n(62 - reach)} 80 65 Q 76 ${n(70 + 7 * reach)} 67 ${n(71 + 7 * reach)} Q 59 ${n(70 + 6 * reach)} 56 66 Z`, INK, INK) + drips([[50, 54, 16, 2.2], [86, 52, 24, 2.6], [70, 22, 10, 1.8], [62, 80, 12 + 6 * reach, 2.4]])) +
      // The hand over her head
      (up > 0.5 ? move(sway, 150 * (1 - up), sleeve([[102, 100], [120, 84 - 8 * reach], [138, lerp(120, 76, reach)]], SHROUD, 14) + drips([[122, 90 - 8 * reach, 26, 4]], SHROUD) + [3, 2, 1, 0].map(i => { const y = lerp(122, 74, reach); return sleeve([[139, y], [145 + i * 4.4, y + 4 - i * 1.6], [144 + i * 5.2, y + 21 - i * 3]], WAX, 5); }).join('') + ball(139, lerp(121, 75, reach), 7, 6.4, WAX)) : '');
  }

  // Before level 3: Oswin at his last feast, half man and half tallow. He tips the ladle over a guest.
  function oswinPours(t) {
    const tip = step(t, 0.12, 0.3) * (1 - step(t, 0.86, 0.98));
    const breath = 1 * wave(t * 3);
    const hand = [38, 62];
    return move(0, 6, shaded(`M 70 66 Q 92 50 118 60 Q 138 78 142 120 Q 150 160 164 188 L 48 188 Q 60 150 62 120 Q 60 84 70 66 Z`, ROYAL[1], [['M 108 54 L 150 74 L 170 190 L 118 190 Q 128 120 108 54 Z', ROYAL[0]], ['M 74 70 Q 82 60 92 60 Q 78 90 78 124 Q 74 160 64 188 L 52 188 Q 66 150 67 120 Q 65 88 74 70 Z', ROYAL[2]]]) +
      [[88, 100, 82, 184], [104, 96, 106, 184], [120, 100, 134, 184]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2 + 2, (y + ty) / 2], [tx, ty]], INK, 1.1)).join('') +
      shaded('M 46 180 Q 104 188 166 180 L 168 189 L 44 189 Z', BONE[2], [['M 110 178 L 170 178 L 170 190 L 110 190 Z', BONE[1]]]) + [58, 76, 94, 112, 130, 148].map((x, i) => rect(x, 184 - i % 2, 2, 3, INK)).join('') +
      // The side that already runs: shoulder, arm and hem
      drips([[126, 74, 50 + 3 * breath, 4], [136, 92, 60 - 3 * breath, 3.4], [116, 66, 30, 3], [144, 130, 40 + 2 * breath, 4]]) + line([[66, 122], [102, 128], [142, 120]], INK, 5.4) + line([[66, 122], [102, 128], [142, 120]], GOLD[1], 3.2) +
      shaded('M 66 74 Q 78 54 98 56 Q 122 54 134 76 L 128 88 Q 114 78 98 84 Q 82 78 70 86 Z', BONE[2], [['M 104 52 L 138 70 L 132 92 L 106 90 Z', BONE[1]]]) + [[76, 72], [88, 66], [84, 76], [106, 66], [118, 74]].map(([x, y]) => rect(x, y, 2, 4, INK)).join('') +
      move(0, breath * 0.6,
        // The head turned to the guest: flesh in front, tallow behind
        shaded('M 80 26 Q 88 14 104 16 Q 122 18 124 36 L 122 58 Q 114 68 100 66 L 88 64 Q 82 62 83 54 L 78 51 L 80 46 L 74 42 L 79 34 Z', PALE[1], [['M 100 14 L 128 18 L 128 70 L 98 70 Q 108 44 100 14 Z', WAX[1]], ['M 114 16 L 130 20 L 130 70 L 110 70 Q 120 44 114 16 Z', WAX[0]], ['M 81 27 Q 86 20 94 19 L 88 30 L 80 38 Z', PALE[2]]]) +
        line([[101, 18], [106, 34], [101, 48], [104, 66]], WAX[2], 1.8) + rect(82, 35, 6, 4, INK) + rect(83, 36, 3, 2, AMBER[1]) + line([[80, 32], [90, 32]], SILVER[1], 2.6) + line([[84, 53], [92, 51 - 2 * tip]], INK, 1.6) + ellipse(107, 40, 3, 5, WAX[0], INK) +
        shaded('M 83 54 Q 92 58 98 54 Q 104 70 94 88 Q 84 78 83 54 Z', SILVER[1], [['M 94 52 L 106 54 L 98 92 L 92 90 Z', SILVER[0]]]) + drips([[112, 58, 22 + breath, 2.6], [120, 48, 34 - breath, 2.8], [102, 64, 12, 2]]) +
        [[92, 6], [104, 2], [117, 6]].map(([x, y], i) => stub(x, y + 4, 24, 3.4) + flameTongue(x, y + 2, 9 + i % 2 * 3, t * 5 + i * 0.3)).join('') +
        shaded('M 78 28 L 76 14 L 85 21 L 91 11 L 100 20 L 109 11 L 116 21 L 126 14 L 125 30 Q 100 22 78 28 Z', GOLD[1], [['M 104 8 L 130 12 L 130 34 L 104 28 Z', GOLD[0]], ['M 77 18 L 84 24 L 84 27 L 79 27 Z', GOLD[2]]]) + [[88, 24], [102, 22], [116, 25]].map(([x, y]) => ellipse(x, y, 2.4, 2.4, ROYAL[2], INK)).join('')) +
      // Arm and ladle
      sleeve([[80, 78], [62, 96], [44, 78]], ROYAL, 15) + shaded('M 36 66 L 54 74 L 50 86 L 33 78 Z', BONE[2], [['M 44 68 L 56 74 L 52 88 L 42 84 Z', BONE[1]]]) + line([[hand[0] + 22, hand[1] - 14], [hand[0] - 16, hand[1] - 2 + 4 * tip]], INK, 5) + line([[hand[0] + 22, hand[1] - 14], [hand[0] - 16, hand[1] - 2 + 4 * tip]], IRON[1], 2.8) + ball(hand[0], hand[1] - 2, 5.6, 5.6, PALE) +
      turn(-62 * tip, hand[0] - 20, hand[1] + 2 + 4 * tip, move(hand[0] - 20, hand[1] + 2 + 4 * tip, shaded('M -13 -5 L 13 -5 Q 12 11 0 12 Q -12 11 -13 -5 Z', IRON[1], [['M 2 -6 L 16 -6 L 16 14 L 0 14 Z', IRON[0]]]) + ellipse(0, -5, 13, 2.8, WAX[2], INK))));
  }
  // Before level 3: a guest who bows to the king. Tallow comes down over her and sets.
  function guestSets(t) {
    const down = lerp(-10, 124, step(t, 0.3, 0.86));
    const lady = ([dark, base, light], [skinDark, skin, skinLight], hair) =>
      shaded('M 34 54 Q 46 46 58 54 L 60 74 Q 78 92 84 118.4 L 6 118.4 Q 12 90 34 74 Z', base, [['M 50 48 L 90 60 L 90 120 L 58 120 Q 60 80 50 48 Z', dark], ['M 36 58 L 40 54 Q 38 76 28 92 L 18 118 L 10 118 Q 16 92 35 76 Z', light]]) + [[38, 80, 28, 116], [48, 78, 48, 117], [56, 80, 68, 116]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], dark, 1.6)).join('') + line([[34, 74], [60, 74]], INK, 1.4) +
      sleeve([[38, 58], [22, 70], [12, 86]], [dark, base, light], 7) + sleeve([[56, 58], [72, 70], [80, 88]], [dark, dark, base], 7) + ellipse(11, 88, 3.2, 3, skin, INK) + ellipse(81, 90, 3.2, 3, skinDark, INK) +
      shaded('M 41 46 L 52 46 L 53 57 L 40 57 Z', skinDark, []) + shaded('M 32 32 Q 34 14 48 14 Q 64 15 63 34 Q 62 46 55 50 L 40 50 Q 33 44 32 32 Z', hair[1], [['M 50 12 L 68 16 L 68 52 L 50 52 Z', hair[0]], ['M 35 30 Q 37 19 46 17 L 40 30 Z', hair[2]]]) + ball(50, 12, 6, 5, hair) +
      shaded('M 34 32 Q 38 26 46 27 L 52 31 L 52 44 Q 46 52 40 50 Q 34 46 34 32 Z', skin, [['M 46 26 L 54 28 L 54 52 L 44 52 Z', skinDark], ['M 35 33 L 41 29 L 40 40 L 36 42 Z', skinLight]]) + line([[36, 38], [40, 39]], INK, 1.2) + line([[44, 39], [49, 38]], INK, 1.2) + line([[39, 46], [44, 46]], INK, 1);
    const edge = Array.from({ length: 47 }, (_, i) => [i * 2, down + 7 * Math.abs(Math.sin(i * 0.42)) + 3 * Math.sin(i * 0.9)]).map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ');
    const pouring = t > 0.22 && t < 0.88;
    return within(`M -2 126 L ${edge} L 94 126 Z`, lady([GOWN[0], GOWN[1], GOWN[2]], SKIN, LOCKS)) + (t > 0.28 ? within(`M -2 -4 L ${edge} L 94 -4 Z`, lady(t > 0.92 ? COLD : WAX, t > 0.92 ? COLD : WAX, t > 0.92 ? COLD : WAX)) + (t < 0.88 ? drips([[40, down, 10, 2], [47, down + 2, 14, 2.4], [54, down, 11, 2]]) : '') : '') +
      (pouring ? path(`M 45 -2 L 53 -2 L 54 ${n(Math.min(16, 200 * (t - 0.22)))} L 43 ${n(Math.min(16, 200 * (t - 0.22)))} Z`, WAX[1], INK) + rect(46, -2, 2, Math.min(14, 200 * (t - 0.22)), WAX[2]) : '');
  }
  // Before level 3, very close: a face of stone that warms from inside, looks, and is stone again.
  function angelWakes(t) {
    const warm = step(t, 0.26, 0.5) * (1 - step(t, 0.8, 0.96));
    const look = step(t, 0.44, 0.56) * (1 - step(t, 0.74, 0.82));
    const face = ([dark, base, light]) =>
      // Wings behind the head
      [[1, 0], [-1, 1]].map(([side, far]) => { const at = (x, y) => `${n(90 + side * x)} ${y}`; return shaded(`M ${at(40, 128)} Q ${at(52, 60)} ${at(86, 14)} Q ${at(92, 70)} ${at(80, 112)} L ${at(74, 150)} L ${at(66, 128)} L ${at(58, 164)} L ${at(48, 140)} Z`, far ? base : dark, [[`M ${at(46, 130)} Q ${at(58, 70)} ${at(82, 30)} L ${at(78, 60)} Q ${at(60, 90)} ${at(54, 140)} Z`, far ? light : base]]) + [[56, 120, 82, 60], [64, 130, 84, 84], [72, 138, 82, 106]].map(([x, y, tx, ty]) => line([[90 + side * x, y], [90 + side * tx, ty]], dark, 1.6)).join(''); }).join('') +
      // Hood and shoulders
      shaded('M 12 192 Q 22 150 52 140 L 128 140 Q 158 150 168 192 Z', base, [['M 104 136 L 172 150 L 172 194 L 116 194 Z', dark], ['M 18 190 Q 28 158 54 146 L 44 192 Z', light]]) +
      shaded('M 40 96 Q 34 24 90 20 Q 146 24 140 96 Q 142 130 126 158 L 116 140 L 64 140 L 54 158 Q 38 130 40 96 Z', base, [['M 100 16 L 150 24 L 150 162 L 118 162 Q 136 90 100 16 Z', dark], ['M 44 92 Q 42 38 80 27 Q 56 50 54 120 Q 46 110 44 92 Z', light]]) +
      shaded('M 56 84 Q 58 48 90 46 Q 122 48 124 84 Q 126 112 112 130 Q 100 144 90 144 Q 80 144 68 130 Q 54 112 56 84 Z', base, [['M 100 42 L 130 52 L 130 134 L 96 150 Q 118 100 100 42 Z', dark], ['M 60 82 Q 62 56 82 51 L 72 74 L 68 104 Q 60 96 60 82 Z', light]]) +
      line([[62, 76], [74, 71], [84, 76]], light, 3) + line([[97, 76], [106, 71], [118, 76]], base, 3) + shaded('M 87 80 L 94 80 L 99 104 Q 91 111 82 104 Z', base, [['M 91 78 L 102 80 L 102 110 L 91 112 Z', dark]], 1, dark);
    const spread = 150 * warm;
    const eye = x => look > 0.1 ? path(`M ${x - 11} 88 Q ${x} ${n(88 - 11 * look)} ${x + 11} 88 Q ${x} ${n(88 + 9 * look)} ${x - 11} 88 Z`, INK, INK) + ellipse(x - 3, 88, 4 * look, 4.4 * look, AMBER[1]) + ellipse(x - 3, 88, 1.8, 2.2, AMBER[2]) : line([[x - 11, 87], [x, 92], [x + 11, 87]], INK, 2);
    return move(0, 10, (warm > 0.3 ? flameTongue(90, 24, 30 * warm, t * 7) : '') + face(COLD) + (spread > 3 ? within(oval(90, 92, spread, spread), face(WAX)) : '') + eye(73) + eye(108) +
      path(`M 76 120 Q 90 ${n(117 - look)} 104 120 Q 90 ${n(123 + 8 * look)} 76 120 Z`, INK, INK) +
      // Cracks that stay
      line([[118, 60], [110, 68], [114, 78], [108, 84]], INK, 1.2) + line([[62, 104], [68, 112], [65, 122]], INK, 1.2) + (warm > 0.5 ? drips([[66, 96, 26 * warm, 2.4], [114, 98, 34 * warm, 2.8], [84, 140, 14 * warm, 2.4]]) : ''));
  }

  // Before level 5: the sails of the mill, spars of bone with ribs for the cloth. A quarter of a turn is a loop.
  function boneSails(t) {
    const arm = i => turn(i * 90 + t * 90, 98, 98, line([[98, 98], [98, 6]], INK, 8) + line([[98, 98], [98, 6]], BONE[1], 5) + line([[96.6, 96], [96.6, 8]], BONE[2], 1.4) + ball(98, 7, 5, 4, BONE) +
      polygon([[101, 14], [122, 20], [118, 34], [124, 48], [117, 62], [101, 66]], SHROUD[1]) + polygon([[110, 17], [122, 20], [118, 34], [124, 48], [117, 62], [110, 64]], SHROUD[0], 'none') +
      [16, 28, 40, 52, 64].map((y, k) => { const rib = [[98, y], [112, y - 3], [125 - k % 2 * 4, y + 5]]; return line(rib, INK, 5) + line(rib, BONE[k % 2 + 1], 2.8); }).join(''));
    return [0, 1, 2, 3].map(arm).join('') + ball(98, 98, 11, 11, IRON) + shaded('M 91 95 Q 91 88 98 88 Q 105 88 105 95 L 103 101 L 101 105 L 95 105 L 93 101 Z', BONE[1], [['M 99 86 L 108 86 L 108 106 L 99 106 Z', BONE[0]]]) + rect(94, 95, 3, 3, INK) + rect(99, 95, 3, 3, INK);
  }
  // Before level 5: a carter of wax and his load.
  function boneCart(t) {
    const s = wave(t);
    const spin = t * 60;
    const wheel = (x, y) => ellipse(x, y, 17, 17, INK) + ellipse(x, y, 15, 15, TIMBER[1]) + ellipse(x, y, 11, 11, INK) + [0, 60, 120].map(a => turn(a + spin, x, y, line([[x - 13, y], [x + 13, y]], TIMBER[1], 3))).join('') + ball(x, y, 3.6, 3.6, IRON);
    const bone = (x, y, tx, ty) => line([[x, y], [tx, ty]], INK, 6) + line([[x, y], [tx, ty]], BONE[1], 3.6) + ball(x, y, 3, 3, BONE) + ball(tx, ty, 3, 3, BONE);
    const skull = (x, y) => shaded(`M ${x - 7} ${y} Q ${x - 7} ${y - 8} ${x} ${y - 8} Q ${x + 7} ${y - 8} ${x + 7} ${y} L ${x + 4} ${y + 4} L ${x + 3} ${y + 8} L ${x - 4} ${y + 8} L ${x - 5} ${y + 4} Z`, BONE[1], [[`M ${x + 1} ${y - 9} L ${x + 9} ${y - 9} L ${x + 9} ${y + 9} L ${x + 1} ${y + 9} Z`, BONE[0]]]) + rect(x - 5, y - 1, 4, 4, INK) + rect(x + 1, y - 1, 4, 4, INK);
    const leg = swing => sleeve([[116, 58], [120 + 6 * swing, 70], [115 + 11 * swing, 83]], WAX, 6) + ellipse(118 + 11 * swing, 85, 5, 2.6, WAX[0], INK);
    return move(0, Math.abs(s) * 0.9, bone(20, 26, 48, 18) + bone(34, 12, 58, 28) + bone(60, 14, 78, 30) + skull(46, 20) + skull(66, 26) + bone(10, 32, 40, 34) + skull(27, 27) + bone(50, 34, 86, 28) +
      shaded('M 4 36 L 90 36 L 84 60 L 12 60 Z', TIMBER[1], [['M 6 50 L 90 50 L 90 62 L 6 62 Z', TIMBER[0]], ['M 5 37 L 88 37 L 88 40 L 5 40 Z', TIMBER[2]]]) + [24, 46, 68].map(x => line([[x, 38], [x + 1, 59]], INK, 1.2)).join('') + line([[84, 48], [126, 46]], INK, 5) + line([[84, 48], [126, 46]], TIMBER[1], 3)) +
      wheel(46, 69) + leg(-s) +
      shaded('M 106 34 Q 112 24 124 26 Q 132 32 128 46 L 124 66 L 106 68 L 104 50 Z', HEMP[0], [['M 118 24 L 136 28 L 130 70 L 116 70 Z', STRAP], ['M 108 36 L 113 30 L 110 64 L 106 64 Z', HEMP[1]]]) + leg(s) +
      move(0, Math.abs(s), shaded('M 118 14 Q 120 4 131 5 Q 142 7 141 18 L 142 24 L 137 32 L 124 32 Q 117 24 118 14 Z', WAX[1], [['M 118 18 L 128 18 L 128 34 L 118 34 Z', WAX[0]], ['M 124 9 Q 130 6 137 9 L 134 14 L 124 16 Z', WAX[2]]]) + rect(135, 15, 4, 4, INK) + rect(136, 16, 2, 2, AMBER[2]) + line([[134, 26], [140, 26]], INK, 1.6) + flameTongue(129, 6, 9, t) + drips([[122, 28, 10, 1.6]])) +
      sleeve([[114, 38], [112, 50], [122, 47]], HEMP, 6) + ball(124, 46, 3, 3, WAX);
  }
  // Before level 5: the miller feeds the stones, one skull at a time, and never stops turning them.
  function millerArt(t) {
    const turnOf = t * Math.PI * 2;
    const grip = [104 + 22 * Math.cos(turnOf), 82 + 5 * Math.sin(turnOf)];
    const lean = 5 * Math.cos(turnOf);
    const mark = i => { const a = turnOf + i * Math.PI / 4; const x = 88 + 62 * Math.cos(a); return Math.sin(a) > -0.2 ? line([[x, 108 + 9 * Math.sin(a)], [x, 122 + 9 * Math.sin(a)]], INK, 1.6) : ''; };
    return (
      // The miller, behind the stones
      shaded(`M ${n(118 + lean)} 46 Q ${n(134 + lean)} 32 ${n(152 + lean)} 44 Q 170 66 168 122 L 126 122 Q 122 84 ${n(118 + lean)} 46 Z`, SHROUD[1], [[`M ${n(142 + lean)} 34 L 176 50 L 176 124 L 150 124 Z`, SHROUD[0]], [`M ${n(121 + lean)} 50 L ${n(127 + lean)} 43 L 134 118 L 128 118 Z`, SHROUD[2]]]) + shaded(`M ${n(124 + lean)} 62 L ${n(150 + lean)} 62 L 158 122 L 130 122 Z`, BONE[1], [[`M ${n(140 + lean)} 60 L 164 60 L 164 124 L 146 124 Z`, BONE[0]]]) +
      move(lean * 1.2, 0, shaded('M 112 24 Q 114 8 130 8 Q 148 9 148 28 L 146 42 L 138 50 L 122 49 L 116 42 L 110 36 Z', WAX[1], [['M 132 6 L 152 10 L 152 52 L 130 52 Q 140 30 132 6 Z', WAX[0]], ['M 115 24 Q 117 13 128 11 L 121 22 L 118 34 Z', WAX[2]]]) + rect(115, 25, 6, 5, INK) + rect(127, 25, 6, 6, INK) + rect(117, 27, 2, 2, AMBER[2]) + rect(129, 27, 2, 2, AMBER[2]) + line([[116, 40], [130, 41]], INK, 2.4) + shaded('M 108 16 Q 112 2 130 1 Q 150 2 152 18 Q 130 10 108 16 Z', BONE[2], [['M 134 0 L 156 4 L 156 20 L 136 16 Z', BONE[1]]]) + drips([[140, 40, 20, 2.4], [124, 47, 10, 2]])) +
      // Lower stone, upper stone and what it grinds
      shaded('M 18 122 L 158 122 L 156 152 L 20 152 Z', IRON[0], [['M 20 124 L 90 124 L 90 150 L 22 150 Z', IRON[1]]]) + path('M 14 118 Q 88 134 162 118 L 164 126 Q 88 142 12 126 Z', BONE[2], INK) +
      shaded('M 24 104 Q 88 86 152 104 L 152 120 Q 88 138 24 120 Z', COLD[1], [['M 100 88 L 156 100 L 156 134 L 104 134 Z', COLD[0]], ['M 28 105 Q 60 96 88 95 L 88 99 Q 58 101 28 110 Z', COLD[2]]]) + ellipse(88, 104, 58, 8, COLD[2], INK) + ellipse(88, 103, 14, 3.6, INK) + [0, 1, 2, 3, 4, 5, 6, 7].map(mark).join('') +
      // One at a time they come out of the hopper, and the others wait on top of it
      line([[62, 42], [78, 0]], HEMP[0], 2) + line([[114, 42], [88, 0]], HEMP[0], 2) + [[88, 98 - 26 * (1 - t)], [67, 38], [108, 38], [80, 33], [96, 34]].map(([x, y]) => shaded(`M ${x - 8} ${n(y)} Q ${x - 8} ${n(y - 10)} ${x} ${n(y - 10)} Q ${x + 8} ${n(y - 10)} ${x + 8} ${n(y)} L ${x + 5} ${n(y + 5)} L ${x - 5} ${n(y + 5)} Z`, BONE[1], [[`M ${x + 1} ${n(y - 12)} L ${x + 10} ${n(y - 12)} L ${x + 10} ${n(y + 7)} L ${x + 1} ${n(y + 7)} Z`, BONE[0]]]) + rect(x - 5, y - 2, 4, 4, INK) + rect(x + 1, y - 2, 4, 4, INK)).join('') +
      shaded('M 58 40 L 118 40 L 102 74 L 74 74 Z', TIMBER[1], [['M 90 38 L 122 38 L 106 76 L 90 76 Z', TIMBER[0]], ['M 60 41 L 116 41 L 115 44 L 61 44 Z', TIMBER[2]]]) + rect(72, 72, 32, 4, INK) + rect(73, 73, 30, 2, IRON[1]) +
      // The bar he pushes
      line([[88, 100], grip], INK, 6) + line([[88, 100], grip], TIMBER[2], 3.6) + sleeve([[124 + lean, 54], [116 + lean, 72], grip], SHROUD, 9) + ball(grip[0], grip[1], 5, 4.6, WAX) + drips([[118 + lean, 70, 16, 2.6]], WAX)
    );
  }

  // Before level 6: a hound of the king, long dead. Tallow covers the bones and it lifts its head.
  function houndPoured(t) {
    const down = lerp(-6, 128, step(t, 0.08, 0.62));
    const alive = step(t, 0.72, 0.84);
    const lift = 12 * step(t, 0.68, 0.86);
    const shiver = t > 0.64 && t < 0.76 ? Math.round(wave(t * 22)) : 0;
    const bone = (list, wide = 4) => line(list, INK, wide + 2.4) + line(list, BONE[1], wide) + line(list.map(([x, y]) => [x - 0.6, y - 0.8]), BONE[2], wide * 0.3);
    const legs = [[[66, 62], [58, 86], [64, 104], [58, 120]], [[82, 62], [82, 86], [76, 104], [72, 120]], [[148, 60], [164, 82], [152, 102], [156, 120]], [[138, 62], [144, 86], [134, 102], [136, 120]]];
    const bones = legs.map(leg => bone(leg)).join('') + bone([[66, 50], [90, 44], [116, 46], [144, 50], [162, 56], [182, 78]], 5) + [76, 84, 92, 100, 108, 116].map((x, i) => bone([[x, 47], [x - 7, 60], [x - 1, 74 - i * 1.6]], 2.4)).join('') + bone([[66, 50], [52, 42], [44, 40 ]], 5) +
      shaded('M 54 28 L 46 22 L 36 24 L 26 34 L 8 40 L 8 46 L 28 48 L 42 50 L 52 44 Z', BONE[1], [['M 6 44 L 54 38 L 54 54 L 6 54 Z', BONE[0]]]) + ellipse(36, 34, 4, 4, INK) + rect(11, 40, 4, 3, INK) + bone([[46, 48], [30, 56], [13, 52]], 3) + [14, 19, 24, 29].map(x => polygon([[x, 46], [x + 2, 51], [x + 4, 46]], BONE[2])).join('');
    const leg = ([a, b, c, d], tones, wide = 12) => sleeve([a, b], tones, wide) + sleeve([b, c, d], tones, wide * 0.6) + ellipse(d[0] - 4, 122, 8, 3.6, tones[1], INK);
    const wax = leg(legs[1], [WAX[0], WAX[0], WAX[1]]) + leg(legs[3], [WAX[0], WAX[0], WAX[1]], 15) + sleeve([[162, 54], [178, 62], [186, 82]], WAX, 6) +
      shaded('M 48 46 Q 62 34 92 36 Q 130 34 158 44 Q 172 52 166 70 Q 156 82 140 74 Q 118 72 100 82 Q 74 90 60 74 Q 46 62 48 46 Z', WAX[1], [['M 46 68 Q 100 78 172 54 L 172 92 L 46 92 Z', WAX[0]], ['M 54 46 Q 90 36 150 45 L 146 50 Q 96 44 58 54 Z', WAX[2]]]) + leg(legs[0], WAX, 14) + leg(legs[2], WAX, 18) +
      drips([[74, 82, 14, 2.6], [98, 78, 20, 3], [122, 72, 16, 2.6], [154, 74, 18, 3]]);
    const head = turn(lift, 58, 50, sleeve([[66, 54], [50, 42]], WAX, 20) +
      shaded('M 60 26 L 58 8 L 48 20 L 40 19 L 24 30 L 5 36 L 4 45 L 26 50 L 44 54 L 58 50 Z', WAX[1], [['M 2 44 L 40 42 L 62 34 L 62 58 L 2 58 Z', WAX[0]], ['M 24 32 L 42 21 L 50 22 L 30 34 Z', WAX[2]]]) + polygon([[50, 24], [44, 6], [33, 25]], WAX[0]) + path('M 28 32 L 41 29 L 40 38 L 30 38 Z', INK, INK) + (alive > 0.3 ? rect(32, 32, 6, 4, AMBER[1]) + rect(33, 32, 3, 2, AMBER[2]) : '') + rect(4, 36, 5, 4, INK) +
      shaded(`M 46 52 L 28 ${n(52 + 7 * alive)} L 10 ${n(48 + 10 * alive)} L 12 ${n(52 + 11 * alive)} L 30 ${n(58 + 8 * alive)} L 48 58 Z`, WAX[0], []) + [10, 16, 22, 28].map(x => polygon([[x, 47], [x + 2, 54], [x + 4, 47.6]], BONE[2])).join('') + drips([[50, 54, 16, 2.4], [22, 58 + 8 * alive, 8 * alive + 2, 1.6]]));
    const edge = Array.from({ length: 98 }, (_, i) => [i * 2, down + 9 * Math.abs(Math.sin(i * 0.31)) + 5 * Math.sin(i * 0.13)]).map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ');
    return move(shiver, 0, move(0, 8, within(`M -4 140 L ${edge} L 196 140 Z`, bones) + within(`M -4 -30 L ${edge} L 196 -30 Z`, wax + head) +
      (alive > 0.1 ? [[84, 13, 0], [102, 16, 0.3], [120, 15, 0.6], [138, 12, 0.8]].map(([x, tall, k]) => flameTongue(x, 40, 3 + tall * alive, t * 7 + k)).join('') : '')) +
      // Tallow that still falls from above
      (t < 0.62 ? [70, 112, 150].map((x, i) => { const y = Math.min(48, 40 + down); return path(`M ${x - 4 + i % 2} -2 L ${x + 4} -2 L ${x + 3} ${n(y)} L ${x - 3} ${n(y)} Z`, WAX[1], INK) + rect(x - 2, -2, 1, y, WAX[2]); }).join('') : ''));
  }
  // Before level 6: Edran among the pines, back to a tree, the lantern as high as he can hold it.
  function edranLantern(t) {
    const shake = 0.8 * wave(t * 2);
    const wind = 1.6 * wave(t, 0.4);
    const knife = [[92, 66 + shake], [108, 58 + shake]];
    return move(0, 26, edranBody(wind, wave(t, 0.7)) + sleeve([[62, 48], [76, 60], [90, 66 + shake]], SOOTY, 7.4) + sleeve([[78, 61], [90, 66 + shake]], LEATHER, 5.8) + line(knife, INK, 5) + line(knife, STEEL[1], 3) + line([[93, 65 + shake], [107, 57.4 + shake]], STEEL[2], 1) + ellipse(91, 67 + shake, 3.8, 3.6, SKIN[1], INK) +
      edranCollar(t) + move(0, Math.round(0.7 * wave(t)), edranHead()) +
      edranArm([50, 46], [37 + shake * 0.6, 13], { side: -1 })) + move(37 + shake * 0.6, 16, `<g transform="scale(1.5)">${lanternArt(0, 2)}</g>`) +
      // His fingers, closed around its foot
      move(37 + shake * 0.6, 6, shaded('M -7 30 Q -7 27 -3 27 L 5 27 Q 7 29 6 33 Q 4 37 -1 37 Q -6 36 -7 30 Z', SKIN[1], [['M -7 33 L 8 33 L 8 38 L -7 38 Z', SKIN[0]]]) + [-3, 0, 3].map(x => rect(x, 28, 1, 4, INK)).join(''));
  }
  // Before level 6: a wolf that goes round the light, low and slow. Only its back and its eyes catch it.
  function wolfStalks(t) {
    const s = wave(t);
    const dark = [INK, SOOTY[0], SOOTY[1]];
    const leg = (x, y, swing, far) => { const up = Math.max(0, wave(t, far ? 0.75 : 0.25)) * 3; return sleeve([[x, y], [x + 5 + 5 * swing, y + 14], [x + 9 * swing, 57 - up]], far ? [INK, INK, SOOTY[0]] : dark, 7) + ellipse(x - 3 + 9 * swing, 59 - up, 6, 2.6, SOOTY[0], INK); };
    return leg(44, 34, -s, true) + leg(100, 32, s, true) + sleeve([[112, 28], [126, 36], [132, 48 + 2 * s]], dark, 6) +
      shaded('M 30 22 Q 44 10 60 18 Q 86 22 108 18 Q 122 24 118 38 Q 106 48 92 40 Q 66 44 50 46 Q 34 44 30 22 Z', SOOTY[0], [['M 34 22 Q 46 14 60 21 Q 86 26 110 21 L 112 24 Q 86 31 60 26 Q 48 20 38 28 Z', WAX[0]]]) + leg(38, 36, s, false) + leg(108, 34, -s, false) +
      move(0, s, shaded('M 44 26 L 42 10 L 33 19 L 26 20 L 16 30 L 3 36 L 4 43 L 20 46 L 36 46 L 48 38 Z', SOOTY[0], [['M 18 30 L 28 21 L 40 20 L 40 24 L 26 28 L 14 35 Z', WAX[0]]]) + polygon([[35, 22], [29, 8], [22, 23]], SOOTY[0]) + rect(21, 29, 5, 3, AMBER[1]) + rect(22, 29, 3, 2, AMBER[2]) + rect(31, 28, 4, 3, AMBER[1]) + [6, 11, 16].map(x => polygon([[x, 42], [x + 1.5, 47], [x + 3, 42.6]], BONE[2], 'none')).join(''));
  }

  // Before level 7: the public of the last tournament, still on its bench, still clapping.
  function crowdArt(t) {
    const cloth = [TABARD, GOWN, SHROUD, HEMP];
    return Array.from({ length: 8 }, (_, i) => {
      const x = 13 + i * 25;
      const y = 22 + i * 5 % 7 + 1.2 * wave(t, i * 0.23);
      const apart = 7 * Math.abs(wave(t * 2, i * 0.17));
      const tones = cloth[i * 3 % 4];
      const lit = i % 3 !== 1;
      return shaded(`M ${x - 11} 60 Q ${x - 12} ${n(y + 12)} ${x} ${n(y + 10)} Q ${x + 12} ${n(y + 12)} ${x + 11} 60 Z`, tones[1], [[`M ${x + 2} ${n(y + 8)} L ${x + 14} ${n(y + 8)} L ${x + 14} 62 L ${x + 4} 62 Z`, tones[0]]]) +
        (lit ? flameTongue(x, y - 7, 9 + i % 2 * 3, t + i * 0.19) : '') + rect(x, y - 9, 1, 3, INK) + ball(x, y + 2, 8, 9, WAX) + rect(x - 5, Math.round(y) - 1, 3, 4, INK) + rect(x + 1, Math.round(y) - 1, 3, 4, INK) + (lit ? rect(x - 4, Math.round(y), 1, 2, AMBER[2]) + rect(x + 2, Math.round(y), 1, 2, AMBER[2]) : '') + rect(x - 3, Math.round(y) + 6, 6, 2, INK) + drips([[x + 6, y + 6, 9 + i % 3 * 3, 1.5]]) +
        sleeve([[x - 10, y + 20], [x - 7 - apart * 0.5, y + 29], [x - 2 - apart, y + 23]], tones, 4.4) + sleeve([[x + 10, y + 20], [x + 7 + apart * 0.5, y + 29], [x + 2 + apart, y + 23]], tones, 4.4) + ball(x - 2 - apart, y + 21, 2.8, 3.4, WAX) + ball(x + 2 + apart, y + 21, 2.8, 3.4, WAX);
    }).join('');
  }
  // Before level 7: the herald lifts his trumpet, and tallow runs out of it before the sound does.
  function heraldArt(t) {
    const up = step(t, 0.12, 0.36);
    const blow = step(t, 0.38, 0.46) * (1 - step(t, 0.88, 0.96));
    const angle = lerp(-62, 8, up) + (blow ? 0.8 * wave(t * 12) : 0);
    const horn = turn(angle, 66, 42, line([[66, 42], [16, 42]], INK, 6) + line([[66, 42], [16, 42]], GOLD[1], 3.6) + line([[64, 41], [18, 41]], GOLD[2], 1) + shaded('M 18 38 L 4 31 Q 1 42 4 53 L 18 46 Z', GOLD[1], [['M 2 42 L 20 42 L 20 56 L 2 56 Z', GOLD[0]]]) +
      shaded(`M 24 45 L 56 45 L 56 78 L 48 ${n(72 + 2 * wave(t * 4))} L 40 80 L 32 72 L 24 ${n(77 + 2 * wave(t * 4, 0.3))} Z`, TABARD[1], [['M 42 44 L 58 44 L 58 82 L 42 82 Z', TABARD[0]]]) + path('M 32 58 L 35 61 L 40 54 L 45 61 L 48 58 L 47 66 L 33 66 Z', GOLD[1], INK) + drips([[8, 52, 4 + 22 * blow, 2], [14, 48, 2 + 14 * blow, 1.6]]));
    return sleeve([[74, 88], [72, 112]], HEMP, 8) + sleeve([[88, 88], [92, 112]], [HEMP[0], HEMP[0], HEMP[1]], 8) + shaded('M 66 110 L 78 110 L 78 123.4 L 60 123.4 Q 60 119 66 118 Z', LEATHER[0], []) + shaded('M 87 110 L 98 110 L 98 123.4 L 81 123.4 Q 81 119 87 118 Z', LEATHER[0], []) +
      shaded('M 70 50 Q 82 44 94 50 L 102 94 L 90 88 L 82 98 L 74 88 L 62 94 Z', TABARD[1], [['M 84 44 L 106 48 L 106 100 L 84 100 Z', GOLD[0]], ['M 71 52 L 76 50 L 70 90 L 64 92 Z', TABARD[2]]]) + line([[66, 76], [98, 76]], INK, 3) +
      shaded(`M 70 26 Q 71 12 84 11 Q 98 13 98 28 L 95 42 L 86 48 L 75 46 Q ${n(66 - 4 * blow)} 40 70 34 Z`, WAX[1], [['M 86 9 L 102 14 L 102 50 L 84 50 Q 92 28 86 9 Z', WAX[0]], ['M 73 26 Q 74 16 82 14 L 77 24 L 74 34 Z', WAX[2]]]) + rect(72, 25, 5, blow > 0.4 ? 2 : 5, INK) + (blow > 0.4 ? '' : rect(73, 27, 2, 2, AMBER[2])) +
      shaded('M 66 18 Q 82 2 102 16 L 100 23 Q 82 12 68 24 Z', TABARD[1], [['M 84 4 L 106 12 L 106 26 L 86 18 Z', TABARD[0]]]) + drips([[94, 36, 18, 2.2]]) +
      horn + sleeve([[90, 58], [78, lerp(76, 66, up)], [lerp(56, 54, up), lerp(70, 46, up)]], TABARD, 8) + ball(lerp(55, 53, up), lerp(68, 44, up), 4, 4, WAX);
  }
  // Before level 7, very close: an armor on its stand. A fire is lit where the face was, and the visor comes down.
  function emptyHelm(t) {
    const lit = step(t, 0.28, 0.52);
    const shut = step(t, 0.68, 0.76);
    const rise = 4 * step(t, 0.52, 0.66);
    const plate = (side, tones) => { const at = (x, y) => `${n(86 + side * x)} ${n(y - rise)}`; return shaded(`M ${at(20, 130)} Q ${at(56, 116)} ${at(78, 142)} Q ${at(86, 166)} ${at(76, 196)} L ${at(30, 196)} Z`, tones[1], [[`M ${at(24, 160)} L ${at(90, 150)} L ${at(90, 200)} L ${at(24, 200)} Z`, tones[0]], [`M ${at(28, 131)} Q ${at(54, 122)} ${at(70, 142)} L ${at(50, 136)} Z`, tones[2]]]) + [[36, 152, 78, 160], [36, 170, 80, 178]].map(([x, y, tx, ty]) => line([[86 + side * x, y - rise], [86 + side * tx, ty - rise]], INK, 1.6)).join(''); };
    const visorY = lerp(-34, 0, shut);
    return move(shut === 1 && t < 0.8 ? 1 : 0, 0, plate(-1, IRON) + plate(1, [SOOTY[0], IRON[0], IRON[1]]) +
      move(0, -rise, shaded('M 54 122 L 118 122 L 128 196 L 44 196 Z', IRON[1], [['M 88 120 L 132 120 L 132 200 L 92 200 Z', IRON[0]], ['M 58 124 L 66 124 L 58 196 L 48 196 Z', IRON[2]]]) + line([[86, 130], [86, 196]], INK, 1.4) + shaded('M 48 112 L 124 112 L 130 132 Q 86 146 42 132 Z', IRON[1], [['M 90 110 L 134 110 L 134 146 L 92 146 Z', IRON[0]]]) +
        // What is left of the plume
        shaded('M 84 26 Q 104 0 142 12 Q 160 26 158 60 L 150 48 L 146 66 L 138 44 L 126 52 L 118 36 L 92 40 Z', TABARD[1], [['M 100 30 L 162 30 L 162 70 L 120 60 Z', TABARD[0]], ['M 92 26 Q 112 8 138 14 L 120 20 L 98 32 Z', TABARD[2]]]) +
        shaded('M 40 78 Q 38 24 86 20 Q 134 24 132 78 L 126 116 Q 86 130 46 116 Z', IRON[1], [['M 98 16 L 138 26 L 138 130 L 104 130 Q 124 70 98 16 Z', IRON[0]], ['M 45 76 Q 45 36 74 27 Q 58 52 56 112 L 49 112 Z', IRON[2]]]) + line([[86, 20], [86, 52]], INK, 1.4) +
        path('M 52 58 Q 86 48 120 58 L 118 104 Q 86 114 54 104 Z', INK, INK) +
        // Nobody inside: only the padding, then the fire
        path('M 58 62 Q 86 54 114 62 L 112 80 Q 86 70 60 80 Z', SOOTY[0], 'none') + (lit > 0.03 ? ellipse(86, 104, 22 * lit, 6 * lit, AMBER[0]) + flameTongue(86, 107, 6 + 38 * lit, t * 7) + flameTongue(72, 107, 2 + 18 * lit, t * 7 + 0.4) + flameTongue(100, 107, 2 + 20 * lit, t * 7 + 0.7) : '') +
        // Visor
        move(0, visorY, shaded(`M 44 ${n(60 - 2 * shut)} Q 86 46 128 ${n(60 - 2 * shut)} L 124 ${n(92 + 18 * shut)} L 86 ${n(100 + 26 * shut)} L 48 ${n(92 + 18 * shut)} Z`, IRON[1], [['M 86 44 L 134 50 L 134 130 L 86 130 Z', IRON[0]], ['M 48 62 Q 66 54 84 53 L 84 57 Q 66 58 50 68 Z', IRON[2]]]) + line([[86, 54], [86, 98 + 26 * shut]], INK, 1.2) +
          [[54, 80], [92, 118]].map(([a, b]) => path(`M ${a} 74 L ${b} 74 L ${b} 80 L ${a} 80 Z`, shut > 0.8 ? AMBER[1] : INK, INK) + (shut > 0.8 ? rect(a + 6, 75, b - a - 12, 3, AMBER[2]) : '')).join('') + (shut > 0.5 ? [58, 66, 74, 96, 104, 112].map((x, i) => rect(x, 90, 3, 8, INK) + (shut > 0.9 && i % 2 ? rect(x + 1, 92, 1, 4, AMBER[1]) : '')).join('') : '')) +
        ball(45, 70, 6, 6, BONE) + ball(127, 70, 6, 6, BONE)));
  }

  // Before level 8: at the end of the bridge he holds his arm out, and one comes down to it.
  function edranCalls(t) {
    const near = step(t, 0.22, 0.56);
    const landed = t > 0.56;
    const dip = landed ? 3 * Math.exp(-(t - 0.56) * 14) : 0;
    const wind = 2 * wave(t * 3, 0.4);
    const hand = [94, 40 + dip];
    const [x, y] = landed ? [94, 25 + dip] : [lerp(128, 94, near), lerp(-14, 25, near)];
    const flap = landed ? 0 : wave(t * 14);
    const crow = shaded(`M ${n(x - 13)} ${n(y + 9)} Q ${n(x - 4)} ${n(y - 7)} ${n(x + 6)} ${n(y - 7)} L ${n(x + 5)} ${n(y + 4)} Q ${n(x)} ${n(y + 10)} ${n(x - 13)} ${n(y + 9)} Z`, CROW[1], [[`M ${n(x - 14)} ${n(y + 5)} L ${n(x + 8)} ${n(y + 2)} L ${n(x + 6)} ${n(y + 12)} L ${n(x - 14)} ${n(y + 12)} Z`, CROW[0]]]) + ball(x - 5 + 8, y - 8, 5, 4.6, CROW) + polygon([[x - 1, y - 9], [x - 8, y - 6], [x - 1, y - 5]], SOOTY[2]) + rect(x + 1, y - 10, 2, 2, AMBER[2]) +
      (landed ? line([[x - 9, y + 6], [x + 3, y - 1]], CROW[2], 1.4) + line([[x - 2, y + 8], [x - 2, y + 13]], INK, 1.4) + line([[x + 2, y + 7], [x + 2, y + 13]], INK, 1.4) : polygon([[x - 5, y - 2], [x + 4, y - 24 * flap - 3], [x + 20, y - 21 * flap], [x + 6, y + 3]], CROW[1]) + polygon([[x - 6, y], [x - 12, y - 20 * flap - 2], [x - 22, y - 15 * flap], [x - 6, y + 4]], CROW[0]));
    return move(0, 22, edranBody(wind, wave(t * 2, 0.7)) + lanternArt(66, 71) + edranCollar(t * 2) + turn(-9 * (1 - near) - 3, 55, 40, edranHead()) +
      sleeve([[62, 46], [78, 50 + dip], [hand[0] - 3, hand[1]]], SOOTY, 7.4) + sleeve([[80, 48 + dip], [hand[0] - 2, hand[1]]], LEATHER, 6) + ellipse(hand[0] + 3, hand[1] - 1, 4, 3.4, SKIN[1], INK) + crow +
      // Bread in the other hand
      edranArm([50, 48], [59, 66], { elbow: [43, 63] }) + shaded('M 57 59 Q 64 56 68 62 L 64 67 L 57 65 Z', WOOD[2], []));
  }
  // Before level 8: small and far, with four crows on the ropes and the valley below him.
  function edranFlies(t) {
    const s = wave(t);
    const birds = [[8, 12, 0], [28, 6, 0.3], [48, 5, 0.6], [68, 12, 0.85]];
    return birds.map(([x, y, k]) => { const lift = 6 * Math.cos((t * 2 + k) * Math.PI * 2); return line([[x, y + 2], [38, 40]], HEMP[1], 1) + polygon([[x - 2, y], [x - 9, y - lift], [x - 1, y + 3]], CROW[1]) + polygon([[x + 2, y], [x + 9, y - lift], [x + 1, y + 3]], CROW[0]) + ellipse(x, y + 1, 4, 2.4, CROW[1], INK); }).join('') +
      turn(3 * s, 38, 40, shaded(`M 34 50 Q 26 58 ${n(22 + 2 * s)} 74 L ${n(28 + 2 * s)} 72 L ${n(32 + s)} 78 L 38 72 L 42 52 Z`, ASH[1], [['M 36 50 L 44 50 L 40 78 L 34 78 Z', ASH[0]]]) + sleeve([[38, 62], [36, 72], [32, 80]], SOOTY, 4) + sleeve([[41, 62], [44, 71], [41, 80]], SOOTY, 4) + shaded('M 34 48 L 44 48 L 44 64 L 35 64 Z', SOOTY[1], []) + ball(40, 45, 5, 5, ASH) + rect(42, 44, 3, 4, SKIN[1]) + sleeve([[36, 50], [38, 40]], SOOTY, 3.4) + sleeve([[43, 51], [50, 56]], SOOTY, 3.4) + rect(49, 57, 5, 7, INK) + rect(50, 58, 3, 5, AMBER[1]) + rect(51, 59, 1, 3, AMBER[2]));
  }
  // Before level 8: what the lantern draws, opened over the moon.
  function mothMoon(t) {
    const open = 0.74 + 0.26 * Math.cos(t * Math.PI * 2);
    const wing = side => `<g transform="translate(126 0) scale(${n(side * open)} 1)">` +
      shaded('M 6 98 Q 40 104 66 128 Q 78 150 62 172 Q 50 160 44 166 Q 26 150 10 122 Z', DUST[0], [['M 8 104 Q 38 110 56 132 L 40 134 Q 24 120 10 114 Z', DUST[1]]]) + ellipse(48, 142, 9, 10, INK) + ellipse(48, 142, 6.4, 7, AMBER[0]) + ellipse(48, 142, 3, 3.6, INK) +
      shaded('M 4 84 Q 20 40 70 18 Q 104 6 120 16 Q 118 40 104 54 Q 110 74 92 92 Q 60 112 6 104 Z', DUST[1], [['M 6 96 Q 60 100 104 62 L 116 70 L 90 112 L 4 112 Z', DUST[0]], ['M 14 74 Q 34 42 76 24 Q 100 14 114 20 L 108 28 Q 60 34 26 74 Z', DUST[2]]]) +
      [[10, 86, 100, 26], [10, 90, 104, 52], [12, 96, 88, 86]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2, (y + ty) / 2 - 6], [tx, ty]], DUST[0], 1.6)).join('') + ellipse(66, 60, 17, 18, INK) + ellipse(66, 60, 13, 14, AMBER[1]) + ellipse(66, 60, 9, 10, AMBER[2]) + ellipse(66, 60, 5, 7, INK) + rect(62, 54, 3, 3, white) + '</g>';
    return wing(-1) + wing(1) + shaded('M 114 70 Q 126 60 138 70 Q 142 100 134 146 Q 126 160 118 146 Q 110 100 114 70 Z', SHROUD[1], [['M 128 60 L 144 66 L 140 160 L 128 160 Z', SHROUD[0]]]) + [94, 106, 118, 130, 142].map((y, i) => path(`M ${115 + i} ${y} Q 126 ${y + 5} ${137 - i} ${y} L ${136 - i} ${y + 4} Q 126 ${y + 9} ${116 + i} ${y + 4} Z`, AMBER[i % 2], 'none')).join('') +
      ball(126, 74, 18, 13, DUST) + ball(126, 54, 12, 11, DUST) + [[119, 53], [133, 53]].map(([x, y]) => ellipse(x, y, 4.6, 5.4, INK) + ellipse(x, y, 3, 3.8, AMBER[1]) + rect(x - 1, y - 2, 2, 2, AMBER[2])).join('') + line([[126, 60], [126 + wave(t), 68], [130, 70]], INK, 1.6) +
      [-1, 1].map(side => line([[126 + side * 5, 45], [126 + side * 16, 28], [126 + side * 30, 20 + wave(t)]], INK, 3) + line([[126 + side * 5, 45], [126 + side * 16, 28], [126 + side * 30, 20 + wave(t)]], DUST[2], 1.2) + [[11, 35], [16, 28], [22, 24]].map(([x, y]) => line([[126 + side * x, y], [126 + side * (x + 3), y - 8]], INK, 1.4) + line([[126 + side * x, y], [126 + side * (x + 6), y + 4]], INK, 1.4)).join('')).join('');
  }

  // Before level 10: the great bell of the valley and the one who hangs from its rope.
  function bellRinger(t) {
    const swing = 17 * wave(t);
    const pull = 13 * wave(t, 0.2);
    const y = 122 + pull;
    return turn(swing, 90, 14, turn(-swing * 1.7, 90, 40, line([[90, 40], [90, 126]], INK, 5) + ball(90, 126, 8, 9, IRON)) +
      shaded('M 76 20 L 104 20 Q 126 32 128 70 Q 130 92 146 108 L 144 118 L 36 118 L 34 108 Q 50 92 52 70 Q 54 32 76 20 Z', BRONZE[1], [['M 98 18 L 150 18 L 150 122 L 106 122 Q 116 70 98 18 Z', BRONZE[0]], ['M 74 24 Q 60 36 58 72 Q 56 94 44 108 L 52 108 Q 66 92 68 66 Q 68 40 80 24 Z', BRONZE[2]]]) +
      line([[50, 80], [130, 80]], INK, 1.4) + line([[42, 98], [138, 98]], INK, 1.4) + [58, 72, 86, 100, 114].map((x, i) => rect(x, 85, 6, 1, INK) + rect(x + (i % 2) * 5, 85, 1, 8, INK) + rect(x + 2, 89, 4, 1, INK)).join('') + drips([[62, 118, 16, 3], [84, 118, 26, 3.4], [118, 118, 20, 3], [106, 24, 40, 3.4], [78, 26, 26, 3]]) +
      shaded('M 30 6 L 150 6 L 150 20 L 30 20 Z', TIMBER[1], [['M 30 14 L 152 14 L 152 22 L 30 22 Z', TIMBER[0]]]) + [50, 90, 130].map(x => rect(x - 2, 5, 5, 16, INK) + rect(x - 1, 6, 3, 14, IRON[1])).join('')) + ball(90, 13, 6, 6, IRON) +
      // Rope and ringer
      line([[146, 14 + pull * 0.6], [168, y - 26]], INK, 3.6) + line([[146, 14 + pull * 0.6], [168, y - 26]], HEMP[1], 1.8) + line([[168, y - 26], [168, 194]], INK, 3) + line([[168, y - 26], [168, 194]], HEMP[1], 1.4) +
      shaded(`M 160 ${n(y + 4)} Q 172 ${n(y - 4)} 186 ${n(y + 4)} Q 194 ${n(y + 36)} ${n(192 - pull * 0.5)} 195 L 154 195 Q 154 ${n(y + 30)} 160 ${n(y + 4)} Z`, TABARD[1], [[`M 176 ${n(y - 6)} L 200 ${n(y)} L 200 197 L 178 197 Z`, TABARD[0]], [`M 162 ${n(y + 6)} L 167 ${n(y + 2)} L 162 194 L 156 194 Z`, TABARD[2]]]) +
      flameTongue(176, y - 22, 13, t * 2) + ball(175, y - 10, 11, 12, WAX) + rect(166, y - 13, 5, 5, INK) + rect(175, y - 13, 5, 5, INK) + rect(168, y - 11, 2, 2, AMBER[2]) + rect(177, y - 11, 2, 2, AMBER[2]) + ellipse(171, y - 2, 4, 2.4 + 1.6 * Math.abs(wave(t)), INK) + drips([[183, y - 4, 16, 2.2]]) +
      sleeve([[184, y + 8], [186, y - 14], [169, y - 28]], TABARD, 7) + sleeve([[161, y + 8], [152, y - 6], [167, y - 20]], TABARD, 7) + ball(169, y - 30, 4, 4, WAX) + ball(168, y - 21, 4, 4, WAX);
  }
  // Before level 10, very close: one of the procession lifts the veil. Half of the face is still a woman's.
  function veilLifts(t) {
    const lift = step(t, 0.22, 0.52);
    const see = step(t, 0.56, 0.66);
    const tear = step(t, 0.7, 0.98);
    const breath = 0.8 * wave(t * 3);
    const hem = lerp(128, 58, lift);
    return shaded(`M 6 186 Q 10 ${n(136 - breath)} 52 ${n(124 - breath)} L 108 ${n(124 - breath)} Q 150 ${n(136 - breath)} 154 186 Z`, SHROUD[1], [['M 98 120 L 158 134 L 158 188 L 112 188 Z', SHROUD[0]], ['M 14 184 Q 20 142 54 130 L 40 184 Z', SHROUD[2]]]) + shaded('M 66 100 L 96 100 L 100 136 Q 80 146 62 136 Z', SKIN[0], [['M 80 98 L 104 98 L 104 146 L 80 146 Z', WAX[0]]]) +
      // Hair on the side that still has it
      shaded('M 40 70 Q 40 22 80 20 L 80 60 L 56 90 L 52 126 L 38 120 Z', LOCKS[1], [['M 42 70 Q 44 32 70 24 L 54 48 L 48 90 Z', LOCKS[2]]]) +
      shaded('M 48 70 Q 50 34 80 32 Q 112 34 114 70 Q 114 96 100 110 Q 90 120 81 120 Q 70 120 61 110 Q 48 94 48 70 Z', SKIN[1], [['M 82 28 L 120 32 L 120 124 L 78 124 L 84 100 L 78 84 L 86 66 L 80 48 Z', WAX[1]], ['M 102 34 L 122 40 L 122 124 L 92 124 Q 112 90 102 34 Z', WAX[0]], ['M 52 68 Q 54 46 70 39 L 62 60 L 57 84 Z', SKIN[2]]]) + line([[82, 33], [80, 48], [86, 66], [78, 84], [84, 100], [80, 119]], WAX[2], 2) +
      path('M 90 70 Q 98 62 108 70 Q 106 82 98 82 Q 91 80 90 70 Z', INK, INK) + (see > 0.2 ? ellipse(98, 74, 2.6, 2.6, AMBER[0]) : '') + line([[88, 64], [98, 59], [110, 65]], WAX[2], 2.6) +
      // The eye that looks back
      (see > 0.1 ? path(`M 55 74 Q 65 ${n(74 - 8 * see)} 75 74 Q 65 ${n(74 + 6 * see)} 55 74 Z`, white, INK, 1.4) + ellipse(65, 74, 3.6, 3.8 * see, GOWN[1], INK) + ellipse(65, 74, 1.4, 1.6, INK) + rect(63, 71, 1, 1, white) : line([[55, 73], [65, 77], [75, 73]], INK, 1.8)) + line([[54, 65], [64, 61], [75, 65]], LOCKS[0], 2.2) + line([[56, 82], [64, 84], [72, 82]], SKIN[0], 1.4) +
      line([[79, 72], [75, 92], [82, 94]], SKIN[0], 1.8) + line([[68, 104], [80, 103], [84, 105]], INK, 2) + path('M 84 102 Q 94 100 100 106 Q 92 110 84 107 Z', INK, INK) + line([[90, 100], [90, 110]], WAX[1], 2) +
      drips([[106, 86, 26 + breath, 2.8], [96, 112, 16, 2.6], [112, 66, 30, 2.4], [90, 34, 14, 2.4]]) + (tear > 0 && tear < 1 ? ellipse(62, 80 + 26 * tear, 2, 2.8, SPIRIT[1], SPIRIT[0]) + line([[62, 79], [62, 78 + 24 * tear]], SPIRIT[1], 1.2) : '') +
      // The veil, and the hand under it
      shaded(`M 36 ${n(hem + 8)} Q 30 12 80 8 Q 132 12 126 ${n(hem + 6)} L 116 ${n(hem - 2)} L 106 ${n(hem + 8)} L 94 ${n(hem - 2)} L 80 ${n(hem + 6)} L 66 ${n(hem - 4)} L 52 ${n(hem + 5)} Z`, SHROUD[2], [[`M 88 4 L 134 10 L 134 ${n(hem + 14)} L 100 ${n(hem + 14)} Q 114 50 88 4 Z`, SHROUD[1]]]) + [[56, 24, 50], [76, 14, 74], [98, 18, 104]].map(([x, y, tx]) => line([[x, y], [tx, hem - 4]], SHROUD[1], 1.4)).join('') +
      (lift < 0.4 ? rect(60, 70, 6, 4, SHROUD[0]) + rect(94, 70, 6, 4, SHROUD[0]) : '') +
      sleeve([[20, 170], [20, lerp(150, 116, lift)], [40, hem + 14]], SHROUD, 13) + [0, 1, 2, 3].map(i => sleeve([[41, hem + 14], [48 + i, hem + 10 - i * 3.4], [54, hem + 5 - i * 4]], SKIN, 4)).join('') +
      // Her candle
      shaded('M 118 142 L 134 142 L 136 186 L 116 186 Z', WAX[1], [['M 127 140 L 140 140 L 140 188 L 127 188 Z', WAX[0]]]) + flameTongue(126, 141, 25, t * 7) + [156, 163, 170].map(y => sleeve([[146, y + 3], [130, y], [114, y + 2]], SHROUD, 6)).join('');
  }

  // Before level 11: Edran comes down the steps, straight at us.
  function edranDescends(t) {
    const s = wave(t);
    const wind = 1.6 * wave(t, 0.3);
    const bob = 1.4 * Math.abs(s);
    const leg = (x, down, tones) => sleeve([[x, 84], [x + (x < 50 ? -1 : 1), 98 + 4 * down], [x, 112 + 7 * down]], tones, 10) + shaded(`M ${x - 6} ${n(110 + 7 * down)} L ${x + 6} ${n(110 + 7 * down)} L ${x + 7} ${n(121 + 7 * down)} Q ${x} ${n(125 + 7 * down)} ${x - 7} ${n(121 + 7 * down)} Z`, BOOT[0], [[`M ${x - 7} ${n(108 + 7 * down)} L ${x - 1} ${n(108 + 7 * down)} L ${x - 1} ${n(124 + 7 * down)} L ${x - 7} ${n(124 + 7 * down)} Z`, BOOT[1]]]);
    return move(0, bob, shaded(`M 34 44 Q 50 36 66 44 Q 78 74 ${n(82 + wind)} 108 L ${n(74 + wind)} 102 L 66 112 L 50 100 L 34 112 L ${n(26 + wind)} 102 L ${n(18 + wind)} 108 Q 22 74 34 44 Z`, ASH[0], [[`M 34 46 L 40 44 Q 30 74 28 102 L 20 106 Q 24 74 34 46 Z`, ASH[1]]])) + leg(43, Math.max(0, s), SOOTY) + leg(57, Math.max(0, -s), SOOTY) +
      move(0, bob, shaded('M 35 46 Q 50 40 65 46 L 66 68 L 70 92 L 58 88 L 50 94 L 42 88 L 30 92 L 34 68 Z', SOOTY[1], [['M 54 42 L 72 46 L 74 96 L 56 96 Z', SOOTY[0]], ['M 36 48 L 41 46 L 38 88 L 32 90 Z', SOOTY[2]]]) + line([[50, 50], [50, 90]], INK, 1.2) + polygon([[33, 66], [67, 66], [67, 71], [33, 71]], STRAP) + rect(47, 66, 6, 5, BONE[0]) + line([[36, 48], [64, 66]], STRAP, 4) +
        // The bow shows over his shoulder
        [[[36, 44], [20, 52]], [[40, 46], [26, 60]], [[44, 47], [36, 62]], [[56, 47], [64, 62]], [[60, 46], [74, 60]], [[64, 44], [80, 52]], [[50, 47], [50, 63]]].map(([from, to]) => plume(from, [to[0] + wind * 0.3, to[1]], 4)).join('') +
        shaded('M 50 4 Q 67 6 66 26 Q 66 36 71 43 Q 50 53 29 43 Q 34 36 34 26 Q 33 6 50 4 Z', ASH[1], [['M 54 2 L 72 6 L 76 54 L 54 54 Z', ASH[0]], ['M 48 5 Q 36 8 36 26 Q 36 36 32 42 L 36 44 Q 39 36 39 26 Q 39 12 48 5 Z', ASH[2]]]) +
        shaded('M 50 11 Q 62 13 62 27 Q 62 38 57 46 L 43 46 Q 38 38 38 27 Q 38 13 50 11 Z', LOCKS[0], []) + shaded('M 41 23 L 59 23 L 60 34 Q 57 43 50 44 Q 43 43 40 34 Z', SKIN[0], [['M 40 28 L 60 28 L 58 36 L 42 36 Z', SKIN[1]]], 0) +
        shaded('M 40 31 L 44 34 L 50 32 L 56 34 L 60 31 Q 61 44 50 49 Q 39 44 40 31 Z', LOCKS[1], [['M 51 30 L 64 28 L 62 50 L 51 52 Z', LOCKS[0]], ['M 47 41 L 50 40 L 49 47 L 46 45 Z', LOCKS[2]]]) +
        rect(42, 24, 5, 1, INK) + rect(53, 24, 5, 1, INK) + rect(43, 26, 4, 2, INK) + rect(53, 26, 4, 2, INK) + rect(44, 26, 1, 1, white) + rect(54, 26, 1, 1, white) + rect(49, 25, 2, 6, SKIN[2]) + rect(47, 36, 6, 1, INK) +
        sleeve([[66, 48], [78, 60], [80, 70]], SOOTY, 8) + sleeve([[78.6, 63], [80, 70]], LEATHER, 6.4) + ellipse(80, 73, 3.8, 3.6, SKIN[1], INK) + move(81 + 1.4 * s, 78, `<g transform="scale(1.3)">${lanternArt(0, 0)}</g>`) +
        sleeve([[34, 48], [22, 60], [18, 74]], SOOTY, 8) + sleeve([[21, 63.6], [18.4, 73]], LEATHER, 6.4) + ellipse(18, 77, 3.8, 3.6, SKIN[0], INK) + line([[14, 46], [10, 62], [14, 78], [10, 94], [16, 108]], INK, 5.4) + line([[14, 46], [10, 62], [14, 78], [10, 94], [16, 108]], BONE[1], 3));
  }
  // Before level 11: Oswin from behind, so large that the wall is within his reach, scraping the names away.
  function oswinErases(t) {
    const s = wave(t * 2);
    const breath = 1.4 * wave(t);
    const hand = [176 + 3 * s, 84 + 13 * s];
    return move(0, 4, sleeve([[116, 104], [148, 118 + 5 * s], [hand[0] - 8, hand[1] + 6]], WAX, 24) + drips([[134, 122 + 3 * s, 34 + 4 * s, 4.4], [152, 116 + 4 * s, 24, 3.6], [120, 122, 46, 4]]) +
      // The scraper
      line([[hand[0] - 6, hand[1] + 12], [hand[0] + 12, hand[1] - 9]], INK, 8) + line([[hand[0] - 6, hand[1] + 12], [hand[0] + 12, hand[1] - 9]], WOOD[1], 5) + shaded(`M ${n(hand[0] + 6)} ${n(hand[1] - 10)} L ${n(hand[0] + 14)} ${n(hand[1] - 3)} L ${n(hand[0] + 24)} ${n(hand[1] - 13)} L ${n(hand[0] + 15)} ${n(hand[1] - 22)} Z`, STEEL[1], [[`M ${n(hand[0] + 10)} ${n(hand[1] - 4)} L ${n(hand[0] + 26)} ${n(hand[1] - 18)} L ${n(hand[0] + 26)} ${n(hand[1])} Z`, STEEL[0]]]) + [0, 1, 2, 3].map(i => sleeve([[hand[0] - 9, hand[1] + 2 + i * 4], [hand[0] + i, hand[1] - 4 + i * 4], [hand[0] + 3 - i, hand[1] + 3 + i * 4]], WAX, 5)).join('') +
      // A back like a hillside
      shaded(`M 0 206 Q 0 130 24 ${n(100 - breath)} Q 46 ${n(80 - breath)} 76 ${n(82 - breath)} Q 114 ${n(80 - breath)} 128 ${n(108 - breath)} Q 142 150 140 206 Z`, TABARD[0], [[`M 4 206 Q 4 134 28 ${n(104 - breath)} L 44 ${n(92 - breath)} Q 26 140 26 206 Z`, TABARD[1]], ['M 96 78 L 146 100 L 146 208 L 110 208 Q 116 140 96 78 Z', SHROUD[0]]]) + [[44, 120, 38, 204], [70, 116, 70, 204], [96, 120, 104, 204]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2 + 2, (y + ty) / 2], [tx, ty]], INK, 1.4)).join('') +
      shaded(`M 18 ${n(112 - breath)} Q 44 ${n(78 - breath)} 76 ${n(80 - breath)} Q 116 ${n(78 - breath)} 132 ${n(112 - breath)} L 126 136 L 118 120 L 110 158 L 100 126 L 88 122 L 80 172 L 70 126 L 58 122 L 50 150 L 42 122 L 30 124 L 24 138 Z`, WAX[1], [['M 90 76 L 138 100 L 136 176 L 90 176 Q 104 120 90 76 Z', WAX[0]], [`M 24 ${n(112 - breath)} Q 44 ${n(86 - breath)} 66 ${n(84 - breath)} L 44 102 L 32 118 Z`, WAX[2]]]) + drips([[50, 146, 20 + 3 * breath, 3], [80, 166, 22 - 3 * breath, 3.4], [110, 152, 24, 3]]) + [96, 106, 116].map(y => line([[74, y - breath], [79, y + 4 - breath], [84, y - breath]], WAX[0], 2)).join('') +
      // The head from behind, turned a little to the wall
      move(0, -breath + s * 0.8, shaded('M 46 52 Q 46 26 76 26 Q 108 27 108 54 Q 110 66 114 70 L 108 74 Q 106 88 94 94 L 60 94 Q 46 78 46 52 Z', WAX[1], [['M 88 22 L 118 30 L 118 98 L 82 98 Q 102 60 88 22 Z', WAX[0]], ['M 50 52 Q 52 34 68 30 L 58 46 L 54 72 Q 50 64 50 52 Z', WAX[2]]]) + ellipse(92, 60, 5, 8, WAX[0], INK) + drips([[58, 70, 26, 3], [72, 76, 32, 3.4], [84, 72, 24, 3], [100, 74, 18, 2.4]]) +
        [[50, 16], [64, 9], [79, 7], [94, 10], [107, 17]].map(([x, y], i) => stub(x, y + 4, 40, 5) + flameTongue(x, y + 1, 12 + i % 2 * 3, t * 3 + i * 0.27)).join('') + shaded('M 40 34 Q 78 14 116 36 L 114 52 Q 78 30 43 50 Z', GOLD[1], [['M 86 18 L 120 28 L 120 58 L 90 44 Z', GOLD[0]], ['M 43 36 Q 60 27 78 25 L 78 29 Q 60 30 45 42 Z', GOLD[2]]])));
  }
  // Before level 11: his ear and his palm on the slab. He holds his breath.
  function edranListens(t) {
    const breath = 0.5 * wave(t);
    return move(-20, 8 + breath, `<g transform="scale(1.5)">` +
      shaded('M 36 46 Q 50 36 66 44 L 72 100 L 18 100 Q 22 66 36 46 Z', ASH[1], [['M 50 40 L 76 42 L 76 102 L 44 102 Q 52 70 50 40 Z', ASH[0]], ['M 36 50 L 41 46 Q 30 70 27 100 L 21 100 Q 25 68 36 50 Z', ASH[2]]]) + shaded('M 44 44 Q 54 38 66 43 L 68 100 L 44 100 Z', SOOTY[1], [['M 42 42 L 52 44 L 54 102 L 42 102 Z', SOOTY[0]]]) + polygon([[43, 66], [68, 66], [68, 71], [43, 71]], STRAP) +
      sleeve([[62, 48], [78, 60], [88, 47]], SOOTY, 7.4) + sleeve([[80, 57], [87.6, 47]], LEATHER, 6) +
      // Palm flat on the stone
      [0, 1, 2].map(i => line([[87.4 + i * 2.1, 39], [88.6 + i * 1.8, 31.4 + i]], INK, 3) + line([[87.4 + i * 2.1, 39], [88.6 + i * 1.8, 32 + i]], SKIN[1], 1.5)).join('') + shaded('M 85.6 38 L 92.6 37 Q 93.6 43 91.6 47 L 86 46 Q 84.6 42 85.6 38 Z', SKIN[1], [['M 89.6 36 L 95 36 L 95 48 L 89 48 Z', SKIN[0]]]) +
      move(4, 3, edranCollar(t)) + move(11, 5, turn(11, 54, 42, edranHead({ closed: true }))) + '</g>');
  }

  const once = draw => (t, frame, frames) => draw(frame / (frames - 1));
  return {
    drawings: {
      edran_walks: edranWalks,
      sleepless: once(sleepless),
      servant_looms: once(servantLooms),
      oswin_pours: once(oswinPours),
      guest_sets: once(guestSets),
      angel_wakes: once(angelWakes),
      bone_sails: boneSails,
      bone_cart: t => move(0, 5, boneCart(t)),
      miller: millerArt,
      hound_poured: once(houndPoured),
      edran_lantern: edranLantern,
      wolf_stalks: wolfStalks,
      crowd: crowdArt,
      herald: once(heraldArt),
      empty_helm: once(emptyHelm),
      edran_calls: once(edranCalls),
      edran_flies: edranFlies,
      moth_moon: mothMoon,
      bell_ringer: bellRinger,
      veil_lifts: once(veilLifts),
      edran_descends: edranDescends,
      oswin_erases: oswinErases,
      edran_listens: edranListens,
    },
    // Those of Edran use the archer's palette.
    palettes: {
      sleepless: [GOWN, SKIN, LOCKS, HEMP, IRON, white],
      servant_looms: [SHROUD, WAX, AMBER, white],
      oswin_pours: [ROYAL, BONE, GOLD, PALE, SILVER, WAX, IRON, AMBER, white],
      guest_sets: [GOWN, SKIN, LOCKS, WAX, COLD],
      angel_wakes: [COLD, WAX, AMBER, white],
      bone_sails: [BONE, SHROUD, IRON],
      bone_cart: [BONE, TIMBER, IRON, HEMP, STRAP, WAX, AMBER, white],
      miller: [HEMP, SHROUD, BONE, WAX, COLD, IRON, TIMBER, AMBER],
      hound_poured: [BONE, WAX, AMBER, white],
      wolf_stalks: [SOOTY, WAX, AMBER, BONE],
      crowd: [TABARD, GOWN, SHROUD, HEMP, WAX, AMBER, white],
      herald: [TABARD, HEMP, LEATHER, GOLD, WAX, AMBER],
      empty_helm: [IRON, SOOTY, TABARD, BONE, AMBER, white],
      edran_flies: [CROW, HEMP, ASH, SOOTY, LOCKS, SKIN, AMBER],
      moth_moon: [DUST, SHROUD, AMBER, white],
      bell_ringer: [BRONZE, TIMBER, IRON, HEMP, TABARD, WAX, AMBER, white],
      veil_lifts: [SHROUD, SKIN, LOCKS, WAX, GOWN, SPIRIT, AMBER, white],
      oswin_erases: [WAX, TABARD, SHROUD, GOLD, WOOD, STEEL, AMBER, white],
    },
  };
};

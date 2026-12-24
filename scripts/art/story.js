// Drawings used only by the cutscenes: Oswin in a pose of his own for each scene, and who stands around him.
// Same pixel art as the other sprites, but closer. drawings.js lends its brushes and collects what is drawn here.
module.exports = ({
  TAU, INK, white, SKIN, LOCKS, BONE, GOLD, WAX, TABARD, SHROUD, COLD, SPIRIT, AMBER, STONE, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, WOOD, TIMBER,
  n, lerp, wave, ease, path, ellipse, line, polygon, rect, oval, shaded, ball, sleeve, plume, flameTongue, lanternArt, arrowArt, boneLimb, edranHead, edranBody, edranCollar,
}) => {
  const ROYAL = ['#5e1f33', '#93304a', '#c4566a'];
  const SILVER = ['#7d7f92', '#b4b8c8', '#eceef4'];
  const PALE = ['#8a6458', '#bd9584', '#e6c8b4'];
  const step = (t, from, to) => ease(Math.max(0, Math.min(1, (t - from) / (to - from))));
  const move = (x, y, art) => `<g transform="translate(${n(x)} ${n(y)})">${art}</g>`;
  const turn = (angle, x, y, art) => `<g transform="rotate(${n(angle)} ${n(x)} ${n(y)})">${art}</g>`;
  let clips = 0;
  const within = (d, art) => { const id = 'story' + clips++; return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`; };
  // Tallow that hangs from a line: each drop is [x, top, length, half its width].
  const drips = (list, tones = WAX) => list.map(([x, y, size, half = 2]) => shaded(`M ${n(x)} ${n(y - 5)} Q ${n(x + half * 0.8)} ${n(y + size * 0.2)} ${n(x + half)} ${n(y + size * 0.7)} Q ${n(x + half + 0.6)} ${n(y + size)} ${n(x)} ${n(y + size + 1)} Q ${n(x - half - 0.6)} ${n(y + size)} ${n(x - half)} ${n(y + size * 0.7)} Q ${n(x - half * 0.8)} ${n(y + size * 0.2)} ${n(x)} ${n(y - 5)} Z`, tones[1], [[`M ${n(x + half * 0.3)} ${n(y - 1)} L ${n(x + half + 3)} ${n(y - 1)} L ${n(x + half + 3)} ${n(y + size + 3)} L ${n(x + half * 0.3)} ${n(y + size + 3)} Z`, tones[0]], [`M ${n(x - half)} ${n(y)} L ${n(x - half * 0.4)} ${n(y)} L ${n(x - half * 0.4)} ${n(y + size * 0.8)} L ${n(x - half)} ${n(y + size * 0.8)} Z`, tones[2]]], 1, tones[0])).join('');
  const stub = (x, y, bottom, half) => shaded(`M ${x - half} ${y} L ${x + half} ${y} L ${x + half + 0.6} ${bottom} L ${x - half - 0.6} ${bottom} Z`, WAX[1], [[`M ${x + half * 0.3} ${y - 1} L ${x + half + 2} ${y - 1} L ${x + half + 2} ${bottom} L ${x + half * 0.3} ${bottom} Z`, WAX[0]], [`M ${x - half} ${y} L ${x - half * 0.4} ${y} L ${x - half * 0.4} ${bottom} L ${x - half} ${bottom} Z`, WAX[2]]]) + rect(Math.round(x), y - 3, 1, 3, INK);

  // Opening: Oswin while he was still a man, old and dying on his throne. He lifts his head when his candle is lit,
  // and the first tallow runs from under the crown.
  function oswinDying(t) {
    const wake = step(t, 0.34, 0.56);
    const wax = step(t, 0.68, 1);
    const breath = 0.9 * wave(t * 5);
    const low = 7 * (1 - wake) + breath * 0.6;
    const hand = 92 - 14 * wake;
    const folds = [[34, 104, 24, 162], [46, 108, 42, 164], [60, 110, 60, 164], [74, 108, 78, 164], [86, 104, 95, 162]];
    const ermine = list => list.map(([x, y]) => rect(x, y, 1, 3, INK) + rect(x - 1, y + 1, 3, 1, INK)).join('');
    const armrest = (x, y) => shaded(`M ${x} ${y} L ${x + 20} ${y} L ${x + 18} 166 L ${x + 2} 166 Z`, WOOD[0], [[`M ${x + 11} ${y} L ${x + 22} ${y} L ${x + 22} 168 L ${x + 11} 168 Z`, STRAP], [`M ${x + 2} ${y} L ${x + 5} ${y} L ${x + 6} 166 L ${x + 3} 166 Z`, WOOD[1]]]) + shaded(`M ${x - 2} ${y - 4} L ${x + 22} ${y - 4} L ${x + 22} ${y + 4} L ${x - 2} ${y + 4} Z`, GOLD[1], [[`M ${x + 11} ${y - 6} L ${x + 24} ${y - 6} L ${x + 24} ${y + 6} L ${x + 11} ${y + 6} Z`, GOLD[0]]]);
    return (
      // Armrests and the robe over the knees, down to the feet
      armrest(1, 112) + armrest(99, 112) +
      shaded('M 26 94 Q 18 128 10 160 Q 58 170 110 160 Q 102 126 94 94 Z', ROYAL[1], [
        ['M 72 92 L 112 92 L 112 168 L 84 168 Q 86 126 72 92 Z', ROYAL[0]], ['M 28 100 Q 40 92 54 104 Q 48 116 40 162 L 32 162 Q 36 120 28 100 Z', ROYAL[2]], ['M 66 104 Q 76 96 86 106 L 84 114 Q 74 106 66 112 Z', ROYAL[2]],
      ]) + folds.map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2 + 1, (y + ty) / 2], [tx, ty]], ROYAL[0], 1.6)).join('') + path('M 24 118 Q 40 126 58 118 Q 78 126 98 118 L 97 126 Q 78 136 58 127 Q 40 136 23 126 Z', ROYAL[0], 'none') +
      shaded('M 9 156 Q 58 166 111 156 L 113 164 Q 58 174 7 164 Z', BONE[2], [['M 70 158 L 114 154 L 114 168 L 70 172 Z', BONE[1]]]) + ermine([[18, 160], [32, 162], [46, 164], [60, 165], [74, 164], [88, 162], [101, 160]]) +
      // Chest, belt and the arm on the armrest
      shaded(`M 34 ${n(58 - breath)} Q 60 ${n(46 - breath)} 86 ${n(58 - breath)} L 94 98 Q 60 106 26 98 Z`, ROYAL[1], [['M 68 46 L 96 54 L 98 104 L 72 106 Z', ROYAL[0]], ['M 36 62 L 44 58 L 38 96 L 30 96 Z', ROYAL[2]]]) +
      line([[29, 95], [60, 101], [92, 95]], INK, 5) + line([[29, 95], [60, 101], [92, 95]], GOLD[1], 3) + rect(57, 98, 7, 5, INK) + rect(58, 99, 5, 3, SPIRIT[1]) +
      sleeve([[82, 64], [98, 82], [100, 98]], ROYAL, 14) + shaded('M 91 98 L 109 98 L 110 105 L 90 105 Z', BONE[2], [['M 100 97 L 112 97 L 112 106 L 100 106 Z', BONE[1]]]) +
      shaded('M 94 105 L 107 105 L 108 113 L 105 119 L 95 119 L 92 112 Z', PALE[1], [['M 101 104 L 110 104 L 110 120 L 101 120 Z', PALE[0]]]) + [96, 99.5, 103].map(x => line([[x, 112], [x, 119]], INK, 0.8)).join('') + rect(98, 109, 3, 2, GOLD[1]) +
      // Ermine over the shoulders, with a chain
      shaded(`M 33 ${n(60 - breath)} Q 44 46 60 48 Q 76 46 87 ${n(60 - breath)} L 93 72 Q 76 78 66 70 L 60 80 L 54 70 Q 44 78 27 72 Z`, BONE[2], [['M 70 46 L 96 56 L 96 78 L 72 78 Q 78 62 70 46 Z', BONE[1]], ['M 28 70 Q 42 74 54 66 L 60 76 L 66 66 Q 78 74 94 68 L 94 80 L 26 80 Z', BONE[1]]]) + ermine([[38, 62], [47, 58], [45, 68], [74, 58], [82, 63], [75, 68], [35, 69]]) +
      line([[44, 56], [50, 68], [60, 76], [70, 68], [76, 56]], GOLD[0], 1.6) + ellipse(60, 79, 3.4, 3.4, GOLD[1], INK) + rect(59, 78, 2, 2, GOLD[2]) +
      // Head: long hair, hollow cheeks and a beard down to the belt
      move(0, low,
        shaded('M 44 18 Q 60 8 76 18 L 81 44 Q 84 56 78 66 L 70 60 L 50 60 L 42 66 Q 36 56 39 44 Z', SILVER[1], [['M 66 10 L 86 10 L 86 70 L 72 70 Z', SILVER[0]], ['M 43 24 L 47 22 L 43 58 L 40 56 Z', SILVER[2]]]) +
        shaded('M 46 20 Q 60 14 74 20 L 75 36 Q 72 48 66 54 L 54 54 Q 48 48 45 36 Z', PALE[1], [['M 65 14 L 78 14 L 78 56 L 62 56 Q 70 36 65 14 Z', PALE[0]], ['M 47 21 Q 54 18 60 19 L 58 25 L 48 28 Z', PALE[2]], ['M 48 39 L 54 42 L 53 49 Z', PALE[0]]]) +
        line([[52, 24], [68, 24]], PALE[0], 0.9) + line([[53, 27], [67, 27]], PALE[0], 0.9) +
        shaded('M 47 31 L 57 30 L 57 33 L 48 34 Z', SILVER[2], []) + shaded('M 63 30 L 73 31 L 72 34 L 63 33 Z', SILVER[1], []) +
        (wake < 0.5 ? rect(49, 36, 7, 1, INK) + rect(64, 36, 7, 1, INK) + rect(50, 38, 5, 1, PALE[0]) + rect(65, 38, 5, 1, PALE[0])
          : rect(48, 34, 9, 5, INK) + rect(63, 34, 9, 5, INK) + (t > 0.62 ? rect(50, 35, 5, 3, AMBER[1]) + rect(65, 35, 5, 3, AMBER[1]) + rect(51, 35, 3, 2, AMBER[2]) + rect(66, 35, 3, 2, AMBER[2]) : rect(50, 35, 5, 3, white) + rect(65, 35, 5, 3, white) + rect(52, 35, 2, 3, INK) + rect(67, 35, 2, 3, INK))) +
        shaded('M 59 33 L 62 33 L 64 44 L 60 46 L 56 44 Z', PALE[1], [['M 61 32 L 66 32 L 66 47 L 60 47 Z', PALE[0]], ['M 58 34 L 60 34 L 59 43 L 57 43 Z', PALE[2]]], 0.7) +
        shaded('M 45 40 Q 50 48 55 47 Q 60 44 65 47 Q 70 48 75 40 Q 80 58 74 74 Q 67 88 60 98 Q 53 88 46 74 Q 40 58 45 40 Z', SILVER[1], [['M 64 44 L 82 40 L 82 90 L 60 100 Q 70 70 64 44 Z', SILVER[0]], ['M 46 46 Q 50 52 53 51 Q 49 70 56 88 L 52 82 Q 42 62 46 46 Z', SILVER[2]]]) +
        [[56, 54, 55, 84], [61, 54, 61, 92], [67, 53, 66, 82], [72, 52, 71, 70], [50, 54, 50, 72]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], SILVER[0], 0.9)).join('') + rect(55, 50, 10, 2, INK) +
        // The crown, still only gold
        shaded('M 42 22 L 39 2 L 48 11 L 52 -2 L 60 9 L 68 -2 L 72 11 L 81 2 L 78 22 Q 60 28 42 22 Z', GOLD[1], [['M 64 -4 L 84 -4 L 84 28 L 66 28 Z', GOLD[0]], ['M 41 8 L 46 14 L 46 21 L 43 20 Z', GOLD[2]], ['M 51 3 L 54 8 L 53 20 L 50 20 Z', GOLD[2]]]) + ellipse(60, 19, 3, 3, ROYAL[2], INK) + ellipse(49, 18, 2, 2, SPIRIT[1], INK) + ellipse(71, 18, 2, 2, SPIRIT[1], INK) +
        (wax > 0.02 ? drips([[47, 21, 26 * wax, 1.6], [54, 23, 9 * wax, 1.4], [66, 23, 14 * wax, 1.8], [74, 21, 34 * wax, 2]]) : '')) +
      // The hand that holds the candle
      sleeve([[38, 64], [20, 88], [18, hand + 8]], ROYAL, 14) + shaded(`M 9 ${n(hand + 5)} L 27 ${n(hand + 5)} L 28 ${n(hand + 12)} L 8 ${n(hand + 12)} Z`, BONE[2], [[`M 19 ${n(hand + 4)} L 30 ${n(hand + 4)} L 30 ${n(hand + 13)} L 19 ${n(hand + 13)} Z`, BONE[1]]]) +
      stub(17, Math.round(hand - 22), Math.round(hand + 2), 4) + shaded(`M 10 ${n(hand - 4)} L 24 ${n(hand - 4)} L 25 ${n(hand + 5)} L 11 ${n(hand + 5)} Z`, PALE[1], [[`M 18 ${n(hand - 5)} L 27 ${n(hand - 5)} L 27 ${n(hand + 6)} L 18 ${n(hand + 6)} Z`, PALE[0]]]) + [-1.4, 1.4].map(dy => line([[11, hand + dy], [23, hand + dy]], INK, 0.8)).join('')
    );
  }

  // Opening, very close: the tallow comes down over the old face and leaves another in its place.
  function oswinTurning(t) {
    const breath = 0.8 * wave(t * 3);
    const fire = step(t, 0.72, 0.95);
    const head = 'M 40 40 Q 88 18 136 40 L 142 84 Q 140 118 124 140 L 108 160 L 68 160 L 52 140 Q 36 118 34 84 Z';
    const man = shaded('M 30 34 Q 88 10 146 34 L 158 110 Q 162 150 150 190 L 26 190 Q 14 150 18 110 Z', SILVER[1], [['M 104 12 L 166 20 L 166 192 L 124 192 Z', SILVER[0]], ['M 28 46 L 36 42 Q 26 90 28 150 L 22 150 Q 20 90 28 46 Z', SILVER[2]]]) +
      [[24, 70, 24, 180], [31, 90, 34, 186], [146, 60, 152, 180], [139, 100, 142, 186]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], SILVER[0], 1.2)).join('') +
      shaded(head, PALE[1], [['M 104 20 L 146 30 L 146 164 L 92 164 Q 122 96 104 20 Z', PALE[0]], ['M 42 44 Q 62 32 88 32 L 80 52 L 44 66 Z', PALE[2]], ['M 38 98 Q 50 108 60 106 L 56 132 Q 42 118 38 98 Z', PALE[0]], ['M 42 90 Q 52 98 64 95 L 60 101 Q 48 102 42 90 Z', PALE[2]]]) +
      [[54, 46, 122, 46], [58, 53, 118, 53], [50, 60, 78, 59]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2, y - 2], [tx, ty]], PALE[0], 1.1)).join('') +
      // Eyes that do not want to close
      [[60, 1], [116, -1]].map(([x, side]) => path(`M ${x - 15} 84 Q ${x} 71 ${x + 15} 84 Q ${x} 95 ${x - 15} 84 Z`, white, INK, 1.4) + ellipse(x + side * 2, 83, 5.4, 5.6, SPIRIT[0], INK) + ellipse(x + side * 2, 83, 2.2, 2.4, INK) + rect(x + side * 2 - 3, 80, 2, 2, white) + line([[x - 13, 92], [x, 97], [x + 13, 92]], PALE[0], 1.4) + line([[x - 9, 98], [x + 1, 101], [x + 9, 98]], PALE[0], 1)).join('') +
      shaded('M 40 74 Q 56 62 78 72 L 77 78 Q 58 70 41 80 Z', SILVER[2], [['M 60 72 L 80 74 L 80 80 L 60 76 Z', SILVER[1]]]) + shaded('M 136 74 Q 120 62 98 72 L 99 78 Q 118 70 135 80 Z', SILVER[1], []) +
      shaded('M 82 74 L 93 74 L 99 108 Q 100 116 88 117 Q 75 116 77 108 Z', PALE[1], [['M 90 72 L 104 72 L 104 120 L 88 120 Z', PALE[0]], ['M 82 78 L 86 78 L 83 106 L 79 108 Z', PALE[2]]]) + ellipse(82, 113, 2, 1.4, INK) + ellipse(95, 113, 2, 1.4, INK) +
      shaded('M 30 104 Q 48 126 70 122 Q 88 114 106 122 Q 128 126 146 104 Q 156 150 146 194 L 30 194 Q 20 150 30 104 Z', SILVER[1], [['M 104 118 L 158 100 L 158 196 L 112 196 Z', SILVER[0]], ['M 33 114 Q 44 130 60 130 Q 46 156 52 194 L 40 194 Q 28 150 33 114 Z', SILVER[2]]]) +
      [[62, 134, 60, 190], [72, 146, 72, 190], [84, 148, 85, 190], [96, 148, 97, 190], [110, 134, 113, 190], [126, 130, 130, 190]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], SILVER[0], 1.2)).join('') + path('M 66 131 Q 88 125 110 131 Q 88 139 66 131 Z', INK, INK);
    const socket = (x, dir) => path(`M ${x - 16} ${80 - dir * 2} Q ${x} 70 ${x + 16} ${80 + dir * 2} Q ${x + 14} 100 ${x} 101 Q ${x - 14} 100 ${x - 16} ${80 - dir * 2} Z`, INK, INK) + (fire > 0.05 ? flameTongue(x, 98, 5 + 20 * fire, t * 4 + x * 0.1) : '');
    const waxen = shaded('M 56 150 L 120 150 L 124 178 Q 150 182 168 196 L 8 196 Q 26 182 52 178 Z', WAX[0], [['M 58 160 L 70 160 L 66 182 L 24 196 L 10 196 Q 30 182 54 178 Z', WAX[1]]]) +
      shaded('M 28 30 Q 88 8 148 30 L 155 92 Q 152 132 132 156 Q 116 174 88 175 Q 60 174 44 156 Q 24 132 21 92 Z', WAX[1], [['M 104 10 L 164 18 L 164 196 L 112 196 Q 128 100 104 10 Z', WAX[0]], ['M 28 42 Q 54 26 86 26 L 76 48 Q 46 54 38 100 Q 34 140 38 192 L 28 192 Q 20 110 28 42 Z', WAX[2]], ['M 40 104 Q 52 112 62 108 L 58 142 Q 44 126 40 104 Z', WAX[0]]]) +
      socket(60, 1) + socket(116, -1) + line([[42, 76], [60, 69], [78, 78]], WAX[2], 4) + line([[98, 78], [116, 69], [134, 76]], WAX[1], 4) + line([[98, 81], [116, 72], [134, 79]], WAX[0], 1.4) +
      shaded('M 82 76 L 93 76 L 98 104 Q 98 113 88 114 Q 77 113 78 104 Z', WAX[1], [['M 90 74 L 102 74 L 102 116 L 89 116 Z', WAX[0]], ['M 82 80 L 85 80 L 83 102 L 80 104 Z', WAX[2]]]) +
      // A mouth almost sealed, held by threads of tallow
      path(`M 60 130 Q 88 122 118 131 Q 90 ${n(142 + 4 * fire + breath)} 60 130 Z`, INK, INK) + [68, 77, 86, 96, 107].map((x, i) => line([[x, 125], [x + i % 2, 141]], WAX[i % 2], 2)).join('') +
      drips([[46, 100, 40, 2.4], [70, 102, 16, 1.8], [104, 101, 26, 2], [128, 98, 54, 2.8], [58, 138, 36, 2.6], [92, 140, 44, 3], [112, 134, 28, 2], [60, 166, 26, 4], [76, 172, 20, 3.6], [104, 171, 24, 4], [122, 162, 28, 3.4]]);
    // The front of the tallow: slow in the middle, fast at the sides.
    const down = lerp(24, 214, step(t, 0.04, 0.8));
    const edge = Array.from({ length: 89 }, (_, i) => {
      const x = i * 2;
      return [x, down + 15 * Math.abs(Math.sin(x * 0.115 + 0.4)) + 9 * Math.sin(x * 0.05 + 1) - 16 * Math.sin(x / 176 * Math.PI)];
    });
    const run = edge.map(([x, y]) => `${n(x)} ${n(y)}`).join(' L ');
    const [front, below] = [`M 0 0 L ${run} L 176 0 Z`, `M 0 200 L ${run} L 176 200 Z`];
    const crown = [[34, 8], [56, 2], [78, -2], [100, -2], [122, 2], [144, 8]].map(([x, y]) => stub(x, y + 3, 34, 7)).join('');
    const band = shaded('M 16 34 Q 88 6 160 34 L 157 52 Q 88 26 19 52 Z', GOLD[1], [['M 100 6 L 164 24 L 164 56 L 104 40 Z', GOLD[0]], ['M 19 36 Q 54 21 88 21 L 88 25 Q 54 26 21 42 Z', GOLD[2]]]) + [[40, 35], [64, 28], [88, 26], [112, 28], [136, 35]].map(([x, y], i) => ellipse(x, y + 2, 5, 5, i === 2 ? ROYAL[2] : SPIRIT[1], INK) + rect(x - 2, y - 1, 2, 2, white)).join('');
    return within(below, man) + within(front, waxen) + (t > 0.04 && t < 0.8 ? within('M 28 0 L 148 0 L 158 110 Q 158 150 148 194 L 28 194 Q 18 150 18 110 Z', line(edge, INK, 3) + line(edge.map(([x, y]) => [x, y - 2]), WAX[2], 2.4)) : '') + crown + band + drips([[28, 50, 10 + 30 * t, 2.6], [52, 43, 6 + 16 * t, 2.2], [100, 40, 5 + 12 * t, 2], [126, 44, 8 + 26 * t, 2.6], [148, 50, 10 + 34 * t, 3]]);
  }

  // Before level 4: grown into his throne, seen from the side. He lifts his head as the flames of his crown go out.
  function oswinListening(t) {
    const breath = 1.1 * wave(t * 4);
    const lift = step(t, 0.18, 0.42);
    const fist = step(t, 0.6, 0.74);
    const low = Math.round(9 * (1 - lift));
    const run = i => 5 * wave(t, i * 0.27);
    return (
      // The throne, half buried
      shaded('M 104 4 L 116 -4 L 128 6 L 142 8 L 146 178 L 100 178 Z', STONE[0], [['M 126 -4 L 150 -4 L 150 180 L 128 180 Z', SOOTY[0]], ['M 105 6 L 110 6 L 106 176 L 101 176 Z', STONE[1]]]) + rect(112, 24, 2, 60, SOOTY[0]) + rect(119, 30, 2, 46, SOOTY[0]) +
      shaded('M 46 116 L 112 112 L 112 126 L 46 128 Z', STONE[0], [['M 46 122 L 114 120 L 114 130 L 46 130 Z', SOOTY[0]], ['M 46 116 L 112 112 L 112 115 L 46 119 Z', STONE[1]]]) +
      // Body: cloth and tallow run down together and spread over the floor
      shaded(`M ${n(62 - breath)} 78 Q 74 54 98 56 Q 124 62 128 96 Q 134 138 148 168 L 158 177 L 4 177 Q 14 166 24 156 Q 26 138 34 124 Q 50 112 62 112 Q 56 94 ${n(62 - breath)} 78 Z`, TABARD[0], [
        [`M ${n(63 - breath)} 80 Q 72 62 88 60 L 78 86 Q 70 104 72 118 Q 48 118 40 130 L 32 158 L 20 172 L 10 174 L 28 154 Q 30 132 42 120 L 62 112 Z`, TABARD[1]], ['M 104 60 L 134 80 L 160 180 L 112 180 Q 116 110 104 60 Z', SHROUD[0]],
      ]) + [[70, 122, 60, 172], [86, 118, 84, 174], [104, 100, 112, 172], [52, 126, 40, 170]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2 + 2, (y + ty) / 2], [tx, ty]], INK, 1)).join('') +
      shaded(`M ${n(60 - breath)} 82 Q 72 52 100 54 Q 124 60 128 90 L 124 104 L 119 94 L 115 124 L 109 98 L 102 104 L 97 142 L 91 104 L 84 98 L 79 126 L 73 98 L 66 100 Z`, WAX[1], [['M 98 52 L 132 70 L 130 146 L 100 146 Q 108 90 98 52 Z', WAX[0]], [`M ${n(64 - breath)} 80 Q 74 60 92 58 L 80 72 L 70 90 Z`, WAX[2]]]) +
      drips([[79, 118, 26 + run(0), 2.4], [97, 134, 26 + run(1), 3], [115, 116, 34 + run(2), 2.6], [36, 128, 24 + run(3), 2.6], [54, 124, 18 + run(1), 2]]) +
      shaded('M 2 177.4 Q 6 168 24 169 Q 40 160 58 167 Q 78 160 96 168 Q 118 161 134 168 Q 154 168 158 177.4 Z', WAX[1], [['M 40 172 L 160 170 L 160 180 L 10 180 Z', WAX[0]], ['M 18 171 Q 40 164 56 169 L 40 172 Z', WAX[2]]]) +
      // The arm on the armrest; the hand closes
      sleeve([[82, 84], [74, 108], [50, 112]], WAX, 13) + drips([[70, 114, 12 + run(2), 2], [58, 116, 8 + run(0), 1.6]]) +
      (fist < 0.5 ? [0, 1, 2, 3].map(i => sleeve([[50, 109 + i * 2], [40 - i, 110 + i * 3], [36 + i, 119 + i * 1.5]], WAX, 3.6)).join('')
        : ball(43, 111, 9, 8, WAX) + [106, 110, 114].map(y => line([[35, y], [43, y]], INK, 1)).join('') + drips([[40, 118, 6 + 14 * step(t, 0.7, 1), 1.6]])) +
      // Head in profile
      move(0, low,
        shaded('M 60 30 Q 76 18 96 26 Q 108 36 104 58 L 100 78 Q 84 84 72 80 L 56 80 Q 50 78 52 71 L 49 68 L 52 65 L 49 61 L 42 58 Q 42 54 50 44 Z', WAX[1], [['M 84 20 L 110 24 L 110 84 L 80 84 Q 94 54 84 20 Z', WAX[0]], ['M 60 32 Q 68 26 78 25 L 68 36 L 58 48 L 51 50 Z', WAX[2]], ['M 66 60 Q 74 66 82 62 L 80 76 L 70 76 Z', WAX[0]]]) +
        path('M 52 43 L 68 44 Q 70 54 62 55 L 54 53 Z', INK, INK) + rect(55, 47, 6, 4, AMBER[1]) + rect(55, 48, 3, 2, AMBER[2]) + line([[49, 41], [60, 40], [70, 45]], WAX[2], 3) + path(`M 50 ${66 + fist} L 64 ${66 + fist * 2} L 62 ${n(70 + fist * 3)} L 51 ${n(69 + fist * 2)} Z`, INK, INK) + [53, 57, 61].map(x => rect(x, 65 + Math.round(fist), 2, 2, WAX[2])).join('') +
        ellipse(86, 54, 4, 6, WAX[0], INK) + drips([[74, 74, 14 + run(1), 2.2], [92, 72, 20 + run(3), 2.6], [58, 78, 9 + run(0), 1.8], [66, 54, 8, 1.4], [98, 38, 26 + run(2), 2]]) +
        [[56, 14], [68, 8], [81, 6], [94, 10], [104, 18]].map(([x, y]) => stub(x, y + 3, 32, 4)).join('') +
        shaded('M 48 28 Q 78 10 110 30 L 109 42 Q 78 24 50 40 Z', GOLD[1], [['M 86 14 L 114 24 L 114 46 L 88 36 Z', GOLD[0]], ['M 50 30 Q 64 21 80 20 L 80 23 Q 64 25 52 35 Z', GOLD[2]]]) + [[60, 28], [79, 25], [98, 30]].map(([x, y]) => ellipse(x, y, 3, 3, SPIRIT[1], INK)).join(''))
    );
  }

  // Before level 4, very close: his hand closes over a candle until it breaks.
  function oswinHand(t) {
    const grip = step(t, 0.2, 0.5);
    const broken = step(t, 0.52, 0.8);
    const shake = t > 0.4 && t < 0.56 ? Math.round(wave(t * 14)) : 0;
    const ooze = step(t, 0.42, 1);
    const top = shaded('M 57 26 Q 70 20 84 26 L 85 76 L 56 76 Z', WAX[1], [['M 74 18 L 90 18 L 90 80 L 74 80 Z', WAX[0]], ['M 58 27 L 63 26 L 63 74 L 58 74 Z', WAX[2]]]) + ellipse(70, 26, 10, 3, WAX[2], INK) + rect(70, 18, 2, 9, INK) + drips([[60, 28, 20, 2.4], [80, 27, 30, 2.6]]);
    const base = shaded('M 56 92 L 85 92 L 86 168 L 54 168 Z', WAX[1], [['M 74 90 L 90 90 L 90 170 L 74 170 Z', WAX[0]], ['M 58 92 L 63 92 L 62 168 L 57 168 Z', WAX[2]]]) + drips([[62, 110, 26 + 18 * ooze, 3], [80, 112, 18 + 30 * ooze, 3]]);
    const fingers = [[58, 16], [77, 17], [96, 16.5], [114, 14]].map(([y, wide], i) => {
      const reach = lerp(26 + i * 3, 46 + i * 2, grip);
      const drop = lerp(-7 + i * 2, 0, grip);
      return sleeve([[122, y + 8], [104, y + drop * 0.6 - 2], [reach + 26, y + drop], [reach, y + drop + 5 * grip]], WAX, wide) + ellipse(reach + 1, y + drop + 5 * grip - 1, 3.4, 4, WAX[2], WAX[0]) + line([[104, y - 5 + drop * 0.5], [106, y + 4 + drop * 0.5]], WAX[0], 1.4) + line([[80, y - 5 + drop], [82, y + 4 + drop]], WAX[0], 1.4);
    });
    const ring = rect(86, 70, 9, 17, INK) + rect(87, 71, 7, 15, GOLD[1]) + rect(87, 71, 2, 15, GOLD[2]) + rect(92, 71, 2, 15, GOLD[0]) + ball(90, 78, 6, 6, [ROYAL[0], ROYAL[1], ROYAL[2]]);
    return move(shake, 0,
      // Sleeve and wrist
      shaded('M 128 112 L 178 134 L 178 182 L 108 182 Z', TABARD[1], [['M 150 110 L 182 124 L 182 184 L 132 184 Z', TABARD[0]]]) + shaded('M 116 104 L 154 82 L 176 128 L 134 152 Z', GOLD[1], [['M 144 80 L 180 126 L 150 146 Z', GOLD[0]], ['M 118 105 L 124 101 L 142 146 L 136 150 Z', GOLD[2]]]) +
      shaded('M 100 54 Q 128 44 144 66 Q 156 92 148 112 L 126 132 Q 102 130 98 112 Z', WAX[1], [['M 128 44 L 160 60 L 160 136 L 124 136 Q 144 90 128 44 Z', WAX[0]], ['M 104 57 Q 118 50 130 56 L 118 66 L 104 72 Z', WAX[2]]]) +
      base + turn(-74 * broken, 58, 84, move(-14 * broken, 40 * broken * broken, top)) +
      fingers.join('') + ring +
      // The thumb closes over the others
      sleeve([[134, 124], [112, 138 - 6 * grip], [lerp(88, 70, grip), lerp(144, 128, grip)]], WAX, 17) + ellipse(lerp(88, 70, grip) - 2, lerp(143, 127, grip), 4, 3.4, WAX[2], WAX[0]) +
      (ooze > 0.02 ? drips([[52, 66, 30 * ooze, 3], [66, 86, 44 * ooze, 3.4], [84, 104, 52 * ooze, 3], [98, 122, 40 * ooze, 3.6], [116, 122, 28 * ooze, 2.6]]) : ''));
  }

  // Ending: on the steps of his throne, bent over the last candle. fall goes from 0 to 1 as he turns into a pool.
  const CROWN_RESTS = 143;
  function oswinCrown(tilt) {
    return [[-24, -8], [-12, -13], [0, -15], [12, -13], [24, -8]].map(([x, y]) => stub(x, y - 2, 2, 4)).join('') + shaded('M -33 2 Q 0 -13 33 2 L 31 12 Q 0 -1 -31 12 Z', GOLD[1], [['M 6 -12 L 36 -4 L 36 16 L 8 6 Z', GOLD[0]], ['M -31 3 Q -14 -5 0 -6 L 0 -3 Q -14 -2 -30 7 Z', GOLD[2]]]) + [[-18, 0], [0, -2], [18, 0]].map(([x, y]) => ellipse(x, y + 1, 3, 3, SPIRIT[1], INK)).join('') + (tilt ? drips([[-26, 8, 7, 1.6], [14, 5, 9, 1.8]]) : '');
  }
  function oswinBent(t, fall = 0) {
    const shiver = fall ? 0 : Math.round(0.8 * wave(t * 3));
    const breath = 1.2 * wave(t);
    const sink = step(fall, 0.05, 0.8);
    const run = i => 4 * wave(t, i * 0.23) + 22 * step(fall, 0, 0.35);
    const squash = art => `<g transform="translate(88 157) scale(${n(1 + 0.16 * sink)} ${n(1 - 0.84 * sink)}) translate(-88 -157)">${art}</g>`;
    const body = shaded(`M 10 157 Q 12 130 26 116 Q 34 92 58 ${n(72 - breath)} Q 82 ${n(48 - breath)} 112 ${n(52 - breath)} Q 142 60 150 98 Q 158 132 168 157 Z`, TABARD[0], [
      [`M 20 150 Q 26 116 46 94 Q 64 70 84 60 Q 66 84 60 110 Q 54 138 56 157 L 18 157 Z`, TABARD[1]], ['M 118 50 L 170 80 L 172 160 L 124 160 Q 138 100 118 50 Z', SHROUD[0]],
    ]) + [[74, 88, 66, 154], [96, 80, 98, 154], [122, 84, 134, 154], [142, 110, 152, 154]].map(([x, y, tx, ty]) => line([[x, y], [(x + tx) / 2 - 2, (y + ty) / 2], [tx, ty]], INK, 1)).join('') +
      shaded(`M 54 ${n(80 - breath)} Q 78 ${n(46 - breath)} 112 ${n(50 - breath)} Q 142 58 150 96 L 146 116 L 140 104 L 135 136 L 128 106 L 120 112 L 114 148 L 107 110 L 98 104 L 92 138 L 85 106 L 76 104 L 70 128 L 64 100 Z`, WAX[1], [['M 114 46 L 154 70 L 152 150 L 118 150 Q 132 92 114 46 Z', WAX[0]], [`M 60 ${n(80 - breath)} Q 78 56 104 54 L 86 68 L 72 90 L 62 94 Z`, WAX[2]]]) +
      drips([[70, 118, 18 + run(0), 2.4], [92, 126, 20 + run(1), 3], [114, 136, 12 + run(2), 3], [135, 124, 22 + run(3), 2.6]]);
    // Head bowed over the flame, one side of the face already gone
    const face = shaded('M 34 52 Q 40 36 62 36 Q 84 40 84 62 L 80 82 Q 70 92 56 90 L 44 88 Q 38 86 38 80 L 33 77 L 36 72 L 28 70 Q 27 64 34 58 Z', WAX[1], [['M 66 34 L 88 40 L 88 94 L 62 94 Q 76 66 66 34 Z', WAX[0]], ['M 38 50 Q 44 40 56 39 L 48 50 L 40 62 L 34 64 Z', WAX[2]]]) +
      path('M 36 57 L 50 60 Q 51 68 44 69 L 37 66 Z', INK, INK) + path('M 58 60 L 72 63 L 71 75 Q 64 78 60 71 Z', INK, INK) + (fall ? '' : rect(39, 62, 5, 4, AMBER[1]) + rect(39, 63, 3, 2, AMBER[2]) + rect(62, 66, 4, 4, AMBER[0])) + line([[33, 57], [44, 54], [52, 59]], WAX[2], 2.6) + line([[56, 59], [66, 57], [75, 64]], WAX[1], 2.6) +
      path(`M 39 ${n(78 + 3 * fall)} Q 46 75 56 80 L 54 ${n(84 + 5 * fall)} L 41 83 Z`, INK, INK) + drips([[66, 74, 20 + run(1) * 0.8, 2.6], [76, 72, 26 + run(2) * 0.8, 2.8], [48, 86, 10 + run(3) * 0.8, 2], [58, 88, 7 + run(0) * 0.8, 1.8]]);
    const arms = sleeve([[72, 90], [56, 116], [30, 118]], WAX, 13) + sleeve([[96, 98], [70, 130], [34, 128]], WAX, 13) + drips([[58, 120, 10 + run(0) * 0.6, 2], [48, 132, 9 + run(2) * 0.6, 2]]) + [0, 1, 2].map(i => sleeve([[36, 114 + i * 6], [24, 113 + i * 6], [19, 109 + i * 6]], WAX, 4.6)).join('');
    // The pool grows as he goes, and keeps a few folds of him
    const wide = 1 + 0.02 * wave(t);
    const half = lerp(78, 88, sink) * wide;
    const tall = lerp(5, 17, sink);
    const pool = shaded(`M ${n(88 - half)} 159.4 Q ${n(88 - half * 0.9)} ${n(158 - tall * 0.5)} ${n(88 - half * 0.62)} ${n(157 - tall * 0.5)} Q ${n(88 - half * 0.4)} ${n(156 - tall)} ${n(88 - half * 0.1)} ${n(158 - tall * 0.8)} Q ${n(88 + half * 0.3)} ${n(155 - tall * 1.1)} ${n(88 + half * 0.55)} ${n(158 - tall * 0.6)} Q ${n(88 + half * 0.9)} ${n(158 - tall * 0.5)} ${n(88 + half)} 159.4 Z`, WAX[1], [[`M 40 156 L 180 152 L 180 162 L 4 162 Z`, WAX[0]], [`M ${n(88 - half * 0.7)} ${n(158 - tall * 0.4)} Q ${n(88 - half * 0.35)} ${n(157 - tall * 0.9)} ${n(88 - half * 0.1)} ${n(159 - tall * 0.7)} L ${n(88 - half * 0.4)} ${n(159 - tall * 0.35)} Z`, WAX[2]]]);
    if (!fall) return body + pool + move(shiver, 0, arms + face + turn(-14, 58, 42, move(58, 34, oswinCrown(true))));
    const drop = step(fall, 0.08, 0.6);
    const crownFall = Math.max(0, Math.min(1, (fall - 0.12) / 0.38));
    const bounce = fall > 0.5 ? 9 * Math.abs(Math.sin((fall - 0.5) / 0.22 * Math.PI)) * Math.max(0, 1 - (fall - 0.5) / 0.44) : 0;
    const crown = move(lerp(58, 44, step(fall, 0.12, 0.8)), lerp(34, CROWN_RESTS, crownFall ** 2) - bounce, turn(lerp(-14, -24, crownFall) + 14 * step(fall, 0.55, 0.9), 0, 0, oswinCrown(false)));
    return within('M -10 -40 L 190 -40 L 190 158 L -10 158 Z', (sink < 0.97 ? squash(body) : '') + (drop < 1 ? move(-4 * drop, 84 * drop ** 1.5, arms) + move(-2 * drop, 92 * drop ** 1.4, face) : '')) + pool + crown;
  }

  // Ending, very close: he sees the dead come for the flame. When it goes, so do his eyes.
  function oswinDread(t) {
    const sag = step(t, 0.1, 1);
    const out = t > 0.62;
    const gape = step(t, 0.3, 0.7);
    const blink = t > 0.18 && t < 0.24;
    const eye = (x, y, wide, high) => path(`M ${n(x - wide)} ${n(y - 2)} Q ${n(x)} ${n(y - high)} ${n(x + wide)} ${n(y + 2)} Q ${n(x + wide * 0.7)} ${n(y + high)} ${n(x)} ${n(y + high + 2)} Q ${n(x - wide * 0.8)} ${n(y + high)} ${n(x - wide)} ${n(y - 2)} Z`, INK, INK) + (blink ? '' : out ? (t < 0.8 ? ellipse(x - 3, y + 3, 2.4 * (0.8 - t) / 0.18, 2.4 * (0.8 - t) / 0.18, AMBER[0]) : '') : ellipse(x - 4, y + 3, 6, 6.4, AMBER[0]) + ellipse(x - 4, y + 3, 4.6, 5, AMBER[1]) + ellipse(x - 5, y + 3, 2.4, 3, AMBER[2]));
    const right = 82 + 13 * sag;
    return (
      shaded('M 60 172 Q 40 180 30 192 L 192 192 L 192 160 Q 170 148 150 150 Z', TABARD[0], [['M 130 150 L 194 150 L 194 194 L 140 194 Z', SHROUD[0]]]) +
      shaded(`M 44 60 Q 60 36 108 36 Q 162 40 170 84 Q 174 128 164 166 L 150 178 L 143 166 L 134 184 L 124 168 Q 100 174 78 168 L 64 162 Q 56 156 58 146 L 52 140 L 56 132 L 49 126 L 38 120 Q 34 112 46 96 Z`, WAX[1], [
        ['M 126 34 L 178 50 L 178 190 L 118 190 Q 150 112 126 34 Z', WAX[0]], ['M 50 64 Q 66 44 98 42 L 78 62 L 62 74 L 52 98 L 44 108 Z', WAX[2]], [`M 100 118 Q 122 126 138 112 L 132 150 Q 112 150 100 118 Z`, WAX[0]],
      ]) +
      eye(62, 90, 11, 11) + eye(122, right, 17, 14) +
      line([[48, 80], [62, 74], [78, 64]], WAX[2], 5) + line([[102, right - 25], [122, right - 19], [146, right - 5]], WAX[1], 5.4) + line([[102, right - 22], [122, right - 16], [146, right - 2]], WAX[0], 1.4) + line([[80, 60], [92, 57], [104, 60]], WAX[0], 1.4) +
      shaded('M 82 88 Q 74 104 66 115 Q 64 123 76 125 Q 87 124 92 116 Q 96 102 95 88 Z', WAX[1], [['M 88 86 L 99 86 L 96 126 L 80 127 Z', WAX[0]], ['M 81 93 L 85 93 L 74 114 L 69 115 Z', WAX[2]]]) +
      path(`M 62 ${n(150 + 8 * gape)} Q 68 136 86 135 Q 106 136 114 ${n(152 + 9 * gape)} Q 100 ${n(146 + 20 * gape)} 87 ${n(146 + 22 * gape)} Q 74 ${n(146 + 20 * gape)} 62 ${n(150 + 8 * gape)} Z`, INK, INK) + [76, 85, 94].map((x, i) => rect(x, 137, 5, 4, WAX[i > 1 ? 1 : 2])).join('') + line([[83, 137], [82, 146 + 18 * gape]], WAX[1], 2) +
      drips([[152, 96, 40 + 34 * sag, 4], [138, 124, 26 + 34 * sag, 3.4], [110, 116, 14 + 20 * sag, 2.6], [98, 156, 12 + 16 * gape, 3], [66, 100, 10 + 6 * sag, 2], [164, 120, 40 + 14 * sag, 3], [52, 128, 8 + 20 * sag, 2]]) +
      [[52, 18], [76, 8], [101, 4], [127, 8], [152, 18]].map(([x, y]) => stub(x, y + 3, 46, 8)).join('') + shaded('M 34 48 Q 100 14 176 50 L 174 70 Q 102 36 38 66 Z', GOLD[1], [['M 116 20 L 182 40 L 182 76 L 120 58 Z', GOLD[0]], ['M 38 50 Q 68 34 102 32 L 102 37 Q 70 38 40 58 Z', GOLD[2]]]) + [[58, 48], [82, 41], [106, 39], [130, 43], [154, 52]].map(([x, y], i) => ellipse(x, y, 5, 5, i === 2 ? ROYAL[2] : SPIRIT[1], INK) + rect(x - 2, y - 3, 2, 2, white)).join('') + drips([[44, 62, 14 + 14 * sag, 2.6], [96, 47, 10 + 12 * sag, 2.4], [140, 55, 16 + 20 * sag, 3]]) +
      // The candle, held up before his face
      shaded('M 14 146 Q 24 141 35 146 L 37 192 L 12 192 Z', WAX[1], [['M 27 140 L 40 140 L 40 194 L 27 194 Z', WAX[0]], ['M 15 147 L 19 146 L 18 190 L 14 190 Z', WAX[2]]]) + ellipse(24.5, 146, 9, 2.6, WAX[2], INK) + rect(24, 138, 2, 9, INK) + drips([[18, 148, 14, 2], [32, 148, 22, 2.2]]) +
      [170, 179, 188].map((y, i) => sleeve([[62, y + 6], [40, y], [12 + i, y + 2]], WAX, 8.4)).join('') +
      (out ? line(Array.from({ length: 16 }, (_, i) => [25 + wave(t * 3, i / 9) * (0.6 + i * 0.5), 136 - i * 4 * Math.min(1, (t - 0.62) * 8)]), SPIRIT[t < 0.85 ? 1 : 0], t < 0.85 ? 3 : 1.8) : '')
    );
  }

  // The king's candle makers, a hundred years ago: people in hoods and leather aprons. One dips, one carries a taper.
  function chandlerArt(t, dips) {
    const nod = Math.round(0.8 * wave(t));
    const hand = dips ? 62 + 7 * wave(t) : 36 + wave(t, 0.2);
    return shaded('M 14 38 Q 26 28 38 38 Q 46 66 48 103.4 L 6 103.4 Q 8 66 14 38 Z', HEMP[0], [['M 30 30 L 50 40 L 50 104 L 34 104 Z', STRAP], ['M 15 40 L 20 37 L 14 100 L 9 100 Z', HEMP[1]]]) + shaded('M 20 54 L 38 54 L 42 96 L 18 96 Z', LEATHER[1], [['M 32 52 L 44 52 L 44 98 L 34 98 Z', LEATHER[0]]]) + line([[18, 58], [40, 58]], STRAP, 1.6) + drips([[25, 62, 12, 1.4], [34, 66, 16, 1.6]]) +
      move(0, nod, shaded('M 12 34 Q 10 8 28 6 Q 44 10 42 34 L 34 42 L 20 42 Z', HEMP[1], [['M 28 4 L 46 10 L 46 44 L 32 44 Z', HEMP[0]], ['M 14 28 Q 14 14 24 10 L 20 20 L 18 34 Z', HEMP[2]]]) + shaded('M 24 16 Q 34 12 40 18 L 41 25 L 43 29 L 40 31 L 39 37 L 28 37 Q 22 28 24 16 Z', SKIN[1], [['M 22 12 L 32 12 L 31 38 L 22 38 Z', SKIN[0]]]) + rect(35, 23, 3, 2, INK) + rect(33, 21, 6, 1, LOCKS[0]) + rect(35, 33, 5, 1, INK)) +
      (dips ? sleeve([[34, 46], [46, 54], [58, hand - 8]], HEMP, 7) + ellipse(59, hand - 9, 3, 3, SKIN[1], INK) + rect(48, hand - 11, 28, 3, INK) + rect(49, hand - 10, 26, 1, WOOD[1]) + [53, 60, 67, 73].map((x, i) => rect(x, hand - 8, 1, 5, INK) + rect(x - 2, hand - 3, 5, 15 + i % 2 * 3, INK) + rect(x - 1, hand - 2, 3, 13 + i % 2 * 3, WAX[1]) + rect(x - 1, hand - 2, 1, 13 + i % 2 * 3, WAX[2])).join('')
        : line([[50, hand + 8], [75, hand - 24]], INK, 3) + line([[50, hand + 8], [75, hand - 24]], WAX[1], 1.4) + sleeve([[32, 46], [46, 54], [54, hand + 5]], HEMP, 7) + ellipse(56, hand + 1, 3, 3, SKIN[1], INK));
  }
  // The servant that takes the soul: taller than the others, a hand of wax held out and a cage of candles on its back.
  function takerArt(t) {
    const s = wave(t);
    const hand = 40 + 2 * s;
    return shaded('M 26 24 Q 42 20 46 36 Q 52 66 58 103.4 L 14 103.4 Q 20 70 22 46 Z', SHROUD[1], [['M 38 20 L 62 30 L 62 104 L 40 104 Z', SHROUD[0]], ['M 24 30 L 29 27 L 24 100 L 17 100 Z', SHROUD[2]]]) + [[34, 50, 32, 100], [42, 48, 46, 100]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], INK, 0.9)).join('') +
      // The cage
      line([[40, 26], [56, 12]], INK, 4) + line([[40, 26], [56, 12]], TIMBER[1], 2) + shaded('M 46 14 L 68 14 L 70 46 L 44 46 Z', SOOTY[0], []) + [50, 57, 64].map((x, i) => rect(x - 1, 30, 4, 15, WAX[1]) + rect(x + 1, 30, 2, 15, WAX[0]) + flameTongue(x + 1, 30, 9, t + i * 0.3)).join('') + [46, 53, 60, 68].map(x => line([[x, 13], [x, 47]], INK, 1.4)).join('') + rect(43, 45, 28, 3, INK) + rect(45, 12, 24, 3, INK) +
      drips([[28, 44, 16, 1.6], [38, 40, 24, 2]]) +
      shaded('M 14 14 Q 16 3 28 3 Q 40 5 40 17 L 40 28 L 32 32 L 20 31 L 15 26 L 11 23 Z', WAX[1], [['M 30 2 L 44 4 L 44 34 L 28 34 Q 36 18 30 2 Z', WAX[0]], ['M 16 14 Q 18 6 27 5 L 21 13 L 17 19 Z', WAX[2]]]) + rect(16, 14, 5, 5, INK) + rect(25, 14, 5, 6, INK) + rect(17, 16, 2, 2, AMBER[2]) + rect(26, 16, 2, 2, AMBER[2]) + rect(16, 25, 9, 2, INK) + drips([[34, 22, 14, 1.6], [23, 29, 6, 1.4]]) +
      sleeve([[32, 40], [20, 50], [8, hand + 4]], SHROUD, 8) + [[-1, -3], [0, 0], [1, 3]].map(([x, y]) => sleeve([[8, hand + 3], [2 + x, hand + y]], WAX, 3)).join('') + drips([[14, hand + 9, 9 + 2 * s, 2]], SHROUD);
  }

  // Edran, seen over his shoulder in the king's hall.
  function edranShoulder(t) {
    const breath = 1.4 * wave(t);
    return shaded(`M 0 ${n(110 + breath)} Q 20 ${n(92 + breath)} 48 ${n(86 + breath)} L 86 ${n(86 + breath)} Q 116 ${n(96 + breath)} 128 160 L 0 160 Z`, ASH[0], [[`M 70 84 L 130 90 L 130 162 L 88 162 Z`, SOOTY[0]], [`M 4 ${n(114 + breath)} Q 20 ${n(100 + breath)} 40 ${n(94 + breath)} L 24 124 L 14 160 L 2 160 Z`, ASH[1]]]) +
      // The upper end of the bow
      line([[8, 160], [2, 120], [8, 84], [18, 62], [16, 52]], INK, 8) + line([[8, 160], [2, 120], [8, 84], [18, 62], [16, 52]], BONE[1], 5) + line([[7, 150], [1, 120], [7, 86], [16, 64]], BONE[2], 1.6) + line([[16, 52], [96, 160]], white, 1.2) +
      [[[38, 92], [6, 104]], [[42, 94], [12, 122]], [[50, 96], [28, 134]], [[60, 98], [50, 140]], [[70, 98], [74, 140]], [[80, 96], [98, 132]], [[88, 92], [116, 118]], [[92, 90], [124, 102]]].map(([from, to], i) => plume([from[0], from[1] + breath], [to[0], to[1] + breath + 0.8 * wave(t, i / 8)], 7)).join('') +
      [[[48, 84], [26, 100]], [[54, 86], [42, 114]], [[64, 88], [62, 118]], [[74, 88], [84, 112]], [[80, 84], [104, 98]]].map(([from, to]) => plume([from[0], from[1] + breath], [to[0], to[1] + breath], 6)).join('') +
      move(0, breath * 0.6, ellipse(38, 52, 5, 8, SKIN[0], INK) + ellipse(92, 52, 5, 8, SKIN[1], INK) +
        shaded('M 38 54 L 34 36 L 40 32 L 38 20 L 48 20 L 52 10 L 62 14 L 72 8 L 78 17 L 88 18 L 88 30 L 95 37 L 92 56 L 88 76 L 78 84 L 74 78 L 68 94 L 60 80 L 52 86 L 44 74 Z', LOCKS[0], [['M 58 12 L 68 12 L 60 46 L 64 90 L 56 82 L 50 40 Z', LOCKS[1]], ['M 80 20 L 88 21 L 92 38 L 89 58 L 84 74 Q 88 44 80 20 Z', LOCKS[1]], ['M 72 14 L 77 19 L 78 46 L 74 72 Q 76 40 72 14 Z', LOCKS[2]]]) + rect(58, 68, 16, 4, STRAP) + [[48, 28, 46, 62], [58, 24, 54, 70], [84, 30, 82, 66]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], INK, 1)).join(''));
  }
  // On the raft, leaning on a long pole.
  function edranPole(t) {
    const push = wave(t);
    const top = [104 + 6 * push, 2];
    const foot = [74 - 7 * push, 123];
    const at = k => [lerp(top[0], foot[0], k), lerp(top[1], foot[1], k)];
    const pole = line([top, foot], INK, 4.4) + line([top, foot], WOOD[1], 2.4) + line([[top[0] - 0.8, top[1]], [foot[0] - 0.8, foot[1]]], WOOD[2], 0.8);
    const lean = 1.5 * push;
    return move(0, 6, edranBody(1.6 * wave(t, 0.4), 1.2 * wave(t, 0.7)) + lanternArt(66, 71 + Math.round(0.6 * wave(t, 0.2)))) + move(0, 6, sleeve([[64, 46], [78, 44], [at(0.27)[0], at(0.27)[1] - 6]], SOOTY, 7)) + pole +
      move(lean * 0.6, 6, edranHead(1.6 * wave(t, 0.4), wave(t, 0.7))) + move(0, 6, edranCollar(t)) +
      [0.27].map(k => ellipse(...at(k), 3.6, 3.4, SKIN[1], INK)).join('') + move(0, 6, sleeve([[50, 48], [62, 62], [at(0.48)[0] - 3, at(0.48)[1] - 6]], SOOTY, 7.6)) + ellipse(...at(0.48), 3.8, 3.6, SKIN[1], INK);
  }
  // Standing at ease, without his bow, one hand held out.
  function edranReach(t) {
    const wind = 2 * wave(t, 0.4);
    const hand = [90, 48 + 1.4 * wave(t)];
    const leg = (x, tones) => shaded(`M ${x} 62 L ${x + 11} 62 L ${x + 10} 92 L ${x + 1} 92 Z`, tones[1], [[`M ${x} 62 L ${x + 4} 62 L ${x + 4} 92 L ${x} 92 Z`, tones[0]]]) + shaded(`M ${x} 88 L ${x + 11} 88 L ${x + 11} 97 L ${x + 18} 100 Q ${x + 20} 103.4 ${x + 18} 103.4 L ${x - 1} 103.4 Z`, LEATHER[0], [[`M ${x + 5} 88 L ${x + 9} 88 L ${x + 9} 98 L ${x + 15} 101 L ${x + 6} 100 Z`, LEATHER[1]]]) + line([[x, 95], [x + 11, 95]], BONE[0], 1.2);
    return move(0, 6,
      shaded(`M 48 38 Q 32 48 28 66 Q 24 82 ${n(14 + wind)} 95 L ${n(21 + wind)} 93 L ${n(22 + wind)} 101 L ${n(30 + wind * 0.7)} 95 L ${n(36 + wind * 0.5)} 102 L 44 94 L 56 60 L 60 42 Z`, ASH[1], [[`M 48 42 Q 44 70 ${n(34 + wind * 0.5)} 104 L 60 104 L 62 40 Z`, ASH[0]], [`M 38 48 Q 32 60 30 72 Q 26 86 ${n(18 + wind)} 95 L ${n(22 + wind)} 93 Q 32 78 36 62 Z`, ASH[2]]]) +
      leg(44, SOOTY) + leg(54, SOOTY) +
      shaded('M 42 40 Q 52 37 66 42 L 67 62 L 71 82 L 60 78 L 54 84 L 42 80 Z', SOOTY[1], [['M 40 40 L 49 42 L 50 86 L 40 86 Z', SOOTY[0]], ['M 60 42 L 65 44 L 65 62 L 68 78 L 64 78 Z', SOOTY[2]]]) + polygon([[42, 60], [67, 60], [67, 64.6], [42, 64.6]], STRAP) + rect(57, 61, 5, 3, BONE[0]) + lanternArt(50, 69) +
      sleeve([[60, 46], [74, 54], [hand[0] - 5, hand[1]]], SOOTY, 7) + sleeve([[76, 53], [hand[0] - 4, hand[1]]], LEATHER, 5.6) + ellipse(hand[0], hand[1], 3, 2.6, SKIN[1], INK) + [-1.6, 0.2, 2].map(dy => line([[hand[0] + 2, hand[1] + dy * 0.6], [hand[0] + 7, hand[1] + dy - 1]], INK, 2.4) + line([[hand[0] + 2, hand[1] + dy * 0.6], [hand[0] + 6, hand[1] + dy - 1]], SKIN[2], 1)).join('') +
      move(0, Math.round(0.7 * wave(t)), edranHead(wind, wave(t, 0.7))) + edranCollar(t));
  }
  // On one knee before a grave, setting an arrow in the ground.
  function edranKneel(t) {
    const wind = 2.2 * wave(t, 0.4);
    const bow = Math.round(0.8 * wave(t));
    return line([[84, 40], [84, 91]], INK, 3.2) + line([[84, 48], [84, 91]], WOOD[2], 1.2) + polygon([[80.5, 38], [84, 35], [87.5, 38], [87.5, 49], [84, 52], [80.5, 49]], BONE[1]) + rect(84, 38, 1, 12, BONE[2]) + ellipse(84, 91, 7, 2, SOOTY[0], INK) +
      shaded(`M 44 34 Q 24 44 20 64 Q 14 80 ${n(3 + wind)} 88 L ${n(11 + wind)} 87 L ${n(12 + wind)} 92 L 24 89 L 34 92.4 L 58 90 L 62 40 Z`, ASH[1], [['M 46 38 Q 36 66 34 94 L 66 94 L 66 38 Z', ASH[0]], [`M 34 44 Q 25 54 23 68 Q 18 80 ${n(8 + wind)} 87 L ${n(13 + wind)} 87 Q 27 74 29 60 Z`, ASH[2]]]) +
      // The leg on the ground and the one that is up
      shaded('M 42 68 L 58 70 L 54 84 L 34 90 L 18 91.4 L 18 86 L 34 82 Z', SOOTY[0], [['M 44 70 L 50 71 L 44 82 L 36 84 Z', SOOTY[1]]]) + shaded('M 48 62 L 72 60 Q 78 62 76 70 L 72 84 L 62 84 L 64 72 L 50 74 Z', SOOTY[1], [['M 50 68 L 68 70 L 64 86 L 60 86 L 62 74 L 50 76 Z', SOOTY[0]], ['M 54 63 L 71 62 L 74 66 L 56 66 Z', SOOTY[2]]]) + shaded('M 61 80 L 73 80 L 73 86 L 80 89 Q 82 91.4 80 91.4 L 60 91.4 Z', LEATHER[0], [['M 66 80 L 71 80 L 71 87 L 77 90 L 67 89 Z', LEATHER[1]]]) +
      shaded('M 38 38 Q 50 32 64 40 L 66 58 L 62 66 L 42 66 Z', SOOTY[1], [['M 36 36 L 46 38 L 48 68 L 38 68 Z', SOOTY[0]]]) + polygon([[41, 60], [64, 59], [64, 63.6], [42, 65]], STRAP) +
      turn(16, 52, 40, move(-4, bow - 1, edranHead(wind, wave(t, 0.7)))) + move(-5, 0, edranCollar(t)) +
      sleeve([[56, 46], [66, 60], [80, 60]], SOOTY, 7.4) + sleeve([[68, 60], [79, 60]], LEATHER, 5.8) + ellipse(83, 60, 3.8, 3.4, SKIN[1], INK) + rect(82, 59, 5, 1, INK) + rect(82, 61, 5, 1, INK);
  }
  // Edran's brother as a soul: still himself, and lighter than the others. He raises a hand.
  function brotherArt(t) {
    const tail = i => 3 * wave(t, -i / 6);
    const hand = [5, 27 + 3 * wave(t * 2)];
    const light = [SPIRIT[0], SPIRIT[1], SPIRIT[2]];
    return shaded(`M 16 28 Q 26 24 36 28 Q 42 40 39 54 Q 36 64 ${n(32 + tail(2))} 72 Q ${n(29 + tail(3))} 78 ${n(27 + tail(4))} 83 Q ${n(22 + tail(3))} 76 ${n(20 + tail(2))} 70 Q 12 58 13 44 Z`, light[1], [['M 30 24 L 46 28 L 44 60 L 30 84 Q 36 50 30 24 Z', light[0]], ['M 17 32 L 23 28 L 20 54 L 24 68 Q 14 54 17 32 Z', light[2]]], 1, light[0]) + line([[25, 30], [27, 42], [26, 56]], light[0], 1) + line([[16, 48], [38, 48]], light[0], 1.4) +
      line([[36, 32], [42, 42], [38, 52]], light[0], 6) + line([[36, 32], [42, 42], [38, 52]], light[1], 4) + line([[17, 32], [9, 38], hand], light[0], 6.4) + line([[17, 32], [9, 38], hand], light[2], 4) + [-2, 0, 2].map(dx => line([hand, [hand[0] + dx, hand[1] - 5]], light[2], 1.4)).join('') +
      shaded('M 17 8 Q 18 1 27 1 Q 37 2 36 12 L 35 20 Q 32 26 26 26 L 21 25 Q 17 22 17 18 L 14 16 Z', light[2], [['M 28 0 L 40 0 L 40 28 L 27 28 Q 33 14 28 0 Z', light[1]]], 1, light[0]) + shaded(`M 16 10 L 15 4 L 20 4 L 22 -1 L 27 2 L 33 -1 L 34 4 L 39 7 L 37 18 L 34 13 L 30 8 L 22 7 Z`, light[0], [], 1, light[0]) +
      rect(19, 13, 3, 2, INK) + rect(27, 13, 3, 2, INK) + rect(20, 20, 1, 1, INK) + rect(21, 21, 5, 1, INK) + rect(26, 20, 1, 1, INK);
  }
  // One of the dead in flight: a face, reaching hands and a long tail.
  function shadeArt(t) {
    const y = i => 14 + (1.2 + i * 0.7) * wave(t, i / 6);
    return shaded(`M 62 ${n(y(0))} Q 60 5 48 6 Q 36 7 26 ${n(y(2) - 5)} Q 12 ${n(y(4) - 3)} 1 ${n(y(5))} Q 14 ${n(y(4) + 3)} 26 ${n(y(2) + 6)} Q 38 23 49 22 Q 60 22 62 ${n(y(0))} Z`, SPIRIT[1], [[`M 66 15 L 66 28 L 0 28 L 0 17 L 40 17 Z`, SPIRIT[0]], [oval(50, 11, 8, 4), SPIRIT[2]]], 1, SPIRIT[0]) + rect(50, 11, 3, 3, INK) + rect(56, 11, 3, 3, INK) + rect(53, 17, 4, 3, INK) + line([[46, 20], [56, 24 + wave(t)], [66, 23 + wave(t, 0.2)]], SPIRIT[0], 3.4) + line([[46, 20], [56, 24 + wave(t)], [66, 23 + wave(t, 0.2)]], SPIRIT[2], 1.8);
  }

  return {
    drawings: {
      oswin_dying: (t, frame, frames) => oswinDying(frame / (frames - 1)),
      oswin_turning: (t, frame, frames) => oswinTurning(frame / (frames - 1)),
      oswin_listening: (t, frame, frames) => oswinListening(frame / (frames - 1)),
      oswin_hand: (t, frame, frames) => oswinHand(frame / (frames - 1)),
      oswin_bent: t => oswinBent(t),
      oswin_dread: (t, frame, frames) => oswinDread(frame / (frames - 1)),
      oswin_fall: (t, frame, frames) => oswinBent(0, (frame + 1) / frames),
      chandler: t => chandlerArt(t, false),
      chandler_dips: t => chandlerArt(t, true),
      taker: takerArt,
      edran_shoulder: edranShoulder,
      edran_pole: edranPole,
      edran_reach: edranReach,
      edran_kneel: edranKneel,
      brother: brotherArt,
      shade: shadeArt,
      flame: t => flameTongue(7, 21, 17, t),
      flame_tall: t => flameTongue(16, 53, 44, t),
    },
    palettes: {
      oswin_dying: [ROYAL, SILVER, PALE, GOLD, BONE, SPIRIT, AMBER, WAX, white],
      oswin_turning: [SILVER, PALE, GOLD, ROYAL, SPIRIT, AMBER, WAX, white],
      oswin_listening: [WAX, TABARD, SHROUD, GOLD, SPIRIT, AMBER, STONE, SOOTY],
      oswin_hand: [WAX, TABARD, GOLD, ROYAL],
      oswin_bent: [WAX, TABARD, SHROUD, GOLD, SPIRIT, AMBER],
      oswin_dread: [WAX, TABARD, SHROUD, GOLD, ROYAL, SPIRIT, AMBER, white],
      oswin_fall: [WAX, TABARD, SHROUD, GOLD, SPIRIT, AMBER],
      chandler: [HEMP, LEATHER, STRAP, SKIN, LOCKS, WAX],
      chandler_dips: [HEMP, LEATHER, STRAP, SKIN, LOCKS, WAX, WOOD],
      taker: [SHROUD, WAX, AMBER, SOOTY, TIMBER, white],
      brother: [SPIRIT],
      shade: [SPIRIT],
      flame: [AMBER, white],
      flame_tall: [AMBER, white],
    },
  };
};

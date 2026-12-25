// Drawings used only by the cutscenes: Oswin in a pose of his own for each scene, and who stands around him.
// Same pixel art as the other sprites, but closer. drawings.js lends its brushes and collects what is drawn here.
module.exports = ({
  TAU, INK, white, SKIN, LOCKS, BONE, OLD_BONE, GOLD, WAX, TABARD, SHROUD, COLD, SPIRIT, AMBER, STONE, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, WOOD, TIMBER, STEEL, FIRE,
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

  // A row of teeth, each wide pixels, with dark gaps.
  const teeth = (x, y, count, wide, tall, shade) => Array.from({ length: count }, (_, i) => rect(Math.round(x + i * wide) - 1, Math.round(y), wide + 1, tall + 1, INK) + rect(Math.round(x + i * wide), Math.round(y), wide - 1, tall, OLD_BONE[i < shade ? 2 : 1])).join('');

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

  // Opening: a widow by the candle that holds someone of hers. She blows, then pours a jug over it, then gives up.
  function widowTries(t) {
    const breath = 0.8 * wave(t * 3);
    const draw = step(t, 0.03, 0.1) * (1 - step(t, 0.11, 0.15));
    const blow = step(t, 0.11, 0.15) * (1 - step(t, 0.29, 0.36));
    const lift = step(t, 0.36, 0.48) * (1 - step(t, 0.72, 0.82));
    const pour = step(t, 0.46, 0.52) * (1 - step(t, 0.68, 0.74));
    const grief = step(t, 0.8, 0.92);
    const [sx, sy] = [76 + 12 * blow - 4 * draw + 5 * lift, 98 + 4 * blow + 5 * grief - breath];
    const head = [sx + 13 + 9 * blow - 5 * draw, sy - 38 + 6 * blow + 7 * grief];
    const hand = [lerp(136, 152, lift), lerp(116, 17, lift)];
    const elbow = [lerp(104, 124, lift), lerp(130, 74, lift)];
    const jug = move(hand[0], hand[1], turn(68 * pour, 0, 0,
      path('M 6 -7 Q -5 -8 -4 3 Q -3 11 6 10', 'none', INK, 5) + path('M 6 -7 Q -5 -8 -4 3 Q -3 11 6 10', 'none', TIMBER[1], 2.6) +
      shaded('M 6 -13 L 24 -13 L 30 -15 L 25 -7 Q 33 4 27 20 L 6 20 Q -1 4 7 -7 Z', TIMBER[1], [['M 18 -16 L 36 -16 L 36 22 L 18 22 Q 25 4 18 -16 Z', TIMBER[0]], ['M 8 -5 L 12 -6 Q 6 4 9 16 L 6 16 Q 2 4 8 -5 Z', TIMBER[2]]]) + line([[7, -7], [25, -7]], INK, 1)));
    // The other hand rests on the table, and goes to her mouth at the end.
    const rest = [lerp(112, head[0] + 19, grief), lerp(135, head[1] + 13, grief)];
    return (
      sleeve([[sx + 8, sy + 4], [lerp(102, 104, grief), lerp(124, 126, grief)], rest], SHROUD, 13) + (grief > 0.5 ? '' : ball(rest[0], rest[1], 6, 5, SKIN)) +
      shaded(`M 10 150 Q 10 ${n(sy + 14)} ${n(sx - 34)} ${n(sy - 6)} Q ${n(sx - 14)} ${n(sy - 18)} ${n(sx + 10)} ${n(sy - 11)} Q 104 ${n(sy + 8)} 104 150 Z`, SHROUD[1], [
        [`M ${n(sx - 2)} ${n(sy - 20)} L 112 ${n(sy - 20)} L 112 152 L 80 152 Q 92 120 ${n(sx - 2)} ${n(sy - 20)} Z`, SHROUD[0]], [`M 14 150 Q 16 ${n(sy + 16)} ${n(sx - 28)} ${n(sy - 4)} L ${n(sx - 18)} ${n(sy - 9)} Q 26 ${n(sy + 18)} 25 150 Z`, SHROUD[2]],
      ]) + [[48, 40, 150], [66, 62, 150]].map(([x, tx, ty]) => line([[x, sy + 12], [tx, ty]], INK, 1)).join('') +
      // Head: kerchief, thin face and gray hair at the brow
      move(head[0], head[1], turn(9 * blow - 7 * draw - 6 * lift + 20 * grief, 0, 16,
        shaded('M -8 12 L 9 16 L 12 32 L -14 34 Z', SKIN[0], []) +
        shaded('M 1 -17 L 14 -15 L 17 -5 L 23.5 3 L 18.5 6 L 19 10 L 18 13 L 18 19 L 6 23 L -5 10 Z', SKIN[1], [['M -6 -18 L 6 -18 Q 4 4 10 26 L -6 26 Z', SKIN[0]], ['M 9 -14 L 14 -14 L 16 -6 L 11 -7 Z', SKIN[2]], ['M 18 -2 L 23 3 L 18 4 Z', SKIN[2]]]) +
        (blow > 0.3 || draw > 0.3 ? ball(12, 11, 5, 4.6, SKIN, 'none') + rect(17, 9, 3, 4, INK) : line([[14, 13], [19, 12]], INK, 1.2)) +
        line([[10, -8], [16, -9]], LOCKS[2], 1.8) + (blow > 0.3 || grief > 0.4 ? line([[11, -3], [16, -3]], INK, 1.4) : rect(12, -5, 5, 3, INK) + rect(13, -4, 2, 1, white)) + line([[10, 1], [14, 2]], SKIN[0], 1) + line([[11, -12], [15, -12]], SKIN[0], 1) +
        line([[2, -17], [10, -15], [14, -11]], LOCKS[2], 3) +
        shaded('M 13 -17 Q 4 -28 -9 -24 Q -25 -18 -24 0 Q -23 17 -15 30 L 7 33 L 10 23 Q -1 12 3 -3 Q 6 -12 13 -17 Z', HEMP[1], [['M -4 -28 L 18 -20 L 6 -10 Q -2 8 10 34 L -8 34 Q -14 6 -4 -28 Z', HEMP[0]], ['M -10 -21 Q -21 -14 -20 0 L -16 6 Q -16 -10 -4 -21 Z', HEMP[2]]]) + shaded('M 4 24 L 13 22 L 14 29 L 8 31 L 12 40 L 4 37 Z', HEMP[1], [['M 9 20 L 16 20 L 16 42 L 8 42 Z', HEMP[0]]]) +
        (grief > 0.75 ? [[13, 0], [14, 5]].map(([x, y]) => rect(x, y, 1, 3, SPIRIT[2])).join('') : ''))) +
      (grief > 0.5 ? ball(rest[0], rest[1], 5.4, 6, SKIN) + [-2, 1].map(dy => line([[rest[0], rest[1] + dy], [rest[0] + 4, rest[1] + dy]], INK, 0.8)).join('') : '') +
      jug + sleeve([[sx - 6, sy + 6], elbow, [lerp(elbow[0], hand[0], 0.8), lerp(elbow[1], hand[1], 0.8)]], SHROUD, 15) + ball(hand[0] - 2, hand[1] + 1, 6, 6, SKIN) + [-1.5, 1.5].map(dy => line([[hand[0] - 1, hand[1] + dy], [hand[0] + 4, hand[1] + dy]], INK, 0.8)).join('')
    );
  }
  // Opening: Edran sits by a grave and cuts its name into an arrow, a letter at a time, then lifts it to the light.
  // js/cutscenes.js lights the same letters on the stone (FIRST_NAME).
  function edranNames(t) {
    const cut = Math.max(0, Math.min(6, (t - 0.1) / 0.1));
    const done = step(t, 0.72, 0.86);
    const now = Math.min(5, Math.floor(cut));
    const wind = 2 * wave(t * 3, 0.3);
    const nod = Math.round(0.7 * wave(t * 3));
    const hand = [lerp(84, 88, done), lerp(65, 54, done)];
    const angle = lerp(-5, -32, done);
    const stroke = cut > 0 && cut < 6 ? 1.6 * wave((cut % 1) * 2) : 0;
    const rad = angle / 360 * TAU;
    const along = 4 + now * 3.4;
    const knife = [lerp(hand[0] + along * Math.cos(rad), 78, done), lerp(hand[1] + along * Math.sin(rad) - 3 + stroke, 79, done)];
    return (
      // The stone he sits on, and the cloak over it
      shaded('M 22 84 L 60 82 L 64 108 L 18 109 Z', STONE[0], [['M 22 84 L 60 82 L 60 86 L 22 88 Z', STONE[1]]]) +
      shaded(`M 46 40 Q 28 48 24 68 Q 20 90 ${n(5 + wind)} 104 L ${n(13 + wind)} 103 L ${n(15 + wind)} 109 L 26 105 L 34 109 L 42 100 L 60 84 L 62 42 Z`, ASH[1], [['M 46 42 Q 40 76 34 110 L 66 110 L 66 40 Z', ASH[0]], [`M 36 48 Q 28 58 27 72 Q 23 92 ${n(10 + wind)} 103 L ${n(16 + wind)} 103 Q 31 88 32 64 Z`, ASH[2]]]) +
      // Far leg, then the near one
      sleeve([[54, 78], [92, 80], [96, 100]], [SOOTY[0], SOOTY[0], SOOTY[1]], 12) + shaded('M 90 97 L 102 97 L 102 103 L 111 106 Q 113 109.4 110 109.4 L 89 109.4 Z', LEATHER[0], []) +
      shaded('M 42 40 Q 54 36 66 42 L 67 60 L 64 82 L 42 84 Z', SOOTY[1], [['M 40 38 L 50 40 L 52 84 L 40 86 Z', SOOTY[0]], ['M 60 44 L 65 45 L 63 70 L 60 70 Z', SOOTY[2]]]) + polygon([[42, 72], [65, 71], [65, 76], [42, 77]], STRAP) + rect(57, 72, 4, 3, BONE[0]) +
      sleeve([[50, 82], [82, 82], [80, 101]], SOOTY, 13) + shaded('M 73 98 L 87 98 L 87 104 L 97 107 Q 99 110.4 96 110.4 L 72 110.4 Z', LEATHER[0], [['M 78 98 L 84 98 L 84 105 L 94 108 L 80 108 Z', LEATHER[1]]]) + line([[73, 102], [87, 102]], BONE[0], 1.2) +
      // The hand under the arrow
      sleeve([[60, 50], [70, 68], [hand[0] - 5, hand[1] + 3]], SOOTY, 7.4) + ellipse(hand[0] - 1, hand[1] + 2, 4.4, 4, SKIN[1], INK) +
      move(hand[0], hand[1], turn(angle, 0, 0, arrowArt(-16, -2) + Array.from({ length: 6 }, (_, i) => i < cut - 0.4 ? rect(Math.round(3 + i * 3.4), -1, 2, 3, SPIRIT[done > 0.5 ? 2 : 1]) : '').join(''))) +
      [0, 1].map(i => rect(Math.round(hand[0] - 3 + i * 3), Math.round(hand[1] - 1), 2, 4, SKIN[2])).join('') +
      turn(lerp(10, -3, done), 54, 40, move(-1, nod, edranHead(wind, wave(t * 3, 0.7)))) + edranCollar(t * 2) +
      // The knife hand
      sleeve([[58, 48], [lerp(76, 68, done), lerp(47, 64, done)], [knife[0] + 7, knife[1] - 16]], SOOTY, 7.4) + polygon([[knife[0] - 1, knife[1] + 2], [knife[0] + 3, knife[1] - 13], [knife[0] + 8, knife[1] - 11]], STEEL[2]) + rect(Math.round(knife[0] + 2), Math.round(knife[1] - 13), 7, 3, WOOD[1]) + ellipse(knife[0] + 7, knife[1] - 16, 4.4, 4, SKIN[1], INK) +
      (cut > 0 && cut < 6 ? [0, 1, 2].map(i => { const k = (cut * 1.5 + i / 3) % 1; return rect(Math.round(knife[0] + 2 + 5 * k * (i - 1)), Math.round(knife[1] + 3 + 34 * k * k), 2, 1, WOOD[2]); }).join('') : '')
    );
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

  // Ending: on the steps of his throne, bent over the last candle. fall goes from 0 to 1 as the tallow runs off and leaves his bones in a pool.
  const CROWN_RESTS = 143;
  // Candles of the crown of oswinCrowned, each at x, top. js/cutscenes.js has the same places.
  const CROWNED = [[54, 8], [67, 2], [81, -2], [96, -4], [111, -2], [125, -2], [138, -3]];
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
    // Head bowed over the flame: a skull that the tallow still covers from above
    const gape = 1 + 5 * step(fall, 0.05, 0.4) * (1 - step(fall, 0.5, 0.7));
    const skull = 'M 32 58 Q 34 38 60 36 Q 85 40 85 62 Q 84 73 75 76 L 69 78 L 65 84 L 40 84 L 37 79 L 32 75 L 34 68 Z';
    const head = path(`M 38 78 L 78 72 L 70 ${n(92 + gape)} L 42 ${n(93 + gape)} Z`, INK, INK) +
      shaded(`M 74 73 L 81 74 L 77 ${n(90 + gape)} L 65 ${n(97 + gape)} L 45 ${n(97 + gape)} L 39 ${n(93 + gape)} L 39 ${n(89 + gape)} L 62 ${n(90 + gape)} L 71 ${n(85 + gape)} Z`, OLD_BONE[1], [[`M 66 70 L 86 70 L 86 106 L 60 106 Z`, OLD_BONE[0]]]) + teeth(40, 86 + gape, 5, 5, 4, 3) +
      shaded(skull, OLD_BONE[1], [['M 68 34 L 90 40 L 90 90 L 62 90 Q 78 64 68 34 Z', OLD_BONE[0]], ['M 35 56 Q 40 42 56 40 L 46 52 L 38 58 L 36 66 Z', OLD_BONE[2]], ['M 54 77 L 70 74 L 66 79 L 56 80 Z', OLD_BONE[2]]]) + teeth(40, 81, 5, 5, 5, 3) +
      path('M 35 57 L 48 61 Q 49 71 42 71 Q 35 69 35 57 Z', INK, INK) + path('M 55 63 L 72 60 Q 74 74 64 75 Q 55 74 55 63 Z', INK, INK) + path('M 50 69 L 54 78 L 47 78 Z', INK, INK) + (fall ? '' : rect(39, 63, 5, 4, AMBER[1]) + rect(39, 64, 3, 2, AMBER[2]) + rect(61, 66, 5, 4, AMBER[0]) + rect(61, 67, 3, 2, AMBER[1]));
    const cap = shaded(`M 30 60 Q 32 36 60 34 Q 87 38 87 62 L 87 ${n(94 + run(2) * 0.6)} Q 83 ${n(99 + run(2) * 0.6)} 80 ${n(93 + run(2) * 0.6)} L 79 66 L 75 57 L 71 ${n(72 + run(1) * 0.6)} Q 68 ${n(76 + run(1) * 0.6)} 66 71 L 63 56 L 53 55 L 51 65 Q 49 68 47 64 L 46 54 L 37 56 L 35 72 Q 32 75 30 71 Z`, WAX[1], [['M 70 32 L 92 40 L 92 130 L 78 130 L 78 62 L 66 52 Z', WAX[0]], ['M 33 56 Q 38 42 54 39 L 46 48 L 36 54 L 33 68 Z', WAX[2]]]);
    // What covers the skull slides off it as he falls
    const melt = step(fall, 0.05, 0.55);
    const face = head + (fall ? (melt < 0.95 ? within(skull, move(0, 54 * melt, cap)) : '') : cap);
    const arms = [[[72, 90], [56, 116], [30, 118]], [[96, 98], [70, 130], [34, 128]]].map(([shoulder, elbow, hand]) => sleeve([elbow, hand], OLD_BONE, 7) + sleeve([shoulder, elbow, [elbow[0] - 9, elbow[1] + 0.6]], WAX, 11)).join('') + drips([[58, 120, 10 + run(0) * 0.6, 2], [70, 132, 9 + run(2) * 0.6, 2]]) + [0, 1, 2].map(i => sleeve([[36, 114 + i * 6], [24, 113 + i * 6], [19, 109 + i * 6]], OLD_BONE, 3.8)).join('');
    // Behind the mantle until it sinks: the ribs of his side and the spine
    const bone = (list, width = 4) => sleeve(list, OLD_BONE, width);
    const bones = bone([[96, 150], [118, 128], [138, 128], [160, 146]], 5) + [0, 1, 2, 3].map(i => bone([[121 + i * 11, 129 + i * i * 1.2], [130 + i * 11, 131 + i * 3], [133 + i * 10, 142 + i * 2], [128 + i * 10, 158]], 3.6)).join('');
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
    return within('M -10 -40 L 190 -40 L 190 158 L -10 158 Z', bones + (sink < 0.97 ? squash(body) : '') + (drop < 1 ? move(-4 * drop, 84 * drop ** 1.5, arms) : '') + move(44 * drop, 53 * drop ** 1.6, turn(-16 * drop + 4 * Math.sin(step(fall, 0.55, 0.95) * TAU) * (1 - step(fall, 0.55, 0.95)), 58, 70, face))) + pool + crown;
  }

  // Ending, very close: he sees the dead come for the flame. When it goes, so do his eyes.
  function oswinDread(t) {
    const sag = step(t, 0.1, 1);
    const out = t > 0.62;
    const gape = step(t, 0.3, 0.7);
    const blink = t > 0.18 && t < 0.24;
    const eye = (x, y, wide, high) => path(`M ${n(x - wide)} ${n(y - 2)} Q ${n(x)} ${n(y - high)} ${n(x + wide)} ${n(y + 2)} Q ${n(x + wide * 0.7)} ${n(y + high)} ${n(x)} ${n(y + high + 2)} Q ${n(x - wide * 0.8)} ${n(y + high)} ${n(x - wide)} ${n(y - 2)} Z`, INK, INK) + (blink ? '' : out ? (t < 0.8 ? ellipse(x - 3, y + 3, 2.4 * (0.8 - t) / 0.18, 2.4 * (0.8 - t) / 0.18, AMBER[0]) : '') : ellipse(x - 4, y + 3, 6, 6.4, AMBER[0]) + ellipse(x - 4, y + 3, 4.6, 5, AMBER[1]) + ellipse(x - 5, y + 3, 2.4, 3, AMBER[2]));
    const right = 88 + 6 * sag;
    const drop = 2 + 15 * gape;
    return (
      shaded('M 60 172 Q 40 180 30 192 L 192 192 L 192 160 Q 170 148 150 150 Z', TABARD[0], [['M 130 150 L 194 150 L 194 194 L 140 194 Z', SHROUD[0]]]) +
      path('M 86 150 L 142 140 L 146 194 L 84 194 Z', INK, INK) + [160, 171, 182].map(y => rect(104, y, 24, 8, OLD_BONE[0]) + rect(104, y, 13, 8, OLD_BONE[1])).join('') +
      // The jaw hangs lower and lower
      path(`M 62 126 L 152 114 L 142 ${n(158 + drop)} L 68 ${n(158 + drop)} Z`, INK, INK) +
      shaded(`M 148 110 L 160 112 L 157 ${n(144 + drop)} L 134 ${n(164 + drop)} L 80 ${n(166 + drop)} L 65 ${n(159 + drop)} L 62 ${n(148 + drop)} L 122 ${n(150 + drop)} L 139 ${n(138 + drop)} Z`, OLD_BONE[1], [[`M 128 106 L 164 106 L 164 194 L 112 194 Q 138 150 128 106 Z`, OLD_BONE[0]], [`M 65 ${n(154 + drop)} L 106 ${n(155 + drop)} L 100 ${n(160 + drop)} L 70 ${n(159 + drop)} Z`, OLD_BONE[2]]]) + teeth(65, 143 + drop, 7, 9, 8, 5) +
      // The skull of an old man, with wide sockets
      shaded('M 45 84 Q 44 42 104 37 Q 162 40 167 88 Q 167 106 156 113 L 146 118 L 139 134 L 66 135 L 60 126 L 50 118 L 46 108 L 51 99 Z', OLD_BONE[1], [
        ['M 128 34 L 172 50 L 172 140 L 116 140 Q 148 104 128 34 Z', OLD_BONE[0]], ['M 48 84 Q 50 56 90 46 L 74 66 L 58 76 L 53 94 Z', OLD_BONE[2]], ['M 52 112 L 76 114 L 74 121 L 60 121 Z', OLD_BONE[2]], ['M 98 118 L 142 110 L 145 116 L 132 123 L 102 124 Z', OLD_BONE[2]],
      ]) + teeth(65, 128, 8, 9, 11, 5) +
      eye(66, 91, 14, 13) + eye(121, right, 20, 16) + path('M 88 102 L 97 121 L 91 119 L 82 122 L 82 114 Z', INK, INK) + line([[150, 74], [146, 82], [150, 88], [147, 94]], INK, 1.2) +
      // The tallow lets go of him
      shaded(`M 42 82 Q 40 40 106 34 Q 170 38 173 88 Q 177 130 168 ${n(150 + 18 * sag)} Q 163 ${n(156 + 18 * sag)} 160 ${n(148 + 16 * sag)} L 157 104 L 152 84 L 147 ${n(102 + 24 * sag)} Q 142 ${n(108 + 24 * sag)} 139 ${n(100 + 22 * sag)} L 134 72 L 118 63 L 97 64 L 94 ${n(76 + 14 * sag)} Q 90 ${n(82 + 14 * sag)} 87 ${n(75 + 14 * sag)} L 84 63 L 66 66 L 54 76 L 52 ${n(98 + 22 * sag)} Q 47 ${n(104 + 22 * sag)} 44 ${n(98 + 20 * sag)} Z`, WAX[1], [
        ['M 122 30 L 182 40 L 182 190 L 150 190 L 154 84 L 134 66 Z', WAX[0]], ['M 46 78 Q 50 48 98 41 L 80 56 L 58 66 L 49 82 L 48 100 L 44 98 Z', WAX[2]],
      ]) +
      drips([[164, 130, 34 + 20 * sag, 3], [112, 62, 8 + 14 * sag, 2.4], [74, 63, 6 + 10 * sag, 2]]) +
      [[52, 18], [76, 8], [101, 4], [127, 8], [152, 18]].map(([x, y]) => stub(x, y + 3, 46, 8)).join('') + shaded('M 34 48 Q 100 14 176 50 L 174 70 Q 102 36 38 66 Z', GOLD[1], [['M 116 20 L 182 40 L 182 76 L 120 58 Z', GOLD[0]], ['M 38 50 Q 68 34 102 32 L 102 37 Q 70 38 40 58 Z', GOLD[2]]]) + [[58, 48], [82, 41], [106, 39], [130, 43], [154, 52]].map(([x, y], i) => ellipse(x, y, 5, 5, i === 2 ? ROYAL[2] : SPIRIT[1], INK) + rect(x - 2, y - 3, 2, 2, white)).join('') + drips([[44, 62, 14 + 14 * sag, 2.6], [96, 47, 10 + 12 * sag, 2.4], [140, 55, 16 + 20 * sag, 3]]) +
      // The candle, held up before his face
      shaded('M 14 146 Q 24 141 35 146 L 37 192 L 12 192 Z', WAX[1], [['M 27 140 L 40 140 L 40 194 L 27 194 Z', WAX[0]], ['M 15 147 L 19 146 L 18 190 L 14 190 Z', WAX[2]]]) + ellipse(24.5, 146, 9, 2.6, WAX[2], INK) + rect(24, 138, 2, 9, INK) + drips([[18, 148, 14, 2], [32, 148, 22, 2.2]]) +
      [170, 179, 188].map((y, i) => sleeve([[62, y + 6], [40, y], [12 + i, y + 2]], OLD_BONE, 7.4) + line([[33, y - 2], [34, y + 3]], INK, 1)).join('') +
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

  // Before level 9: he walks bent over a long candle snuffer, and an arm runs off him.
  function oswinWalking(t) {
    const step1 = wave(t * 5);
    const bob = 1.6 * Math.abs(wave(t * 5, 0.25));
    const slip = step(t, 0.42, 0.62);
    const fall = Math.max(0, Math.min(1, (t - 0.62) / 0.14)) ** 2;
    const melt = step(t, 0.76, 0.96);
    const leg = (x, swing) => sleeve([[x, 104], [x + 4 + swing * 6, 132], [x + swing * 15, 162]], WAX, 12) + shaded(`M ${n(x - 8 + swing * 15)} 158 L ${n(x + 8 + swing * 15)} 158 Q ${n(x + 20 + swing * 15)} 162 ${n(x + 19 + swing * 15)} 167 L ${n(x - 9 + swing * 15)} 167 Z`, WAX[1], []);
    const hand = [124, 88 + bob];
    const pole = [[hand[0] + 9 - step1 * 3, 18], [hand[0] - 3 + step1 * 3, 166]];
    const arm = (x, y) => sleeve([[x, y], [x - 3, y + 24], [x + 5, y + 46 + 8 * slip]], WAX, 11) + [0, 1, 2].map(i => sleeve([[x + 5, y + 46 + 8 * slip], [x + 1 + i * 4, y + 58 + 9 * slip]], WAX, 3.6)).join('');
    return (
      // What he leaves behind
      shaded('M 0 168 Q 8 158 26 160 Q 44 154 62 162 L 66 168 Z', WAX[1], [['M 20 164 L 70 162 L 70 170 L 10 170 Z', WAX[0]]]) +
      leg(66, -step1) +
      shaded(`M 52 ${n(84 - bob)} Q 36 118 10 160 L 24 164 L 32 154 L 40 165 L 50 152 L 60 160 L 72 144 L 80 150 L 86 ${n(88 - bob)} Z`, TABARD[0], [['M 50 84 Q 38 116 14 158 L 26 160 Q 50 122 58 84 Z', TABARD[1]], ['M 76 84 L 92 84 L 86 156 L 66 156 Q 78 118 76 84 Z', SHROUD[0]]]) + line([[60, 100], [48, 150]], INK, 1) + line([[72, 100], [66, 146]], INK, 1) +
      leg(72, step1) +
      move(0, -bob,
        // A long bent back
        shaded('M 46 104 Q 28 74 46 48 Q 64 30 88 44 Q 98 54 92 68 Q 82 80 86 104 L 78 112 L 72 100 L 66 120 L 60 102 L 54 114 Z', WAX[1], [['M 78 38 L 102 48 L 96 76 L 90 118 L 66 122 Q 82 78 78 38 Z', WAX[0]], ['M 44 84 Q 38 62 52 49 Q 62 39 74 42 Q 54 54 52 92 Z', WAX[2]]]) + [[43, 74, 54, 72], [43, 64, 55, 64], [47, 54, 58, 57]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], WAX[0], 1.6)).join('') + drips([[56, 108, 20 + 4 * step1, 2.4], [74, 104, 26 - 4 * step1, 2.8]]) +
        // Head hanging forward, the jaw too long
        sleeve([[82, 50], [96, 52]], WAX, 16) +
        shaded('M 88 34 Q 98 24 112 30 Q 122 36 121 48 L 127 58 L 120 61 L 122 70 L 117 86 Q 108 92 103 82 L 100 70 Q 86 64 86 50 Z', WAX[1], [['M 84 48 Q 96 60 104 62 L 108 92 L 98 86 L 82 62 Z', WAX[0]], ['M 100 32 Q 112 30 116 40 L 118 50 L 108 42 Z', WAX[2]]]) + path('M 106 47 L 119 48 L 118 57 Q 108 60 106 47 Z', INK, INK) + rect(112, 51, 4, 3, AMBER[1]) + path('M 108 69 L 121 67 L 118 82 Q 110 82 108 69 Z', INK, INK) + rect(114, 68, 3, 3, WAX[2]) + drips([[104, 82, 18 + 5 * step1, 2.2], [116, 85, 10 - 3 * step1, 1.8], [94, 62, 14, 2]]) +
        turn(17, 104, 30, [[86, 18], [96, 14], [107, 13], [118, 17]].map(([x, y], i) => stub(x, y - (i % 2) * 4, 32, 4)).join('') + flameTongue(107, 12, 14, t * 9) + shaded('M 80 26 Q 103 16 126 26 L 124 38 Q 103 28 82 38 Z', GOLD[1], [['M 108 16 L 130 20 L 130 42 L 108 34 Z', GOLD[0]], ['M 82 28 Q 92 23 103 22 L 103 25 Q 92 26 83 32 Z', GOLD[2]]]) + [[92, 27], [104, 25], [116, 27]].map(([x, y]) => ellipse(x, y + 1, 2.6, 2.6, SPIRIT[1], INK)).join(''))) +
      // The snuffer: an iron pole with a cone at its end
      line(pole, INK, 5) + line(pole, STEEL[1], 2.6) + line([pole[0], [pole[0][0] + 9, 10], [pole[0][0] + 13, 18]], INK, 4) + shaded(`M ${n(pole[0][0] + 13)} 14 L ${n(pole[0][0] + 20)} 32 L ${n(pole[0][0] + 5)} 32 Z`, STEEL[1], [[`M ${n(pole[0][0] + 14)} 12 L ${n(pole[0][0] + 24)} 34 L ${n(pole[0][0] + 14)} 34 Z`, STEEL[0]]]) +
      sleeve([[80, 60 - bob], [98, 88], hand], WAX, 11) + ball(hand[0], hand[1], 6, 6, WAX) +
      // The arm that runs off
      (fall < 1 ? (slip > 0 && fall === 0 ? line([[58, 58 - bob], [58, 62 + 14 * slip]], INK, 7 - 3 * slip) + line([[58, 58 - bob], [58, 62 + 14 * slip]], WAX[1], 5 - 3 * slip) : '') + turn(-70 * fall, 58, 62 + 50 * fall, arm(58, 60 - bob * (1 - fall) + 14 * slip + 44 * fall))
        : shaded(`M ${n(20 - 6 * melt)} 168 Q ${n(30 - 6 * melt)} ${n(152 + 9 * melt)} 48 ${n(156 + 5 * melt)} Q ${n(66 + 6 * melt)} ${n(152 + 9 * melt)} ${n(78 + 6 * melt)} 168 Z`, WAX[1], [['M 40 163 L 90 160 L 90 170 L 24 170 Z', WAX[0]]])) +
      (slip > 0.9 ? drips([[56, 62 - bob, 8 + 22 * step(t, 0.64, 1), 3.4]]) : '')
    );
  }

  // Before level 9: poured again, he stands up out of the vat with candles growing from his skull.
  function oswinPoured(t) {
    const up = step(t, 0.06, 0.6);
    const y = 118 * (1 - up);
    const face = step(t, 0.52, 0.68);
    const grow = step(t, 0.58, 0.8);
    const boil = i => 2 * wave(t * 5, i * 0.3);
    const spread = step(t, 0.3, 0.8);
    const arm = side => {
      const at = (x, yy) => [90 + side * x, yy];
      const tip = at(lerp(40, 80, spread), lerp(118, 46, spread));
      const elbow = at(lerp(42, 56, spread), lerp(96, 78, spread));
      const hang = [0.2, 0.45, 0.7, 0.92].map((k, i) => { const [x, yy] = [lerp(elbow[0], tip[0], k), lerp(elbow[1], tip[1], k)]; return [x, yy + 7, (34 - i * 6) * (1 - 0.35 * t) + boil(i), 3 - i * 0.4]; });
      return sleeve([at(22, 74), elbow, tip], WAX, 15) + drips(hang) + [-1, 0, 1, 2].map(i => sleeve([tip, [tip[0] + side * (5 + 2 * (i % 2)) + i * 3.4, tip[1] - 15 + Math.abs(i) * 2.4]], WAX, 4.4)).join('');
    };
    const body = shaded('M 56 150 L 52 100 Q 48 76 66 66 L 82 60 L 98 60 L 114 66 Q 132 76 128 100 L 124 150 Z', WAX[1], [['M 100 58 L 136 68 L 130 152 L 102 152 Q 116 100 100 58 Z', WAX[0]], ['M 54 98 Q 52 78 68 69 L 78 66 Q 64 84 66 150 L 57 150 Z', WAX[2]]]) + [84, 95, 106, 117].map(yy => line([[70, yy], [88, yy + 5]], WAX[0], 1.8) + line([[110, yy], [92, yy + 5]], WAX[0], 1.8)).join('') + drips([[68, 104, 34 + boil(0), 3], [90, 118, 24 + boil(1), 3.6], [114, 100, 38 + boil(2), 3]]);
    const head = [[73, 16], [81, 23], [90, 28], [99, 23], [107, 16]].map(([x, tall]) => grow > 0.05 ? stub(x, Math.round(32 - tall * grow), 36, 3.4) : '').join('') +
      shaded('M 66 40 Q 68 20 90 19 Q 112 20 114 40 Q 114 56 106 64 L 98 74 L 82 74 L 74 64 Q 66 56 66 40 Z', WAX[1], [['M 98 18 L 118 24 L 118 60 L 100 78 L 92 78 Q 108 52 98 18 Z', WAX[0]], ['M 69 40 Q 71 25 86 22 L 78 36 L 74 54 L 70 50 Z', WAX[2]]]) +
      (face > 0.02 ? path(`M 72 ${n(44 - 4 * face)} Q 80 ${n(44 - 6 * face)} 87 45 Q 86 ${n(45 + 9 * face)} 79 ${n(45 + 9 * face)} Q 73 ${n(45 + 7 * face)} 72 ${n(44 - 4 * face)} Z`, INK, INK) + path(`M 108 ${n(44 - 4 * face)} Q 100 ${n(44 - 6 * face)} 93 45 Q 94 ${n(45 + 9 * face)} 101 ${n(45 + 9 * face)} Q 107 ${n(45 + 7 * face)} 108 ${n(44 - 4 * face)} Z`, INK, INK) + path(`M 80 62 Q 90 ${n(62 - 3 * face)} 100 62 Q 97 ${n(62 + 13 * face)} 90 ${n(62 + 13 * face)} Q 83 ${n(62 + 13 * face)} 80 62 Z`, INK, INK) + (face > 0.7 ? [[80, 47], [100, 47]].map(([x, yy]) => ellipse(x, yy, 3.4, 3.4, FIRE[1]) + ellipse(x, yy, 1.8, 1.8, AMBER[2])).join('') + line([[86, 60], [86, 74]], WAX[1], 1.6) + line([[94, 60], [93, 74]], WAX[0], 1.6) : '')
        : line([[72, 44], [87, 45]], WAX[0], 2) + line([[93, 45], [108, 44]], WAX[0], 2)) + drips([[74, 58, 14 + boil(3), 2.2], [106, 56, 20 + boil(1), 2.4]]);
    const pour = t < 0.7 ? 7 * Math.min(1, (0.7 - t) * 8) : 0;
    const surface = 142;
    return (
      shaded(`M 8 ${surface} Q 90 ${surface - 22} 172 ${surface} L 172 152 L 8 152 Z`, WAX[0], []) +
      within(`M -20 -60 L 200 -60 L 200 ${surface + 4} Q 90 ${surface + 14} -20 ${surface + 4} Z`, move(0, y, arm(-1) + arm(1) + body + head)) +
      // Tallow falls on him from a ladle out of sight
      (pour ? path(`M ${n(90 - pour)} -4 L ${n(90 + pour)} -4 L ${n(90 + pour * 0.8)} ${n(20 + y)} L ${n(90 - pour * 0.8)} ${n(20 + y)} Z`, WAX[1], INK) + path(`M ${n(90 - pour * 0.6)} -4 L ${n(90 - pour * 0.1)} -4 L ${n(90 - pour * 0.1)} ${n(20 + y)} L ${n(90 - pour * 0.5)} ${n(20 + y)} Z`, WAX[2], 'none') : '') +
      // The vat
      shaded(`M 6 ${surface} Q 90 ${surface + 24} 174 ${surface} L 162 182 L 18 182 Z`, SOOTY[0], [['M 120 140 L 178 136 L 178 184 L 124 184 Z', INK], ['M 12 150 L 22 152 L 34 180 L 24 180 Z', SOOTY[1]]]) +
      line([[4, surface], [46, surface + 10], [90, surface + 13], [134, surface + 10], [176, surface]], INK, 7) + line([[4, surface], [46, surface + 10], [90, surface + 13], [134, surface + 10], [176, surface]], SOOTY[1], 4) + line([[4, surface - 1], [46, surface + 9], [90, surface + 12]], SOOTY[2], 1.2) +
      drips([[30, surface + 6, 20 + boil(0), 3], [62, surface + 11, 13 + boil(2), 2.6], [112, surface + 12, 22 + boil(1), 3.2], [150, surface + 7, 15 + boil(3), 2.6]]) +
      [[34, 0.1], [140, 0.5], [120, 0.8], [52, 0.65]].map(([x, late]) => { const k = (t * 4 + late) % 1; return ellipse(x, surface - 4 + Math.abs(x - 90) * -0.02, 1 + 3.4 * k, 1 + 2.6 * k, WAX[2], WAX[0]); }).join('')
    );
  }

  // Before level 12: no body any more, a wall of tallow. Then the wall opens its eyes.
  function oswinWall(t) {
    const open = step(t, 0.3, 0.56);
    const speak = step(t, 0.58, 0.72) * (0.75 + 0.25 * wave(t * 9));
    const run = i => 5 * wave(t * 2, i * 0.21) + 12 * t;
    const push = 3 * open;
    const lid = (x, y, wide, high, tilt) => turn(tilt, x, y, path(`M ${x - wide} ${y} Q ${x} ${n(y - high * open)} ${x + wide} ${y} Q ${x} ${n(y + 2 + high * 1.1 * open)} ${x - wide} ${y} Z`, INK, INK) + (open > 0.4 ? ellipse(x, y + 1, 5.4, 5.4 * open, AMBER[0]) + ellipse(x, y + 1, 3.6, 3.8 * open, AMBER[1]) + ellipse(x - 0.6, y + 1, 1.6, 2, AMBER[2]) : '')) + line([[x - wide - 2, y - 6 - high * open], [x, y - 10 - high * open], [x + wide + 2, y - 4 - high * open]], WAX[2], 5);
    // The souls he keeps show through, and turn away
    const kept = (x, y, k) => { const a = 1.4 * wave(t * 2, k); return ellipse(x + a, y, 10, 12, SPIRIT[0], WAX[0]) + ellipse(x + a - 1, y - 1, 7, 9, SPIRIT[1]) + rect(Math.round(x + a - 5), y - 3, 3, 3, INK) + rect(Math.round(x + a + 2), y - 3, 3, 3, INK) + rect(Math.round(x + a - 2), y + 4, 4, 3, INK); };
    return (
      shaded('M 0 192 Q 2 168 12 158 Q 5 132 18 116 Q 14 84 30 72 Q 28 32 54 27 Q 70 4 100 8 Q 134 2 150 28 Q 174 36 172 72 Q 190 86 184 116 Q 197 134 190 158 Q 199 170 200 192 Z', WAX[1], [
        ['M 134 6 L 202 20 L 202 194 L 142 194 Q 172 110 134 6 Z', WAX[0]], ['M 24 72 Q 30 38 54 31 Q 70 12 96 12 Q 60 34 48 78 Q 36 110 40 192 L 28 192 Q 20 120 24 72 Z', WAX[2]], ['M 3 192 Q 6 172 16 160 L 22 160 L 18 192 Z', WAX[2]],
      ]) +
      kept(33, 124, 0.1) + kept(168, 106, 0.6) + kept(172, 148, 0.3) +
      // Brow, nose and cheeks come forward
      shaded(`M 52 ${n(66 - push)} Q 74 ${n(48 - push)} 96 60 Q 122 ${n(46 - push)} 148 ${n(68 - push)} Q 154 92 144 116 Q 140 160 100 172 Q 62 162 56 118 Q 46 92 52 ${n(66 - push)} Z`, WAX[1], [['M 112 48 L 160 60 L 156 130 L 110 178 Q 134 120 112 48 Z', WAX[0]], ['M 56 70 Q 72 56 90 60 L 78 72 L 64 80 L 62 112 Z', WAX[2]]], 1, WAX[0]) +
      lid(76, 88, 14, 10, 8) + lid(124, 94, 16, 13, -6) +
      shaded('M 92 82 L 106 82 Q 112 104 113 114 Q 108 124 98 122 Q 86 122 87 113 Z', WAX[1], [['M 102 80 L 118 82 L 118 126 L 100 126 Z', WAX[0]], ['M 93 86 L 97 86 L 93 110 L 89 112 Z', WAX[2]]], 1, WAX[0]) +
      path(`M 70 ${n(138 - 2 * speak)} Q 100 ${n(130 - 3 * speak)} 132 ${n(140 - 2 * speak)} Q 128 ${n(143 + 22 * speak)} 100 ${n(145 + 26 * speak)} Q 74 ${n(143 + 20 * speak)} 70 ${n(138 - 2 * speak)} Z`, INK, INK) + [80, 90, 101, 112, 122].map((x, i) => line([[x, 134], [x + i % 2, 142 + 24 * speak - Math.abs(i - 2) * 3]], WAX[i % 2], 2.4)).join('') +
      drips([[66, 104, 40 + run(0), 4], [84, 98, 14 + run(1), 2.6], [134, 108, 44 + run(2), 4.4], [116, 106, 12 + run(3), 2.4], [44, 60, 60 + run(1), 4], [156, 66, 40 + run(0), 4], [100, 22, 18 + run(2), 3.4], [74, 30, 20 + run(3), 3], [128, 28, 16 + run(1), 3]]) +
      // Hands that are not where hands should be
      [[34, 176, 1], [150, 184, -1]].map(([x, y, side]) => [0, 1, 2, 3].map(i => sleeve([[x + side * (i * 7 - 10), y + 14], [x + side * (i * 8 - 12), n(y - 10 - (i % 3) * 3 - 4 * open)], [x + side * (i * 8 - 9), n(y - 1 + 5 * open)]], WAX, 6)).join('')).join('')
    );
  }

  // Before level 12, from below: he sets the crown on what is left of him, bones under tallow. js/cutscenes.js lights it.
  function oswinCrowned(t) {
    const down = step(t, 0.08, 0.5);
    const y = lerp(-2, 34, down);
    const let1 = step(t, 0.56, 0.86);
    const swell = 1.5 * wave(t * 2);
    const gape = 1 + 7 * let1;
    const arm = side => {
      const at = (x, yy) => [96 + side * x, yy];
      const hand = at(lerp(44, 62, let1), lerp(y + 16, 92, let1));
      const elbow = at(lerp(78, 84, let1), lerp(94 + y * 0.6, 142, let1));
      const shoulder = at(46, 150);
      const part = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k)];
      // Bare bone at the forearm, tallow from the shoulder to the elbow
      return sleeve([elbow, hand], OLD_BONE, 9) + line([part(elbow, hand, 0.1), part(elbow, hand, 0.86)], INK, 1) + sleeve([shoulder, elbow, part(elbow, hand, 0.24)], WAX, 15) + drips([[at(66, 0)[0], lerp(118, 150, let1), 22 + swell, 3.6], [at(74, 0)[0], lerp(100, 146, let1), 28 - swell, 3]]) + [0, 1, 2, 3].map(i => sleeve([hand, [hand[0] - side * (6 - 5 * let1) + side * i * 1.4, hand[1] - 9 + i * 5.4 - 6 * let1], [hand[0] - side * (13 - 16 * let1), hand[1] - 9 + i * 5 - 10 * let1 * (1 - i / 4)]], OLD_BONE, 4.2)).join('');
    };
    return (
      // Shoulders like a hill, with the mantle torn over them
      shaded(`M 0 202 Q 4 164 34 ${n(148 - swell)} Q 66 ${n(130 - swell)} 96 134 Q 128 ${n(130 - swell)} 158 ${n(148 - swell)} Q 188 164 192 202 Z`, TABARD[0], [['M 118 128 L 196 150 L 196 204 L 130 204 Z', SHROUD[0]], ['M 4 198 Q 10 168 38 152 L 60 143 L 40 170 L 30 202 L 4 202 Z', TABARD[1]]]) +
      shaded(`M 40 ${n(150 - swell)} Q 70 ${n(128 - swell)} 96 130 Q 124 ${n(128 - swell)} 152 ${n(150 - swell)} L 146 172 L 138 158 L 130 188 L 120 162 L 108 170 L 100 198 L 90 168 L 78 162 L 68 184 L 60 160 L 48 170 Z`, WAX[1], [['M 112 126 L 160 146 L 150 200 L 108 200 Q 122 160 112 126 Z', WAX[0]], ['M 46 151 Q 66 137 84 135 L 66 150 L 54 164 Z', WAX[2]]]) +
      // The bones of the neck
      path('M 74 104 L 118 104 L 124 146 Q 96 160 68 146 Z', INK, INK) + [114, 122, 130, 138, 146].map(at => rect(87, at, 18, 6, OLD_BONE[0]) + rect(87, at, 11, 6, OLD_BONE[1]) + rect(87, at, 11, 1, OLD_BONE[2])).join('') +
      // The jaw falls when the crown is on
      path(`M 70 90 L 122 90 L 116 ${n(114 + gape)} L 76 ${n(114 + gape)} Z`, INK, INK) +
      shaded(`M 62 84 L 70 88 L 76 ${n(104 + gape)} L 82 ${n(111 + gape)} L 110 ${n(111 + gape)} L 116 ${n(104 + gape)} L 122 88 L 130 84 L 125 ${n(108 + gape)} L 112 ${n(121 + gape)} L 80 ${n(121 + gape)} L 67 ${n(108 + gape)} Z`, OLD_BONE[1], [[`M 104 80 L 134 80 L 134 130 L 102 130 Z`, OLD_BONE[0]], [`M 80 ${n(113 + gape)} L 98 ${n(113 + gape)} L 96 ${n(117 + gape)} L 83 ${n(117 + gape)} Z`, OLD_BONE[2]]]) + teeth(81, 107 + gape, 6, 5, 5, 4) +
      // The skull
      shaded('M 60 68 Q 60 40 96 38 Q 132 40 132 68 L 131 82 L 123 90 L 117 94 L 114 103 L 78 103 L 75 94 L 69 90 L 61 82 Z', OLD_BONE[1], [['M 108 34 L 138 40 L 138 108 L 104 108 Q 122 84 108 34 Z', OLD_BONE[0]], ['M 62 66 Q 66 46 88 42 L 78 56 L 68 62 L 65 76 Z', OLD_BONE[2]], ['M 64 82 L 86 88 L 84 93 L 74 92 Z', OLD_BONE[2]], ['M 107 88 L 126 83 L 122 89 L 112 93 Z', OLD_BONE[1]]]) + teeth(80, 98, 6, 5, 7, 4) +
      path('M 64 66 Q 74 59 90 70 Q 90 84 78 85 Q 65 83 64 66 Z', INK, INK) + path('M 128 66 Q 118 59 102 70 Q 102 84 114 85 Q 127 83 128 66 Z', INK, INK) + [[79, 75], [113, 75]].map(([x, yy]) => ellipse(x, yy, 3.6, 3.4, t > 0.62 ? AMBER[1] : AMBER[0]) + (t > 0.62 ? ellipse(x, yy, 1.9, 1.9, AMBER[2]) : '')).join('') +
      path('M 96 82 L 102 95 L 97 93 L 95 93 L 90 95 Z', INK, INK) +
      // Tallow over the brow and down the sides
      shaded('M 58 70 Q 58 40 96 37 Q 134 40 134 70 L 133 94 Q 130 99 127 94 L 127 68 L 120 60 L 112 61 L 110 73 Q 107 77 105 72 L 103 59 L 90 57 L 87 64 L 83 58 L 72 61 L 67 68 L 66 98 Q 63 103 60 98 Z', WAX[1], [['M 106 30 L 140 40 L 140 104 L 126 104 L 126 70 L 116 62 L 102 62 Z', WAX[0]], ['M 61 68 Q 64 48 84 42 L 76 56 L 66 62 L 63 90 L 60 90 Z', WAX[2]]]) +
      drips([[63, 92, 34 + swell * 2, 3], [84, 118 + gape, 14 - swell * 2, 2.6], [130, 88, 42 + swell, 3.4]]) +
      // The crown: seven candles, as in his hall
      move(0, y, CROWNED.map(([x, top]) => stub(x, top, 26, 5)).join('') + shaded('M 46 18 Q 96 32 146 18 L 142 38 Q 96 50 50 38 Z', GOLD[1], [['M 108 14 L 150 12 L 150 48 L 110 52 Z', GOLD[0]], ['M 49 20 Q 70 28 96 28 L 96 32 Q 70 32 51 26 Z', GOLD[2]]]) + [[60, 30], [78, 34], [96, 36], [114, 34], [132, 30]].map(([x, yy], i) => ellipse(x, yy, 4.4, 4.4, i === 2 ? ROYAL[2] : SPIRIT[1], INK) + rect(x - 2, yy - 2, 2, 2, white)).join('')) +
      arm(-1) + arm(1)
    );
  }

  // Edran on a ledge over the furnaces, an arm before his face, the cloak lifted by the heat.
  function edranLedge(t) {
    const gust = i => 4 * wave(t * 2, -i / 5) + 2 * wave(t, i / 3);
    const leg = (points, tones) => sleeve(points, tones, 9);
    const boot = (x, y) => shaded(`M ${x} ${y} L ${x + 10} ${y} L ${x + 10} ${y + 8} L ${x + 17} ${y + 11} Q ${x + 19} ${y + 14.4} ${x + 17} ${y + 14.4} L ${x - 1} ${y + 14.4} Z`, LEATHER[0], [[`M ${x + 4} ${y} L ${x + 8} ${y} L ${x + 8} ${y + 9} L ${x + 14} ${y + 12} L ${x + 5} ${y + 11} Z`, LEATHER[1]]]);
    return (
      // The cloak streams behind him, up and away
      shaded(`M 62 42 Q 46 36 34 ${n(38 + gust(1))} Q 20 ${n(30 + gust(2))} 4 ${n(34 + gust(3))} L ${n(10)} ${n(44 + gust(3))} L 2 ${n(54 + gust(4))} L 14 ${n(58 + gust(3))} L 10 ${n(70 + gust(4))} Q 28 ${n(68 + gust(2))} 40 ${n(74 + gust(1))} L 58 78 L 68 48 Z`, ASH[1], [[`M 60 60 Q 40 ${n(56 + gust(1))} 14 ${n(62 + gust(3))} L 8 ${n(74 + gust(4))} L 60 82 L 70 60 Z`, ASH[0]], [`M 56 42 Q 40 ${n(40 + gust(1))} 12 ${n(38 + gust(3))} L 14 ${n(44 + gust(3))} Q 36 ${n(46 + gust(1))} 56 50 Z`, ASH[2]]]) +
      leg([[56, 72], [44, 84], [34, 98]], SOOTY) + boot(28, 94) + leg([[64, 72], [78, 80], [76, 98]], SOOTY) + boot(71, 94) +
      shaded('M 50 42 Q 60 38 74 44 L 75 62 L 78 82 L 68 78 L 62 84 L 48 80 Z', SOOTY[1], [['M 48 42 L 57 44 L 58 86 L 46 86 Z', SOOTY[0]], ['M 68 44 L 73 46 L 73 62 L 76 78 L 72 78 Z', FIRE[0]]]) + polygon([[49, 60], [75, 60], [75, 64.6], [49, 64.6]], STRAP) + lanternArt(52, 69) +
      // The bow, held low behind
      line([[40, 58], [30, 72], [27, 92], [36, 110]], INK, 6) + line([[40, 58], [30, 72], [27, 92], [36, 110]], BONE[1], 3.6) + line([[40, 58], [36, 110]], white, 1) + sleeve([[56, 48], [46, 62], [34, 74]], SOOTY, 7.4) + ellipse(32, 76, 3.8, 3.6, SKIN[1], INK) +
      move(8, Math.round(0.8 * wave(t)), edranHead(2 + 2 * wave(t * 2), wave(t, 0.7))) + move(8, 0, edranCollar(t)) +
      sleeve([[70, 48], [88, 50], [82, 32]], SOOTY, 7.4) + sleeve([[87, 44], [82, 32]], LEATHER, 5.8) + ellipse(81, 27, 3.6, 4, SKIN[1], INK) + [-2, 0.4, 2.8].map(dx => line([[81 + dx, 25], [79.6 + dx * 1.4, 19]], INK, 2.8) + line([[81 + dx, 25], [79.8 + dx * 1.4, 20]], SKIN[2], 1.2)).join('')
    );
  }
  // From behind, both hands on the doors of the throne room.
  function edranPushes(t) {
    const strain = wave(t);
    const wind = 2 * wave(t, 0.3);
    const boot = x => shaded(`M ${x} 100 L ${x + 13} 100 L ${x + 14} 115.4 L ${x - 1} 115.4 Z`, LEATHER[0], [[`M ${x + 2} 100 L ${x + 6} 100 L ${x + 5} 114 L ${x + 1} 114 Z`, LEATHER[1]]]);
    const arm = side => { const at = (x, y) => [60 + side * x, y]; return sleeve([at(15, 52), at(32, 48 + strain), at(40, 28 + strain * 0.5)], SOOTY, 9) + sleeve([at(35, 42 + strain), at(40, 28 + strain * 0.5)], LEATHER, 7) + ellipse(...at(41, 23 + strain * 0.5), 4.4, 5, SKIN[1], INK) + [-3, 0, 3].map(dx => line([at(41 + dx, 21 + strain * 0.5), at(41 + dx * 1.3, 15 + strain * 0.5)], INK, 3.2) + line([at(41 + dx, 21 + strain * 0.5), at(41 + dx * 1.3, 15.6 + strain * 0.5)], SKIN[1], 1.6)).join(''); };
    return (
      boot(38) + boot(68) + arm(-1) + arm(1) +
      shaded(`M 42 46 Q 60 38 78 46 Q 88 70 ${n(94 + wind)} 104 L ${n(86 + wind)} 100 L ${n(80 + wind)} 110 L 70 101 L 62 111 L 52 101 L ${n(42 + wind * 0.5)} 109 L ${n(35 + wind * 0.5)} 100 L ${n(26 + wind * 0.5)} 105 Q 32 70 42 46 Z`, ASH[1], [['M 68 40 L 84 44 L 102 112 L 72 112 Q 78 74 68 40 Z', ASH[0]], ['M 44 50 L 52 46 Q 42 74 38 98 L 30 102 Q 36 72 44 50 Z', ASH[2]]]) + [[54, 58, 50, 98], [66, 58, 70, 98]].map(([x, y, tx, ty]) => line([[x, y], [tx, ty]], ASH[0], 1.4)).join('') +
      // Quiver across the back
      turn(24, 62, 66, [55, 60, 65].map(x => line([[x, 36], [x, 50]], INK, 3) + line([[x, 37], [x, 50]], BONE[1], 1.2)).join('') + shaded('M 52 46 L 69 46 L 67 88 L 54 88 Z', LEATHER[1], [['M 62 44 L 72 44 L 70 90 L 62 90 Z', LEATHER[0]]]) + rect(52, 52, 17, 3, STRAP) + rect(53, 78, 15, 3, STRAP)) +
      [[[48, 46], [34, 54]], [[52, 47], [42, 62]], [[60, 48], [60, 66]], [[68, 47], [78, 62]], [[72, 46], [86, 54]]].map(([from, to]) => plume(from, [to[0], to[1] + 0.6 * wind], 6)).join('') +
      move(0, 2 + strain * 0.6, shaded('M 48 26 Q 48 10 60 9 Q 72 10 72 26 L 74 38 L 68 46 L 64 42 L 60 50 L 55 42 L 51 46 L 46 38 Z', LOCKS[0], [['M 50 26 Q 51 14 60 12 L 57 28 L 56 40 L 51 40 Z', LOCKS[1]]]) + rect(54, 34, 13, 3, STRAP))
    );
  }
  // Very close: his hands, a knife and an arrow that gets its name.
  const LETTERS = [
    [[[0, 0], [8, 0], [8, 14], [0, 14], [0, 0]]], [[[8, 0], [0, 0], [0, 7], [8, 7], [8, 14], [0, 14]]], [[[0, 0], [2, 14], [5, 6], [8, 14], [10, 0]]], [[[3, 0], [3, 14]]], [[[0, 14], [0, 0], [8, 14], [8, 0]]],
  ];
  function edranCarves(t) {
    const cut = Math.max(0, Math.min(4.999, (t - 0.08) / 0.15));
    const now = Math.floor(cut);
    const within1 = cut - now;
    const done = t > 0.83;
    const left = 62;
    const at = [left + now * 19 + 9 * within1, 61 + 14 * Math.abs(wave(within1 * 0.75))];
    const knife = done ? [at[0] + 14, at[1] + 16] : at;
    const breath = Math.round(0.8 * wave(t * 3));
    const letter = (strokes, x, share) => strokes.map(points => {
      const kept = points.slice(0, Math.max(1, Math.ceil(points.length * share))).map(([px, py]) => [x + px, 61 + py]);
      return kept.length > 1 ? line(kept.map(([px, py]) => [px + 1, py + 1]), WOOD[0], 3) + line(kept, BONE[2], 1.8) : '';
    }).join('');
    return move(72, breath,
      // The head of the arrow, bone like the others
      shaded('M -28 54 L -34 48 L -72 68.5 L -34 89 L -28 83 Z', BONE[1], [['M -26 69 L -72 69 L -34 91 L -26 85 Z', BONE[0]], ['M -36 51 L -66 67 L -40 63 Z', BONE[2]]]) + [-30, -26, -22].map(x => rect(x, 54, 3, 29, INK) + rect(x + 1, 55, 1, 27, BONE[1])).join('') +
      // The hand behind the shaft
      sleeve([[-34, 190], [2, 124], [26, 92]], SOOTY, 34) + sleeve([[10, 116], [28, 90]], LEATHER, 27) + line([[2, 104], [26, 118]], STRAP, 3) +
      shaded('M 16 90 Q 14 66 26 56 L 48 54 L 54 92 Q 42 104 26 102 Z', SKIN[1], [['M 40 54 L 58 54 L 58 104 L 34 106 Z', SKIN[0]]]) +
      // Crow feathers, shaft and binding
      shaded('M 200 38 L 172 42 L 160 58 L 200 58 Z', CROW[1], [['M 200 50 L 160 58 L 200 60 Z', CROW[0]]]) + shaded('M 200 100 L 172 96 L 160 80 L 200 80 Z', CROW[0], []) + [172, 180, 188].map(x => line([[x, 57], [x + 8, 42]], INK, 1) + line([[x, 81], [x + 8, 96]], INK, 1)).join('') +
      shaded('M -20 56 L 204 56 L 204 81 L -20 81 Z', WOOD[1], [['M -20 73 L 204 73 L 204 83 L -20 83 Z', WOOD[0]], ['M -20 58 L 204 58 L 204 60.6 L -20 60.6 Z', WOOD[2]]]) + [[6, 66, 30], [52, 78, 30], [120, 79, 36], [168, 64, 20]].map(([x, y, wide]) => line([[x, y], [x + wide, y + 1]], WOOD[0], 1)).join('') + [160, 164, 168].map(x => rect(x, 55, 3, 27, INK) + rect(x + 1, 56, 1, 25, BONE[1])).join('') +
      LETTERS.map((strokes, i) => i < now || done ? letter(strokes, left + i * 19, 1) : i === now && t > 0.08 ? letter(strokes, left + i * 19, within1) : '').join('') +
      // Fingers over it
      [0, 1, 2, 3].map(i => sleeve([[18 + i * 10, 53], [19 + i * 10, 66], [21 + i * 10, 78 - i]], SKIN, 9)).join('') + [0, 1, 2, 3].map(i => rect(18 + i * 10, 72 - i, 5, 4, SKIN[2])).join('') +
      // The knife hand
      move(knife[0], knife[1],
        shaded('M 0 0 L 10 2 L 34 30 L 26 37 L 3 11 Z', STEEL[1], [['M 0 0 L 4 11 L 27 38 L 30 34 L 8 8 Z', STEEL[2]]]) + sleeve([[30, 34], [52, 58]], WOOD, 11) +
        sleeve([[128, 160], [66, 70]], SOOTY, 34) + sleeve([[78, 88], [62, 66]], LEATHER, 27) + shaded('M 34 44 Q 44 30 58 38 L 74 58 Q 72 76 56 76 L 40 66 Z', SKIN[1], [['M 58 36 L 78 56 L 72 80 L 54 78 Q 68 62 58 36 Z', SKIN[0]]]) + sleeve([[50, 42], [34, 34], [24, 27]], SKIN, 8.4) + [0, 1, 2].map(i => sleeve([[58 - i * 2, 62 + i * 5], [40 + i * 3, 55 + i * 6], [36 + i * 4, 46 + i * 7]], SKIN, 8)).join('')) +
      // Shavings
      (t > 0.1 && !done ? [0, 1, 2, 3].map(i => { const k = (t * 5 + i / 4) % 1; return rect(Math.round(at[0] - 4 - i * 3 - 8 * k), Math.round(at[1] + 8 + 60 * k * k), 3, 1, WOOD[2]); }).join('') : '')
    );
  }
  // The doors of the throne room, grown over with tallow. They open from the middle.
  function waxDoors(t) {
    const open = step(t, 0.3, 0.9);
    const leaf = side => {
      const at = (x, y) => `${n(84 + side * x)} ${n(y)}`;
      const edge = 76 * open * 0.62;
      const up = 14 * open;
      const x = k => lerp(edge, 78, k);
      const y = (k, v) => v + (v < 90 ? 1 : -1) * up * (1 - k);
      const tones = side < 0 ? [TIMBER[0], TIMBER[1], TIMBER[2]] : [TIMBER[0], TIMBER[0], TIMBER[1]];
      return shaded(`M ${at(x(0), y(0, side ? 14 : 0))} L ${at(78, 30)} L ${at(78, 168)} L ${at(x(0), y(0, 168))} Z`, tones[1], []) + [0.25, 0.5, 0.75].map(k => line([[84 + side * x(k), y(k, 20)], [84 + side * x(k), y(k, 166)]], tones[0], 2)).join('') + [48, 92, 138].map(v => line([[84 + side * x(0), y(0, v)], [84 + side * 78, v]], INK, 6) + line([[84 + side * x(0), y(0, v)], [84 + side * 78, v]], SOOTY[1], 3.4)).join('') +
        ball(84 + side * x(0.16), y(0.2, 100), 5, 6, GOLD) + drips([0.12, 0.34, 0.55, 0.82].map((k, i) => [84 + side * x(k), y(k, 22), [58, 30, 76, 44][i] * (1 - 0.25 * open), 4 - open * 1.4]));
    };
    return leaf(-1) + leaf(1) + (open < 0.35 ? [40, 74, 112].map((y, i) => line([[84 - 47 * open - 4, y], [84, y + 5 + 20 * open], [84 + 47 * open + 4, y - 3]], WAX[i % 2 + 1], 4 - 8 * open)).join('') : '');
  }

  return {
    // interludes.js draws with these too.
    helpers: { ROYAL, SILVER, PALE, step, move, turn, within, drips, stub },
    drawings: {
      oswin_walking: (t, frame, frames) => oswinWalking(frame / (frames - 1)),
      oswin_poured: (t, frame, frames) => oswinPoured(frame / (frames - 1)),
      oswin_wall: (t, frame, frames) => oswinWall(frame / (frames - 1)),
      oswin_crowned: (t, frame, frames) => oswinCrowned(frame / (frames - 1)),
      edran_ledge: edranLedge,
      edran_pushes: edranPushes,
      edran_carves: (t, frame, frames) => edranCarves(frame / (frames - 1)),
      wax_doors: (t, frame, frames) => waxDoors(frame / (frames - 1)),
      oswin_dying: (t, frame, frames) => oswinDying(frame / (frames - 1)),
      oswin_turning: (t, frame, frames) => oswinTurning(frame / (frames - 1)),
      widow_tries: (t, frame, frames) => widowTries(frame / (frames - 1)),
      edran_names: (t, frame, frames) => edranNames(frame / (frames - 1)),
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
      oswin_walking: [WAX, TABARD, SHROUD, GOLD, SPIRIT, AMBER, STEEL, white],
      oswin_poured: [WAX, SOOTY, AMBER, FIRE],
      oswin_wall: [WAX, SPIRIT, AMBER],
      oswin_crowned: [WAX, OLD_BONE, TABARD, SHROUD, GOLD, ROYAL, SPIRIT, AMBER, white],
      edran_carves: [SOOTY, LEATHER, STRAP, SKIN, CROW, WOOD, BONE, STEEL],
      wax_doors: [TIMBER, SOOTY, GOLD, WAX],
      oswin_dying: [ROYAL, SILVER, PALE, GOLD, BONE, SPIRIT, AMBER, WAX, white],
      oswin_turning: [SILVER, PALE, GOLD, ROYAL, SPIRIT, AMBER, WAX, white],
      widow_tries: [SHROUD, SKIN, LOCKS, HEMP, TIMBER, SPIRIT, white],
      edran_names: [ASH, CROW, SOOTY, BONE, SKIN, LOCKS, LEATHER, STRAP, STEEL, WOOD, STONE, SPIRIT, white],
      oswin_listening: [WAX, TABARD, SHROUD, GOLD, SPIRIT, AMBER, STONE, SOOTY],
      oswin_hand: [WAX, TABARD, GOLD, ROYAL],
      oswin_bent: [WAX, OLD_BONE, TABARD, SHROUD, GOLD, SPIRIT, AMBER],
      oswin_dread: [WAX, OLD_BONE, TABARD, SHROUD, GOLD, ROYAL, SPIRIT, AMBER, white],
      oswin_fall: [WAX, OLD_BONE, TABARD, SHROUD, GOLD, SPIRIT, AMBER],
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

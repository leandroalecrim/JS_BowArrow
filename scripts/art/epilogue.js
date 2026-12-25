// Drawings of the last scene, seen by who won every level in Normal: Edran gives the twelve names back.
// Each belongs to one shot only. drawings.js lends its brushes, and story.js its helpers.
module.exports = ({
  INK, white, SKIN, LOCKS, BONE, GOLD, WAX, SPIRIT, STONE, MOSS, HEMP, LEATHER, STRAP, SOOTY, ASH, CROW, AMBER, TIMBER, STEEL, WOOD,
  n, TAU, wave, mix, path, ellipse, line, polygon, rect, oval, shaded, sleeve, plume, lanternArt, hoodBack, edranHead, edranBody, edranArm, edranLimb, edranFist, edranTop, NEAR, FAR, edranCollar, BOOT,
  step, move, turn,
}) => {
  // He pulls a sledge with the blank stones up the hill, leaning into the rope.
  function edranHauls(t) {
    const pull = 1.6 * Math.abs(wave(t));
    const wind = 2 * wave(t, 0.3);
    const leg = (phase, tones) => {
      const swing = wave(t, phase);
      const up = Math.max(0, wave(t, phase + 0.25)) * 6;
      const [x, y] = [138 + 17 * swing, 104 - up];
      return sleeve([[142, 78], [148 + 9 * swing + up * 0.5, 91 - up * 0.3], [x, y]], tones, 9) +
        shaded(`M ${n(x - 5)} ${n(y - 2)} L ${n(x + 5)} ${n(y - 2)} L ${n(x + 5)} ${n(y + 5)} L ${n(x + 13)} ${n(y + 8)} L ${n(x + 12)} ${n(y + 11.4)} L ${n(x - 6)} ${n(y + 11.4)} Z`, BOOT[0], [[`M ${n(x - 1)} ${n(y - 2)} L ${n(x + 3)} ${n(y - 2)} L ${n(x + 3)} ${n(y + 9)} L ${n(x)} ${n(y + 9)} Z`, BOOT[1]]]);
    };
    // Three slabs, tied down; the grass drags at the runners.
    const slab = (x, y, wide) => shaded(`M ${x} ${y} L ${x + wide} ${y} L ${x + wide} ${y + 11} L ${x} ${y + 11} Z`, STONE[1], [[`M ${x} ${y} L ${x + wide} ${y} L ${x + wide} ${y + 3} L ${x} ${y + 3} Z`, STONE[2]], [`M ${x + wide - 16} ${y} L ${x + wide} ${y} L ${x + wide} ${y + 12} L ${x + wide - 10} ${y + 12} Z`, STONE[0]]]);
    const sledge = move(-0.5 * wave(t * 2), 0.6 * wave(t * 2, 0.2),
      slab(14, 85, 68) + slab(18, 74, 60) + slab(23, 63, 52) +
      line([[34, 62], [32, 97]], HEMP[0], 3) + line([[34, 62], [32, 97]], HEMP[2], 1.2) + line([[62, 62], [66, 97]], HEMP[0], 3) + line([[62, 62], [66, 97]], HEMP[2], 1.2) +
      shaded('M 6 97 L 90 97 L 90 102 L 6 102 Z', TIMBER[1], [['M 6 97 L 90 97 L 90 98.6 L 6 98.6 Z', TIMBER[2]]]) + [18, 48, 78].map(x => rect(x, 102, 4, 8, INK) + rect(x + 1, 102, 2, 8, TIMBER[1])).join('') +
      line([[4, 112], [84, 112], [94, 108], [98, 99]], INK, 5) + line([[4, 112], [84, 112], [94, 108], [98, 99]], TIMBER[2], 2.6));
    return line([[96, 101], [126, 74], [148, 54]], INK, 3.4) + line([[96, 101], [126, 74], [148, 54]], HEMP[1], 1.8) + sledge +
      leg(0.5, [SOOTY[0], SOOTY[0], SOOTY[1]]) +
      move(pull * 0.4, pull, edranArm([151, 63], [165, 78])) +
      move(82 + pull * 0.4, 14 + pull, turn(20, 58, 66,
        shaded(`M 48 38 Q 34 46 31 62 Q 27 76 ${n(16 + wind)} 86 L ${n(24 + wind)} 86 L ${n(24 + wind)} 93 L ${n(33 + wind)} 87 L 42 92 L 56 62 L 60 42 Z`, ASH[1], [[`M 48 42 Q 45 66 ${n(34 + wind * 0.5)} 96 L 60 96 L 62 40 Z`, ASH[0]], [`M 38 48 Q 33 58 32 70 Q 26 80 ${n(19 + wind)} 86 L ${n(24 + wind)} 86 Q 35 74 37 60 Z`, ASH[2]]]) +
        shaded('M 42 40 Q 52 37 66 42 L 66 62 L 66 74 L 44 74 Z', SOOTY[1], [['M 40 40 L 49 42 L 50 78 L 40 78 Z', SOOTY[0]], ['M 62 42 L 66 44 L 66 72 L 63 72 Z', SOOTY[2]]]) + polygon([[42, 60], [67, 60], [67, 64.6], [42, 64.6]], STRAP) + rect(57, 61, 5, 3, BONE[0]) +
        edranTop(t, edranLimb(NEAR, [76, 53]), edranHead()))) +
      leg(0, SOOTY) +
      // The rope goes over the shoulder, and both hands hold its end.
      move(pull * 0.4, pull,line([[132, 66], [144, 53], [154, 64], [165, 78]], INK, 4.4) + line([[132, 66], [144, 53], [154, 64], [165, 78]], HEMP[2], 2.4) +
      edranFist([161.4, 74]) + edranFist([165, 78]));
  }
  // His hands, close: the chisel stands on the stone and the mallet falls on it. The tip is at 40, 22.
  function edranChisels(t) {
    const fall = t < 0.55 ? step(t, 0, 0.55) : 1 - step(t, 0.55, 0.72);
    const hit = t >= 0.72 && t < 0.86;
    const jolt = hit ? 1.4 : 0;
    const finger = (x, y) => sleeve([[x, y], [x + 15, y + 5]], SKIN, 5);
    return (hit ? [[28, 14], [33, 6], [46, 8], [26, 26]].map(([x, y]) => rect(x, y, 2, 2, STONE[2])).join('') + rect(37, 20, 3, 3, white) : '') +
      move(-jolt, -jolt,
        // Chisel, pointing up and to the left
        shaded('M 40 22 L 47 23 L 84 62 L 78 68 L 41 29 Z', STEEL[1], [['M 40 27 L 80 69 L 84 62 L 78 60 Z', STEEL[0]], ['M 42 23 L 46 23.6 L 78 58 L 76 60 Z', STEEL[2]]]) +
        shaded('M 80 58 L 87 65 L 81 71 L 74 64 Z', STEEL[0], []) +
        // The hand around it, coming from below
        sleeve([[44, 150], [58, 92]], SOOTY, 26) + sleeve([[52, 118], [60, 82]], LEATHER, 23) + [96, 108].map(y => line([[47, y], [70, y + 5]], BONE[0], 2)).join('') +
        shaded('M 50 84 Q 46 66 52 54 Q 58 46 68 48 L 78 60 Q 80 74 72 86 Z', SKIN[1], [['M 66 48 L 82 58 L 78 88 L 62 88 Q 74 66 66 48 Z', SKIN[0]], ['M 52 78 Q 50 64 56 55 L 60 54 Q 55 66 56 80 Z', SKIN[2]]]) + finger(50, 45) + finger(54, 53) + finger(58, 61) + finger(61, 69)) +
      // Mallet and the hand that swings it, from the right
      turn(34 * fall, 150, 118,
        sleeve([[176, 158], [138, 108]], SOOTY, 27) + sleeve([[156, 132], [132, 101]], LEATHER, 24) + [[146, 121], [138, 110]].map(([x, y]) => line([[x - 9, y + 8], [x + 10, y - 7]], BONE[0], 2)).join('') +
        line([[92, 74], [142, 88]], INK, 9) + line([[92, 74], [142, 88]], WOOD[1], 6.6) + line([[92, 72.6], [142, 86.4]], WOOD[2], 1.8) +
        shaded('M 85 48 L 104 53 L 95 92 L 76 87 Z', TIMBER[1], [['M 98 50 L 106 53 L 96 94 L 88 90 Z', TIMBER[0]], ['M 85 48 L 90 49 L 81 88 L 76 87 Z', TIMBER[2]]]) + line([[83, 57], [102, 62]], BONE[0], 2.4) + line([[78, 78], [97, 83]], BONE[0], 2.4) +
        shaded('M 116 90 Q 114 78 124 74 L 138 78 Q 146 88 140 102 L 126 106 Z', SKIN[1], [['M 116 96 L 142 92 L 140 108 L 122 108 Z', SKIN[0]]]) + [0, 1, 2, 3].map(i => sleeve([[116 + i * 6, 75 + i * 1.8], [114 + i * 6, 90 + i * 1.8]], SKIN, 5)).join(''));
  }
  // Those who had their names back, as they were. Their feet fade into the grass.
  function soul(t, phase, shape, shades, face) {
    const sway = 1.2 * wave(t, phase);
    return move(0, 1.2 * wave(t, phase + 0.2), shaded(shape(sway), SPIRIT[1], shades(sway), 1, SPIRIT[0]) + face);
  }
  const eyes = (x, y, gap = 6) => rect(x, y, 2, 1, INK) + rect(x + gap, y, 2, 1, INK) + rect(x + gap / 2, y + 5, 3, 1, SPIRIT[0]);
  // A woman with a braid, her hands together.
  const soulWoman = t => soul(t, 0, s => `M 20 2 Q 29 2 29 13 Q 29 18 26 21 L 31 25 L 32 42 L ${n(37 + s)} 62 L ${n(28 + s)} 58 L ${n(20 + s)} 63 L ${n(12 + s)} 58 L ${n(3 + s)} 62 L 8 42 L 9 25 L 14 21 Q 11 18 11 13 Q 11 2 20 2 Z`,
    s => [[`M 24 22 L 34 24 L ${n(40 + s)} 64 L ${n(23 + s)} 64 Z`, SPIRIT[0]], [oval(20, 12, 6, 7.4), SPIRIT[2]], ['M 11 26 L 14 25 L 12 44 L 9 56 L 6 56 Z', SPIRIT[2]]],
    path('M 12 12 Q 12 4 20 4 Q 28 4 28 12 Q 24 6 20 6 Q 15 7 12 12 Z', SPIRIT[0], 'none') + line([[28, 14], [30, 24], [27, 36]], SPIRIT[0], 3) + line([[13, 32], [20, 36], [27, 32]], SPIRIT[2], 3) + eyes(16, 12));
  // A child, who waves.
  function soulChild(t) {
    const hand = [35 + 2 * wave(t * 2), 24 + Math.abs(wave(t * 2))];
    return line([[27, 40], [32, 34], hand], SPIRIT[0], 5) + line([[27, 40], [32, 34], hand], SPIRIT[1], 3) + soul(t, 0.3, s => `M 20 17 Q 29 17 29 27 Q 29 33 25 35 L 28 39 L ${n(31 + s)} 62 L ${n(24 + s)} 59 L ${n(18 + s)} 63 L ${n(9 + s)} 61 L 12 39 L 15 35 Q 11 33 11 27 Q 11 17 20 17 Z`,
      s => [[`M 23 36 L 30 38 L ${n(33 + s)} 64 L ${n(21 + s)} 64 Z`, SPIRIT[0]], [oval(20, 27, 6, 6.6), SPIRIT[2]]],
      path('M 11 26 L 13 18 L 17 20 L 20 14 L 23 19 L 28 18 L 29 26 Q 24 21 20 21 Q 15 21 11 26 Z', SPIRIT[0], 'none') + eyes(16, 27));
  }
  // An old man on his stick.
  const soulElder = t => line([[33, 34], [35, 62]], SPIRIT[0], 2.4) + soul(t, 0.55, s => `M 18 8 Q 27 8 27 18 Q 27 24 24 28 L 29 32 L 30 46 L ${n(33 + s)} 62 L ${n(24 + s)} 59 L ${n(16 + s)} 63 L ${n(5 + s)} 61 L 6 42 Q 6 32 13 27 Q 9 24 9 18 Q 9 8 18 8 Z`,
    s => [[`M 22 30 L 32 32 L ${n(35 + s)} 64 L ${n(20 + s)} 64 Z`, SPIRIT[0]], [oval(18, 16, 6, 6), SPIRIT[2]], ['M 9 34 L 13 31 L 11 46 L 9 56 L 6 56 Z', SPIRIT[2]]],
    path('M 12 20 Q 18 24 25 20 L 23 33 L 18 37 L 13 32 Z', white, SPIRIT[0]) + rect(14, 16, 2, 1, INK) + rect(20, 16, 2, 1, INK) + line([[26, 38], [33, 35]], SPIRIT[2], 3.4));
  // A smith, broad, with his apron and his arms crossed.
  const soulSmith = t => soul(t, 0.8, s => `M 20 1 Q 28 1 28 10 Q 28 16 25 19 L 35 23 L 37 40 L 33 44 L ${n(35 + s)} 62 L ${n(26 + s)} 59 L ${n(19 + s)} 63 L ${n(5 + s)} 61 L 7 44 L 3 40 L 5 23 L 15 19 Q 12 16 12 10 Q 12 1 20 1 Z`,
    s => [[`M 25 20 L 38 22 L 38 44 L ${n(37 + s)} 64 L ${n(25 + s)} 64 Z`, SPIRIT[0]], [oval(20, 9, 5.4, 6.4), SPIRIT[2]], ['M 7 25 L 11 23 L 9 40 L 6 40 Z', SPIRIT[2]]],
    path('M 13 10 Q 14 18 20 19 Q 26 18 27 10 L 24 13 L 16 13 Z', SPIRIT[0], 'none') + polygon([[12, 38], [28, 38], [30, 57], [10, 57]], SPIRIT[2], SPIRIT[0]) + line([[7, 32], [20, 36], [33, 31]], SPIRIT[0], 6) + line([[7, 31.4], [20, 35.4], [33, 30.4]], SPIRIT[2], 3) + rect(16, 9, 2, 1, INK) + rect(22, 9, 2, 1, INK));
  // Their stones, each with its lines of a name.
  function nameStone(kind) {
    const shape = ['M 4.5 37 L 4.5 14 Q 5 5.5 17 5.5 Q 29 5.5 29.5 14 L 29.5 37 Z', 'M 5.5 37 L 5.5 9.5 L 28.5 9.5 L 28.5 37 Z', 'M 6.5 37 L 6.5 13 L 17 3.5 L 27.5 13 L 27.5 37 Z'][kind];
    return shaded(shape, STONE[1], [['M 24 0 L 34 0 L 34 40 L 22 40 Z', STONE[0]], ['M 0 0 L 8.6 0 L 8.6 40 L 0 40 Z', STONE[2]]]) + rect(11, 17, 12, 2, INK) + rect(11, 19, 12, 1, STONE[2]) + rect(13, 23, 8, 1, STONE[0]) + rect(12, 26, 10, 1, STONE[0]) +
      shaded('M 2 35.5 L 32 35.5 L 33 39.5 L 1 39.5 Z', STONE[0], [['M 2 35 L 24 35 L 24 36.8 L 2 36.8 Z', STONE[1]]]) + rect(3 + kind * 8, 37, 8, 2, MOSS[1]) + rect(4 + kind * 8, 36, 4, 1, MOSS[2]);
  }
  // Edran seen from behind, sitting in the grass. The bow rests beside him.
  function edranSits(t) {
    const breath = 0.8 * wave(t);
    const nod = Math.round(0.8 * wave(t, 0.2));
    const bow = [[95, 24], [103, 38], [104, 56], [98, 74], [88, 84]];
    return line(bow, INK, 5) + line(bow, BONE[1], 3) + line([bow[0], bow[4]], white, 0.9) +
      shaded(`M 34 ${n(40 - breath)} Q 22 56 16 72 Q 10 80 4 85 L 96 85 Q 86 80 82 70 Q 76 52 64 ${n(40 - breath)} Z`, ASH[1], [['M 54 38 Q 66 60 62 88 L 98 88 L 84 60 Z', ASH[0]], [`M 34 44 Q 24 60 19 74 L 12 82 L 18 82 Q 30 66 39 47 Z`, ASH[2]], ['M 44 52 Q 40 70 32 86 L 38 86 Q 46 70 48 52 Z', ASH[0]], ['M 62 52 Q 70 70 76 85 L 80 85 Q 74 66 66 50 Z', ASH[1]]]) +
      [[[36, 42], [20, 48]], [[39, 43], [26, 58]], [[43, 45], [36, 64]], [[48, 46], [48, 67]], [[53, 45], [61, 64]], [[58, 43], [71, 57]], [[61, 41], [77, 47]]].map(([from, to], i) => plume(from, [to[0], to[1] + 0.6 * wave(t, i / 7)], 3.6)).join('') +
      [[[41, 39], [31, 49]], [[45, 40], [42, 54]], [[51, 40], [54, 54]], [[55, 39], [65, 49]]].map(([from, to]) => plume(from, to, 3)).join('') +
      move(0, nod, hoodBack(47.5, 10, 27, 31));
  }
  // The king's crown, bent and with his wax still on it.
  const crown = (x, y, tilt) => move(x, y, turn(tilt, 0, 0,
    shaded('M -13 0 L -15 -12 L -9 -6 L -6 -15 L -1 -7 L 4 -16 L 7 -6 L 13 -11 L 12 0 Z', GOLD[1], [['M 3 -18 L 16 -18 L 16 2 L 4 2 Z', GOLD[0]], ['M -13 -3 L 12 -3 L 12 -1.4 L -13 -1.4 Z', GOLD[2]]]) +
    shaded('M -11 -4 Q -8 -7 -4 -4 L -4 1 Q -5 4 -6.4 1 L -8 0 L -9 4 Q -10.6 5 -11 2 Z', WAX[1], [['M -11 -4 L -9 -5 L -9.4 2 L -11 2 Z', WAX[2]]])));
  // He lays it on the last stone, whose top is at 116, 47, stays a moment and takes his hands away.
  function edranCrowns(t) {
    const give = step(t, 0.14, 0.46);
    const leave = step(t, 0.62, 0.86);
    const wind = 1.8 * wave(t * 3);
    const bow = 9 * give * (1 - 0.35 * leave);
    const held = mix([101, 64], [109, 47], give);
    const hand = mix([held[0] - 13, held[1] - 1], [84, 72], leave);
    const low = 10 * (1 - give) + 4 * give;
    // The shoulders go down and ahead with the back that bows, and the arms start from there.
    const lean = bow / 360 * TAU;
    const shoulder = (x, y) => [54 + (x - 54) * Math.cos(lean) - (y - 60) * Math.sin(lean), 70 + (x - 54) * Math.sin(lean) + (y - 60) * Math.cos(lean)];
    // He stands close, in front of the edge of the stone, so that he reaches its top.
    const stand = art => move(18, 10, art);
    const arm = (x, y, dx, dy, sag) => {
      const [sx, sy] = shoulder(x, y);
      const from = [sx + 18, sy];
      const to = [hand[0] + dx, hand[1] + low + dy];
      return edranLimb(from, to, sag === undefined ? {} : { elbow: [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2 + sag] });
    };
    const far = arm(...FAR, 10, -1, 3 + 5 * (1 - give) + 5 * leave);
    const near = arm(...NEAR, 0, 0);
    return stand(edranBody(wind, wave(t * 3, 0.3)) + lanternArt(40, 70)) + far.upper + far.fore + 
      crown(held[0], held[1], -8 + 14 * give) +
      near.upper + stand(turn(bow, 54, 60, edranCollar(t * 3) + edranHead())) + near.fore;
  }
  const once = draw => (t, frame, frames) => draw(frame / (frames - 1));
  return {
    drawings: {
      edran_hauls: edranHauls,
      edran_chisels: edranChisels,
      soul_woman: soulWoman,
      soul_child: soulChild,
      soul_elder: soulElder,
      soul_smith: soulSmith,
      name_stone: (t, frame) => nameStone(frame),
      edran_sits: edranSits,
      edran_crowns: once(edranCrowns),
    },
    // edran_sits uses the archer's palette.
    palettes: {
      edran_hauls: [ASH, SOOTY, LEATHER, STRAP, BONE, SKIN, LOCKS, CROW, STONE, HEMP, TIMBER, white],
      edran_chisels: [STEEL, STONE, SOOTY, LEATHER, BONE, SKIN, WOOD, TIMBER, white],
      soul_woman: [SPIRIT, white],
      soul_child: [SPIRIT, white],
      soul_elder: [SPIRIT, white],
      soul_smith: [SPIRIT, white],
      name_stone: [STONE, MOSS],
      edran_crowns: [ASH, SOOTY, LEATHER, STRAP, BONE, SKIN, LOCKS, CROW, AMBER, GOLD, WAX, white],
    },
  };
};

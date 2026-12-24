// Levels 4, 6, 7, 8 and 11: hostile waves that advance from the right toward the archer.
function defineEnemy(type, { w, h, gap, speedStep, top = 24, bottom = 48, phase = index => index * 0.17, ...overrides }) {
  TARGET_TYPES[type] = {
    popDuration: 0.45,
    hostile: true,
    create(index, level) {
      return baseTarget(type, {
        x: WIDTH + index * gap, y: top + Math.random() * (HEIGHT - top - bottom), w, h, phase: phase(index, level),
        speed: level.speed + (index % 3) * speedStep,
      });
    },
    move(target, dt) { target.x -= target.speed * dt; },
    draw(target) { drawTarget(target, this.popDuration); },
    ...overrides,
  };
}

defineEnemy('slime', { w: 40, h: 49, bottom: 73, gap: 100, speedStep: 5 });
defineEnemy('fireball', { w: 50, h: 22, gap: 120, speedStep: 10 });
// Spacing, speed and straight flight measured on the original's level 8.
defineEnemy('whirl', { w: 32, h: 32, gap: 80, speedStep: 0, popDuration: 0.3 });
// Spacing, speed and rhythm measured on the original's level 11. A burning Pyronian destroys arrows.
const PYRONIAN_GAP = 80;
function isBurning(target) {
  return targetFrame(target) >= SPRITES.pyronian.frames / 2;
}
function arrowTouchesPyronian(arrow, target) {
  return arrowTouches(arrow, SILHOUETTES.pyronian[targetFrame(target)], target);
}
defineEnemy('pyronian', {
  w: 32, h: 48, bottom: 72, gap: PYRONIAN_GAP, speedStep: 0, popDuration: 0.25,
  points: 20,
  // Each one enters the screen at the start of its cool half.
  phase(index, level) {
    const cycle = SPRITES.pyronian.frames / SPRITES.pyronian.fps;
    return cycle - index * PYRONIAN_GAP / level.speed % cycle;
  },
  collides: (arrow, target) => !isBurning(target) && arrowTouchesPyronian(arrow, target),
  onArrowMiss(arrow, target) {
    if (isBurning(target) && arrowTouchesPyronian(arrow, target)) arrow.spent = true;
  },
});
defineEnemy('vulture', {
  w: 40, h: 28, gap: 140, speedStep: 5, top: 32, bottom: 60,
  huntsMessenger: true,
  move(target, dt) {
    target.x -= target.speed * dt;
    if (dove && !dove.hit) target.y += Math.max(-25 * dt, Math.min(25 * dt, dove.y - target.y));
  },
});

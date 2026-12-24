// Levels 4, 6, 7 and 8: hostile waves that advance from the right toward the archer.
function defineEnemy(type, { w, h, gap, speedStep, top = 24, bottom = 48, ...overrides }) {
  TARGET_TYPES[type] = {
    popDuration: 0.45,
    hostile: true,
    create(index, level) {
      return baseTarget(type, {
        x: WIDTH + index * gap, y: top + Math.random() * (HEIGHT - top - bottom), w, h, phase: index * 0.17,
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
defineEnemy('vulture', {
  w: 40, h: 28, gap: 140, speedStep: 5, top: 32, bottom: 60,
  huntsMessenger: true,
  move(target, dt) {
    target.x -= target.speed * dt;
    if (dove && !dove.hit) target.y += Math.max(-25 * dt, Math.min(25 * dt, dove.y - target.y));
  },
});

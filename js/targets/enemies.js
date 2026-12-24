// Levels 4, 6 and 7: hostile waves that advance from the right toward the archer.
function defineEnemy(type, { w, h, gap, speedStep, top = 24, bottom = 48, ...overrides }) {
  TARGET_TYPES[type] = {
    popDuration: 0.45,
    hostile: true,
    create(index, level) {
      return baseTarget(type, {
        x: WIDTH + index * gap, y: top + Math.random() * (HEIGHT - top - bottom), w, h,
        speed: level.speed + (index % 3) * speedStep,
      });
    },
    move(target, dt) { target.x -= target.speed * dt; },
    draw(target) { drawSprite(type, target, hitFade(target, this.popDuration)); },
    ...overrides,
  };
}

defineEnemy('slime', { w: 32, h: 24, gap: 100, speedStep: 5 });
defineEnemy('fireball', { w: 40, h: 24, gap: 120, speedStep: 10 });
defineEnemy('vulture', {
  w: 40, h: 28, gap: 140, speedStep: 5, top: 32, bottom: 60,
  huntsMessenger: true,
  move(target, dt) {
    target.x -= target.speed * dt;
    if (dove && !dove.hit) target.y += Math.max(-25 * dt, Math.min(25 * dt, dove.y - target.y));
  },
});

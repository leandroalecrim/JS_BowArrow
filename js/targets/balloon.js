// Levels 1 and 2: rising balloons. Friendly (yellow) ones must be avoided.
TARGET_TYPES.balloon = {
  popDuration: 0.45,
  create(index, level) {
    const w = 25;
    const h = 46;
    const friendly = index >= level.targets;
    // One balloon per column, as in the original, so a yellow one never covers a red one.
    const reds = level.friendlyTargets ? level.targets / level.friendlyTargets : Infinity;
    const column = friendly ? (index - level.targets) * (reds + 1) + reds - 1 : index + Math.floor((index + 1) / reds);
    const baseX = level.firstColumn + column * w;
    return baseTarget('balloon', {
      friendly, x: baseX, baseX, w, h,
      y: level.spawnType === 'line' ? HEIGHT - h : Math.random() * (HEIGHT - h),
      phase: column * 0.7, speed: level.speed,
    });
  },
  move(target, dt) {
    target.y -= (target.speed ?? currLevel.speed) * dt;
    if (target.baseX !== undefined) {
      target.x = target.baseX + Math.sin(target.phase + target.motionTime * currLevel.swayRate) * currLevel.sway;
    }
    if (target.y + target.h <= 0) target.y = HEIGHT;
  },
  sprite: target => (target.friendly ? 'balloon_yellow' : 'balloon_red'),
  draw(target) {
    drawTarget(target, this.popDuration);
  },
};

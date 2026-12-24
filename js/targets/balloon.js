// Levels 1 and 2: rising balloons. Friendly (yellow) ones must be avoided.
TARGET_TYPES.balloon = {
  popDuration: 0.45,
  create(index, level) {
    const w = 25;
    const h = 46;
    const friendly = index >= level.targets;
    // Interleave friendly balloons between the red columns without changing hitboxes.
    const baseX = friendly ? 412 + (index - level.targets) * 75 : WIDTH / 2 + index * 25;
    return baseTarget('balloon', {
      friendly, x: baseX, baseX, w, h,
      y: level.spawnType === 'line' ? HEIGHT - h : Math.random() * (HEIGHT - h),
      phase: index * 0.7, speed: level.speed,
    });
  },
  move(target, dt) {
    target.y -= (target.speed ?? currLevel.speed) * dt;
    if (target.baseX !== undefined) {
      target.x = target.baseX + Math.sin(target.phase + target.motionTime * currLevel.swayRate) * currLevel.sway;
    }
    if (target.y + target.h <= 0) target.y = HEIGHT;
  },
  draw(target) {
    // Dedicated yellow sprites: Safari does not support canvas filters by default.
    const frames = target.friendly ? YELLOW_POP_FRAMES : POP_FRAMES;
    drawSprite(frames[target.hit ? Math.min(5, Math.floor(target.popTime / 0.075)) : 0], target);
  },
};

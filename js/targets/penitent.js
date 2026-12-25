// Level 10: a procession that walks while the bell rings, and the ringer behind it. Silencing him ends the level.
const PENITENT_GAP = 78;
const RINGER = { lives: 3, x: 742, pace: 120 };
// Each rank leaves two lanes free; the free ones change from rank to rank.
const RANKS = [[0, 2, 4], [1, 3, 4], [0, 1, 3], [0, 2, 3], [1, 2, 4]];

TARGET_TYPES.penitent = {
  popDuration: 0.7,
  sound: 'snuff',
  stopsArrow: true,
  hostile: true,
  create(index, level) {
    if (index === 0) return TARGET_TYPES.ringer.create(level);
    const { w, h } = SPRITES.penitent;
    const rank = Math.floor((index - 1) / 3);
    return baseTarget('penitent', { x: 330 + rank * PENITENT_GAP, y: level.lanes[RANKS[rank % RANKS.length][(index - 1) % 3]] - h, w, h, speed: 0, steps: 0, phase: 0 });
  },
  move(target, dt) {
    target.speed = bellRings() ? currLevel.speed : 0;
    target.x -= target.speed * dt;
    if (target.speed) target.steps += dt;
  },
  collides: (arrow, target) => tipTouches(arrow, SILHOUETTES.penitent[penitentFrame(target)], target),
  light: target => (target.hit ? null : { x: target.x + 6, y: target.y + 28, r: 48 }),
  draw(target) {
    if (target.hit) return drawTarget(target, this.popDuration);
    drawShadow(target.x + target.w / 2, target.y + target.h - 1, target.w * 1.1, 0.4);
    drawSprite('penitent', target, penitentFrame(target));
  },
};
// The feet follow the road covered, so they stop with the bell.
function penitentFrame(target) {
  return loopFrame('penitent', target.steps);
}

TARGET_TYPES.ringer = {
  popDuration: 1,
  sound: 'snuff',
  points: 50,
  stopsArrow: true,
  create(level) {
    const { w, h } = SPRITES.ringer;
    return baseTarget('ringer', { x: RINGER.x, y: level.lanes[2] - h, w, h, speed: 0, lane: 2, tolls: 0, lives: RINGER.lives, hurt: 1, phase: 0 });
  },
  move(target, dt) {
    target.hurt += dt;
    if (stage.tolls !== target.tolls) {
      target.tolls = stage.tolls;
      target.lane = (target.lane + 1 + Math.floor(Math.random() * (currLevel.lanes.length - 1))) % currLevel.lanes.length;
    }
    const goal = currLevel.lanes[target.lane] - target.h;
    target.y += Math.max(-RINGER.pace * dt, Math.min(RINGER.pace * dt, goal - target.y));
  },
  collides: (arrow, target) => target.lives <= 1 && tipTouches(arrow, SILHOUETTES.ringer[ringerFrame()], target),
  onArrowMiss(arrow, target) {
    if (target.lives <= 1 || !tipTouches(arrow, SILHOUETTES.ringer[ringerFrame()], target)) return;
    arrow.spent = true;
    target.lives--;
    target.hurt = 0;
    arrowsLeft++;
    playSound('bell');
  },
  // Without the bell nobody walks: the whole procession is free.
  onArrowHit() {
    for (const other of targets) if (!other.hit) Object.assign(other, { hit: true, popTime: 0 });
  },
  light: target => (target.hit ? null : { x: target.x + target.w / 2, y: target.y - 8, r: 86 }),
  draw(target) {
    if (target.hit) return drawTarget(target, this.popDuration);
    drawShadow(target.x + target.w / 2, target.y + target.h - 1, target.w * 1.1, 0.4);
    drawSprite('ringer', target, ringerFrame(), target.hurt < 0.6 && (reducedMotion() || Math.floor(target.hurt * 12) % 2) ? 0.4 : 1);
    // One flame per life.
    for (let i = 0; i < target.lives; i++) drawSprite('crown_flame', { x: target.x + 1 + i * 13, y: target.y - 20 }, loopFrame('crown_flame', target.motionTime + i * 0.3));
  },
  drawFront: drawSoul,
};
// One swing of the bell per toll.
function ringerFrame() {
  return stage.tolls && bellRings() ? onceFrame('ringer', stage.time % BELL.period, BELL.ring) : 0;
}

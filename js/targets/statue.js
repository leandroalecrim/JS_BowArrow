// Level 3: statues of wax that wake one after another. Halfway to the archer each one turns to stone again for a while.
// A melting one splashes those beside it.
const SPLASH_REACH = 84;
const STIR_TIME = 1;
const STONE_TIME = 3;
const SPLASH_TIME = 0.5;

TARGET_TYPES.statue = {
  popDuration: 0.8,
  sound: 'snuff',
  hostile: true,
  create(index, level) {
    const { w, h } = SPRITES.statue;
    const [x, ground] = level.statues[index];
    // A fixed shuffle: neighbors wake at different times.
    return baseTarget('statue', { x, y: ground - h, w, h, speed: 0, awake: false, from: x, rested: false, wakeAt: 1 + (index * 7 % level.targets) * level.wakeEvery, phase: index * 0.3 });
  },
  move(target, dt) {
    if (!target.awake && target.motionTime >= target.wakeAt) target.awake = true;
    target.speed = target.awake && target.motionTime >= target.wakeAt + STIR_TIME ? currLevel.speed : 0;
    target.x -= target.speed * dt;
    if (target.rested || !target.speed || target.x > (target.from + bow.x + bow.w) / 2) return;
    // Halfway: it stands as stone, then stirs and goes on.
    Object.assign(target, { awake: false, rested: true, speed: 0, wakeAt: target.motionTime + STONE_TIME });
    playSound('block');
  },
  sprite: target => (target.awake || target.hit ? 'statue_awake' : 'statue'),
  // One that walks out comes back from the other end of its path.
  onPass(target) { Object.assign(target, { x: WIDTH, from: WIDTH, rested: false }); },
  // Asleep, or stone again on its way, it only stops arrows.
  blocks: (arrow, target) => !target.hit && !target.awake && tipTouches(arrow, SILHOUETTES.statue[0], target),
  collides: (arrow, target) => target.awake && tipTouches(arrow, SILHOUETTES.statue_awake[targetFrame(target)], target),
  onArrowHit(arrow, target) {
    target.source = true;
    for (const other of targets) {
      if (other.hit || Math.abs(other.y - target.y) > 20 || Math.abs(other.x - target.x) > SPLASH_REACH) continue;
      other.awake = true;
      registerTargetHit(other);
    }
  },
  light: target => (target.hit || !target.awake ? null : { x: target.x + target.w / 2, y: target.y + 8, r: 72 }),
  draw(target) {
    drawTarget(target, this.popDuration);
    if (target.source && target.popTime < SPLASH_TIME) {
      const { w, h } = SPRITES.splash;
      drawSprite('splash', { x: target.x + (target.w - w) / 2, y: target.y + target.h - h }, onceFrame('splash', target.popTime, SPLASH_TIME));
    }
  },
  drawFront: drawSoul,
};

// The rising flame and the thrown apples of forest levels.
// Apple speed and the flame's place across the screen were measured on the original's level 9.
const APPLE_SPEED = 125;
// The original's flame takes 9.1 seconds from one appearance to the next, 1.6 of them out of sight.
const FLAME_SPEED = 84;
const FLAME_GAP = 134;

function createFlame() {
  const { w, h } = SPRITES.flame;
  return { x: 414, y: HEIGHT / 2, w, h, motionTime: 0 };
}
function throwApple(tree) {
  const { w, h } = SPRITES.apple;
  apples.push({ x: tree.x - 6, y: tree.y + 36, w, h, motionTime: 0 });
}
function updateForest(dt) {
  if (!flame) return;
  flame.motionTime += dt;
  flame.y -= FLAME_SPEED * dt;
  if (flame.y + flame.h + FLAME_GAP <= 0) flame.y += HEIGHT + flame.h + FLAME_GAP;
  for (const arrow of arrows) {
    // Any part of the arrow catches fire, not only the tip.
    if (!arrow.lit && silhouetteTouches(SILHOUETTES.arrow[0], arrow, flame, SILHOUETTES.flame[loopFrame('flame', flame.motionTime)])) arrow.lit = true;
  }
  for (const apple of apples) {
    apple.x -= APPLE_SPEED * dt;
    apple.motionTime += dt;
    if (state === 'playing' && silhouetteTouches(SILHOUETTES.apple[loopFrame('apple', apple.motionTime)], apple, bow)) {
      apple.spent = true;
      receivePlayerHit();
    }
  }
  apples = apples.filter(apple => !apple.spent && apple.x + apple.w > 0);
}

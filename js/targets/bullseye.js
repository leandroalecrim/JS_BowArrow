// Level 5: one moving target. Only the gold center scores; the outer rings absorb the arrow.
const GOLD_RADIUS = 8;

function arrowTip(box) {
  return { x: box.x + box.w - 2, y: box.y, w: 2, h: box.h };
}
function targetDiskCollision(box, target) {
  // The tilted target occupies the middle 40px of its 80px sprite cell.
  const cx = target.x + target.w / 2;
  const cy = target.y + target.h / 2;
  const rx = target.w / 4;
  const ry = target.h / 2;
  return circleCollision({ x: (box.x - cx) / rx, y: (box.y - cy) / ry, w: box.w / rx, h: box.h / ry }, 0, 0, 1);
}

TARGET_TYPES.bullseye = {
  popDuration: 0.45,
  stopsArrow: true,
  create(index, level) {
    return baseTarget('bullseye', { x: 680, y: 260, w: 80, h: 80, speed: level.speed, direction: -1, missTime: 0 });
  },
  move(target, dt) {
    target.missTime = Math.max(0, target.missTime - dt);
    moveBetweenEdges(target, dt);
  },
  collides(box, target) {
    const tip = arrowTip(box);
    const cx = target.x + target.w / 2;
    const cy = target.y + target.h / 2;
    // Evaluate aim at first contact, otherwise the front rim would block every shot.
    return targetDiskCollision(tip, target) &&
      circleCollision({ x: cx - 1, y: tip.y, w: 2, h: tip.h }, cx, cy, GOLD_RADIUS);
  },
  onArrowMiss(arrow, target) {
    if (!targetDiskCollision(arrowTip(arrow), target)) return;
    arrow.spent = true;
    target.missTime = 0.2;
  },
  draw(target) {
    drawSprite('target', target, hitFade(target, this.popDuration), target.missTime > 0 ? 'brightness(1.4)' : null);
  },
};

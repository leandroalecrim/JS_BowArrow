// Level 5: one moving target. Only the gold center scores; the outer rings absorb the arrow.
// Center and radius of the gold inside the 80px sprite. The tilt shifts it to the left.
const GOLD = { x: 37, y: 40, radius: 8 };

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
// The face is seen from the side: a level arrow crosses the front rim and strikes at the gold's column.
function reachedFace(tip, target) {
  return tip.x + tip.w >= target.x + GOLD.x && targetDiskCollision(tip, target);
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
  collides(arrow, target) {
    const tip = arrowTip(arrow);
    return reachedFace(tip, target) &&
      circleCollision({ ...tip, x: target.x + GOLD.x }, target.x + GOLD.x, target.y + GOLD.y, GOLD.radius);
  },
  onArrowMiss(arrow, target) {
    const tip = arrowTip(arrow);
    if (!reachedFace(tip, target)) return;
    arrow.spent = true;
    target.missTime = 0.2;
  },
  draw(target) {
    // The second frame is lit up, after any hit.
    drawSprite('target', target, target.hit || target.missTime > 0 ? 1 : 0, hitFade(target, this.popDuration));
  },
};

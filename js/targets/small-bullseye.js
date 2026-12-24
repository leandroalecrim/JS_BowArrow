// Level 10: the original's bullseye test, at its real size. The target slides out of the screen at
// both ends, arrows stay stuck in it and each ring has its own points. Only the center ends the level.
// Where the face is inside the sprite.
const FACE = { x: 7, y: 20 };
// The original gives 100, 200, 300 and 2000 points, and 100 for a balloon, which is worth 10 here.
// reach is the distance from the center, in pixels, that still counts as the ring.
const CENTER = { reach: 3, points: 200 };
const RINGS = [{ reach: 7, points: 30 }, { reach: 14, points: 20 }, { reach: 20, points: 10 }];
// From the tail of a stuck arrow to the middle of the face.
const STUCK_LENGTH = 38;
const QUIVER_TIME = 0.4;

// Distance from the arrow's shaft to the center, or null unless the tip is reaching the face.
function shaftOffset(arrow, target) {
  if (arrow.passed || arrow.x + arrow.w < target.x + FACE.x) return null;
  return arrow.y + arrow.h / 2 - (target.y + FACE.y);
}
function stickArrow(arrow, target) {
  arrow.spent = true;
  target.stuck.push(arrow.y - target.y);
  target.quiverTime = 0;
}

TARGET_TYPES.smallBullseye = {
  popDuration: 0.45,
  stopsArrow: true,
  points: CENTER.points,
  create(index, level) {
    const { w, h } = SPRITES.target_small;
    return baseTarget('smallBullseye', { x: 724, y: 390, w, h, speed: level.speed, direction: 1, stuck: [], quiverTime: QUIVER_TIME });
  },
  move(target, dt) {
    target.quiverTime = Math.min(QUIVER_TIME, target.quiverTime + dt);
    moveBetweenEdges(target, dt, -target.h);
  },
  collides(arrow, target) {
    const offset = shaftOffset(arrow, target);
    return offset !== null && Math.abs(offset) <= CENTER.reach;
  },
  onArrowHit: stickArrow,
  onArrowMiss(arrow, target) {
    const offset = shaftOffset(arrow, target);
    if (offset === null) return;
    const ring = RINGS.find(({ reach }) => Math.abs(offset) <= reach);
    // An arrow that went by cannot hit the target from behind.
    if (!ring) { arrow.passed = true; return; }
    score += ring.points;
    stickArrow(arrow, target);
    playSound('hit');
  },
  draw(target) {
    const faceX = target.x + FACE.x;
    ctx.save();
    // The part of the arrows beyond the face is inside the target.
    ctx.beginPath();
    ctx.rect(0, 0, faceX, HEIGHT);
    ctx.clip();
    target.stuck.forEach(y => drawSprite('arrow', { x: faceX - STUCK_LENGTH, y: Math.round(target.y) + Math.round(y) }));
    ctx.restore();
    // Past the end of the animation, this is its last frame: the target at rest.
    drawSprite('target_small', target, onceFrame('target_small', target.hit ? target.popTime : target.quiverTime, QUIVER_TIME));
  },
};

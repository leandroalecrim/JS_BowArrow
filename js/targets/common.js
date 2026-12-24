// Registry of target types. A level picks one through its targetType. Each entry provides:
//   create(index, level)   new target; use baseTarget for the common fields
//   move(target, dt)       movement while it has not been hit
//   draw(target)           rendering, including the hit animation
//   popDuration            seconds the hit animation stays on screen
// and optionally:
//   drawFront(target)      a second drawing, in front of arrows and clouds
//   collides(arrow, target)  arrow collision; the default compares the visible pixels of the arrow's
//                          tip and of the target, using the entry of SILHOUETTES named after the target type
//   sprite(target)         name of the looping sprite; the default is the target type
//   stopsArrow             a hit consumes the arrow instead of letting it fly on
//   points                 score for a hit; the default is 10
//   blocks(arrow, target)  whether something solid around the target stops the arrow, before or after a hit
//   sound                  effect played by a hit; the default is 'hit'
//   onArrowHit(arrow, target)  runs for each arrow that hits
//   onArrowMiss(arrow, target)  runs for each arrow that does not hit
//   hostile                touching the archer costs a feather; leaving the screen counts as dodged
//   huntsMessenger         touching the archer or escaping fails the messenger mission
const TARGET_TYPES = {};

function targetTypeOf(target) {
  return TARGET_TYPES[target.type] ?? TARGET_TYPES.balloon;
}
function baseTarget(type, fields) {
  return { type, motionTime: 0, hit: false, popTime: 0, ...fields };
}
function createTargets(level) {
  const total = level.targets + (level.friendlyTargets ?? 0);
  return Array.from({ length: total }, (_, index) => TARGET_TYPES[level.targetType].create(index, level));
}
function updateTargetMotion(target, dt) {
  target.motionTime = (target.motionTime ?? 0) + dt;
  targetTypeOf(target).move(target, dt);
}
function targetCollision(arrow, target) {
  const collides = targetTypeOf(target).collides;
  if (collides) return collides(arrow, target);
  return tipTouches(arrow, targetRows(target), target);
}
function targetRows(target) {
  const frames = SILHOUETTES[target.type ?? 'balloon'];
  return frames[targetFrame(target) % frames.length];
}
// Only the tip pierces: a target that drifts into the shaft or the feathers is unharmed.
// The tip is a few pixels long so that no thin outline slips by between two steps.
const TIP_LENGTH = 4;
const ARROW_TIP = SILHOUETTES.arrow[0].map(row => row.slice(-TIP_LENGTH));
function tipTouches(arrow, rows, position) {
  // An arrow just shot also hits what already stands between the string and its tip.
  if (arrow.launched) return silhouetteTouches(SILHOUETTES.arrow[0], arrow, position, rows);
  return silhouetteTouches(ARROW_TIP, { x: arrow.x + SPRITES.arrow.w - TIP_LENGTH, y: arrow.y }, position, rows);
}
function targetSprite(target) {
  return targetTypeOf(target).sprite?.(target) ?? target.type;
}
function targetFrame(target) {
  return loopFrame(targetSprite(target), (target.motionTime ?? 0) + (target.phase ?? 0));
}
// Loop the sprite while the target lives, then play its _pop animation once.
function drawTarget(target, popDuration) {
  const name = targetSprite(target);
  if (!target.hit) drawSprite(name, target, targetFrame(target));
  else if (target.popTime < popDuration) drawSprite(name + '_pop', target, onceFrame(name + '_pop', target.popTime, popDuration));
}
function renderTarget(target) {
  targetTypeOf(target).draw(target);
}
// Vertical patrol shared by bubbles and the bullseyes. A negative margin turns beyond the screen.
function moveBetweenEdges(target, dt, margin = 16) {
  const top = margin;
  const bottom = HEIGHT - target.h - margin;
  target.y += target.direction * target.speed * dt;
  // Reflect overshoot instead of teleporting when a target reaches an edge.
  while (target.y < top || target.y > bottom) {
    if (target.y < top) { target.y = 2 * top - target.y; target.direction = 1; }
    else { target.y = 2 * bottom - target.y; target.direction = -1; }
  }
}
function hitFade(target, duration) {
  return target.hit ? Math.max(0, 1 - target.popTime / duration) : 1;
}

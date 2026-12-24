// Registry of target types. A level picks one through its targetType. Each entry provides:
//   create(index, level)   new target; use baseTarget for the common fields
//   move(target, dt)       movement while it has not been hit
//   draw(target)           rendering, including the hit animation
//   popDuration            seconds the hit animation stays on screen
// and optionally:
//   collides(arrow, target)  arrow collision; the default compares the visible pixels of both sprites,
//                          using the entry of SILHOUETTES named after the target type
//   stopsArrow             a hit consumes the arrow instead of letting it fly on
//   onArrowMiss(arrow, target)  runs for each arrow that does not hit
//   hostile                touching the archer costs a feather; leaving the screen counts as dodged
//   huntsMessenger         touching the archer or dove, or escaping, fails the messenger mission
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
  return collides ? collides(arrow, target) : silhouettesTouch('arrow', arrow, target.type ?? 'balloon', target);
}
function renderTarget(target) {
  targetTypeOf(target).draw(target);
}
// Vertical patrol shared by bubbles and the bullseye.
function moveBetweenEdges(target, dt) {
  const top = 16;
  const bottom = HEIGHT - target.h - 16;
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

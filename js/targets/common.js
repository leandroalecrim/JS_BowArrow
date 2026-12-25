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
//   small                  on touch screens, an arrow that passes a few rows away still hits
//   points                 score for a hit; the default is 10
//   blocks(arrow, target)  whether something solid around the target stops the arrow, before or after a hit
//   sound                  effect played by a hit; the default is 'hit'
//   onArrowHit(arrow, target)  runs for each arrow that hits
//   onArrowMiss(arrow, target)  runs for each arrow that does not hit
//   hostile                touching the archer costs a feather; leaving the screen counts as dodged
//   onPass(target)         replaces that dodge, for enemies that come back
const TARGET_TYPES = {};

function targetTypeOf(target) {
  return TARGET_TYPES[target.type];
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
  const frames = SILHOUETTES[targetSprite(target)];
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
// A soft light behind a flame, in rings.
function drawGlow(x, y, strength = 0.09) {
  const flicker = reducedMotion() ? 0 : 0.02 * Math.sin(levelTime * 9 + x);
  drawRings(x, y, strength + flicker);
}
function drawRings(x, y, alpha) {
  const { w, h, frames } = SPRITES.glow;
  const place = { x: x - w / 2, y: y - h / 2 };
  // In the photo look one halo fades out by itself.
  if (photoLook()) return drawSprite('glow', place, 0, Math.min(1, alpha * 5));
  for (let ring = 0; ring < frames; ring++) drawSprite('glow', place, ring, alpha);
}
// A freed soul goes up from where its candle was.
const SOUL_TIME = 2;
function drawSoul(target) {
  if (!target.hit || target.popTime >= SOUL_TIME) return;
  const { popTime } = target;
  drawSprite('soul', { x: target.x + target.w / 2 - 12 + 7 * Math.sin(popTime * 4), y: target.y - 6 - 55 * popTime }, loopFrame('soul', popTime), Math.min(1, popTime * 5) * (1 - popTime / SOUL_TIME));
}

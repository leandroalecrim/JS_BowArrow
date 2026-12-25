// What carries the archer up and down in each level, so nobody floats in front of a scene.
// It follows the bow and is only drawn: it never moves the archer, blocks an arrow or takes a hit.
// The posts and walls that hold the lifts, and the branches that hold the vines, are part of the scenes.
const FLOOR = 90; // from the top of the archer's box to the soles
const HOIST = { x: 54, weightX: 26, wheelX: 40, wheelY: 20, radius: 14 };

const RIDES = {
  grave_hoist: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_coffin' },
  barn_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  throne_lift: { draw: drawLift, floor: 'lift_cloth', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_coffin' },
  pit_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  mill_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  crypt_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  vine: { draw: drawPerch, rope: 'vine', perch: 'perch_vine' },
  raft: { draw: drawRaft },
  trail: { draw: drawSteps, walks: true },
  crows: { draw: drawCrows },
};
function currentRide() {
  return RIDES[(currLevel ?? LEVELS[0]).ride];
}
// Freezes with the level's clock, like the archer.
function rideFrame(name) {
  return loopFrame(name, levelTime);
}
// Hangs from the top of the screen and ends at bottom. Its pieces move with that end, so it is seen being pulled.
function drawRope(name, x, bottom) {
  const { w, h } = SPRITES[name];
  for (let y = Math.min(bottom, HEIGHT + h) - h; y > -h; y -= h) drawSprite(name, { x: x - w / 2, y });
}
// The counterweight goes down as the archer goes up, and the wheel turns with the rope.
function drawLift({ floor, rope, pulley, weight }) {
  const weightY = HEIGHT - bow.h - bow.y + 44;
  const spoke = HOIST.radius * Math.PI / 2;
  const { w, h, frames } = SPRITES[pulley];
  drawRope(rope, HOIST.weightX, weightY + 2);
  drawSprite(weight, { x: HOIST.weightX - SPRITES[weight].w / 2, y: weightY });
  drawRope(rope, HOIST.x, bow.y + FLOOR + 2);
  drawSprite(pulley, { x: HOIST.wheelX - w / 2, y: HOIST.wheelY - 20 }, Math.floor(bow.y / spoke * frames) % frames);
  drawSprite(floor, { x: 2, y: bow.y + FLOOR });
}
function drawPerch({ rope, perch }) {
  drawRope(rope, 47, bow.y + FLOOR + 6);
  drawSprite(perch, { x: 12, y: bow.y + FLOOR }, rideFrame(perch));
}
// On open ground up is away too, and he goes there on his own feet. The steps follow his height: he walks as far as he moves,
// forward or back, and stands when he stops.
const STEPS = { length: 36, fast: 140, most: 7.5, frames: 20 };
// y is where he was, pace how fast he goes, from 0 to 1, stride how far along two steps he is, also from 0 to 1, and frame
// the one of edran_steps to show.
let steps = standing();
function standing() {
  return { y: null, pace: 0, stride: 0, frame: 0 };
}
function updateSteps(dt) {
  const moved = (steps.y ?? bow.y) - bow.y;
  steps.y = bow.y;
  steps.pace += (Math.min(1, Math.abs(moved) / dt / STEPS.fast) - steps.pace) * Math.min(1, dt * 12);
  // Slower means shorter steps. However fast the mouse goes, the legs can still be followed.
  const size = Math.ceil(Math.min(1, steps.pace) * 3 - 0.3);
  const turn = moved / (STEPS.length * Math.max(1, size) / 3);
  steps.stride = (steps.stride + Math.max(-STEPS.most * dt, Math.min(STEPS.most * dt, turn)) + 1) % 1;
  steps.frame = size < 1 ? 0 : 1 + (size - 1) * STEPS.frames + Math.floor(steps.stride * STEPS.frames) % STEPS.frames;
}
function drawSteps() {
  drawShadow(46, bow.y + FLOOR + 3, 66, 0.4);
  drawSprite('edran_steps', { x: 0, y: bow.y + 52 }, steps.frame);
}
// What stands on the ground darkens it: a flat oval, in whole pixels, by its middle.
function drawShadow(x, y, width, alpha) {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = '#0c0f1c';
  for (let row = -4; row <= 4; row++) {
    const half = Math.round(width / 2 * Math.sqrt(1 - (row / 5) ** 2));
    ctx.fillRect(Math.round(x) - half, Math.round(y) + row, half * 2, 1);
  }
  ctx.restore();
}
// On the lake up is away and down is closer: he drifts over the water, and nothing hangs.
function drawRaft() {
  drawSprite('raft', { x: -12, y: bow.y + FLOOR - 12 }, rideFrame('raft'));
}
// A flock that carries him by a net of threads.
function drawCrows() {
  drawSprite('crows', { x: -4, y: bow.y + FLOOR - 26 }, rideFrame('crows'));
}

// What carries the archer up and down in each level, so nobody floats in front of a scene.
// It follows the bow and is only drawn: it never moves the archer, blocks an arrow or takes a hit.
// The posts and walls that hold the lifts, the branches that hold the vines and the pine of level 6 are part of the scenes.
const FLOOR = 90; // from the top of the archer's box to the soles
const HOIST = { x: 54, weightX: 26, wheelX: 40, wheelY: 20, radius: 14 };

const RIDES = {
  grave_hoist: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_coffin' },
  barn_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  tilt_lift: { draw: drawLift, floor: 'lift_cloth', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_stone' },
  throne_lift: { draw: drawLift, floor: 'lift_cloth', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_coffin' },
  pit_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  mill_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  crypt_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  vine: { draw: drawPerch, rope: 'vine', perch: 'perch_vine' },
  raft: { draw: drawRaft },
  pine_stand: { draw: drawPineStand },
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
// A woodcutter's stand that climbs the trunk of the pine. Its hooks follow the height, not the clock: the one that
// bites stays on the same spot of the bark while the log slides on its bar, and the other reaches for the next.
function drawPineStand() {
  const y = Math.round(bow.y);
  const { frames } = SPRITES.pine_stand;
  drawSprite('pine_stand', { x: 2, y: y + FLOOR - 28 }, (frames - y % frames) % frames);
}
// On the lake up is away and down is closer: he drifts over the water, and nothing hangs.
function drawRaft() {
  drawSprite('raft', { x: -12, y: bow.y + FLOOR - 12 }, rideFrame('raft'));
}
// A flock that carries him by a net of threads.
function drawCrows() {
  drawSprite('crows', { x: -4, y: bow.y + FLOOR - 26 }, rideFrame('crows'));
}

// What carries the archer up and down in each level, so nobody floats in front of a scene.
// It follows the bow and is only drawn: it never moves the archer, blocks an arrow or takes a hit.
// The posts and walls that hold the lifts, and the branches that hold the vines, are part of the scenes.
const FLOOR = 90; // from the top of the archer's box to the soles
const HOIST = { x: 54, weightX: 26, wheelX: 40, wheelY: 20, radius: 14 };

const RIDES = {
  grave_hoist: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_coffin' },
  barn_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  tournament_lift: { draw: drawLift, floor: 'lift_cloth', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_stone' },
  mine_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  mill_lift: { draw: drawLift, floor: 'lift_timber', rope: 'rope', pulley: 'pulley_wood', weight: 'weight_sack' },
  dungeon_lift: { draw: drawLift, floor: 'lift_iron', rope: 'chain', pulley: 'pulley_iron', weight: 'weight_iron' },
  vine: { draw: drawPerch, rope: 'vine', perch: 'perch_vine' },
  dry_vine: { draw: drawPerch, rope: 'vine_dry', perch: 'perch_dry' },
  rope: { draw: drawPerch, rope: 'rope', perch: 'perch_rope' },
  airship: { draw: drawAirship, drawFront: drawBasket },
  eagle: { draw: drawEagle },
};
function currentRide() {
  return RIDES[(currLevel ?? LEVELS[0]).ride];
}
// Freezes with the level's clock, like the archer.
function rideFrame(name) {
  return loopFrame(name, currLevel ? currLevel.time - remainingTime : 0);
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
function drawAirship() {
  drawSprite('airship', { x: -4, y: bow.y - 134 }, rideFrame('airship'));
}
function drawBasket() {
  drawSprite('basket', { x: 14, y: bow.y + 69 });
}
function drawEagle() {
  drawSprite('eagle', { x: -8, y: bow.y + FLOOR - 50 }, rideFrame('eagle'));
}

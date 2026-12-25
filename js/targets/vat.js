// Level 9: vats of tallow on iron furnaces. Each opens its hatch when it spits; only then its fire can be put out.
// step sets the furnaces to spit in three volleys, with a pause to shoot between them.
// aim: seconds to see a hatch open, aim and shoot. The hatch also waits for the flight of the arrow, longer to the far furnaces.
const VAT = { period: 9, aim: 3, flight: 4.4, gravity: 77, step: 2.97 };
const HATCH = { top: 26, bottom: 46 };

const vatClock = target => (target.motionTime + target.phase) % VAT.period;
const hatchOpen = target => vatClock(target) < target.open;
function atHatch(arrow, target) {
  const middle = arrow.y + arrow.h / 2 - target.y;
  return middle >= HATCH.top && middle < HATCH.bottom;
}
TARGET_TYPES.vat = {
  // Cold furnaces stay and still stop arrows.
  popDuration: Infinity,
  small: true,
  sound: 'snuff',
  stopsArrow: true,
  create(index, level) {
    const [x, ground] = level.vats[index];
    const { w, h } = SPRITES.vat;
    const phase = (index * VAT.step + 2.6) % VAT.period;
    const open = VAT.aim + (x + 8 - ARROW_START) / ARROW_SPEED;
    return baseTarget('vat', { x, y: ground - h, w, h, speed: 0, phase, open, spits: 0 });
  },
  move(target) {
    const spits = Math.floor((target.motionTime + target.phase) / VAT.period);
    if (spits === target.spits) return;
    target.spits = spits;
    throwGlob(target.x + target.w / 2 - 7, target.y - 8, bow.y + bow.h / 2 + (Math.random() - 0.5) * 200, VAT.flight, VAT.gravity);
    playSound('spit');
  },
  sprite: target => (target.hit || hatchOpen(target) ? 'vat_open' : 'vat'),
  blocks: (arrow, target) => tipTouches(arrow, SILHOUETTES.vat[0], target) && (target.hit || !hatchOpen(target) || !atHatch(arrow, target)),
  collides: (arrow, target) => hatchOpen(target) && atHatch(arrow, target) && tipTouches(arrow, SILHOUETTES.vat[0], target),
  light: target => (target.hit ? null : { x: target.x + 8, y: target.y + 36, r: 80, strength: hatchOpen(target) ? 1 : 0.4 }),
  draw(target) {
    if (target.hit) return drawSprite('vat_open_pop', target, onceFrame('vat_open_pop', target.popTime, SNUFF_TIME));
    if (hatchOpen(target)) drawGlow(target.x + 8, target.y + 36);
    drawTarget(target, SNUFF_TIME);
  },
  drawFront: drawSoul,
};

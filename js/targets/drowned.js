// Level 4: candles that rise from the swamp and sink again.
// An amber one lingers: fully out of the water, its dive runs at half speed, so it is up for 8 seconds instead of 4.8.
const DIVE = { period: 7.5, up: 4.8, slide: 0.8, linger: 0.5 };
const DIVE_DEPTH = 42;

// How far out of the water, from 0 to 1.
function afloat(target) {
  if (target.hit) return Math.max(0, 1 - Math.max(0, target.popTime - SNUFF_TIME) / DIVE.slide);
  const at = target.dive % DIVE.period;
  return Math.max(0, Math.min(1, at / DIVE.slide, (DIVE.up - at) / DIVE.slide));
}
const drownedPlace = target => ({ x: target.x, y: target.water - DIVE_DEPTH * afloat(target) + 3 });
function touchesDrowned(arrow, target, rows) {
  const place = drownedPlace(target);
  // What is under the water is out of reach.
  const seen = rows.slice(0, Math.max(0, Math.round(target.water - place.y)));
  return seen.length > 0 && tipTouches(arrow, seen, place);
}
TARGET_TYPES.drowned = {
  popDuration: Infinity,
  small: true,
  sound: 'snuff',
  create(index, level) {
    const [x, water] = level.pools[index];
    const { w, h } = SPRITES.candle;
    const phase = index * 2.9 % DIVE.period;
    return baseTarget('drowned', { x, y: water - h, w, h, water, speed: 0, order: level.order[index], phase, dive: phase });
  },
  move(target, dt) {
    target.dive += isAmber(target) && afloat(target) === 1 ? dt * DIVE.linger : dt;
    target.y = drownedPlace(target).y;
  },
  sprite: target => (isAmber(target) ? 'candle' : 'candle_cold'),
  collides: (arrow, target) => isAmber(target) && touchesDrowned(arrow, target, SILHOUETTES.candle[loopFrame('candle', target.motionTime)]),
  onArrowMiss(arrow, target) {
    if (isAmber(target) || !touchesDrowned(arrow, target, SILHOUETTES.candle_cold[loopFrame('candle_cold', target.motionTime)])) return;
    arrow.spent = true;
    rekindleLast();
  },
  light: target => (target.hit || !afloat(target) ? null : { x: target.x + 10, y: drownedPlace(target).y + 14, r: isAmber(target) ? 86 : 56, strength: afloat(target), cold: !isAmber(target) }),
  draw(target) {
    const place = drownedPlace(target);
    const shown = afloat(target);
    drawSprite('ripple', { x: target.x - 12, y: target.water - 5 }, loopFrame('ripple', target.motionTime + target.popTime + target.phase));
    if (shown <= 0) return;
    if (!target.hit && targetSprite(target) === 'candle') drawGlow(target.x + 10, place.y + 14);
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, WIDTH, target.water);
    ctx.clip();
    if (target.hit) drawSprite('candle_pop', place, onceFrame('candle_pop', target.popTime, SNUFF_TIME));
    else drawSprite(targetSprite(target), place, loopFrame(targetSprite(target), target.motionTime));
    ctx.restore();
  },
  drawFront: drawSoul,
};

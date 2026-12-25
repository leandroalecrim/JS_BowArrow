// Level 11: souls kept in niches, behind a slab that faces the archer. Only an arrow that glanced off reaches them.
TARGET_TYPES.niche = {
  popDuration: Infinity,
  sound: 'chain',
  stopsArrow: true,
  create(index, level) {
    const [x, y] = level.niches[index];
    const { w, h } = SPRITES.niche;
    return baseTarget('niche', { x, y, w, h, speed: 0, phase: index * 0.37, brother: index === level.brother });
  },
  move() {},
  blocks: (arrow, target) => Boolean(arrow.flight) && nicheStops(arrow.flight, target),
  collides: (arrow, target) => Boolean(arrow.flight?.dy) && inNiche(arrow.flight, target),
  onArrowHit(arrow, target) { if (target.brother) score += 50; },
  light: target => (target.hit ? null : { x: target.x + target.w / 2, y: target.y + target.h / 2, r: target.brother ? 86 : 56, cold: !target.brother }),
  draw(target) {
    drawSprite('niche', target, target.hit ? 1 : 0);
    if (target.brother && !target.hit) drawGlow(target.x + target.w / 2, target.y + target.h / 2);
    if (!target.hit) drawSprite('soul', { x: target.x + 9, y: target.y + 6 }, loopFrame('soul', target.motionTime + target.phase));
  },
  drawFront: drawSoul,
};
function inNiche({ tx, ty }, { x, y, w, h }) {
  return tx >= x && tx < x + w && ty >= y && ty < y + h;
}
function nicheStops(flight, target) {
  return !target.hit && !flight.dy && inNiche(flight, target);
}

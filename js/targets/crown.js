// Level 12: the candles of the king's crown. The last two stand tall behind his head, so an arrow also reaches them
// while he sinks. kingArt (scripts/art/drawings.js) draws their wax 25 pixels lower.
const CROWN = [[0, 22], [17, 11], [34, 4], [51, 0], [68, 4], [85, 4], [102, 2]];
TARGET_TYPES.crown = {
  // They wait there, cold, until he lights them again.
  popDuration: Infinity,
  small: true,
  sound: 'snuff',
  stopsArrow: true,
  points: 30,
  create(index) {
    const { w, h } = SPRITES.crown_flame;
    const target = baseTarget('crown', { x: 0, y: 0, w, h, speed: 0, index, phase: index * 0.23 });
    return target;
  },
  move: followCrown,
  collides: (arrow, target) => tipTouches(arrow, SILHOUETTES.crown_flame[loopFrame('crown_flame', target.motionTime + target.phase)], target),
  light: target => (target.hit ? null : { x: target.x + target.w / 2, y: target.y + 12, r: 86, strength: 0.6 }),
  draw(target) {
    // Out or not, it goes where the head goes.
    followCrown(target);
    if (!target.hit) {
      drawGlow(target.x + target.w / 2, target.y + 12);
      drawSprite('crown_flame', target, loopFrame('crown_flame', target.motionTime + target.phase));
    } else if (target.popTime < SNUFF_TIME) drawSprite('crown_flame_pop', target, onceFrame('crown_flame_pop', target.popTime, SNUFF_TIME));
  },
  drawFront: drawSoul,
};
function followCrown(target) {
  const { x, y } = kingPlace();
  const [dx, dy] = CROWN[target.index];
  target.x = x + 16 + dx;
  target.y = y + dy;
}

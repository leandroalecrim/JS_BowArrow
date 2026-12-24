// Level 12: fairies held in bubbles. Popping one frees the fairy, which flies away over everything.
// Bubbles and clouds share one row of columns, spacing and speeds measured on the original's level 12.
const PRISON_X = 310;
const PRISON_SPACING = 30;
const FAIRY_SPEED = 70;
const PRISON_CLOUDS = 3;

// Those that start downward are the faster ones. Each keeps its speed and turns once out of sight.
function prisonColumn(column, h, level) {
  const down = Math.random() < 1 / 3;
  return {
    x: PRISON_X + column * PRISON_SPACING, y: Math.random() * (HEIGHT - h),
    direction: down ? 1 : -1, speed: down ? level.speed * 4 / 3 : level.speed,
  };
}
function movePrison(target, dt) {
  moveBetweenEdges(target, dt, -SPRITES.cloud.h);
}

TARGET_TYPES.fairy = {
  // Long enough for a fairy freed at the bottom to leave through the top.
  popDuration: (HEIGHT + SPRITES.fairy.h) / FAIRY_SPEED,
  points: 7,
  create(index, level) {
    const { w, h } = SPRITES.bubble;
    return baseTarget('fairy', { ...prisonColumn(PRISON_CLOUDS + index, h, level), w, h, phase: index * 0.23 });
  },
  move: movePrison,
  sprite: () => 'bubble',
  collides: (arrow, target) => arrowTouches(arrow, SILHOUETTES.bubble[targetFrame(target)], target),
  draw(target) { drawTarget(target, 0.35); },
  drawFront(target) {
    const flown = target.hit ? target.popTime * FAIRY_SPEED : 0;
    drawSprite('fairy', { x: target.x + 7 - flown, y: target.y + 2 - flown }, loopFrame('fairy', target.motionTime + target.popTime + target.phase));
  },
};

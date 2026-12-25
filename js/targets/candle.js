// Level 1: candles left burning on the graves. A shot flame frees the soul it held; wax and stone stop arrows.
// The graves and the cold candles stay until the end of the level.
const STONE_HEIGHTS = [30, 42, 54];
const SNUFF_TIME = 0.6;
// How far the head of a blocked arrow sinks in.
const STUCK_DEPTH = 7;

const graveOf = target => ({ x: target.x - 10, y: target.ground - SPRITES.grave.h });

TARGET_TYPES.candle = {
  // Never removed: what is left of it still blocks arrows.
  popDuration: Infinity,
  small: true,
  sound: 'snuff',
  create(index, level) {
    const [x, ground, stone] = level.graves[index];
    const { w, h } = SPRITES.candle;
    return baseTarget('candle', { x: x + 10, y: ground - STONE_HEIGHTS[stone] - h, w, h, speed: 0, ground, stone, phase: index * 0.83 % 2.6, stuck: [] });
  },
  move() {},
  blocks(arrow, target) {
    const wax = SILHOUETTES.wax[SILHOUETTES.wax.length - 1];
    if (!tipTouches(arrow, wax, target) && !tipTouches(arrow, SILHOUETTES.grave[target.stone], graveOf(target))) return false;
    target.stuck.push({ x: arrow.x + STUCK_DEPTH, y: arrow.y });
    return true;
  },
  light: target => (target.hit ? null : { x: target.x + 10, y: target.y + 14, r: 86 }),
  draw(target) {
    if (!target.hit) drawGlow(target.x + 10, target.y + 14);
    target.stuck.forEach(arrow => drawSprite('arrow', arrow));
    drawSprite('grave', graveOf(target), target.stone);
    if (!target.hit) drawSprite('candle', target, targetFrame(target));
    else drawSprite('candle_pop', target, onceFrame('candle_pop', target.popTime, SNUFF_TIME));
  },
  drawFront: drawSoul,
};

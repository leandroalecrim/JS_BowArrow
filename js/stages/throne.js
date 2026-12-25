// Level 12: Oswin, the Tallow King. His crown of candles is the target; he lights them again one by one
// and throws boiling tallow. His wax stops arrows.
const KING = { x: 590, top: 34, reach: 215, pace: 0.4, relight: 7.5, warning: 1.2, attack: 2 };
STAGES.throne = {
  create: () => ({ time: 0, relight: KING.relight, attack: KING.attack }),
  update(dt) {
    stage.time += dt;
    stage.attack -= dt;
    if (stage.attack <= 0) {
      const { x, y } = kingPlace();
      throwGlob(x + 6, y + 128, bow.y + bow.h / 2 + (Math.random() - 0.5) * 160, 2.1);
      // The fewer candles he has, the angrier he gets.
      stage.attack = targets.filter(t => !t.hit).length <= 3 ? KING.attack * 0.7 : KING.attack;
    }
    const out = targets.filter(t => t.hit);
    if (!out.length) { stage.relight = KING.relight; return; }
    stage.relight -= dt;
    if (stage.relight > 0) return;
    stage.relight = KING.relight;
    Object.assign(coldestCandle(), { hit: false, paid: true, motionTime: 0 });
    playSound('rekindle');
  },
  blocks: arrow => tipTouches(arrow, SILHOUETTES.king[kingFrame()], kingPlace()),
  draw() {
    const { x, y } = kingPlace();
    const pool = { x: KING.x + (SPRITES.king.w - SPRITES.king_pool.w) / 2 - 1, y: HEIGHT - SPRITES.king_pool.h };
    drawSprite('king_pool', pool, loopFrame('king_pool', stage.time));
    for (let at = y + SPRITES.king.h; at < HEIGHT; at += SPRITES.king_skirt.h) drawSprite('king_skirt', { x, y: at });
    drawSprite('king', { x, y }, kingFrame());
    drawSprite('king_pool_front', pool, loopFrame('king_pool_front', stage.time));
    const cold = stage.relight < KING.warning && coldestCandle();
    if (!cold) return;
    const { w, h, frames } = SPRITES.glow;
    for (let ring = 0; ring < frames; ring++) drawSprite('glow', { x: cold.x + (cold.w - w) / 2, y: cold.y + 12 - h / 2 }, ring, 0.18 * (1 - stage.relight / KING.warning));
  },
};
// He rises and sinks in his own wax.
function kingPlace() {
  return { x: KING.x, y: KING.top + KING.reach * (0.5 - 0.5 * Math.cos(stage.time * KING.pace + 1.2)) };
}
function kingFrame() {
  return loopFrame('king', stage.time);
}
function coldestCandle() {
  return targets.filter(t => t.hit).reduce((best, t) => (!best || t.popTime > best.popTime ? t : best), null);
}

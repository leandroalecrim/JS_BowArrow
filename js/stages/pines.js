// Level 6: the dark hides the wolves. The lantern flares now and then and shows them for a moment.
const LANTERN = { period: 3.4, flare: 0.9 };
STAGES.pines = {
  create: () => ({ time: 0 }),
  update(dt) { stage.time += dt; },
  drawBack() {
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - lanternLight());
    ctx.fillStyle = '#0c0f1c';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
    const { w, h, frames } = SPRITES.glow;
    for (let ring = 0; ring < frames; ring++) drawSprite('glow', { x: bow.x + 42 - w / 2, y: bow.y + 72 - h / 2 }, ring, 0.05 + 0.15 * lanternLight());
  },
};
// From 0, dark, to 1, the whole forest lit.
function lanternLight() {
  const at = stage.time % LANTERN.period;
  if (at > LANTERN.flare) return 0;
  // It swells and fades instead of flashing.
  if (reducedMotion()) return Math.min(1, at * 2.5, (LANTERN.flare - at) * 2.5);
  return Math.min(1, at * 10, (LANTERN.flare - at) * 4);
}

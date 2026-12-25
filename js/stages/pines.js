// Level 6: the dark hides the wolves. The lantern flares now and then and shows them for a moment.
const LANTERN = { period: 3.4, flare: 0.9 };
STAGES.pines = {
  // y is where the archer was, pace how fast he goes, from 0 to 1, stride how far along two steps he is, also from 0 to 1.
  create: () => ({ time: 0, y: null, pace: 0, stride: 0, step: 0 }),
  update(dt) {
    stage.time += dt;
    walk(dt);
  },
  drawBack() {
    ctx.save();
    ctx.globalAlpha = 0.5 * (1 - lanternLight());
    ctx.fillStyle = '#0c0f1c';
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
    const { w, h, frames } = SPRITES.glow;
    for (let ring = 0; ring < frames; ring++) drawSprite('glow', { x: bow.x + 42 - w / 2, y: bow.y + 72 - h / 2 }, ring, 0.14 + 0.06 * lanternLight());
  },
};
// The steps follow the height of the archer: he walks as far as he moves, forward or back, and stands when he stops.
const STEPS = { length: 36, fast: 140, most: 7.5, frames: 20 };
function walk(dt) {
  const moved = (stage.y ?? bow.y) - bow.y;
  stage.y = bow.y;
  stage.pace += (Math.min(1, Math.abs(moved) / dt / STEPS.fast) - stage.pace) * Math.min(1, dt * 12);
  // Slower means shorter steps. However fast the mouse goes, the legs can still be followed.
  const size = Math.ceil(Math.min(1, stage.pace) * 3 - 0.3);
  const turn = moved / (STEPS.length * Math.max(1, size) / 3);
  stage.stride = (stage.stride + Math.max(-STEPS.most * dt, Math.min(STEPS.most * dt, turn)) + 1) % 1;
  stage.step = size < 1 ? 0 : 1 + (size - 1) * STEPS.frames + Math.floor(stage.stride * STEPS.frames) % STEPS.frames;
}
// From 0, dark, to 1, the whole forest lit.
function lanternLight() {
  const at = stage.time % LANTERN.period;
  if (at > LANTERN.flare) return 0;
  // It swells and fades instead of flashing.
  if (reducedMotion()) return Math.min(1, at * 2.5, (LANTERN.flare - at) * 2.5);
  return Math.min(1, at * 10, (LANTERN.flare - at) * 4);
}

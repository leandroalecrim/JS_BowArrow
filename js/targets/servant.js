// Level 2: wax servants show up at the windows, among the people of the village.
const WINDOW = { w: 32, h: 40 };
const VISIT = { stay: 5.2, rise: 0.4, away: 1.2 };
const VISITORS = { servant: 4, villager: 3 };

// How much of the figure is above the sill, from 0 to 1.
function visitShown({ shown, hit }) {
  return hit ? 1 : Math.max(0, Math.min(1, shown / VISIT.rise, (VISIT.stay - shown) / VISIT.rise));
}
function visitWindow(target) {
  const atWindow = targets.filter(t => t.window);
  if (atWindow.filter(t => t.friendly === target.friendly && !t.hit).length >= (target.friendly ? VISITORS.villager : VISITORS.servant)) return;
  const free = currLevel.windows.filter(place => !atWindow.some(t => t.window === place));
  if (!free.length) return;
  target.window = free[Math.floor(Math.random() * free.length)];
  target.x = target.window[0] + 2;
  target.shown = 0;
}
TARGET_TYPES.servant = {
  popDuration: 0.7,
  sound: 'snuff',
  create(index, level) {
    const { w, h } = SPRITES.servant;
    return baseTarget('servant', { friendly: index >= level.targets, x: -w, y: 0, w, h, speed: 0, window: null, shown: 0, wait: Math.random(), phase: index * 0.31 });
  },
  move(target, dt) {
    if (!target.window) {
      target.wait -= dt;
      if (target.wait <= 0) visitWindow(target);
      if (!target.window) return;
    }
    target.shown += dt;
    target.y = target.window[1] + WINDOW.h - target.h * visitShown(target);
    if (target.shown < VISIT.stay) return;
    target.window = null;
    target.wait = VISIT.away * (1 + Math.random());
  },
  sprite: target => (target.friendly ? 'villager' : 'servant'),
  collides: (arrow, target) => target.window !== null && visitShown(target) > 0.6 &&
    tipTouches(arrow, SILHOUETTES[targetSprite(target)][targetFrame(target)], target),
  light: target => (target.hit || !target.window || target.friendly ? null : { x: target.x + target.w / 2, y: target.y + 8, r: 64, strength: visitShown(target) }),
  draw(target) {
    if (!target.window) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(target.window[0], target.window[1], WINDOW.w, WINDOW.h);
    ctx.clip();
    drawTarget(target, this.popDuration);
    ctx.restore();
  },
  drawFront(target) { if (!target.friendly) drawSoul(target); },
};

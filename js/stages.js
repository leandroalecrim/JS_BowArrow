// What a level has besides targets. A level names an entry of STAGES (js/stages/) in its stage field.
// Each entry may provide:
//   create(level)      the stage's own state, kept in the global `stage`
//   update(dt)         runs after the arrows moved
//   blocks(arrow)      whether something of the stage stops the arrow
//   moveArrow(arrow, dt)  replaces the straight flight of arrows
//   drawBack()         between the background and the archer
//   draw()             behind the targets
//   drawFront()        over everything
const STAGES = {};
function currentStage() {
  return STAGES[currLevel?.stage] ?? {};
}

// Boiling tallow in the air: it falls in an arc, burns the archer and cannot be shot.
const GLOB_GRAVITY = 220;
function throwGlob(x, y, targetY, flight) {
  const goal = bow.x + 30;
  globs.push({ x, y, w: SPRITES.glob.w, h: SPRITES.glob.h, vx: (goal - x) / flight, vy: (targetY - y) / flight - GLOB_GRAVITY * flight / 2, motionTime: 0 });
}
function updateGlobs(dt) {
  for (const glob of globs) {
    glob.motionTime += dt;
    glob.x += glob.vx * dt;
    glob.y += glob.vy * dt + GLOB_GRAVITY * dt * dt / 2;
    glob.vy += GLOB_GRAVITY * dt;
    if (state === 'playing' && silhouetteTouches(SILHOUETTES.glob[loopFrame('glob', glob.motionTime)], glob, bow)) {
      glob.spent = true;
      receivePlayerHit();
    }
  }
  globs = globs.filter(glob => !glob.spent && glob.x + glob.w > 0 && glob.y < HEIGHT);
}

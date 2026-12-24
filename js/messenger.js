// The white dove of messenger levels: as in the original, it crosses the sky ahead of the vultures,
// climbing from the right edge until it leaves through the top. It must not be hit.
// Its path was measured on the original's level 7, scaled to this screen.
const DOVE_SPEED = { x: 115, y: 86 };

function createDove() {
  return { x: WIDTH, y: 420, w: 28, h: 26, hit: false, motionTime: 0 };
}
function failMessenger(reason) {
  dove.hit = true;
  loseGame(reason);
}
function updateMessenger(dt) {
  if (!dove || dove.hit) return;
  if (!messageDelivered) {
    dove.motionTime += dt;
    dove.x -= DOVE_SPEED.x * dt;
    dove.y -= DOVE_SPEED.y * dt;
    if (dove.y + dove.h <= 0) messageDelivered = true;
  }
  const rows = SILHOUETTES.dove[loopFrame('dove', dove.motionTime)];
  if (arrows.some(a => !a.spent && tipTouches(a, rows, dove))) failMessenger('Your arrow hit the messenger dove.');
  else if (targets.some(t => !t.hit && targetTypeOf(t).huntsMessenger && t.x + t.w < 0)) failMessenger('A vulture escaped. The message is unsafe.');
}

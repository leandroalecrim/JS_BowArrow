// The white dove of messenger levels: it leaves once the skies are clear and must not be hit.
function createDove() {
  return { x: 150, y: 280, w: 28, h: 26, hit: false, motionTime: 0 };
}
function failMessenger(reason) {
  dove.hit = true;
  loseGame(reason);
}
function updateMessenger(dt) {
  if (!dove || dove.hit) return;
  dove.motionTime += dt;
  // Send the messenger onward only after the skies are clear.
  if (targets.every(t => t.hit)) {
    dove.x += 100 * dt;
    if (dove.x > WIDTH) messageDelivered = true;
  }
  const hunters = targets.filter(t => !t.hit && targetTypeOf(t).huntsMessenger);
  const rows = SILHOUETTES.dove[loopFrame('dove', dove.motionTime)];
  if (arrows.some(a => !a.spent && tipTouches(a, rows, dove))) failMessenger('Your arrow hit the messenger dove.');
  else if (hunters.some(t => silhouetteTouches(targetRows(t), t, dove, rows))) failMessenger('A vulture caught the messenger dove.');
  else if (hunters.some(t => t.x + t.w < 0)) failMessenger('A vulture escaped. The message is unsafe.');
}

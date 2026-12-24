// The white dove of messenger levels: it leaves once the skies are clear and must not be hit.
function createDove() {
  return { x: 100, y: 280, w: 32, h: 24, hit: false, motionTime: 0 };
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
  if (arrows.some(a => !a.spent && arrowTouches(a, SILHOUETTES.dove[loopFrame('dove', dove.motionTime)], dove))) failMessenger('Your arrow hit the messenger dove.');
  else if (hunters.some(t => collision(t, dove))) failMessenger('A vulture caught the messenger dove.');
  else if (hunters.some(t => t.x + t.w < 0)) failMessenger('A vulture escaped. The message is unsafe.');
}

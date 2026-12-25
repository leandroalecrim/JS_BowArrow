// Level 4: the candles must be put out in the order they were lit. Only the two oldest burn amber.
STAGES.swamp = {
  create: () => ({}),
};
const AMBER_FLAMES = 2;
function isAmber(target) {
  return !target.hit && targets.filter(t => !t.hit && t.order < target.order).length < AMBER_FLAMES;
}
// A flame shot before its turn stays lit, and the last one put out burns again.
function rekindleLast() {
  const last = targets.filter(t => t.hit).reduce((best, t) => (!best || t.popTime < best.popTime ? t : best), null);
  if (!last) return;
  Object.assign(last, { hit: false, paid: true, motionTime: 0, dive: last.phase });
  playSound('rekindle');
}

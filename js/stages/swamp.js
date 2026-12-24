// Level 4: the candles must be put out in the order they were lit. Only the oldest one burns amber.
STAGES.swamp = {
  create: () => ({}),
};
function oldestFlame() {
  return targets.filter(t => !t.hit).reduce((first, t) => (!first || t.order < first.order ? t : first), null);
}
// A flame shot before its turn stays lit, and the last one put out burns again.
function rekindleLast() {
  const last = targets.filter(t => t.hit).reduce((best, t) => (!best || t.order > best.order ? t : best), null);
  if (!last) return;
  Object.assign(last, { hit: false, paid: true, motionTime: 0 });
  playSound('rekindle');
}

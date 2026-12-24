// Level 10: the procession only walks while the bell rings.
const BELL = { period: 3, ring: 1.1, first: 1.2 };
STAGES.bell = {
  create: () => ({ time: BELL.period - BELL.first, tolls: 0 }),
  update(dt) {
    const before = Math.floor(stage.time / BELL.period);
    stage.time += dt;
    if (Math.floor(stage.time / BELL.period) === before) return;
    stage.tolls++;
    if (targets.some(t => t.type === 'ringer' && !t.hit)) playSound('bell');
  },
};
function bellRings() {
  return stage.tolls > 0 && stage.time % BELL.period < BELL.ring;
}

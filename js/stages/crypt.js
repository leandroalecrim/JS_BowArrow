// Level 11: arrows glance off the wedges of the crypt and bounce on its walls until they are spent.
const CRYPT = { left: 112, right: 788, top: 12, bottom: 588, bounces: 4 };
const TURNED_SPEED = ARROW_SPEED * Math.SQRT1_2;

// One step of a flight. An arrow is a point, its tip, with a direction; dy is 0 until a wedge turns it.
function cryptStep(flight, dt) {
  const { left, right, top, bottom, bounces } = CRYPT;
  const speed = flight.dy ? TURNED_SPEED : ARROW_SPEED;
  flight.tx += flight.dx * speed * dt;
  flight.ty += flight.dy * speed * dt;
  if (!flight.dy && flight.dx > 0) {
    const wedge = currLevel.wedges.find(([x, y]) => flight.tx >= x + 10 && flight.tx < x + 20 && flight.ty >= y && flight.ty < y + SPRITES.wedge.h);
    if (wedge) { flight.dy = wedge[2]; flight.bounces++; return true; }
  }
  if (flight.tx > right && flight.dx > 0) flight.dx = -1;
  else if (flight.ty < top && flight.dy < 0) flight.dy = 1;
  else if (flight.ty > bottom && flight.dy > 0) flight.dy = -1;
  else {
    if (flight.tx < left && flight.dx < 0) flight.over = true;
    return false;
  }
  flight.bounces++;
  if (flight.bounces > bounces) flight.over = true;
  return true;
}
const cryptFlight = y => ({ tx: bow.x + 56 + SPRITES.arrow.w, ty: y, dx: 1, dy: 0, bounces: 0 });
// Where an arrow shot from here would go, up to the first turns: enough to aim, not to solve the shot.
function cryptPath(turns = 2) {
  const flight = cryptFlight(bow.y + bow.h / 2 + 0.5);
  const points = [];
  for (let i = 0; i < 2000 && !flight.over && flight.bounces <= turns; i++) {
    cryptStep(flight, STEP);
    const { tx, ty } = flight;
    if (targets.some(t => t.type === 'niche' && nicheStops(flight, t))) break;
    points.push({ x: tx, y: ty });
  }
  return points;
}
STAGES.crypt = {
  create: () => ({}),
  moveArrow(arrow, dt) {
    arrow.flight ??= { ...cryptFlight(arrow.y + 2.5), tx: arrow.x + arrow.w };
    if (cryptStep(arrow.flight, dt)) playSound('ricochet');
    if (arrow.flight.over) arrow.spent = true;
    // The box still follows the tip, for what only needs to know about where the arrow is.
    arrow.x = arrow.flight.tx - arrow.w;
    arrow.y = arrow.flight.ty - arrow.h / 2;
  },
  draw() {
    currLevel.wedges.forEach(([x, y, dy]) => drawSprite('wedge', { x, y }, dy > 0 ? 1 : 0));
    if (bow.empty) return;
    cryptPath().forEach(({ x, y }, i, all) => { if (i % 14 === 0) drawSprite('mote', { x: x - 1, y: y - 1 }, 0, 0.75 * (1 - i / all.length)); });
  },
};

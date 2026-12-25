// Level 5: columns of bones that the mill drags up and down between the archer and the chained souls.
// It works in heaves: it turns, each column its own way, and rests with an opening of every column at the same
// height, a clear way through the three. An arrow takes 1.3 seconds from the first column to the last.
const MILL_REST = 5;
const MILL_TURN = 2.2;
const MILL_DRIFT = 10; // Pixels per second, all the columns together, while it rests.
STAGES.mill = {
  create: level => ({ time: 0, columns: level.mill.map(([x, direction, opening]) => ({ x, direction, opening, spacing: SPRITES.bone.h + opening })) }),
  update(dt) { stage.time += dt; },
  blocks: arrow => millBones().some(bone => tipTouches(arrow, SILHOUETTES.bone[0], bone)),
  draw() {
    for (const { x } of stage.columns) drawRope('chain', x + SPRITES.bone.w / 2, HEIGHT + 24);
    // All the chains first: the lower ones pass behind the souls above.
    for (const t of targets) if (!t.hit) drawRope('chain', t.x + t.w / 2, t.y + 3);
    millBones().forEach(bone => drawSprite('bone', bone));
  },
};
// The height of the middle of an opening of the column.
function millOpening({ direction, spacing }) {
  const { openings } = currLevel;
  const heave = Math.floor(stage.time / (MILL_REST + MILL_TURN));
  const time = stage.time - heave * (MILL_REST + MILL_TURN);
  const from = openings[heave % openings.length] + MILL_DRIFT * Math.min(time, MILL_REST);
  if (time <= MILL_REST) return from;
  const to = openings[(heave + 1) % openings.length];
  // Any opening may end there: the first one that comes the way the column goes, after a visible move.
  let distance = ((to - from) * direction % spacing + spacing) % spacing;
  if (distance < spacing / 3) distance += spacing;
  const turn = (time - MILL_REST) / MILL_TURN;
  return from + direction * distance * turn * turn * (3 - 2 * turn);
}
function millBones() {
  return stage.columns.flatMap(column => {
    const { x, opening, spacing } = column;
    const first = (millOpening(column) + opening / 2) % spacing;
    return Array.from({ length: Math.ceil(HEIGHT / spacing) + 2 }, (_, i) => ({ x, y: first + (i - 1) * spacing }));
  });
}

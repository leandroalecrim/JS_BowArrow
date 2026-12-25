// Level 5: columns of bones that the mill drags up and down between the archer and the chained souls.
STAGES.mill = {
  create: level => ({ columns: level.mill.map(([x, speed, opening], i) => ({ x, speed, spacing: SPRITES.bone.h + opening, offset: i * 55 })) }),
  update(dt) {
    for (const column of stage.columns) column.offset = (column.offset + column.speed * dt + column.spacing) % column.spacing;
  },
  blocks: arrow => millBones().some(bone => tipTouches(arrow, SILHOUETTES.bone[0], bone)),
  draw() {
    for (const { x } of stage.columns) drawRope('chain', x + SPRITES.bone.w / 2, HEIGHT + 24);
    // All the chains first: the lower ones pass behind the souls above.
    for (const t of targets) if (!t.hit) drawRope('chain', t.x + t.w / 2, t.y + 3);
    millBones().forEach(bone => drawSprite('bone', bone));
  },
};
function millBones() {
  return stage.columns.flatMap(({ x, spacing, offset }) => Array.from({ length: Math.ceil(HEIGHT / spacing) + 1 }, (_, i) => ({ x, y: offset + (i - 1) * spacing })));
}

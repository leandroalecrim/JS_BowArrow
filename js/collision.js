// Geometry helpers. Positions are canvas pixels, rounded as in drawing, so a hit matches the screen.
// True when solid pixels of a sprite overlap a box { x, y, w, h } where the player can see them.
// rows is a single frame of SILHOUETTES. With boxRows, only the solid pixels of the box count.
function silhouetteTouches(rows, a, box, boxRows = null) {
  const [ax, ay, bx, by] = [a.x, a.y, box.x, box.y].map(Math.round);
  const left = Math.max(0, ax, bx);
  const right = Math.min(WIDTH, ax + rows[0].length, bx + (boxRows ? boxRows[0].length : box.w));
  const top = Math.max(0, ay, by);
  const bottom = Math.min(HEIGHT, ay + rows.length, by + (boxRows ? boxRows.length : box.h));
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      if (rows[y - ay][x - ax] === '#' && (!boxRows || boxRows[y - by][x - bx] === '#')) return true;
    }
  }
  return false;
}

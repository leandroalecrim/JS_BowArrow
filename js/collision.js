// Geometry helpers. Boxes are { x, y, w, h } in canvas pixels.
function collision(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
// True when solid pixels of two sprites overlap where the player can see them.
// Positions are rounded exactly as drawSprite does, so a hit is what the screen shows.
function silhouettesTouch(nameA, a, nameB, b) {
  const [rowsA, rowsB] = [SILHOUETTES[nameA], SILHOUETTES[nameB]];
  const [ax, ay, bx, by] = [a.x, a.y, b.x, b.y].map(Math.round);
  const left = Math.max(0, ax, bx);
  const right = Math.min(WIDTH, ax + rowsA[0].length, bx + rowsB[0].length);
  const top = Math.max(0, ay, by);
  const bottom = Math.min(HEIGHT, ay + rowsA.length, by + rowsB.length);
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      if (rowsA[y - ay][x - ax] === '#' && rowsB[y - by][x - bx] === '#') return true;
    }
  }
  return false;
}
function circleCollision(box, cx, cy, radius) {
  const nearestX = Math.max(box.x, Math.min(cx, box.x + box.w));
  const nearestY = Math.max(box.y, Math.min(cy, box.y + box.h));
  return (nearestX - cx) ** 2 + (nearestY - cy) ** 2 <= radius ** 2;
}

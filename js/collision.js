// Geometry helpers. Boxes are { x, y, w, h } in canvas pixels.
function collision(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}
function arrowHitbox(a) {
  // Match the actual 32x5 sprite; no invisible vertical offset.
  return { x: a.x, y: a.y, w: a.w, h: a.h };
}
function circleCollision(box, cx, cy, radius) {
  const nearestX = Math.max(box.x, Math.min(cx, box.x + box.w));
  const nearestY = Math.max(box.y, Math.min(cy, box.y + box.h));
  return (nearestX - cx) ** 2 + (nearestY - cy) ** 2 <= radius ** 2;
}

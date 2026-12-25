// Which frame of a sprite to show. Drawing and collision share it, so a hit matches the screen.
// Whether the device asks for less motion. Then nothing blinks, trembles or slides without need.
function reducedMotion() {
  return Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
}
// Where a frame is in the picture of its sprite.
function framePlace(name, frame) {
  const { w, h, frames } = SPRITES[name];
  const columns = Math.min(frames, Math.floor(SHEET_WIDTH / w));
  return { x: frame % columns * w, y: Math.floor(frame / columns) * h };
}
function loopFrame(name, time) {
  const { frames, fps } = SPRITES[name];
  return Math.floor(time * fps + 1e-9) % frames;
}
function onceFrame(name, time, duration) {
  const { frames } = SPRITES[name];
  return Math.min(frames - 1, Math.floor(time / duration * frames + 1e-9));
}

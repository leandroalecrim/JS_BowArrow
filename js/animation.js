// Which frame of a sprite to show. Drawing and collision share it, so a hit matches the screen.
function loopFrame(name, time) {
  const { frames, fps } = SPRITES[name];
  return Math.floor(time * fps + 1e-9) % frames;
}
function onceFrame(name, time, duration) {
  const { frames } = SPRITES[name];
  return Math.min(frames - 1, Math.floor(time / duration * frames + 1e-9));
}

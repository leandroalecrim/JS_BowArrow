// Entry point: animation loop and startup. Must be the last script on the page.
function loop(timestamp) {
  if (previousTimestamp !== null) {
    // Only the levels slow down, not the scenes and the menus.
    accumulator += Math.min(0.25, Math.max(0, (timestamp - previousTimestamp) / 1000)) * (state === 'playing' ? gameSpeed : 1);
    while (accumulator + 1e-9 >= STEP) {
      accumulator = Math.max(0, accumulator - STEP);
      update(STEP);
    }
  }
  previousTimestamp = timestamp;
  render();
  window.requestAnimationFrame(loop);
}

adaptToMissingFullscreen();
updateLanguage();
loadBackgrounds();
loadShotPictures();
loadGameOverPicture();
preloadSprites().then(() => setState('idle')).catch(() => setState('error'));
window.requestAnimationFrame(loop);

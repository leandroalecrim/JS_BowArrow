// Entry point: animation loop and startup. Must be the last script on the page.
function loop(timestamp) {
  if (previousTimestamp !== null) {
    accumulator += Math.min(0.25, Math.max(0, (timestamp - previousTimestamp) / 1000));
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
updateFullscreen();
updateHandPreference();
updateSensitivity();
updateInfo();
loadBackgrounds();
loadShotPictures();
preloadSprites().then(() => setState('idle')).catch(() => setState('error'));
window.requestAnimationFrame(loop);

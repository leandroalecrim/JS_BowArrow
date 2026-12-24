// Canvas drawing. Reads the game state, never changes it.
const ctx = cnv.getContext('2d');
const MAX_CANVAS_SCALE = 4;
const images = new Map();

// Whole scales keep every sprite pixel the same size; the browser then fits the canvas to the page.
// Everything else keeps using 800x600 coordinates.
function fitCanvas() {
  const wanted = (cnv.clientWidth || WIDTH) * (window.devicePixelRatio || 1) / WIDTH;
  const scale = Math.max(1, Math.min(MAX_CANVAS_SCALE, Math.ceil(wanted - 0.01)));
  if (cnv.width !== WIDTH * scale) {
    cnv.width = WIDTH * scale;
    cnv.height = HEIGHT * scale;
  }
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  ctx.imageSmoothingEnabled = false;
}

function preloadSprites() {
  return Promise.all(Object.keys(SPRITES).map(name => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { images.set(name, img); resolve(); };
    img.onerror = () => reject(new Error('Unable to load ' + name));
    img.src = 'images/' + name + '.png';
  })));
}
function drawSprite(name, { x, y }, frame = 0, alpha = 1) {
  const img = images.get(name);
  if (!img) return;
  const { w, h } = SPRITES[name];
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, frame * w, 0, w, h, Math.round(x), Math.round(y), w, h);
  ctx.restore();
}
function drawArcher() {
  const alpha = protectionTime > 0 ? 0.45 + 0.55 * (Math.floor(protectionTime * 12) % 2) : 1;
  const { name, frame } = archerFrame();
  drawSprite(name, bow, frame, alpha);
}
// Reloading draws the string and holds the last frame; a shot releases it, then the archer waits.
function archerFrame() {
  const time = bow.animationTime ?? BOW_ANIMATION_TIME;
  if (!bow.empty) return { name: 'archer_draw', frame: onceFrame('archer_draw', time, BOW_ANIMATION_TIME) };
  if (time < BOW_ANIMATION_TIME) return { name: 'archer_release', frame: onceFrame('archer_release', time, BOW_ANIMATION_TIME) };
  return { name: 'archer_empty', frame: loopFrame('archer_empty', currLevel.time - remainingTime) };
}
function overlayMessage() {
  if (state === 'countdown') return 'Ready: ' + Math.max(1, Math.ceil(resumeCountdown));
  if (state === 'transition') return 'Level ' + currLevel?.id + ' complete!';
  return {
    loading: 'Loading...', error: 'Unable to load sprites', idle: 'Press Start',
    paused: 'Paused', lost: 'Game Over', won: 'You win!',
  }[state];
}
function drawOverlay() {
  const message = overlayMessage();
  if (!message) return;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.5)';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = 'white';
  ctx.font = '50px Arial';
  ctx.textAlign = 'center';
  ctx.fillText(message, WIDTH / 2, HEIGHT / 2);
  if (state !== 'lost') return;
  ctx.font = '22px Arial';
  ctx.fillText(defeatReason, WIDTH / 2, HEIGHT / 2 + 45, WIDTH - 48);
  ctx.font = '18px Arial';
  ctx.fillText(checkpoint ? 'Continue retries your saved level.' : 'Restart begins a new game.', WIDTH / 2, HEIGHT / 2 + 78, WIDTH - 48);
}
function render() {
  fitCanvas();
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = currLevel?.background ?? DEFAULT_BACKGROUND;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawArcher();
  targets.forEach(renderTarget);
  // In front of the targets, so the tip is visible where it strikes.
  arrows.forEach(a => drawSprite('arrow', a));
  if (dove && !dove.hit) drawSprite('dove', dove, loopFrame('dove', dove.motionTime));
  drawOverlay();
}

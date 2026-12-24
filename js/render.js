// Canvas drawing. Reads the game state, never changes it.
const ctx = cnv.getContext('2d');
cnv.width = WIDTH;
cnv.height = HEIGHT;
// Pixel art: never blend neighboring pixels.
ctx.imageSmoothingEnabled = false;
const images = new Map();

function preloadSprites() {
  return Promise.all(SPRITE_NAMES.map(name => new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => { images.set(name, img); resolve(); };
    img.onerror = () => reject(new Error('Unable to load ' + name));
    img.src = 'images/' + name + '.png';
  })));
}
function drawSprite(name, box, alpha = 1, filter = null) {
  const img = images.get(name);
  if (!img) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  if (filter) ctx.filter = filter;
  // Whole coordinates keep every sprite pixel on one canvas pixel while it moves.
  ctx.drawImage(img, Math.round(box.x), Math.round(box.y), box.w, box.h);
  ctx.restore();
}
function drawArcher() {
  const alpha = protectionTime > 0 ? 0.45 + 0.55 * (Math.floor(protectionTime * 12) % 2) : 1;
  drawSprite('archer', bow, alpha);
  drawSprite(bowFrame(), bow, alpha);
}
function bowFrame() {
  if (bow.empty) return BOW_EMPTY_FRAME;
  const last = BOW_DRAW_FRAMES.length - 1;
  if (bow.animationTime === null) return BOW_DRAW_FRAMES[last];
  return BOW_DRAW_FRAMES[Math.min(last, Math.floor((bow.animationTime + 1e-9) / BOW_FRAME_TIME))];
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
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = currLevel?.background ?? DEFAULT_BACKGROUND;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawArcher();
  targets.forEach(renderTarget);
  // In front of the targets, so the tip is visible where it strikes.
  arrows.forEach(a => drawSprite('arrow', a));
  if (dove && !dove.hit) drawSprite('dove', dove);
  drawOverlay();
}

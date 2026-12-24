// Canvas drawing of the scene; the menu shown over it lives in ui.js. Reads the game state, never changes it.
const ctx = cnv.getContext('2d');
cnv.width = WIDTH;
cnv.height = HEIGHT;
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
  ctx.drawImage(img, box.x, box.y, box.w, box.h);
  ctx.restore();
}
function drawArcher() {
  const frame = bow.animationTime === null ? 0 : Math.min(5, 1 + Math.floor((bow.animationTime + 1e-9) / 0.1));
  const alpha = protectionTime > 0 ? 0.45 + 0.55 * (Math.floor(protectionTime * 12) % 2) : 1;
  drawSprite('archer', bow, alpha);
  // Fit the bow to the character; keep the grip and arrow origin centered.
  drawSprite(BOW_FRAMES[frame], { x: bow.x, y: bow.y + 10, w: bow.w, h: 44 }, alpha);
}
function render() {
  ctx.clearRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = currLevel?.background ?? DEFAULT_BACKGROUND;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  drawArcher();
  arrows.forEach(a => drawSprite('arrow', a));
  targets.forEach(renderTarget);
  if (dove && !dove.hit) drawSprite('dove', dove);
}

// The Game Over screen: the level goes dark, and Edran burns among the king's candles. The menu over it is in ui.js.
// Drawn at twice the size of the game, like the cutscenes; its art is in scripts/art/gameover.js.
// Seconds since the defeat: the level is gone at dark, the niche is there at shown, and its flame is lit at lit.
const GAME_OVER = { dark: 0.45, shown: 1, lit: 1.3, bright: 1.9, melted: 9 };
// Upper left corner of each sprite, in the 400x300 picture. The flame stands on the wick.
const GAME_OVER_PLACES = { candle: [4, 53], crow: [18, 122], leftBehind: [140, 228], wick: [82, 68] };
const LEFT_BEHIND = ['time', 'arrows', 'hit'];
const NICHE_COLOR = '#161a2c';
let nichePicture = null;

// Like the scenes, the game does not wait for it.
function loadGameOverPicture() {
  const img = new Image();
  img.onload = () => { nichePicture = img; };
  img.onerror = () => {};
  img.src = 'images/gameover/niche.png';
}
function updateGameOver(dt) {
  const before = lostTime;
  lostTime += dt;
  if (before < GAME_OVER.lit && lostTime >= GAME_OVER.lit) { playSound('rekindle'); playSound('toll'); }
}
function drawNight(alpha, color = '#000000') {
  if (alpha <= 0) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, alpha);
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.restore();
}
// Drawn over the level, which render() leaves on the canvas until it is dark.
function drawGameOver() {
  const t = lostTime;
  if (t < GAME_OVER.dark) return drawNight(t / GAME_OVER.dark);
  const { candle, crow, leftBehind, wick } = GAME_OVER_PLACES;
  const light = between(t, GAME_OVER.lit, GAME_OVER.bright);
  ctx.save();
  ctx.scale(2, 2);
  if (nichePicture) ctx.drawImage(nichePicture, 0, 0);
  else { ctx.fillStyle = NICHE_COLOR; ctx.fillRect(0, 0, WIDTH / 2, HEIGHT / 2); }
  drawPart('edran_candle', candle[0], candle[1], (t - GAME_OVER.lit) / (GAME_OVER.melted - GAME_OVER.lit));
  drawLoop('crow_waits', crow[0], crow[1], t);
  drawSprite('left_behind', { x: leftBehind[0], y: leftBehind[1] }, Math.max(0, LEFT_BEHIND.indexOf(defeatReason)));
  ctx.restore();
  // The night of the unlit niche, and the flame that trembles once it burns.
  drawNight(0.7 * (1 - light) + (reducedMotion() ? 0 : 0.03) * light * (1 + Math.sin(t * 7) * Math.sin(t * 3.1)), '#070a18');
  if (light > 0) {
    ctx.save();
    ctx.scale(2, 2);
    drawLight(wick[0], wick[1] - 18, t, 0.1 * light);
    drawLoop('flame_tall', wick[0] - 16, wick[1] - 53, t, light);
    ctx.restore();
  }
  drawNight(1 - (t - GAME_OVER.dark) / (GAME_OVER.shown - GAME_OVER.dark));
}

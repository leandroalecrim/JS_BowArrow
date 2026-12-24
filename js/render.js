// Canvas drawing of the scene; the menu shown over it lives in ui.js. Reads the game state, never changes it.
const ctx = cnv.getContext('2d');
const MAX_CANVAS_SCALE = 4;
const images = new Map();
const backgrounds = new Map();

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
// The game does not wait for the scenes: a level shows its plain color until its picture arrives, or if it never does.
function loadBackgrounds() {
  for (const { scene } of LEVELS) {
    const img = new Image();
    img.onload = () => backgrounds.set(scene, img);
    img.onerror = () => {};
    img.src = 'images/backgrounds/' + scene + '.png';
  }
}
// Before the first level, its scene is already behind the menu.
function drawBackground({ scene, background } = currLevel ?? LEVELS[0]) {
  const img = backgrounds.get(scene);
  if (img) return ctx.drawImage(img, 0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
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
  drawSprite(name, { x: bow.x + ARCHER_OFFSET.x, y: bow.y + ARCHER_OFFSET.y }, frame, alpha);
}
// Reloading draws the string and holds the last frame; a shot releases it, then the archer waits.
function archerFrame() {
  const time = bow.animationTime ?? BOW_DRAW_TIME;
  if (!bow.empty) return { name: 'archer_draw', frame: onceFrame('archer_draw', time, BOW_DRAW_TIME) };
  if (time < BOW_RELEASE_TIME) return { name: 'archer_release', frame: onceFrame('archer_release', time, BOW_RELEASE_TIME) };
  return { name: 'archer_empty', frame: loopFrame('archer_empty', currLevel.time - remainingTime) };
}
function drawArrow(arrow) {
  if (!arrow.lit) return drawSprite('arrow', arrow);
  const y = arrow.y - (SPRITES.arrow_fire.h - SPRITES.arrow.h) / 2;
  drawSprite('arrow_fire', { x: arrow.x, y }, loopFrame('arrow_fire', flame.motionTime));
}
function drawForest() {
  if (flame) drawSprite('flame', flame, loopFrame('flame', flame.motionTime));
  apples.forEach(apple => drawSprite('apple', apple, loopFrame('apple', apple.motionTime)));
}
function render() {
  fitCanvas();
  drawBackground();
  const ride = currentRide();
  ride.draw(ride);
  drawArcher();
  ride.drawFront?.(ride);
  targets.forEach(renderTarget);
  // In front of the targets, so the tip is visible where it strikes.
  arrows.forEach(drawArrow);
  drawForest();
  clouds.forEach(cloud => drawSprite('cloud', cloud, loopFrame('cloud', cloud.motionTime)));
  targets.forEach(target => targetTypeOf(target).drawFront?.(target));
  if (dove && !dove.hit) drawSprite('dove', dove, loopFrame('dove', dove.motionTime));
}

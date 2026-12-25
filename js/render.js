// Canvas drawing of the scene; the menu shown over it lives in ui.js. Reads the game state, never changes it.
const ctx = cnv.getContext('2d');
const MAX_CANVAS_SCALE = 4;
const images = new Map();
// The large ones that a scene keeps ready to draw (js/cutscenes.js).
const openImages = new Map();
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
function drawBackground(level = currLevel ?? LEVELS[0]) {
  const img = backgrounds.get(level.scene);
  if (img) return drawSceneByNight(level, img);
  ctx.fillStyle = level.background;
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
}
// How many places a sprite can take along one pixel of the drawing. The levels keep to whole pixels;
// the scenes, drawn larger, use every pixel of the canvas, or what moves slowly would jump (js/cutscenes.js).
let placesPerPixel = 1;
function toPlace(value) {
  return Math.round(value * placesPerPixel) / placesPerPixel;
}
function drawSprite(name, { x, y }, frame = 0, alpha = 1) {
  const img = openImages.get(name) ?? images.get(name);
  if (!img) return;
  const { w, h } = SPRITES[name];
  const from = framePlace(name, frame);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.drawImage(img, from.x, from.y, w, h, toPlace(x), toPlace(y), w, h);
  ctx.restore();
}
function drawArcher() {
  const alpha = protectionTime <= 0 ? 1 : reducedMotion() ? 0.6 : 0.45 + 0.55 * (Math.floor(protectionTime * 12) % 2);
  const { name, frame } = archerFrame();
  const garb = namedGarb && hasAllNames() ? '_named' : '';
  drawSprite(name + garb + (currentRide().walks ? '_walk' : ''), { x: bow.x + ARCHER_OFFSET.x, y: bow.y + ARCHER_OFFSET.y }, frame, alpha);
}
// Reloading draws the string and holds the last frame; a shot releases it, then the archer waits.
function archerFrame() {
  const time = bow.animationTime ?? BOW_DRAW_TIME;
  if (!bow.empty) return { name: 'archer_draw', frame: onceFrame('archer_draw', time, BOW_DRAW_TIME) };
  if (time < BOW_RELEASE_TIME) return { name: 'archer_release', frame: onceFrame('archer_release', time, BOW_RELEASE_TIME) };
  return { name: 'archer_empty', frame: loopFrame('archer_empty', levelTime) };
}
function drawArrow(arrow) {
  const { flight } = arrow;
  if (!flight || (flight.dx > 0 && !flight.dy)) return drawSprite('arrow', arrow);
  // Turned by a ricochet: it spins around its tip.
  ctx.save();
  ctx.translate(Math.round(flight.tx), Math.round(flight.ty));
  ctx.rotate(Math.atan2(flight.dy, flight.dx));
  drawSprite('arrow', { x: -arrow.w, y: -2 });
  ctx.restore();
}
function render() {
  fitCanvas();
  if (cutscene) return drawCutscene();
  if (state === 'won') return drawLastShot();
  if (state === 'lost' && lostTime >= GAME_OVER.dark) return drawGameOver();
  drawBackground();
  const { drawBack, draw, drawFront } = currLevel ? currentStage() : {};
  drawBack?.();
  const ride = currentRide();
  ride.draw(ride);
  drawArcher();
  ride.drawFront?.(ride);
  draw?.();
  targets.forEach(renderTarget);
  // In front of the targets, so the tip is visible where it strikes.
  arrows.forEach(drawArrow);
  globs.forEach(glob => drawSprite('glob', glob, loopFrame('glob', glob.motionTime)));
  targets.forEach(target => targetTypeOf(target).drawFront?.(target));
  drawFront?.();
  if (state === 'lost') drawGameOver();
}

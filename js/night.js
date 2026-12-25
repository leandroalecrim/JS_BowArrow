// The night over the scene of each level: its picture goes dark, and only what burns shows it as it was painted.
// The sprites keep their own colors, so archer, targets and arrows stand out more than over the bright picture.
const NIGHT = { shade: '#6a6688', warm: '#ffd9a8', cold: '#b9d6ff', rings: [1, 0.76, 0.54, 0.32], strength: 0.3 };
// Where the lantern of the archer hangs, from the bow.
const LANTERN_LIGHT = { x: 40, y: 54, r: 104 };
const nightCanvases = new Map();

// A drawing kept from one frame to the next, at the size of the scene.
function keptCanvas(name, w = WIDTH, h = HEIGHT) {
  if (!nightCanvases.has(name)) nightCanvases.set(name, Object.assign(document.createElement('canvas'), { width: w, height: h }));
  return nightCanvases.get(name);
}
// The picture of the scene in the color of one light. Painted again only when the scene changes.
function tintedScene(name, scene, img, color) {
  const canvas = keptCanvas(name);
  if (canvas.scene === scene) return canvas;
  const brush = canvas.getContext('2d');
  brush.globalCompositeOperation = 'source-over';
  brush.drawImage(img, 0, 0, WIDTH, HEIGHT);
  brush.globalCompositeOperation = 'multiply';
  brush.fillStyle = color;
  brush.fillRect(0, 0, WIDTH, HEIGHT);
  canvas.scene = scene;
  return canvas;
}
// The rings of a light, in whole pixels.
function lightStamp(r) {
  const name = 'light ' + r;
  if (nightCanvases.has(name)) return nightCanvases.get(name);
  const canvas = keptCanvas(name, r * 2, r * 2);
  const brush = canvas.getContext('2d');
  brush.globalAlpha = NIGHT.strength;
  for (const ring of NIGHT.rings) {
    for (let y = 0; y < r * 2; y++) {
      const half = Math.round(Math.sqrt(Math.max(0, (r * ring) ** 2 - (y + 0.5 - r) ** 2)));
      if (half) brush.fillRect(r - half, y, half * 2, 1);
    }
  }
  return canvas;
}
// { x, y, r } of everything that gives light now; strength, from 0 to 1, and cold are optional.
function nightLights() {
  if (!currLevel) return LEVELS[0].moon ? [LEVELS[0].moon] : [];
  return [
    ...(currLevel.moon ? [currLevel.moon] : []),
    { x: bow.x + LANTERN_LIGHT.x, y: bow.y + LANTERN_LIGHT.y, r: LANTERN_LIGHT.r },
    ...targets.map(target => targetTypeOf(target).light?.(target)).filter(Boolean),
  ];
}
function drawSceneByNight({ scene, shade = NIGHT.shade }, img) {
  ctx.drawImage(tintedScene('dark', scene, img, shade), 0, 0, WIDTH, HEIGHT);
  const lights = nightLights();
  for (const cold of [true, false]) {
    const group = lights.filter(light => Boolean(light.cold) === cold);
    if (!group.length) continue;
    // First the shape of all the lights together, then the lit picture only inside it.
    const lit = keptCanvas('lit');
    const brush = lit.getContext('2d');
    brush.globalCompositeOperation = 'source-over';
    brush.clearRect(0, 0, WIDTH, HEIGHT);
    for (const { x, y, r, strength = 1 } of group) {
      brush.globalAlpha = strength;
      brush.drawImage(lightStamp(r), Math.round(x - r), Math.round(y - r));
    }
    brush.globalAlpha = 1;
    brush.globalCompositeOperation = 'source-in';
    brush.drawImage(tintedScene(cold ? 'cold' : 'warm', scene, img, cold ? NIGHT.cold : NIGHT.warm), 0, 0);
    ctx.drawImage(lit, 0, 0, WIDTH, HEIGHT);
  }
}

// The story, told in short scenes. A scene is a list of shots; each has a line of text and a picture that moves.
// It goes on by itself; a tap, a click or Space goes to the next shot, and Skip or Escape ends the scene.
// Everything is drawn at twice the size of the game, 400x210 pixels between two black bars.
const SHOT = { w: 400, h: 210, top: 30, zoom: 2 };
const SHOT_FADE = 0.5;
// A second tap right after the first must not lose a shot nobody saw.
const SHOT_MIN = 0.35;
const shotPictures = new Map();

// at is the scene that plays before a level, by the level's id; opening and ending have their own places in js/game.js.
// picture names images/cutscenes/, color shows until it loads. pan moves the camera from one x to another.
// sounds are [second, name in js/audio.js]. draw gets the seconds of the shot and how much of it has passed, 0 to 1.
const CUTSCENES = {
  opening: [
    {
      text: 'A hundred years ago, King Oswin refused to die.', seconds: 6, picture: 'hall', color: '#2c304a', pan: [0, 14],
      sounds: [[0.7, 'toll'], [1.2, 'rekindle'], [2.4, 'rekindle'], [3.6, 'rekindle']],
      draw: t => drawOswin(t, index => t > 1.2 + 0.4 * [6, 4, 2, 0, 1, 3, 5][index]),
    },
    {
      text: 'His chandlers learned to lock souls in tallow. While the candles burn, he lives.', seconds: 7, picture: 'workshop', color: '#231f2c', pan: [0, 20],
      sounds: [[3.4, 'rekindle'], [4.8, 'rekindle']],
      draw: drawWorkshop,
    },
    {
      text: 'When the dead ran out, he sent his servants for the living.', seconds: 6, picture: 'road', color: '#232942', pan: [30, 0],
      sounds: [[0.6, 'toll'], [3.4, 'toll']],
      draw: drawRoad,
    },
    {
      text: 'One night, they came for Edran’s brother.', seconds: 6.5, picture: 'cottage', color: '#262333', pan: [0, 14],
      sounds: [[2, 'lament'], [4.9, 'rekindle']],
      draw: drawTaken,
    },
    {
      text: 'Edran, the last grave warden, took his bow and followed the wax.', seconds: 7, picture: 'valley', color: '#232942', pan: [0, 26],
      sounds: [[0.8, 'lament'], [4.4, 'toll']],
      draw: drawTrail,
    },
  ],
  before4: [
    {
      text: 'Far away, Oswin felt his candles go out.', seconds: 5.5, picture: 'hall', color: '#2c304a', pan: [14, 14],
      sounds: [[1.6, 'gutter'], [2.8, 'gutter'], [3.9, 'gutter']],
      draw: t => drawOswin(t, index => t < ({ 5: 1.6, 1: 2.8, 6: 3.9 }[index] ?? Infinity), { 5: 1.6, 1: 2.8, 6: 3.9 }),
    },
    {
      text: '“Drown the rest. Let the warden look for them in the dark.”', seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [40, 40],
      sounds: [[1.6, 'plunge'], [3.1, 'plunge'], [4.6, 'plunge']],
      draw: drawDrowning,
    },
    {
      text: 'The water was black. Under it, the flames still burned.', seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [0, 0],
      sounds: [[0.8, 'lament']],
      draw: drawCrossing,
    },
  ],
  ending: [
    {
      text: 'The crown went dark. One candle was left: the king’s own.', seconds: 6, picture: 'hall', color: '#2c304a', pan: [14, 14],
      sounds: [[0.7, 'toll']],
      draw: t => { drawFacingKing(t); drawKingsCandle(t); },
    },
    {
      text: 'The dead put it out themselves.', seconds: 5.5, picture: 'hall', color: '#2c304a', pan: [14, 14],
      sounds: [[0.6, 'lament'], [3.6, 'snuff']],
      draw: drawLastCandle,
    },
    {
      text: 'And the king was only tallow.', seconds: 5.5, picture: 'hall', color: '#2c304a', pan: [14, 14],
      sounds: [[0.3, 'melt'], [3.4, 'toll']],
      draw: drawMelting,
    },
    {
      text: 'At dawn the souls went home. His brother stayed a moment longer.', seconds: 7.5, picture: 'valley_dawn', color: '#574a6c', pan: [8, 8],
      sounds: [[0.6, 'lament'], [4.6, 'farewell']],
      draw: drawFarewell,
    },
    {
      text: 'Edran went back to his graves. Someone has to remember the names.', seconds: 7.5, picture: 'rest', color: '#574a6c', pan: [20, 0],
      sounds: [[1, 'farewell'], [4.6, 'toll']],
      draw: drawRest,
    },
  ],
};

// Playing a scene
function playCutscene(name, then) {
  cutscene = { name, shot: 0, time: 0, then };
  setState('cutscene');
}
function currentShot() {
  return CUTSCENES[cutscene.name][cutscene.shot];
}
function advanceCutscene() {
  if (state !== 'cutscene' || cutscene.time < SHOT_MIN) return;
  // With the options open, the first click only closes them.
  if (ui.settingsMenu.open) { ui.settingsMenu.open = false; return; }
  nextShot();
}
function nextShot() {
  if (cutscene.shot + 1 >= CUTSCENES[cutscene.name].length) return endCutscene();
  stopSounds();
  cutscene.shot++;
  cutscene.time = 0;
  updateInfo();
}
function endCutscene() {
  if (state !== 'cutscene') return;
  const { then } = cutscene;
  cutscene = null;
  then();
}
function updateCutscene(dt) {
  // Options open over the scene, which waits for them.
  if (ui.settingsMenu.open) return;
  const before = cutscene.time;
  cutscene.time += dt;
  const { seconds, sounds } = currentShot();
  for (const [at, sound] of sounds) if (before < at && cutscene.time >= at) playSound(sound);
  if (cutscene.time >= seconds) nextShot();
}

// Drawing
function loadShotPictures() {
  for (const name of new Set(Object.values(CUTSCENES).flat().map(shot => shot.picture))) {
    const img = new Image();
    img.onload = () => shotPictures.set(name, img);
    img.onerror = () => {};
    img.src = 'images/cutscenes/' + name + '.png';
  }
}
function drawCutscene() {
  const shots = CUTSCENES[cutscene.name];
  const { seconds, picture } = currentShot();
  // Shots in the same place follow each other without going dark.
  const fadeIn = shots[cutscene.shot - 1]?.picture === picture ? 1 : cutscene.time / SHOT_FADE;
  const fadeOut = shots[cutscene.shot + 1]?.picture === picture ? 1 : (seconds - cutscene.time) / SHOT_FADE;
  drawShot(currentShot(), cutscene.time, Math.max(0, Math.min(1, fadeIn, fadeOut)));
}
// What stays behind the last menu, after the king is gone.
function drawLastShot() {
  const shot = CUTSCENES.ending[CUTSCENES.ending.length - 1];
  drawShot(shot, shot.seconds, 1);
}
function drawShot({ seconds, picture, color, pan, draw }, time, light) {
  const passed = Math.min(1, time / seconds);
  const camera = Math.round(pan[0] + (pan[1] - pan[0]) * smooth(passed));
  ctx.fillStyle = '#000000';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.save();
  ctx.scale(SHOT.zoom, SHOT.zoom);
  ctx.translate(0, SHOT.top);
  ctx.beginPath();
  ctx.rect(0, 0, SHOT.w, SHOT.h);
  ctx.clip();
  ctx.translate(-camera, 0);
  const img = shotPictures.get(picture);
  if (img) ctx.drawImage(img, 0, 0);
  else { ctx.fillStyle = color; ctx.fillRect(camera, 0, SHOT.w, SHOT.h); }
  draw(time, passed);
  if (light < 1) {
    ctx.globalAlpha = 1 - light;
    ctx.fillStyle = '#000000';
    ctx.fillRect(camera, 0, SHOT.w, SHOT.h);
  }
  ctx.restore();
}
function smooth(t) {
  const at = Math.max(0, Math.min(1, t));
  return at * at * (3 - 2 * at);
}
// The part of the way done between two moments.
function between(t, from, to) {
  return smooth((t - from) / (to - from));
}
function drawLoop(name, x, y, t, alpha = 1) {
  drawSprite(name, { x, y }, loopFrame(name, t), alpha);
}
function drawLight(x, y, t, strength = 0.09) {
  const { w, h, frames } = SPRITES.glow;
  for (let ring = 0; ring < frames; ring++) drawSprite('glow', { x: x - w / 2, y: y - h / 2 }, ring, Math.max(0, strength * (1 + 0.2 * Math.sin(t * 9 + x))));
}
function drawPop(name, x, y, t, duration) {
  drawSprite(name, { x, y }, onceFrame(name, Math.min(t, duration), duration));
}
// Repeats the lower part of a picture, in front of who stands behind it.
function drawFront(picture, from) {
  const img = shotPictures.get(picture);
  if (img) ctx.drawImage(img, 0, from, img.width, img.height - from, 0, from, img.width, img.height - from);
}

// Oswin on his throne. lit says which candles of the crown burn; out has the second each one dies.
const OSWIN = { x: 226, y: 12 };
function drawOswin(t, lit = () => false, out = {}) {
  const candles = CROWN.map(([dx, dy], index) => ({ index, x: OSWIN.x + 16 + dx, y: OSWIN.y + dy }));
  candles.filter(({ index }) => lit(index)).forEach(({ x, y }) => drawLight(x + 8, y + 12, t, 0.06));
  drawLoop('king', OSWIN.x, OSWIN.y, t);
  for (const { index, x, y } of candles) {
    if (lit(index)) drawLoop('crown_flame', x, y, t + index * 0.23);
    else if (t >= out[index] && t < out[index] + 1.2) drawPop('crown_flame_pop', x, y, t - out[index], 1.2);
  }
}
function drawEdranAtBay(t) {
  drawLight(66, 180, t, 0.07);
  drawLoop('archer_empty', 0, 92, t);
}
function drawFacingKing(t) {
  drawOswin(t);
  drawEdranAtBay(t);
}
// The candle that holds the king's own soul, in his raised hand.
const KINGS_CANDLE = { x: OSWIN.x, y: OSWIN.y + 93 };
function drawKingsCandle(t) {
  drawLight(KINGS_CANDLE.x + 10, KINGS_CANDLE.y + 14, t, 0.12);
  drawLoop('candle', KINGS_CANDLE.x, KINGS_CANDLE.y, t);
}
function drawLastCandle(t) {
  const out = 3.6;
  drawFacingKing(t);
  if (t < out) drawKingsCandle(t);
  else drawPop('candle_pop', KINGS_CANDLE.x, KINGS_CANDLE.y, t - out, 1.8);
  // They come from every side and close in on the flame.
  for (let i = 0; i < 9; i++) {
    const near = between(t, 0.2 + i * 0.12, out);
    const angle = i / 9 * Math.PI * 2 + t * 0.9;
    const reach = 230 - 196 * near + 90 * between(t, out + 0.2, out + 2.4);
    drawLoop('soul', KINGS_CANDLE.x - 2 + Math.cos(angle) * reach, KINGS_CANDLE.y + 2 + Math.sin(angle) * reach * 0.62, t + i * 0.3, 0.9 * between(t, i * 0.12, 1 + i * 0.12) * (1 - between(t, out + 0.6, out + 1.9)));
  }
}
// Each narrow column of the king runs down at its own pace, until only a pool is left.
function drawMelting(t) {
  const floor = 200;
  const img = images.get('king');
  const { w, h, frames } = SPRITES.king;
  const strip = 3;
  if (img) {
    for (let x = 0; x < w; x += strip) {
      const late = 0.55 + 0.3 * Math.sin(x * 0.13) + 0.1 * Math.sin(x * 0.4 + 1) + Math.abs(x - w / 2) / w * 0.5;
      const fall = Math.round(46 * Math.max(0, t - late) ** 2);
      const seen = Math.min(h, floor - OSWIN.y - fall);
      if (seen > 0) ctx.drawImage(img, (frames - 1) * w + x, 0, strip, seen, OSWIN.x + x, OSWIN.y + fall, strip, seen);
    }
  }
  const pool = between(t, 1.2, 3.2);
  if (pool > 0) {
    ctx.save();
    ctx.beginPath();
    ctx.rect(OSWIN.x - 40, floor - 34, 240, 40);
    ctx.clip();
    drawSprite('king_remains', { x: OSWIN.x - 14, y: floor - 34 + Math.round(40 * (1 - pool)) });
    ctx.restore();
  }
  if (t > 1.4 && t < 3.2) drawPop('splash', OSWIN.x, floor - 56, t - 1.4, 1.8);
  drawEdranAtBay(t);
}

// The opening
function drawWorkshop(t) {
  [[176, 0], [262, 0.6], [348, 1.1]].forEach(([x, late], i) => {
    drawLight(x + 14, 118, t + late, 0.06);
    drawLoop('servant', x, 117 + Math.round(Math.sin(t * 1.6 + i * 2)), t + late);
  });
  drawFront('workshop', 152);
  // Two souls are drawn into the candles on the table, which light up.
  [[222, 3.4], [308, 4.8]].forEach(([x, lit], i) => {
    const candle = { x, y: 121 };
    if (t < lit) drawSprite('candle_pop', candle, SPRITES.candle_pop.frames - 1);
    else {
      drawLight(x + 10, 135, t, 0.05 + 0.1 * Math.exp(-(t - lit) * 2));
      drawLoop('candle', x, 121, t + i);
    }
    const pull = Math.max(0, Math.min(1, (t - lit + 3) / 3)) ** 2;
    if (t < lit) drawLoop('soul', x - 2 + 26 * Math.sin(t * 2.2 + i) * (1 - pull), 24 + 88 * pull, t, between(t, lit - 3, lit - 2) * (1 - 0.6 * pull));
  });
}
function drawRoad(t) {
  drawLight(50, 130, t, 0.08);
  for (let i = 0; i < 6; i++) {
    const x = 262 + i * 42 - t * 21;
    drawLight(x + 6, 157, t + i, 0.05);
    drawLoop('penitent', x, 130 + i % 2 * 5, t * 0.6 + i * 0.27);
  }
}
function drawTaken(t) {
  const caught = 4.9;
  const x = Math.round(330 - 46 * between(t, 0, 1.8));
  const flame = { x: x + 6, y: 149 };
  drawLight(flame.x, flame.y, t, 0.07 + 0.16 * (t > caught ? Math.exp(-(t - caught) * 1.5) : 0));
  drawLoop('penitent', x, 128, t < 1.8 ? t * 0.7 : 0);
  if (t < 1.6 || t > caught) return;
  // The soul leaves him, looks back, and is pulled to the flame.
  const rise = between(t, 1.6, 3.2);
  const pull = Math.max(0, (t - 3.2) / (caught - 3.2)) ** 2;
  drawLoop('soul', 74 + (flame.x - 12 - 74) * pull, 112 - 40 * rise + (flame.y - 72 - 20) * pull, t, rise * (1 - 0.5 * pull));
}
// Drops of burning wax along the road, from the gate to the castle.
const TRAIL = [[196, 200], [212, 190], [228, 181], [244, 172], [262, 165], [280, 159], [294, 150], [304, 139], [312, 127]];
function drawTrail(t) {
  TRAIL.forEach(([x, y], i) => {
    const lit = between(t, 1.4 + i * 0.32, 1.9 + i * 0.32);
    if (!lit) return;
    if (i % 2 === 0) drawLight(x + 1, y, t, 0.05 * lit);
    drawSprite('mote', { x, y }, 0, lit);
  });
  [[0, 40, 26], [0.4, 62, 40], [0.7, 30, 52]].forEach(([late, x, y]) => drawLoop('crow', x + (t - 1) * 34, y + 5 * Math.sin(t * 1.3 + late * 9), t + late));
  drawLight(186, 182, t, 0.08);
  drawLoop('edran_back', 118, 92, t);
}

// Before level 4
function drawDrowning(t) {
  [[352, 0], [384, 0.5], [414, 0.9]].forEach(([x, late], i) => {
    drawLight(x + 6, 141, t + late, 0.06);
    drawLoop('penitent', x, 120 + i % 2 * 5, 0);
  });
  // Each candle flies from the bank and goes on burning under the water.
  [[262, 176, 1.6], [196, 150, 3.1], [120, 184, 4.6]].forEach(([x, y, lands], i) => {
    const flight = (t - lands + 1.1) / 1.1;
    if (flight < 0) return;
    if (flight < 1) {
      const from = { x: 346, y: 122 };
      const at = { x: from.x + (x - from.x) * flight, y: from.y + (y - 34 - from.y) * flight - 70 * flight * (1 - flight) };
      drawLight(at.x + 10, at.y + 14, t, 0.08);
      return drawLoop('candle', at.x, at.y, t + i);
    }
    drawSunken(x, y, t, t - lands);
  });
}
// A flame seen through the water: it sinks, and its light stays.
function drawSunken(x, y, t, since) {
  const down = between(since, 0, 1.2);
  drawLight(x + 10, y + 4, t, 0.07);
  ctx.save();
  ctx.beginPath();
  ctx.rect(x - 10, y - 60, 40, 60);
  ctx.clip();
  drawLoop('candle', x, y - 34 + Math.round(38 * down), t);
  ctx.restore();
  drawLoop('crown_flame', x + 2, y - 13, t, 0.45 * between(since, 0.8, 1.6));
  drawLoop('ripple', x - 12, y - 5, since, 1 - 0.5 * down);
}
const SUNKEN = [[30, 150], [82, 130], [214, 142], [268, 170], [330, 134], [364, 184], [238, 118], [22, 192]];
function drawCrossing(t) {
  SUNKEN.forEach(([x, y], i) => {
    const lit = between(t, 0.4 + i * 0.4, 1.4 + i * 0.4);
    drawLight(x + 10, y, t + i, 0.07 * lit);
    if (lit) drawSprite('crown_flame', { x: x + 2, y: y - 13 }, loopFrame('crown_flame', t + i), 0.45 * lit);
    if (lit) drawLoop('ripple', x - 12, y - 4, t + i * 0.7, 0.6 * lit);
  });
  const x = 86 + Math.round(t * 7);
  const y = Math.round(1.4 * Math.sin(t * 1.7));
  drawLoop('raft', x, 162 + y, t);
  drawLight(x + 90, 154 + y, t, 0.07);
  drawLoop('edran_back', x + 24, 64 + y, t);
}

// The ending
function drawFarewell(t) {
  for (let i = 0; i < 14; i++) {
    const up = t * (9 + i * 37 % 7) - 30 + i * 53 % 60;
    const x = 226 + i * 47 % 190 + 6 * Math.sin(t * 1.4 + i);
    drawLoop('soul', x, 150 - up * 1.6, t + i * 0.2, 0.75 * between(t, 0.2 + i * 0.1, 1.4 + i * 0.1) * Math.max(0, Math.min(1, (150 - up * 1.6 + 30) / 60)));
  }
  drawLight(166, 182, t, 0.05);
  drawLoop('edran_back', 98, 92, t);
  // His brother waits before him, then follows the others.
  const gone = between(t, 4.6, 7.5);
  const [x, y] = [194 + 60 * gone, 96 - 130 * gone + 3 * Math.sin(t * 2)];
  drawSprite('glow', { x: x + 12 - 60, y: y + 16 - 60 }, 2, 0.14);
  drawLoop('soul', x, y, t);
}
function drawRest(t) {
  [[36, 150, 1], [96, 158, 0], [222, 154, 2], [282, 146, 1], [334, 160, 0], [382, 152, 1]].forEach(([x, y, stone]) => drawSprite('grave', { x, y: y - 14 }, stone));
  [[0, 380, 34, 26], [0.3, 410, 50, 24], [0.6, 440, 28, 29], [0.8, 470, 58, 25]].forEach(([late, , y, pace], i) => drawLoop('crow', -30 - i * 34 + t * (pace + 22), y + 4 * Math.sin(t * 1.2 + i), t + late));
  drawLight(222, 178, t, 0.05);
  drawLoop('edran_back', 152, 92, t);
}

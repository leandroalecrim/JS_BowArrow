// The story, told in short scenes. A scene is a list of shots; each has a line of text and a picture that moves.
// It goes on by itself; a tap, a click or Space goes to the next shot, and Skip or Escape ends the scene.
// Oswin has a drawing of his own in every shot (scripts/art/story.js); none is the one of level 12.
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
      text: 'A hundred years ago, King Oswin was dying. He refused.', seconds: 7, picture: 'court', color: '#50333c', pan: [16, 30],
      sounds: [[0.7, 'toll'], [4.2, 'rekindle']],
      draw: drawDying,
    },
    {
      text: 'His candle makers learned to lock souls in tallow.', seconds: 6.5, picture: 'workshop', color: '#231f2c', pan: [0, 20],
      sounds: [[3.2, 'rekindle'], [4.6, 'rekindle']],
      draw: drawWorkshop,
    },
    {
      text: 'While they burn, he lives. But he is no longer a man.', seconds: 6.5, picture: 'embers', color: '#1c1822', pan: [10, 24],
      sounds: [[0.4, 'melt'], [4.7, 'rekindle']],
      draw: drawTurning,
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
      text: 'Far away, Oswin felt his candles go out.', seconds: 6.5, picture: 'gallery', color: '#2c304a', pan: [0, 34],
      sounds: [[1, 'gutter'], [2, 'gutter'], [2.9, 'gutter'], [4.2, 'toll']],
      draw: drawListening,
    },
    {
      text: '“Drown the rest,” he said.', seconds: 4.5, picture: 'embers', color: '#1c1822', pan: [30, 24],
      sounds: [[2.2, 'gutter'], [2.5, 'melt']],
      draw: drawCrushing,
    },
    {
      text: '“Let the warden look for them in the dark.”', seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [40, 40],
      sounds: [[1.6, 'plunge'], [3.1, 'plunge'], [4.6, 'plunge']],
      draw: drawDrowning,
    },
    {
      text: 'The water was black. Under it, the flames still burned.', seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [0, 0],
      sounds: [[0.8, 'lament']],
      draw: drawCrossing,
    },
  ],
  before9: [
    {
      text: 'With every candle lost, the king ran thinner.', seconds: 6.5, picture: 'passage', color: '#23263c', pan: [0, 40],
      sounds: [[0.6, 'toll'], [4, 'melt']],
      draw: drawWalking,
    },
    {
      text: 'So he had himself poured again, from everyone he had left.', seconds: 6.5, picture: 'foundry', color: '#2a1f28', pan: [16, 16],
      sounds: [[0.4, 'melt'], [4.4, 'rekindle']],
      draw: drawPoured,
    },
    {
      text: 'There were still names in that fire. Edran went down to it.', seconds: 6.5, picture: 'pits', color: '#2c2029', pan: [0, 34],
      sounds: [[0.8, 'lament'], [4.6, 'toll']],
      draw: drawPits,
    },
  ],
  before12: [
    {
      text: 'Past the crypt, the trail of wax came to an end.', seconds: 6.5, picture: 'doors', color: '#1d2034', pan: [12, 12],
      sounds: [[0.8, 'toll'], [2.2, 'chain']],
      draw: drawDoors,
    },
    {
      text: '“You carry their names,” said the wall. “I carry their fire.”', seconds: 7, picture: 'heap', color: '#1a1c2c', pan: [30, 10],
      sounds: [[1, 'melt'], [3.9, 'lament']],
      draw: drawWall,
    },
    {
      text: 'Of the man there was only the crown.', seconds: 6.5, picture: 'vault', color: '#20233a', pan: [20, 20],
      sounds: [[3, 'toll'], [3.7, 'rekindle'], [4.5, 'rekindle'], [5.2, 'rekindle']],
      draw: drawCrowned,
    },
    {
      text: 'Edran had one arrow without a name.', seconds: 7, picture: 'slab', color: '#1d1c28', pan: [0, 8],
      sounds: [[0.8, 'reload'], [1.9, 'reload'], [2.9, 'reload'], [4, 'reload'], [5, 'reload'], [6, 'toll']],
      draw: drawCarving,
    },
  ],
  ending: [
    {
      text: 'The crown went dark. One candle was left: the king’s own.', seconds: 6.5, picture: 'ruin', color: '#23263c', pan: [0, 18],
      sounds: [[0.7, 'toll']],
      draw: drawLastCandle,
    },
    {
      text: 'The dead put it out themselves.', seconds: 6, picture: 'gloom', color: '#171a2a', pan: [0, 20],
      sounds: [[0.6, 'lament'], [3.8, 'snuff']],
      draw: drawDread,
    },
    {
      text: 'And the king was only tallow.', seconds: 6, picture: 'ruin', color: '#23263c', pan: [40, 40],
      sounds: [[0.6, 'melt'], [3.2, 'toll']],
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

// An animation that lasts the whole shot, or a part of it: passed goes from 0 to 1.
function drawPart(name, x, y, passed) {
  drawSprite(name, { x, y }, Math.max(0, Math.min(SPRITES[name].frames - 1, Math.floor(passed * SPRITES[name].frames))));
}
// A small flame standing on x, y.
function drawFlame(x, y, t, alpha = 1) {
  if (alpha > 0) drawLoop('flame', x - 7, y - 21, t, alpha);
}

// The opening
function drawDying(t, passed) {
  const king = { x: 232, y: 24 };
  const lit = 4.2;
  drawPart('oswin_dying', king.x, king.y, passed);
  drawLoop('chandler', 172, 74, t);
  drawLight(247, 84, t, 0.07);
  drawFlame(247, 88, t);
  if (t < lit) return;
  drawLight(king.x + 17, king.y + 46, t, 0.06 + 0.16 * Math.exp(-(t - lit) * 2));
  drawFlame(king.x + 17, king.y + 54, t + 0.4);
}
function drawWorkshop(t) {
  drawLoop('chandler_dips', 126, 86, t);
  drawLight(337, 100, t, 0.05);
  drawLoop('chandler', 262, 88, t);
  drawFlame(337, 102, t);
  drawFront('workshop', 152);
  // Two souls are drawn into the candles on the table, which light up.
  [[212, 3.2], [360, 4.6]].forEach(([x, lit], i) => {
    if (t < lit) drawSprite('candle_pop', { x, y: 121 }, SPRITES.candle_pop.frames - 1);
    else {
      drawLight(x + 10, 135, t, 0.05 + 0.1 * Math.exp(-(t - lit) * 2));
      drawLoop('candle', x, 121, t + i);
    }
    const pull = Math.max(0, Math.min(1, (t - lit + 3) / 3)) ** 2;
    if (t < lit) drawLoop('soul', x - 2 + 26 * Math.sin(t * 2.2 + i) * (1 - pull), 24 + 88 * pull, t, between(t, lit - 3, lit - 2) * (1 - 0.6 * pull));
  });
}
function drawTurning(t, passed) {
  const eyes = between(passed, 0.72, 0.95);
  drawPart('oswin_turning', 130, 14, passed);
  for (const x of [190, 246]) drawLight(x, 104, t, 0.1 * eyes);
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
  const x = Math.round(318 - 50 * between(t, 0, 1.8));
  drawLight(x + 57, 104, t, 0.07 + 0.16 * (t > caught ? Math.exp(-(t - caught) * 1.5) : 0));
  drawLoop('taker', x, 82, t);
  if (t < 1.4 || t > caught) return;
  // The soul gets up from the bed, and is pulled to the cage.
  const rise = between(t, 1.4, 3);
  const pull = Math.max(0, (t - 3.1) / (caught - 3.1)) ** 2;
  drawLoop('brother', 64 + (x + 30 - 64) * pull, 66 - 26 * rise + 24 * pull, t, rise * (1 - 0.75 * pull));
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
const LISTENING = { x: 256, y: 12, crown: [[56, 14], [68, 8], [81, 6], [94, 10], [104, 18]] };
// Places of the niches in the picture (scripts/art/cutscenes.js), and the second each flame goes out.
const NICHE_FLAMES = Array.from({ length: 15 }, (_, i) => ({ x: 24 + i % 5 * 42, y: 42 + Math.floor(i / 5) * 54, out: { 6: 0.6, 1: 1, 12: 1.4, 8: 1.7, 0: 2, 14: 2.3, 5: 2.6, 10: 2.9 }[i] ?? Infinity }));
function drawListening(t, passed) {
  for (const { x, y, out } of NICHE_FLAMES) {
    const left = Math.min(1, (out - t) * 4);
    if (left <= 0) continue;
    drawLight(x, y - 6, t, 0.04 * left);
    drawFlame(x, y, t + x * 0.1 + y * 0.03, left);
  }
  const { x, y, crown } = LISTENING;
  drawPart('oswin_listening', x, y, passed);
  // His head is drawn lower until he lifts it: the flames follow it frame by frame.
  const { frames } = SPRITES.oswin_listening;
  const low = Math.round(9 * (1 - between(Math.min(frames - 1, Math.floor(passed * frames)) / (frames - 1), 0.18, 0.42)));
  crown.forEach(([dx, dy], i) => {
    const left = Math.min(1, ([4.2, Infinity, 3.4, Infinity, 4.9][i] - t) * 4);
    if (left <= 0) return;
    drawLight(x + dx, y + dy + low - 6, t, 0.04 * left);
    drawFlame(x + dx, y + dy + low + 2, t + i * 0.23, left);
  });
}
function drawCrushing(t, passed) {
  const hand = { x: 138, y: 18 };
  const left = Math.min(1, (2.3 - t) * 5);
  if (left > 0) drawLight(hand.x + 71, hand.y + 8, t, 0.13 * left);
  drawPart('oswin_hand', hand.x, hand.y, passed);
  if (left > 0) drawLoop('flame_tall', hand.x + 71 - 16, hand.y + 20 - 53, t, left);
}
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
  drawLight(x + 78, 150 + y, t, 0.07);
  drawLoop('edran_pole', x + 12, 62 + y, t);
}

// Before level 9
function drawWalking(t, passed) {
  drawPart('oswin_walking', 70 + 27 * t, 34, passed);
}
function drawPoured(t, passed) {
  drawLight(200, 170, t, 0.08);
  for (const x of [22, 382]) drawLight(x, 150, t + x, 0.1);
  drawPart('oswin_poured', 110, 28, passed);
  // The candles that grow from his head catch fire in turn.
  [[73, 16], [81, 23], [90, 28], [99, 23], [107, 16]].forEach(([x, tall], i) => {
    const lit = between(t, 5.4 + i * 0.13, 5.7 + i * 0.13);
    if (lit > 0) drawFlame(110 + x, 28 + 32 - tall, t + i * 0.3, lit);
  });
}
function drawPits(t) {
  for (let i = 0; i < 26; i++) {
    const up = (t * (0.16 + i % 5 * 0.03) + i * 0.377) % 1;
    ctx.globalAlpha *= 1 - up;
    ctx.fillStyle = ['#c4601c', '#f7a834', '#ffe795'][i % 3];
    ctx.fillRect(Math.round(120 + i * 61 % 300 + 8 * Math.sin(t * 2 + i)), Math.round(196 - up * 170), 2, 2);
    ctx.globalAlpha /= 1 - up;
  }
  drawLight(230, 190, t, 0.08);
  drawLight(340, 190, t + 1, 0.08);
  drawLoop('edran_ledge', 34, 41, t);
}

// Before level 12
function drawDoors(t, passed) {
  drawPart('wax_doors', 116, 24, passed);
  const open = between(passed, 0.3, 0.9);
  drawLight(200, 130, t, 0.12 * open);
  drawLoop('edran_pushes', 140, 92 - 6 * open, t);
}
function drawWall(t, passed) {
  drawLight(200, 110, t, 0.05);
  drawPart('oswin_wall', 100, 18, passed);
}
const CROWN_CANDLES = [[54, 8], [67, 2], [81, -2], [96, -4], [111, -2], [125, 2], [138, 8]];
function drawCrowned(t, passed) {
  const king = { x: 104, y: 14 };
  drawPart('oswin_crowned', king.x, king.y, passed);
  // The crown rests at half the shot; its candles light from the middle to the sides.
  CROWN_CANDLES.forEach(([x, y], i) => {
    const lit = between(t, 3.7 + Math.abs(i - 3) * 0.5, 4 + Math.abs(i - 3) * 0.5);
    if (lit <= 0) return;
    drawLight(king.x + x, king.y + y + 28, t, 0.035 * lit);
    drawFlame(king.x + x, king.y + y + 33, t + i * 0.21, lit);
  });
}
function drawCarving(t, passed) {
  drawLight(76, 66, t, 0.08);
  drawPart('edran_carves', 136, 46, passed);
}

// The ending
const BENT = { x: 212, y: 12 };
function drawLastCandle(t) {
  const { x, y } = BENT;
  drawLight(x + 22, y + 92, t, 0.13);
  drawLoop('candle', x + 12, y + 80, t);
  drawLoop('oswin_bent', x, y, t);
  drawLoop('edran_shoulder', -10 + 2 * t, 52, t);
}
function drawDread(t, passed) {
  const king = { x: 170, y: 16 };
  const out = 3.75;
  const flame = { x: king.x + 25, y: king.y + 140 };
  // The dead come out of the dark and go through the flame.
  const dead = front => Array.from({ length: 12 }, (_, i) => i).filter(i => (i % 3 === 0) === front).forEach(i => {
    const way = (t - i * 0.27) / 2.1;
    if (way <= 0 || way >= 1) return;
    const near = way ** 1.6;
    drawLoop('shade', -76 + (flame.x + 20) * near, 14 + i * 53 % 170 + (flame.y - 34 - 14 - i * 53 % 170) * near + 5 * Math.sin(t * 3 + i), t + i * 0.21, 0.95 * Math.min(1, way * 4, (1 - way) * 6));
  });
  dead(false);
  drawPart('oswin_dread', king.x, king.y, passed);
  if (t < out) {
    const low = 1 - 0.55 * between(t, 2.4, out) * Math.abs(Math.sin(t * 11));
    drawLight(flame.x, flame.y - 14, t, 0.15 * low);
    drawLoop('flame_tall', flame.x - 16, flame.y - 53, t, low);
  }
  dead(true);
}
function drawMelting(t) {
  drawPart('oswin_fall', BENT.x + 8, BENT.y, (t - 0.5) / 3.4);
}
function drawFarewell(t) {
  for (let i = 0; i < 14; i++) {
    const up = t * (9 + i * 37 % 7) - 30 + i * 53 % 60;
    const x = 226 + i * 47 % 190 + 6 * Math.sin(t * 1.4 + i);
    drawLoop('soul', x, 150 - up * 1.6, t + i * 0.2, 0.75 * between(t, 0.2 + i * 0.1, 1.4 + i * 0.1) * Math.max(0, Math.min(1, (150 - up * 1.6 + 30) / 60)));
  }
  drawLight(108, 170, t, 0.05);
  drawLoop('edran_reach', 58, 93, t);
  // His brother waits before him, then follows the others.
  const gone = between(t, 4.6, 7.5);
  const [x, y] = [164 + 74 * gone, 92 - 170 * gone + 3 * Math.sin(t * 2)];
  drawSprite('glow', { x: x + 24 - 60, y: y + 36 - 60 }, 1, 0.12);
  drawLoop('brother', x, y, t);
}
function drawRest(t) {
  [[36, 150, 1], [92, 158, 0], [226, 156, 2], [292, 146, 1], [342, 160, 0], [390, 152, 1]].forEach(([x, y, stone]) => drawSprite('grave', { x, y: y - 14 }, stone));
  [[0, 34, 26], [0.3, 50, 24], [0.6, 28, 29], [0.8, 58, 25]].forEach(([late, y, pace], i) => drawLoop('crow', -30 - i * 34 + t * (pace + 22), y + 4 * Math.sin(t * 1.2 + i), t + late));
  drawLoop('edran_kneel', 134, 110, t);
}

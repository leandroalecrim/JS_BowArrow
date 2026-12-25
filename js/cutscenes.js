// The story, told in short scenes. A scene is a list of shots; each has a picture that moves and a line of text, in js/texts/.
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
// cast names the large sprites of the shot, which are made ready before it starts.
// sounds are [second, name in js/audio.js]. draw gets the seconds of the shot and how much of it has passed, 0 to 1.
// The mallet falls once per loop of edran_chisels, and each blow cuts a letter.
const CHISEL = { first: 0.85, every: 12 / 11 };
const CUTSCENES = {
  opening: [
    {
      seconds: 7, picture: 'court', color: '#50333c', pan: [16, 30],
      sounds: [[0.7, 'toll'], [4.2, 'rekindle']],
      cast: ['oswin_dying'], draw: drawDying,
    },
    {
      seconds: 6.5, picture: 'workshop', color: '#231f2c', pan: [0, 20],
      sounds: [[3.2, 'rekindle'], [4.6, 'rekindle']],
      draw: drawWorkshop,
    },
    {
      seconds: 6.5, picture: 'embers', color: '#1c1822', pan: [10, 24],
      sounds: [[0.4, 'melt'], [4.7, 'rekindle']],
      cast: ['oswin_turning'], draw: drawTurning,
    },
    {
      seconds: 8, picture: 'kitchen', color: '#211d2b', pan: [26, 34],
      sounds: [[1, 'gutter'], [4.1, 'plunge'], [5.9, 'rekindle'], [6.6, 'lament']],
      cast: ['widow_tries'], draw: drawSnuffing,
    },
    {
      seconds: 6, picture: 'road', color: '#232942', pan: [30, 0],
      sounds: [[0.6, 'toll'], [3.4, 'toll']],
      draw: drawRoad,
    },
    {
      seconds: 6.5, picture: 'cottage', color: '#262333', pan: [0, 14],
      sounds: [[2, 'lament'], [4.9, 'rekindle']],
      draw: drawTaken,
    },
    {
      seconds: 8.5, picture: 'first_grave', color: '#232942', pan: [22, 36],
      sounds: [[1.3, 'whittle'], [2.2, 'whittle'], [3, 'whittle'], [3.9, 'whittle'], [4.7, 'whittle'], [5.6, 'whittle'], [6.4, 'farewell']],
      cast: ['edran_names'], draw: drawFirstName,
    },
    {
      seconds: 7, picture: 'valley', color: '#232942', pan: [0, 26],
      sounds: [[0.8, 'lament'], [4.4, 'toll']],
      draw: drawTrail,
    },
  ],
  before2: [
    {
      seconds: 6.5, picture: 'lane', color: '#232942', pan: [0,40],
      sounds: [[0.6, 'toll'], [1.8, 'rekindle'], [3.4, 'rekindle']],
      draw: drawLane,
    },
    {
      seconds: 6.5, picture: 'vigil', color: '#241f2b', pan: [16,34],
      sounds: [[0.8, 'lament'], [4.6, 'rekindle'], [5.6, 'scream']],
      cast: ['sleepless', 'servant_looms'], draw: drawVigil,
    },
  ],
  before3: [
    {
      seconds: 6.5, picture: 'feast', color: '#232942', pan: [24,8],
      sounds: [[0.6, 'farewell'], [1.8, 'melt']],
      cast: ['oswin_pours', 'guest_sets'], draw: drawFeast,
    },
    {
      seconds: 7, picture: 'statuary', color: '#202b3e', pan: [14,26],
      sounds: [[1.9, 'rekindle'], [5.6, 'block']],
      cast: ['angel_wakes'], draw: drawAngel,
    },
  ],
  before4: [
    {
      seconds: 6.5, picture: 'gallery', color: '#2c304a', pan: [0, 34],
      sounds: [[1, 'gutter'], [2, 'gutter'], [2.9, 'gutter'], [4.2, 'toll']],
      cast: ['oswin_listening'], draw: drawListening,
    },
    {
      seconds: 4.5, picture: 'embers', color: '#1c1822', pan: [30, 24],
      sounds: [[2.2, 'gutter'], [2.5, 'melt']],
      cast: ['oswin_hand'], draw: drawCrushing,
    },
    {
      seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [40, 40],
      sounds: [[1.6, 'plunge'], [3.1, 'plunge'], [4.6, 'plunge']],
      draw: drawDrowning,
    },
    {
      seconds: 6.5, picture: 'lake', color: '#161b2d', pan: [0, 0],
      sounds: [[0.8, 'lament']],
      cast: ['edran_pole'], draw: drawCrossing,
    },
  ],
  before5: [
    {
      seconds: 6.5, picture: 'mill_hill', color: '#232942', pan: [10,40],
      sounds: [[0.5, 'grind'], [2.6, 'grind'], [4.7, 'grind']],
      cast: ['bone_sails'], draw: drawMillHill,
    },
    {
      seconds: 6.5, picture: 'mill_floor', color: '#211d29', pan: [30,14],
      sounds: [[0.4, 'grind'], [2.2, 'block'], [2.9, 'grind'], [4.7, 'block']],
      cast: ['miller'], draw: drawMillFloor,
    },
  ],
  before6: [
    {
      seconds: 6.5, picture: 'kennel', color: '#1f2031', pan: [20,20],
      sounds: [[0.4, 'melt'], [4.7, 'rekindle'], [5.2, 'howl']],
      cast: ['hound_poured'], draw: drawKennel,
    },
    {
      seconds: 6.5, picture: 'pinewood', color: '#0f1220', pan: [8,30],
      sounds: [[0.8, 'howl'], [3.9, 'howl']],
      draw: drawPinewood,
    },
  ],
  before7: [
    {
      seconds: 6.5, picture: 'lists', color: '#343555', pan: [0,40],
      sounds: [[2.8, 'fanfare'], [4.6, 'fanfare']],
      cast: ['herald'], draw: drawLists,
    },
    {
      seconds: 6.5, picture: 'armory', color: '#1c1d2d', pan: [26,14],
      sounds: [[2, 'rekindle'], [4.8, 'chain']],
      cast: ['empty_helm'], draw: drawArmory,
    },
  ],
  before8: [
    {
      seconds: 7, picture: 'chasm', color: '#232942', pan: [0,24],
      sounds: [[0.7, 'whistle'], [4, 'reload']],
      cast: ['edran_calls'], draw: drawChasm,
    },
    {
      seconds: 6.5, picture: 'moonrise', color: '#282f4a', pan: [20,20],
      sounds: [[1, 'lament'], [2.6, 'gutter']],
      cast: ['moth_moon'], draw: drawMoonrise,
    },
  ],
  before9: [
    {
      seconds: 6.5, picture: 'passage', color: '#23263c', pan: [0, 40],
      sounds: [[0.6, 'toll'], [4, 'melt']],
      cast: ['oswin_walking'], draw: drawWalking,
    },
    {
      seconds: 6.5, picture: 'foundry', color: '#2a1f28', pan: [16, 16],
      sounds: [[0.4, 'melt'], [4.4, 'rekindle']],
      cast: ['oswin_poured'], draw: drawPoured,
    },
    {
      seconds: 6.5, picture: 'pits', color: '#2c2029', pan: [0, 34],
      sounds: [[0.8, 'lament'], [4.6, 'toll']],
      draw: drawPits,
    },
  ],
  before10: [
    {
      seconds: 6.5, picture: 'belltower', color: '#434760', pan: [30,20],
      sounds: [[0.8, 'bell'], [2.3, 'bell'], [3.8, 'bell'], [5.3, 'bell']],
      cast: ['bell_ringer'], draw: drawBelltower,
    },
    {
      seconds: 7, picture: 'procession', color: '#3d4058', pan: [34,24],
      sounds: [[0.6, 'toll'], [4.2, 'lament']],
      cast: ['veil_lifts'], draw: drawProcession,
    },
  ],
  before11: [
    {
      seconds: 6, picture: 'stair', color: '#191a28', pan: [20,20],
      sounds: [[0.8, 'toll'], [3.6, 'toll']],
      draw: drawStair,
    },
    {
      seconds: 6.5, picture: 'names', color: '#262433', pan: [4,36],
      sounds: [[0.6, 'grind'], [2, 'grind'], [3.4, 'grind'], [4.8, 'grind']],
      cast: ['oswin_erases'], draw: drawNames,
    },
    {
      seconds: 6.5, picture: 'slabs', color: '#1a1b29', pan: [26,36],
      sounds: [[2.2, 'knock'], [4.3, 'knock']],
      draw: drawListensToSlab,
    },
  ],
  before12: [
    {
      seconds: 6.5, picture: 'doors', color: '#1d2034', pan: [12, 12],
      sounds: [[0.8, 'toll'], [2.2, 'chain']],
      cast: ['wax_doors'], draw: drawDoors,
    },
    {
      seconds: 7, picture: 'heap', color: '#1a1c2c', pan: [30, 10],
      sounds: [[1, 'melt'], [3.9, 'lament']],
      cast: ['oswin_wall'], draw: drawWall,
    },
    {
      seconds: 6.5, picture: 'vault', color: '#20233a', pan: [20, 20],
      sounds: [[3, 'toll'], [3.7, 'rekindle'], [4.5, 'rekindle'], [5.2, 'rekindle']],
      cast: ['oswin_crowned'], draw: drawCrowned,
    },
    {
      seconds: 7, picture: 'slab', color: '#1d1c28', pan: [0, 8],
      sounds: [[0.8, 'reload'], [1.9, 'reload'], [2.9, 'reload'], [4, 'reload'], [5, 'reload'], [6, 'toll']],
      cast: ['edran_carves'], draw: drawCarving,
    },
  ],
  ending: [
    {
      seconds: 6.5, picture: 'ruin', color: '#23263c', pan: [0, 18],
      sounds: [[0.7, 'toll']],
      cast: ['oswin_bent'], draw: drawLastCandle,
    },
    {
      seconds: 6, picture: 'gloom', color: '#171a2a', pan: [0, 20],
      sounds: [[0.6, 'lament'], [3.8, 'snuff']],
      cast: ['oswin_dread'], draw: drawDread,
    },
    {
      seconds: 6, picture: 'ruin', color: '#23263c', pan: [40, 40],
      sounds: [[0.6, 'melt'], [3.2, 'toll']],
      cast: ['oswin_fall'], draw: drawMelting,
    },
    {
      seconds: 7.5, picture: 'valley_dawn', color: '#574a6c', pan: [8, 8],
      sounds: [[0.6, 'lament'], [4.6, 'farewell']],
      draw: drawFarewell,
    },
    {
      seconds: 7.5, picture: 'rest', color: '#574a6c', pan: [20, 0],
      sounds: [[1, 'farewell'], [4.6, 'toll']],
      draw: drawRest,
    },
  ],
  names: [
    {
      seconds: 7, picture: 'hill', color: '#373659', pan: [0, 20],
      sounds: [[0.5, 'grind'], [2.4, 'toll'], [3.4, 'grind']],
      draw: drawHauling,
    },
    {
      seconds: 8, picture: 'headstone', color: '#5c637e', pan: [10, 4],
      sounds: [0, 1, 2, 3, 4, 5].map(i => [CHISEL.first + i * CHISEL.every, 'chisel']),
      draw: drawNaming,
    },
    {
      seconds: 8, picture: 'twelve', color: '#1b2037', pan: [14, 26],
      sounds: [[0.6, 'rekindle'], [1.8, 'rekindle'], [3, 'rekindle'], [4.4, 'farewell']],
      draw: drawTwelve,
    },
    {
      seconds: 8, picture: 'last_stone', color: '#a07e88', pan: [40, 30],
      sounds: [[0.6, 'lament'], [3.6, 'block'], [5, 'farewell']],
      cast: ['edran_crowns'], draw: drawLastStone,
    },
  ],
};

// Playing a scene
function playCutscene(name, then) {
  cutscene = { name, shot: 0, time: 0, then };
  prepareCast();
  setState('cutscene');
}
// Opening a large picture takes longer than a frame. Those of this shot and of the next one are kept open,
// and the others closed, because all of them together would fill the memory of a phone.
function prepareCast() {
  if (!window.createImageBitmap) return;
  const shots = cutscene ? CUTSCENES[cutscene.name].slice(cutscene.shot, cutscene.shot + 2) : [];
  const wanted = new Set(shots.flatMap(({ cast = [] }) => cast));
  for (const [name, picture] of openImages) {
    if (wanted.has(name)) continue;
    openImages.delete(name);
    picture?.close();
  }
  for (const name of wanted) {
    if (openImages.has(name) || !images.has(name)) continue;
    const opening = window.createImageBitmap(images.get(name));
    // Empty until it opens; drawSprite uses the image itself meanwhile.
    openImages.set(name, null);
    opening.then(picture => {
      if (openImages.get(name) === null) openImages.set(name, picture);
      else picture.close();
    }, () => {});
  }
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
  prepareCast();
  updateInfo();
}
function endCutscene() {
  if (state !== 'cutscene') return;
  const { then } = cutscene;
  cutscene = null;
  prepareCast();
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
  const last = CUTSCENES[hasAllNames() ? 'names' : 'ending'];
  const shot = last[last.length - 1];
  drawShot(shot, shot.seconds, 1);
}
function drawShot({ seconds, picture, color, pan, draw }, time, light) {
  const passed = Math.min(1, time / seconds);
  placesPerPixel = SHOT.zoom * cnv.width / WIDTH;
  const camera = toPlace(pan[0] + (pan[1] - pan[0]) * (reducedMotion() ? 0.5 : smooth(passed)));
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
  placesPerPixel = 1;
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
  for (let ring = 0; ring < frames; ring++) drawSprite('glow', { x: x - w / 2, y: y - h / 2 }, ring, Math.max(0, strength * (1 + (reducedMotion() ? 0 : 0.2) * Math.sin(t * 9 + x))));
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
const WIDOW_FLAME = { x: 258, y: 117 };
function drawSnuffing(t, passed) {
  const { x, y } = WIDOW_FLAME;
  const blown = between(passed, 0.12, 0.17) * (1 - between(passed, 0.28, 0.36));
  const wet = between(passed, 0.5, 0.55) * (1 - between(passed, 0.68, 0.75));
  const after = between(passed, 0.74, 0.86);
  const size = 0.72 - 0.3 * blown - 0.34 * wet + 0.3 * after;
  drawLight(x, y - 16, t, 0.05 + 0.1 * size);
  drawPart('widow_tries', 82, 12, passed);
  drawFront('kitchen', 158);
  ctx.save();
  // Her breath
  ctx.fillStyle = '#a5a3b2';
  for (let i = 0; blown > 0.2 && i < 9; i++) {
    const way = (t * 2.4 + i * 0.377) % 1;
    ctx.fillRect(Math.round(214 + 90 * way), Math.round(y - 22 + i * 13 % 21 - 4 * way), 7, 1);
  }
  // Water over the flame, down the candle and off the dish
  if (wet > 0.05) {
    for (let i = 0; i < 60; i++) {
      const way = (t * 2.1 + i * 0.377) % 1;
      ctx.fillStyle = ['#4a75a8', '#8db4d6', '#b9dcea', '#f0fbff'][i % 4];
      ctx.fillRect(Math.round(x - 5 + i * 7 % 9), Math.round(50 + 68 * way * (0.6 + 0.4 * way)), 2, 3 + Math.round(5 * way));
    }
    for (let i = 0; i < 26; i++) {
      const way = (t * 1.9 + i * 0.377) % 1;
      const side = i % 2 ? 1 : -1;
      ctx.fillStyle = ['#8db4d6', '#f0fbff'][i % 3 ? 0 : 1];
      ctx.fillRect(Math.round(x + side * (4 + (10 + i % 5 * 5) * way)), Math.round(y - 3 - 34 * way * (1 - way) * (1 + i % 3 * 0.4) + 42 * way * way), 2, 2);
    }
  }
  const pool = between(passed, 0.54, 0.72);
  ctx.fillStyle = '#4a75a8';
  if (pool) { ctx.fillRect(Math.round(x - 52 * pool), 163, Math.round(104 * pool), 3); ctx.fillStyle = '#8db4d6'; ctx.fillRect(Math.round(x - 40 * pool), 163, Math.round(58 * pool), 1); }
  // The flame bends and sinks, and always stands up again.
  ctx.translate(x, y);
  ctx.transform(1, 0, -1.1 * blown - 0.12 * wet * Math.sin(t * 23), 1, 0, 0);
  ctx.scale(0.7 + 0.3 * size, size);
  drawLoop('flame_tall', -16, -53, t);
  ctx.restore();
  // Who burns in it
  if (after) drawLoop('soul', x - 12, y - 74 - 3 * Math.sin(t * 2), t, 0.55 * after);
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
  const x = 318 - 50 * between(t, 0, 1.8);
  drawLight(x + 57, 104, t, 0.07 + 0.16 * (t > caught ? Math.exp(-(t - caught) * 1.5) : 0));
  drawLoop('taker', x, 82, t);
  if (t < 1.4 || t > caught) return;
  // The soul gets up from the bed, and is pulled to the cage.
  const rise = between(t, 1.4, 3);
  const pull = Math.max(0, (t - 3.1) / (caught - 3.1)) ** 2;
  drawLoop('brother', 64 + (x + 30 - 64) * pull, 66 - 26 * rise + 24 * pull, t, rise * (1 - 0.75 * pull));
}
// The name on the grave: places as in the picture (scripts/art/cutscenes.js).
const FIRST_NAME = { x: 262, y: 88, size: 3, step: 18 };
function drawFirstName(t, passed) {
  const { x, y, size, step } = FIRST_NAME;
  const called = between(passed, 0.74, 0.88);
  // Each letter he cuts into the arrow lights up on the stone.
  [...'ALDITH'].forEach((letter, i) => {
    const lit = between(passed, 0.14 + i * 0.1, 0.2 + i * 0.1);
    if (!lit) return;
    ctx.save();
    ctx.globalAlpha *= lit * (0.8 + 0.2 * called);
    ctx.fillStyle = called > 0.5 ? '#f0fbff' : '#b9dcea';
    CUT_LETTERS[letter].forEach((row, dy) => [...row].forEach((dot, dx) => { if (dot === '#') ctx.fillRect(x + i * step + dx * size, y + dy * size, size, size); }));
    ctx.restore();
  });
  // The candle at the foot of the stone answers.
  drawLoop('candle', 226, 158, t);
  drawLight(236, 168, t, 0.06 + 0.07 * called);
  if (called) drawLoop('soul', 224, 142 - 22 * called + 2 * Math.sin(t * 2), t, 0.75 * called);
  drawPart('edran_names', 88, 84, passed);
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
  drawLoop('candle', x, y - 34 + 38 * down, t);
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
  const x = 86 + t * 7;
  const y = 1.4 * Math.sin(t * 1.7);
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
const CROWN_CANDLES = [[54, 8], [67, 2], [81, -2], [96, -4], [111, -2], [125, -2], [138, -3]];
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

// The names, after the ending. Letters cut in stone, 5 by 7, also for the first grave of the opening.
const CUT_LETTERS = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'], I: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '#####'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'], N: ['#...#', '##..#', '##..#', '#.#.#', '#..##', '#..##', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'], S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'], W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
};
function drawLetter(letter, x, y, size, dark, light) {
  for (const [shift, color] of [[1, light], [0, dark]]) {
    ctx.fillStyle = color;
    CUT_LETTERS[letter].forEach((row, i) => [...row].forEach((dot, k) => { if (dot === '#') ctx.fillRect(x + k * size + shift, y + i * size + shift, size, size); }));
  }
}
function drawHauling(t) {
  const x = -16 + 15 * t;
  drawLoop('edran_hauls', x, 75, t);
  // Grass and earth thrown up by the runners
  ctx.fillStyle = '#5a4c66';
  for (let i = 0; i < 7; i++) {
    const up = (t * 1.3 + i * 0.377) % 1;
    ctx.fillRect(Math.round(x + 8 - 16 * up - i), Math.round(188 - 14 * up * (1 - up) * 2 - i % 3), 2, 1);
  }
}
function drawNaming(t) {
  const [left, top, step] = [140, 88, 22];
  const cutAt = i => CHISEL.first + i * CHISEL.every;
  [...'ALDITH'].forEach((letter, i) => { if (t >= cutAt(i)) drawLetter(letter, left + i * step, top, 3, '#2a2e44', '#8b93ac'); });
  // The chisel goes to the next letter after each blow; the last one leaves it there.
  let at = 0;
  for (let i = 1; i < 6; i++) at += between(t, cutAt(i - 1) + 0.2, cutAt(i - 1) + 0.7);
  const done = between(t, cutAt(5) + 0.3, cutAt(5) + 0.9);
  // The blow is seen at 0.72 of the loop.
  const beat = done ? 0 : t - CHISEL.first + 0.74 * CHISEL.every;
  drawLoop('edran_chisels', left + 7 + at * step - 40 + 30 * done, top + 10 - 22 + 60 * done, Math.max(0, beat));
}
// Left edge and ground of each grave. The last one stays dark: its name is not a soul's to bring.
const NAMED_GRAVES = [[48, 134], [110, 130], [172, 132], [234, 130], [296, 133], [358, 130], [22, 184], [80, 188], [136, 182], [286, 184], [340, 188], [392, 183]];
const NAMED_SOULS = ['soul_woman', 'soul_smith', 'soul_child', 'soul_elder'];
function drawTwelve(t) {
  NAMED_GRAVES.forEach(([x, ground], i) => {
    const come = i < 11 ? between(t, 0.5 + i * 0.36, 1.5 + i * 0.36) : 0;
    if (come > 0) {
      drawLoop(NAMED_SOULS[(i * 3 + (i > 5 ? 1 : 0)) % 4], x - 3, ground - 66 + 12 * (1 - come), t + i * 0.43, 0.9 * come);
      drawLight(x + 27, ground - 6, t + i, 0.05 * come);
    }
    drawSprite('name_stone', { x, y: ground - 38 }, i % 3);
    if (come > 0) drawFlame(x + 36, ground + 1, t + i * 0.3, come);
  });
  drawLoop('edran_sits', 176, 126, t);
}
function drawLastStone(t, passed) {
  [...'OSWIN'].forEach((letter, i) => drawLetter(letter, 247 + i * 12, 138, 2, '#3f4460', '#c9b8b2'));
  drawPart('edran_crowns', 150, 71, passed);
  // Leaves of the old tree
  for (let i = 0; i < 12; i++) {
    const down = (t * (0.07 + i % 4 * 0.02) + i * 0.377) % 1;
    ctx.fillStyle = ['#6f8767', '#a3ab78', '#4d6156'][i % 3];
    ctx.fillRect(Math.round(70 + i * 29 % 110 + 90 * down + 8 * Math.sin(t * 2 + i)), Math.round(30 + 160 * down), 2, 1 + i % 2);
  }
}

// Before level 2
// Places of the windows in the picture (scripts/art/cutscenes.js), and the second each one lights up.
const LANE_LIGHTS = [[34, 70, 0], [62, 70, 1.8], [34, 116, 0.5], [146, 92, 0], [172, 92, 2.6], [159, 132, 0.9], [262, 60, 3.4], [288, 60, 0], [262, 104, 1.3], [314, 104, 0], [382, 86, 2.2], [408, 86, 3], [382, 128, 0]];
function drawLane(t) {
  LANE_LIGHTS.forEach(([x, y, at], i) => {
    const lit = at ? between(t, at, at + 0.4) : 1;
    if (!lit) return;
    ctx.save();
    ctx.globalAlpha *= lit;
    ctx.fillStyle = '#c4601c';
    ctx.fillRect(x, y, 14, 17);
    ctx.fillStyle = '#f7a834';
    ctx.fillRect(x + 2, y + 3, 10, 14);
    // Someone looks out, and steps back when the lantern passes.
    const hidden = between(t, 2.4 + i * 0.25, 2.8 + i * 0.25);
    ctx.fillStyle = '#33262a';
    if (i % 3 === 0 && hidden < 1) { ctx.fillRect(x + 4, Math.round(y + 6 + 11 * hidden), 6, Math.round(11 * (1 - hidden))); ctx.fillRect(x + 2, Math.round(y + 12 + 5 * hidden), 10, Math.round(5 * (1 - hidden))); }
    ctx.fillStyle = '#231f2c';
    ctx.fillRect(x + 6, y, 2, 17);
    ctx.fillRect(x, y + 8, 14, 1);
    ctx.restore();
    drawLight(x + 7, y + 9, t + i, 0.045 * lit);
  });
  const x = 20 + 38 * t;
  drawLoop('edran_walks', x, 90, t);
  drawLight(x + 93, 157, t, 0.09);
}
function drawVigil(t, passed) {
  drawLight(383, 168, t, 0.07);
  drawPart('sleepless', 185, 42, passed);
  drawPart('servant_looms', 78, 0, passed);
  drawLight(144, 14, t, 0.1 * between(passed, 0.7, 0.86));
  drawFront('vigil', 170);
  const left = 1 - 0.75 * between(passed, 0.3, 0.85);
  drawLight(326, 146, t, 0.08 * left);
  drawLoop('candle', 316, 133, t, 1);
}

// Before level 3
function drawFeast(t, passed) {
  drawPart('oswin_pours', 184, 12, passed);
  drawPart('guest_sets', 146, 84, passed);
  drawLight(288, 24, t, 0.07);
}
function drawAngel(t, passed) {
  const warm = between(passed, 0.26, 0.5) * (1 - between(passed, 0.8, 0.96));
  drawLight(220, 40, t, 0.12 * warm);
  drawPart('angel_wakes', 130, 12, passed);
  for (const x of [200, 235]) drawLight(x, 108, t, 0.06 * warm);
}

// Before level 5
function drawMillHill(t) {
  drawLoop('bone_sails', 188, -12, t);
  drawLight(288, 142, t, 0.07);
  const x = -30 + 27 * t;
  drawLoop('bone_cart', x, 111, t);
  drawLight(x + 130, 122, t, 0.06);
}
function drawMillFloor(t) {
  // Two who wait their turn, over the hopper
  [[158, 14], [276, 6]].forEach(([x, y], i) => { ctx.fillStyle = '#0f0f18'; ctx.fillRect(x + 13, 0, 2, y + 2); drawLoop('prisoner', x, y, t + i * 0.7, 0.9); });
  drawLoop('miller', 140, 46, t);
  drawLight(268, 72, t, 0.05);
  // Meal in the air
  ctx.save();
  ctx.fillStyle = '#c9c4bc';
  const alpha = ctx.globalAlpha;
  for (let i = 0; i < 46; i++) {
    const down = (t * (0.1 + i % 5 * 0.03) + i * 0.377) % 1;
    ctx.globalAlpha = alpha * 0.8 * Math.sin(down * Math.PI);
    ctx.fillRect(Math.round(110 + i * 47 % 240 + 9 * Math.sin(t + i)), Math.round(96 + down * 100), 1 + i % 2, 1);
  }
  ctx.restore();
}

// Before level 6
function drawKennel(t, passed) {
  drawPart('hound_poured', 120, 58, passed);
  const alive = between(passed, 0.72, 0.84);
  for (const x of [204, 230, 256]) drawLight(x, 92, t, 0.06 * alive);
}
// Pairs of eyes in the dark: place and the second they open.
const PINE_EYES = [[66, 96, 1.2], [104, 128, 1.9], [330, 104, 1.5], [372, 132, 2.3], [292, 82, 2.7], [40, 140, 2.9], [402, 92, 3.2], [128, 74, 3.5], [350, 66, 3.8], [84, 62, 4.1], [316, 146, 4.3], [414, 150, 4.5]];
function drawPinewood(t) {
  PINE_EYES.forEach(([x, y, at], i) => {
    if (t < at || (t + i * 0.61) % 2.3 < 0.12) return;
    ctx.fillStyle = '#c4601c';
    ctx.fillRect(x - 1, y, 5, 3);
    ctx.fillRect(x + 8, y, 5, 3);
    ctx.fillStyle = '#ffe795';
    ctx.fillRect(x + 1, y + 1, 2, 1);
    ctx.fillRect(x + 9, y + 1, 2, 1);
  });
  drawLight(201, 91, t, 0.15);
  drawLight(201, 91, t + 2, 0.07);
  drawLoop('edran_lantern', 164, 62, t);
  drawLoop('wolf_stalks', 372 - 17 * t, 138, t);
}

// Before level 7
function drawLists(t, passed) {
  drawLoop('crowd', 8, 62, t);
  drawLoop('crowd', 206, 62, t + 0.7);
  drawFront('lists', 116);
  for (const x of [58, 160, 262, 364]) drawLight(x, 78, t + x, 0.05);
  drawPart('herald', 262, 80, passed);
}
function drawArmory(t, passed) {
  drawPart('empty_helm', 134, 14, passed);
  const lit = between(passed, 0.28, 0.52);
  drawLight(220, 108, t, (passed > 0.72 ? 0.06 : 0.14) * lit);
  // The others in the row answer one by one.
  [48, 116, 326, 396].forEach((x, i) => {
    const on = between(t, 5.1 + i * 0.25, 5.3 + i * 0.25);
    if (!on) return;
    ctx.save();
    ctx.globalAlpha *= on;
    ctx.fillStyle = '#f7a834';
    ctx.fillRect(x - 11, 89, 22, 2);
    ctx.restore();
    drawLight(x, 90, t, 0.05 * on);
  });
}

// Before level 8
function drawChasm(t, passed) {
  // The flock comes from the far side and turns over his head.
  for (let i = 0; i < 11; i++) {
    const at = t - 1.2 - i * 0.22;
    if (at < 0) continue;
    const near = between(at, 0, 3);
    drawLoop('crow', 430 - (310 - i % 4 * 26) * near + 26 * Math.cos(at * 1.6 + i) * near, 20 + i * 29 % 74 + 12 * Math.sin(at * 2 + i), t + i * 0.13);
  }
  drawPart('edran_calls', 26, 52, passed);
  drawLight(92, 150, t, 0.07);
}
function drawMoonrise(t) {
  const near = between(t, 1, 4.6);
  ctx.save();
  // It grows out of the moon.
  const size = 0.35 + 0.65 * near;
  ctx.translate(220, 92);
  ctx.scale(size, size);
  drawLoop('moth_moon', -126, -88, t, between(t, 0.8, 2));
  ctx.restore();
  for (let i = 0; i < 24; i++) {
    const down = (t * 0.16 + i * 0.377) % 1;
    drawSprite('mote', { x: 120 + i * 53 % 200 + 6 * Math.sin(t * 2 + i), y: 110 + down * 90 }, 0, 0.7 * near * (1 - down));
  }
  const y = 118 + 3 * Math.sin(t * 1.5);
  const x = 40 + 17 * t;
  drawLight(x + 51, y + 60, t, 0.09);
  drawLoop('edran_flies', x, y, t);
}

// Before level 10
function drawBelltower(t) {
  drawLoop('bell_ringer', 140, 6, t);
  drawLight(316, 116, t, 0.05);
  ctx.save();
  ctx.fillStyle = '#a5a3b2';
  for (let i = 0; i < 50; i++) ctx.fillRect(Math.round((i * 71 + t * (9 + i % 4 * 4)) % 440), Math.round((i * 43 + t * (13 + i % 5 * 5)) % 206), 1 + i % 3 % 2, 1);
  ctx.restore();
}
function drawProcession(t, passed) {
  drawPart('veil_lifts', 142, 24, passed);
  drawLight(268, 154, t, 0.1);
}

// Before level 11
function drawStair(t) {
  const y = -8 + 11 * t;
  drawLight(252, y + 92, t, 0.13);
  drawLoop('edran_descends', 171, y, t);
}
// Where the scraper has already been: left edge, top and the second each stroke starts.
const SCRAPED = [[226, 64], [226, 83], [238, 102], [226, 121], [262, 64], [262, 83], [274, 102], [262, 121]];
function drawNames(t) {
  ctx.fillStyle = '#5f5960';
  SCRAPED.forEach(([x, y], i) => {
    const done = between(t, 0.3 + i * 0.7, 1 + i * 0.7);
    if (done) ctx.fillRect(x, y, Math.round(34 * done), 14);
  });
  // Dust, and what a name leaves when it goes
  for (let i = 0; i < 18; i++) {
    const down = (t * 0.7 + i * 0.377) % 1;
    ctx.fillStyle = i % 2 ? '#8b8488' : '#6b6468';
    ctx.fillRect(Math.round(232 + i * 17 % 46), Math.round(100 + 92 * down * down), 2, 1);
  }
  SCRAPED.forEach(([x, y], i) => {
    const up = (t - 1 - i * 0.7) / 1.8;
    if (up > 0 && up < 1) drawLoop('soul', x + 8 + 8 * Math.sin(t * 3 + i), y - 14 - 40 * up, t + i, 0.6 * Math.sin(up * Math.PI));
  });
  drawLoop('oswin_erases', 34, 2, t);
  drawLight(112, 16, t, 0.08);
}
function drawListensToSlab(t) {
  const answer = Math.max(0, ...[2.2, 2.5, 4.3, 4.6].map(at => t < at ? 0 : Math.exp(-(t - at) * 2.4)));
  // Light through the joints of the slab, at each knock
  ctx.save();
  ctx.globalAlpha *= 0.15 * between(t, 1.4, 2.2) + 0.85 * answer;
  ctx.fillStyle = '#b9dcea';
  ctx.fillRect(244, 32, 78, 2);
  ctx.fillRect(244, 162, 78, 2);
  ctx.fillRect(244, 32, 2, 132);
  ctx.fillRect(320, 32, 2, 132);
  ctx.restore();
  const shake = answer > 0.75 ? 1 : 0;
  for (let i = 0; i < 9; i++) {
    const fall = t - 2.2 - i % 2 * 2.1;
    if (fall <= 0 || fall > 1.2) continue;
    ctx.fillStyle = '#767c96';
    ctx.fillRect(250 + i * 8, Math.round(36 + 110 * fall * fall), 2, 2);
  }
  drawLoop('edran_listens', 127 - shake, 40, t);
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

const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { paletteOf } = require('../scripts/art/drawings.js');
const { readPng } = require('../scripts/png.js');
const { BACKGROUNDS, TERRACES, drawBackground } = require('../scripts/art/backgrounds.js');
const { encodeIndexedPng } = require('../scripts/png.js');
const { readConfig, buildSilhouettes } = require('../scripts/build-silhouettes.js');
// Load the same scripts, in the same order, as the page does.
const page = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => {
  const filename = path.join(__dirname, '..', src);
  return new vm.Script(fs.readFileSync(filename, 'utf8'), { filename });
});
async function game({ blockedStorage = false, failImage = false, failScenes = false, savedCheckpoint = null, savedDragPreset = null } = {}) {
  const elements = {};
  const store = new Map();
  if (savedDragPreset !== null) store.set('bowArrow.dragPreset', savedDragPreset);
  if (savedCheckpoint !== null) store.set('bowArrow.checkpoint', savedCheckpoint);
  const context = new Proxy({}, { get: (target, name) => target[name] ?? (() => {}) });
  function element(id) {
    return elements[id] ||= { textContent: '', handlers: {}, addEventListener(type, fn) { this.handlers[type] = fn; }, setAttribute(name, value) { this[name] = value; }, getContext() { return context; }, focus() {}, setPointerCapture() {}, getBoundingClientRect() { return { top: 100, height: 300 }; } };
  }
  const sandbox = {
    document: { querySelector: () => element('game-area'), getElementById: element, handlers: {}, addEventListener(type, fn) { this.handlers[type] = fn; } },
    window: { requestAnimationFrame() {}, addEventListener() {} },
    localStorage: { getItem(key) { if (blockedStorage) throw Error('blocked'); return store.get(key) ?? null; }, removeItem(key) { if (blockedStorage) throw Error('blocked'); store.delete(key); }, setItem(key, value) { if (blockedStorage) throw Error('blocked'); store.set(key, value); } },
    Image: class { set src(value) { this.path = value; queueMicrotask(() => failImage || (failScenes && value.includes('backgrounds/')) ? this.onerror() : this.onload()); } },
  };
  vm.createContext(sandbox);
  const run = code => vm.runInContext(code, sandbox);
  for (const script of scripts) script.runInContext(sandbox);
  await new Promise(resolve => setImmediate(resolve));
  return { run, elements, store };
}
const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

test('initial screen and preload failure', async () => {
  const g = await game();
  assert.equal(g.run('state'), 'idle');
  assert.equal(g.elements.level.textContent, '0');
  assert.equal(g.run('images.size'), g.run('Object.keys(SPRITES).length'));
  const failed = await game({ failImage: true });
  assert.equal(failed.run('state'), 'error');
  assert.equal(failed.elements.startButton.disabled, true);
});
test('every sprite strip has the size and number of frames in the config', async () => {
  const g = await game();
  const { SPRITES } = readConfig();
  const used = Object.keys(SPRITES);
  for (const [name, { w, h, frames }] of Object.entries(SPRITES)) {
    const { width, height, data } = readPng(path.join(__dirname, '../images', name + '.png'));
    assert.deepEqual([width, height], [w * frames, h], name);
    // Hard edges, and only the colors of the sprite's own palette.
    const palette = new Set(paletteOf(name).map(hex => parseInt(hex.slice(1) + 'ff', 16)));
    for (let i = 0; i < data.length; i += 4) assert.ok(data[i + 3] === 0 || palette.has(data.readUInt32BE(i)), name + ' leaves the palette');
    for (let frame = 0; frame < frames; frame++) {
      let visible = 0;
      for (let y = 0; y < height; y++) for (let x = 0; x < w; x++) visible += data[(y * width + frame * w + x) * 4 + 3] > 0;
      assert.ok(visible > 0, name + ' frame ' + frame + ' is empty');
    }
  }
  const files = fs.readdirSync(path.join(__dirname, '../images')).filter(file => file.endsWith('.png'));
  assert.deepEqual(files.sort(), used.map(name => name + '.png').sort());
});
test('every level has its own scene, up to date with its drawing', async () => {
  const g = await game();
  const levels = JSON.parse(g.run('JSON.stringify(LEVELS.map(({ scene, background }) => ({ scene, background })))'));
  assert.deepEqual(levels.map(level => level.scene).sort(), Object.keys(BACKGROUNDS).sort());
  const folder = path.join(__dirname, '../images/backgrounds');
  assert.deepEqual(fs.readdirSync(folder).sort(), Object.keys(BACKGROUNDS).map(name => name + '.png').sort());
  for (const { scene, background } of levels) {
    const picture = drawBackground(scene);
    assert.ok(encodeIndexedPng(picture).equals(fs.readFileSync(path.join(folder, scene + '.png'))), scene + ' is out of date');
    const tones = new Set(picture.pixels);
    assert.ok(tones.has(background), scene + ' does not use the color of its level');
    // Dark outlines and light shapes must both stand out: no scene goes near black or white.
    for (const tone of tones) {
      const [r, g, b] = [1, 3, 5].map(at => (parseInt(tone.slice(at, at + 2), 16) / 255) ** 2.2);
      const light = 0.2126 * r + 0.7152 * g + 0.0722 * b;
      assert.ok(light > 0.05 && light < 0.55, scene + ' has a tone too dark or too light: ' + tone);
    }
  }
});
test('a level shows its scene, or its plain color when the picture is missing', async () => {
  const drawn = async options => {
    const g = await game(options);
    assert.equal(g.run('state'), 'idle');
    return g.run(`startLevel(3); var calls = []; ctx.drawImage = img => calls.push(img.path); ctx.fillRect = () => calls.push(ctx.fillStyle);
      drawSprite = () => {}; render(); calls.join()`);
  };
  assert.equal(await drawn(), 'images/backgrounds/swamp.png');
  assert.equal(await drawn({ failScenes: true }), '#5c5b77');
});
test('every level has a ride that follows the archer and changes nothing in the game', async () => {
  const g = await game();
  g.run('var drawn=[]; drawSprite=(name,box,frame=0)=>drawn.push([name,frame,box.y])');
  const { SPRITES } = readConfig();
  const seen = new Set();
  for (let level = 0; level < g.run('LEVELS.length'); level++) {
    g.run(`startLevel(${level})`);
    const ys = [];
    for (const y of [0, 100, 268, 400, 536]) {
      const [before, after, drawn] = JSON.parse(g.run(`bow.y=${y}; drawn=[]; var snapshot=()=>JSON.stringify([bow, targets, arrows, apples, clouds, dove, score, arrowsLeft, remainingTime]);
        var before=snapshot(); var ride=currentRide(); ride.draw(ride); ride.drawFront?.(ride); JSON.stringify([before, snapshot(), drawn])`));
      assert.equal(before, after);
      assert.ok(drawn.length > 0 && drawn.length < 70, 'level ' + (level + 1) + ' draws ' + drawn.length);
      for (const [name, frame] of drawn) {
        assert.ok(SPRITES[name] && Number.isInteger(frame) && frame >= 0 && frame < SPRITES[name].frames, name + ' ' + frame);
        seen.add(name);
      }
      // The last part drawn is the one under the feet.
      ys.push(drawn[drawn.length - 1][2] - y);
    }
    assert.equal(new Set(ys).size, 1, 'level ' + (level + 1) + ' leaves the archer behind');
  }
  for (const name of ['lift_timber', 'lift_cloth', 'lift_iron', 'chain', 'rope', 'vine', 'vine_dry', 'perch_vine', 'perch_dry', 'perch_rope', 'airship', 'basket', 'eagle']) assert.ok(seen.has(name), name);
  // Before the first level the menu already shows the archer in the first scene.
  g.run('currLevel=null');
  assert.equal(g.run('currentRide() === RIDES.grave_hoist'), true);
});
test('the archer releases the string after a shot and draws it on reload', async () => {
  const g = await game();
  const frame = () => { const f = JSON.parse(g.run('JSON.stringify(archerFrame())')); return f.name + ' ' + f.frame; };
  g.run('start()');
  assert.equal(frame(), 'archer_draw 23');
  g.run('shootOrReload()');
  assert.equal(frame(), 'archer_release 0');
  g.run('update(0.29)');
  assert.equal(frame(), 'archer_release 15');
  g.run('update(0.1)');
  assert.ok(frame().startsWith('archer_empty'));
  g.run('shootOrReload()');
  assert.equal(frame(), 'archer_draw 0');
  g.run('update(0.5)');
  assert.equal(frame(), 'archer_draw 23');
});
test('pause freezes time, pop, bow and shooting', async () => {
  const g = await game();
  g.run('start(); targets[0].hit = true; bow.animationTime = 0.1; pauseOrResume(); update(2); shootOrReload()');
  assert.equal(g.run('remainingTime'), 60);
  assert.equal(g.run('targets[0].popTime'), 0);
  assert.equal(g.run('bow.animationTime'), 0.1);
  assert.equal(g.run('arrowsLeft'), 20);
  g.run('pauseOrResume(); update(0.5)');
  assert.equal(g.run('targets.length'), 14);
});
test('restart cancels transition and resets bow, input and pause label', async () => {
  const g = await game();
  g.run('start(); targets=[]; checkGameOver(); update(1); start(); update(2)');
  assert.equal(g.run('levelIndex'), 0);
  assert.equal(g.run('remainingTime'), 58);
  g.run('shootOrReload(); bow.y=0; keys.add(\'ArrowUp\'); pauseOrResume(); start()');
  assert.equal(g.run('bow.empty'), false);
  assert.equal(g.run('bow.y'), 268);
  assert.equal(g.run('bow.animationTime'), null);
  assert.equal(g.run('keys.size'), 0);
  assert.equal(g.elements.pauseButton.textContent, 'Pause');
});
test('menu covers the canvas only while the game is not being played', async () => {
  const g = await game();
  assert.equal(g.elements.overlay.hidden, false);
  assert.equal(g.elements.startButton.hidden, false);
  g.run('start()');
  assert.equal(g.elements.overlay.hidden, true);
  g.run('pauseOrResume()');
  assert.equal(g.elements.overlayTitle.textContent, 'Paused');
  assert.equal(g.elements.resumeButton.hidden, false);
  g.elements.resumeButton.handlers.click();
  assert.equal(g.run('state'), 'playing');
  g.run('targets=[]; checkGameOver()');
  assert.ok(g.elements.overlayText.textContent.includes('Avoid yellow balloons'));
  g.run("nextLevel(); loseGame('Time ran out.')");
  assert.equal(g.elements.overlayText.textContent, 'Time ran out.');
});
test('HUD shows the level, its numbers and warns about low arrows and time', async () => {
  const g = await game();
  assert.equal(g.elements.stats['data-idle'], 'true');
  g.run('start()');
  assert.equal(g.elements.stats['data-idle'], 'false');
  assert.equal(g.elements.levelName.textContent, 'The Vigil');
  assert.equal(g.elements.arrowStat['data-low'], 'false');
  assert.equal(g.elements.featherStat['data-empty'], 'true');
  g.run('startLevel(6); arrowsLeft=3; magicFeathers=1; remainingTime=10; updateInfo()');
  assert.equal(g.elements.levelName.textContent, 'The Messenger');
  assert.equal(g.elements.arrowStat['data-low'], 'true');
  assert.equal(g.elements.featherStat['data-empty'], 'false');
  assert.equal(g.elements.timeStat['data-low'], 'true');
  assert.equal(g.elements.timeLeft.textContent, '10s');
  g.run('startLevel(6)');
  assert.equal(g.elements.timeStat['data-low'], 'false');
});
test('every level has a picture for its targets in the HUD', async () => {
  const g = await game();
  assert.equal(g.run('LEVELS.every(level => SPRITES[TARGET_ICONS[level.targetType] ?? level.targetType])'), true);
});
test('resume countdown shows the remaining seconds', async () => {
  const g = await game();
  g.run('start(); pauseOrResume(); window.matchMedia=()=>({matches:true}); pauseOrResume()');
  assert.equal(g.elements.overlayTitle.textContent, '3');
  g.run('update(1.5)');
  assert.equal(g.elements.overlayTitle.textContent, '2');
});
test('keys work outside the canvas without stealing Space from buttons', async () => {
  const g = await game();
  g.run('start()');
  const press = (code, extra = {}) => g.run('document').handlers.keydown({ code, preventDefault() {}, ...extra });
  press('KeyP');
  assert.equal(g.run('state'), 'paused');
  press('Escape', { defaultPrevented: true });
  assert.equal(g.run('state'), 'paused');
  press('Escape');
  assert.equal(g.run('state'), 'playing');
  press('Space', { target: { closest: () => ({}) } });
  assert.equal(g.run('arrowsLeft'), 20);
  press('Space');
  assert.equal(g.run('arrowsLeft'), 19);
});
test('empty targets at zero time wins', async () => {
  const g = await game();
  g.run('start(); remainingTime=0; targets=[]; checkGameOver()');
  assert.equal(g.run('state'), 'transition');
});
test('deadline loses even with arrows in flight', async () => {
  const g = await game();
  g.run('start(); shootOrReload(); remainingTime=0; checkGameOver()');
  assert.equal(g.run('state'), 'lost');
});
test('last hit wins before pop finishes and final bonus persists', async () => {
  const g = await game();
  g.run('startLevel(LEVELS.length - 1); score=100; remainingTime=10; arrowsLeft=2; targets.forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'), 'won');
  assert.equal(g.run('score'), 220);
  assert.equal(g.elements.score.textContent, '220');
  assert.equal(g.elements.highScore.textContent, 'High Score: 220');
  assert.equal(g.store.get('bowArrow.highScore'), '220');
  g.run('shootOrReload(); update(10)');
  assert.equal(g.run('score'), 220);
});
test('storage unavailable does not prevent playing', async () => {
  const g = await game({ blockedStorage: true });
  g.run('start(); score=100; updateHighScore()');
  assert.equal(g.run('highScore'), 100);
});
test('adjacent expired arrows are all removed', async () => {
  const g = await game();
  g.run('start(); arrows=[{x:801,y:0,w:50,h:5},{x:802,y:0,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('arrows.length'), 0);
});
test('scaled pointer coordinates clamp to canvas bounds', async () => {
  const g = await game();
  g.run('start(); positionBow({clientY:250})');
  assert.equal(g.run('bow.y'), 268);
  g.run('positionBow({clientY:1000})');
  assert.equal(g.run('bow.y'), 536);
});
test('a balloon scores once', async () => {
  const g = await game();
  g.run('start(); targets=[{x:100,y:100,w:25,h:46,hit:false,popTime:0}]; arrows=[{x:60,y:110,w:50,h:5}]; update(1/120); checkGameOver()');
  assert.equal(g.run('score'), 820); // 10 hit + 600 time + 210 unused/rewarded arrows.
  g.run('checkGameOver()');
  assert.equal(g.run('score'), 820);
});
test('keyboard opposing keys and release work independently', async () => {
  const g = await game();
  g.run('start()');
  const event = code => ({ code, repeat: false, preventDefault() {} });
  g.elements['game-area'].handlers.keydown(event('ArrowUp'));
  g.elements['game-area'].handlers.keydown(event('ArrowDown'));
  g.run('update(0.1)');
  assert.equal(g.run('bow.y'), 268);
  g.elements['game-area'].handlers.keyup(event('ArrowUp'));
  g.run('update(0.1)');
  assert.equal(g.run('bow.y'), 298);
  g.elements['game-area'].handlers.keydown(event('Space'));
  assert.equal(g.run('arrowsLeft'), 19);
});
test('same simulation result at 60Hz and 144Hz', async () => {
  async function simulate(hz) {
    const g = await game();
    g.run('start(); keys.add(\'ArrowDown\'); loop(0)');
    for (let i=1; i<=hz; i++) g.run(`loop(${i * 1000 / hz})`);
    return g.run('[bow.y, remainingTime, targets[0].y]');
  }
  const a = await simulate(60), b = await simulate(144);
  for (let i=0;i<a.length;i++) assert.ok(Math.abs(a[i]-b[i])<1e-7);
});
test('timer expires exactly after 60 seconds', async () => {
  const g = await game();
  g.run('start(); for(let i=0;i<7200;i++) update(1/120)');
  assert.equal(g.run('remainingTime'), 0);
  assert.equal(g.run('state'), 'lost');
});
test('Restart button resets every active and terminal state and resumes animation', async () => {
  for (const previousState of ['playing', 'paused', 'transition', 'lost', 'won']) {
    const g = await game();
    g.run(`startLevel(2); score=90; arrowsLeft=1; remainingTime=2; bow.empty=true; bow.y=0; state='${previousState}'; loop(1000)`);
    g.elements.startButton.handlers.click();
    assert.equal(g.run('state'), 'playing', previousState);
    assert.equal(g.run('levelIndex'), 0, previousState);
    assert.equal(g.run('score'), 0, previousState);
    assert.equal(g.run('remainingTime'), 60, previousState);
    assert.equal(g.run('arrowsLeft'), 20, previousState);
    assert.equal(g.run('targets.length'), 14, previousState);

    assert.equal(g.run('bow.empty'), false, previousState);
    assert.equal(g.run('bow.y'), 268, previousState);
    g.run('loop(2000); loop(2017)');
    assert.ok(g.run('remainingTime < 60'), previousState);
    assert.equal(g.run('levelIndex'), 0, previousState);
  }
});
test('sound toggle persists and works without audio support', async () => {
  const g = await game();
  g.elements.soundButton.handlers.click();
  assert.equal(g.store.get('bowArrow.sound'), 'off');
  assert.equal(g.elements.soundButton['aria-pressed'], 'false');
  g.elements.soundButton.handlers.click();
  assert.equal(g.store.get('bowArrow.sound'), 'on');
  g.run('start(); shootOrReload(); shootOrReload()');
  assert.equal(g.run('arrowsLeft'), 19);
});
test('later levels vary movement within the play area and pause freezes it', async () => {
  const g = await game();
  g.run('startLevel(1); update(0.2)');
  assert.ok(g.run('targets.some(t=>t.x !== t.baseX)'));
  g.run('startLevel(2)');
  assert.ok(g.run('targets[0].speed < targets[14].speed'));
  for (let i=0; i<200; i++) {
    g.run('update(1/120)');
    assert.ok(g.run('targets.every(t=>t.x >= 360 && t.x+t.w <= WIDTH)'));
  }
  const before = g.run('JSON.stringify(targets)');
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('JSON.stringify(targets)'), before);
});
test('audio starts on user action, mute stops active effects', async () => {
  const g = await game();
  g.run(`window.AudioContext = class {
    constructor() { this.state='running'; this.currentTime=0; this.destination={}; }
    createGain() { return {gain:{value:0,setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){}}; }
    createOscillator() { return {frequency:{setValueAtTime(){},exponentialRampToValueAtTime(){}},connect(){},disconnect(){},start(){},stop(){}}; }
  }`);
  assert.equal(g.run('audioContext'), null);
  g.run('start(); shootOrReload()');
  assert.equal(g.run('activeSounds.size'), 1);
  g.elements.soundButton.handlers.click();
  assert.equal(g.run('activeSounds.size'), 0);
  g.run('shootOrReload()');
  assert.equal(g.run('activeSounds.size'), 0);
});
test('arrows have the size of their sprite', async () => {
  const g = await game();
  g.run('start(); shootOrReload()');
  assert.equal(g.run('arrows[0].w'), 50);
  assert.equal(g.run('arrows[0].h'), 5);
  assert.equal(g.run('bow.w'), 64);
  assert.equal(g.run('bow.h'), 64);
});
test('silhouettes are up to date with the sprites', () => {
  const saved = fs.readFileSync(path.join(__dirname, '../js/silhouettes.js'), 'utf8').replace(/\r\n/g, '\n');
  assert.equal(saved, buildSilhouettes(), 'Run node scripts/build-silhouettes.js');
});
test('arrows hit only where the target is visible', async () => {
  const g = await game();
  const hits = (type, x, y) => g.run(`targetCollision({x:${x},y:${y},w:50,h:5},{type:'${type}',x:300,y:300})`);
  assert.equal(hits('balloon', 260, 310), true);
  assert.equal(hits('balloon', 262, 330), false, 'balloon string');
  assert.equal(hits('balloon', 252, 298), false, 'transparent corner beside the balloon');
  assert.equal(hits('slime', 254, 302), false, 'transparent corner above the slime');
  assert.equal(hits('slime', 265, 312), true);
  assert.equal(hits('fireball', 254, 300), false, 'transparent corner above the fireball');
  assert.equal(hits('fireball', 265, 310), true);
  assert.equal(hits('vulture', 254, 302), false, 'empty space above the beak');
  assert.equal(hits('vulture', 270, 316), true);
  assert.equal(hits('whirl', 252, 298), false, 'transparent corner beside the blades');
  assert.equal(hits('whirl', 270, 314), true);
});
test('only the tip of a flying arrow hits', async () => {
  const g = await game();
  // Rising through the shaft or the feathers leaves a balloon whole; meeting the tip pops it.
  const rise = x => g.run(`startLevel(1); targets=targets.slice(0,1); Object.assign(targets[0],{x:300,baseX:300,y:320,speed:80}); arrows=[{x:${x},y:310,w:50,h:5}]; for(let i=0;i<40;i++) update(1/120); targets[0].hit`);
  assert.equal(rise(290), false);
  assert.equal(rise(245), true);
});
test('every candle of level 1 can be put out from the hoist, whatever its flame is doing', async () => {
  const g = await game();
  // A single arrow at the lowest flame of each candle, with all the other graves in place.
  const result = JSON.parse(g.run(`JSON.stringify(LEVELS[0].graves.map((_, i) => {
    startLevel(0);
    const { x, y } = targets[i];
    // The tip is the middle row of the arrow; 19 is inside the flame even when it gutters.
    const height = y + 19 - 2;
    arrows = [{ x: 80, y: height, w: 50, h: 5 }];
    for (let step = 0; step < 600 && arrows.length && state === 'playing'; step++) update(1/120);
    return [targets[i].hit, height >= bow.h / 2 - 2 && height <= HEIGHT - bow.h / 2 - 2];
  }))`));
  result.forEach(([hit, reachable], i) => assert.deepEqual([hit, reachable], [true, true], 'candle ' + (i + 1)));
});
test('wax and stone stop arrows, before and after the flame is out', async () => {
  const g = await game();
  const shoot = dy => g.run(`arrows=[{x:100,y:targets[0].y+${dy},w:50,h:5}]; for(let i=0;i<500;i++) update(1/120); [targets[0].hit, targets[0].stuck.length, arrows.length].join()`);
  g.run('startLevel(0); targets=targets.slice(0,2)');
  assert.equal(shoot(28), 'false,1,0', 'wax');
  assert.equal(shoot(50), 'false,2,0', 'stone');
  const before = g.run('arrowsLeft');
  g.run('remainingTime=60');
  assert.equal(shoot(17), 'true,2,0', 'the arrow puts out the flame and flies on');
  assert.equal(g.run('arrowsLeft'), before + 1);
  assert.equal(g.run('score'), 10);
  g.run('remainingTime=60');
  assert.equal(shoot(28), 'true,3,0', 'cold wax');
  assert.equal(g.run('targets.length'), 2, 'the grave stays');
});
test('the graves of level 1 stand on the terraces of its scene', () => {
  const { LEVELS } = require('vm').runInNewContext(fs.readFileSync(path.join(__dirname, '../js/config.js'), 'utf8') + '\n({ LEVELS })');
  assert.equal(LEVELS[0].graves.length, LEVELS[0].targets);
  for (const [x, ground] of LEVELS[0].graves) assert.ok(TERRACES.some(([left, height]) => height === ground && x >= left && x + 40 <= 800), x + ',' + ground);
});
test('an arrow hits an enemy that already stands before the bow', async () => {
  const g = await game();
  g.run('startLevel(7); Object.assign(targets[0],{x:91,y:bow.y+16}); shootOrReload(); update(1/120)');
  assert.equal(g.run('targets[0].hit && score'), 10);
});
test('contact needs the visible part of an enemy', async () => {
  const g = await game();
  // The empty corner of a whirling blade overlaps the archer's box.
  const contact = y => g.run(`startLevel(7); targets=targets.slice(0,1); Object.assign(targets[0],{x:86,y:bow.y+${y},speed:0}); update(1/120); state`);
  assert.equal(contact(62), 'playing');
  g.run('state="playing"');
  assert.equal(g.run('targets[0].x=70; targets[0].y=bow.y+20; update(1/120); state'), 'lost');
});
test('level 2 balloons have a column each', async () => {
  const g = await game();
  g.run('startLevel(1)');
  const columns = JSON.parse(g.run('JSON.stringify(targets.map(t=>t.baseX).sort((a,b)=>a-b))'));
  assert.deepEqual(columns, Array.from({ length: 20 }, (_, i) => 290 + i * 25));
});
test('arrows cannot hit enemies that are still off screen', async () => {
  const g = await game();
  g.run('startLevel(3); targets[0].x=802; targets[0].y=100; arrows=[{x:785,y:110,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('targets[0].hit'), false);
  g.run('targets[0].x=770; arrows=[{x:735,y:110,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('targets[0].hit'), true);
});
test('an arrow passing over the dove without touching it is harmless', async () => {
  const g = await game();
  g.run('startLevel(6); arrows=[{x:98,y:278,w:50,h:5}]; dove.x=128; dove.y=280; update(1/120)');
  assert.equal(g.run('state'), 'playing');
});
test('level 2 stays active while time, ammunition and targets remain', async () => {
  const g = await game();
  g.run('startLevel(1)');
  assert.equal(g.run('remainingTime'), 90);
  assert.equal(g.run('targets[0].speed'), 80);
  g.run('for(let i=0;i<60*120;i++) update(1/120)');
  assert.equal(g.run('state'), 'playing');
  assert.equal(g.run('levelIndex'), 1);
  assert.equal(g.run('arrowsLeft'), 20);
  assert.equal(g.run('targets.length'), 20);
  assert.ok(Math.abs(g.run('remainingTime')-30)<1e-7);
  g.run('for(let i=0;i<30*120;i++) update(1/120)');
  assert.equal(g.run('state'), 'lost');
  assert.equal(g.run('levelIndex'), 1);
});
test('clearing level 2 waits for Next Level and preserves score', async () => {
  const g = await game();
  g.run('startLevel(1); remainingTime=30; arrowsLeft=10; targets.forEach(t=>t.hit=true); checkGameOver()');
  const total = g.run('score');
  assert.equal(g.run('state'), 'transition');
  assert.equal(g.elements.nextLevelButton.hidden, false);
  g.run('for(let i=0;i<10*120;i++) update(1/120)');
  assert.equal(g.run('levelIndex'), 1);
  assert.equal(g.run('remainingTime'), 30);
  assert.equal(g.run('arrowsLeft'), 10);
  assert.equal(g.run('score'), total);
  g.elements.nextLevelButton.handlers.click();
  assert.equal(g.run('levelIndex'), 2);
  assert.equal(g.run('state'), 'playing');
  assert.equal(g.run('score'), total);
  assert.equal(g.elements.nextLevelButton.hidden, true);
  g.elements.nextLevelButton.handlers.click();
  assert.equal(g.run('levelIndex'), 2);
});
test('level 2 waits for last arrow and loses only when ammunition is exhausted', async () => {
  const g = await game();
  g.run('startLevel(1); arrowsLeft=0; arrows=[{x:700,y:-100,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('state'), 'playing');
  g.run('arrows[0].x=801; update(1/120)');
  assert.equal(g.run('state'), 'lost');
  assert.equal(g.run('levelIndex'), 1);
  assert.ok(g.run('remainingTime > 0'));
});
test('level 3 uses butterfly bubbles with vertical-only movement', async () => {
  const g = await game();
  g.run('startLevel(2)');
  assert.equal(g.run('remainingTime'), 75);
  assert.equal(g.run('arrowsLeft'), 20);
  assert.ok(g.run('targets.every(t=>t.type===\'bubble\' && t.w===32 && t.h===32)'));
  const before = g.run('targets.map(t=>t.x).join()');
  g.run('for(let i=0;i<10*120;i++) update(1/120)');
  assert.equal(g.run('targets.map(t=>t.x).join()'), before);
  assert.ok(g.run('targets.every(t=>t.y>=16 && t.y+t.h<=HEIGHT-16)'));
});
test('bubbles reverse at both vertical edges without teleporting', async () => {
  const g = await game();
  g.run('startLevel(2); targets[0].y=16.1; targets[0].direction=-1; update(0.01)');
  assert.equal(g.run('targets[0].direction'), 1);
  assert.ok(g.run('targets[0].y>=16 && targets[0].y<17'));
  g.run('targets[0].y=551.9; targets[0].direction=1; update(0.01)');
  assert.equal(g.run('targets[0].direction'), -1);
  assert.ok(g.run('targets[0].y<=552 && targets[0].y>551'));
});
test('bubble collision accepts its center and rejects transparent corners', async () => {
  const g = await game();
  assert.equal(g.run('targetCollision({x:65,y:114,w:50,h:5},{type:\'bubble\',x:100,y:100,w:32,h:32})'), true);
  assert.equal(g.run('targetCollision({x:54,y:100,w:50,h:5},{type:\'bubble\',x:100,y:100,w:32,h:32})'), false);
  assert.equal(g.run('targetCollision({x:65,y:135,w:50,h:5},{type:\'bubble\',x:100,y:100,w:32,h:32})'), false);
});
test('bubble hit scores once, releases butterfly and pauses its animation', async () => {
  const g = await game();
  g.run('startLevel(2); targets[0].x=100; targets[0].y=100; targets[0].speed=0; arrows=[{x:60,y:114,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('targets[0].hit'), true);
  assert.equal(g.run('score'), 10);
  g.run('update(0.2)');
  const animationTime = g.run('targets[0].popTime');
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('targets[0].popTime'), animationTime);
  g.run('pauseOrResume(); update(0.56)');
  assert.equal(g.run('targets.length'), 14);
  assert.equal(g.run('score'), 10);
});
test('level 3 movement is consistent across refresh rates', async () => {
  async function simulate(hz) {
    const g = await game();
    g.run('Math.random=()=>0.5; startLevel(2); loop(0)');
    for (let i=1;i<=hz;i++) g.run(`loop(${i*1000/hz})`);
    return g.run('targets.map(t=>t.y)');
  }
  const a=await simulate(60), b=await simulate(144);
  for(let i=0;i<a.length;i++) assert.ok(Math.abs(a[i]-b[i])<1e-7);
});
test('yellow balloons penalize once without rewarding ammunition or blocking completion', async () => {
  const g = await game();
  g.run('startLevel(1)');
  assert.equal(g.run('targets.filter(t=>t.friendly).length'), 5);
  assert.equal(g.elements.targetsLeft.textContent, '15');
  g.run('score=25; targets[15].x=100; targets[15].y=100; targets[15].speed=0; targets[15].baseX=100; arrows=[{x:60,y:110,w:50,h:5}]; update(1/120); update(1/120)');
  assert.equal(g.run('score'), 15);
  assert.equal(g.run('arrowsLeft'), 20);
  assert.equal(g.run('levelHits'), 0);
  assert.equal(g.run('magicFeathers'), 0);
  g.run('targets.filter(t=>!t.friendly).forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'), 'transition');
});
test('valid hits return arrows and award feathers with each ten-hit bonus', async () => {
  const g = await game();
  g.run('start(); targets.slice(0,10).forEach(registerTargetHit); updateInfo()');
  assert.equal(g.run('score'), 200);
  assert.equal(g.run('arrowsLeft'), 30);
  assert.equal(g.run('magicFeathers'), 1);
  assert.equal(g.elements.magicFeathers.textContent, '1');
  g.run('targets.forEach(t=>t.hit=true); checkGameOver(); nextLevel()');
  assert.equal(g.run('arrowsLeft'), 30, 'only 10 unused arrows are carried');
  assert.equal(g.run('magicFeathers'), 1);
  assert.equal(g.run('levelHits'), 0);
  g.run('start()');
  assert.equal(g.run('arrowsLeft'), 20);
  assert.equal(g.run('magicFeathers'), 0);
});
test('feathers absorb damage once with paused invulnerability and defeat without stock', async () => {
  const g = await game();
  g.run('start(); magicFeathers=1; receivePlayerHit(); receivePlayerHit()');
  assert.equal(g.run('magicFeathers'), 0);
  assert.equal(g.run('state'), 'playing');
  assert.equal(g.run('protectionTime'), 1);
  g.run('pauseOrResume(); update(2); receivePlayerHit()');
  assert.equal(g.run('protectionTime'), 1);
  assert.equal(g.run('state'), 'paused');
  g.run('pauseOrResume(); update(1); receivePlayerHit()');
  assert.equal(g.run('state'), 'lost');
});
test('level 3 now advances to the swamp with accumulated supplies', async () => {
  const g=await game();
  g.run('startLevel(2); arrowsLeft=7; magicFeathers=2; targets.forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'), 'transition');
  g.run('nextLevel()');
  assert.equal(g.run('currLevel.id'),4);
  assert.equal(g.run('arrowsLeft'),27);
  assert.equal(g.run('magicFeathers'),2);
  assert.equal(g.run('remainingTime'),90);
  assert.equal(g.run('targets.length'),12);
  assert.ok(g.run("targets.every(t=>t.type==='slime' && t.w===40 && t.h===49)"));
});
test('slime motion pauses and enemy contact consumes a feather or defeats the player', async () => {
  const g=await game();
  g.run('startLevel(3); targets[0].x=200; update(1)');
  assert.equal(g.run('targets[0].x'),145);
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('targets[0].x'),145);
  g.run('pauseOrResume(); magicFeathers=1; targets[0].x=60; targets[0].y=bow.y+20; update(1/120)');
  assert.equal(g.run('magicFeathers'),0);
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('score'),0);
  g.run('protectionTime=0; targets[1].x=60; targets[1].y=bow.y+20; update(1/120)');
  assert.equal(g.run('state'),'lost');
});
test('shooting and dodging resolve enemies and swamp completion advances', async () => {
  const g=await game();
  g.run('startLevel(3); targets[0].x=100; targets[0].y=100; arrows=[{x:75,y:110,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('score'),10);
  assert.equal(g.run('arrowsLeft'),21);
  g.run('targets[1].x=-41; targets[1].y=0; update(1/120)');
  assert.equal(g.run('targets[1].hit'),true);
  assert.equal(g.run('score'),10);
  g.run('targets.forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'),'transition');
  g.run('nextLevel()');
  assert.equal(g.run('currLevel.id'),5);
  g.run('start()');
  assert.equal(g.run('currLevel.id'),1);
  assert.equal(g.run('magicFeathers'),0);
});
test('checkpoint persists between levels and survives page reload without doubling resources', async () => {
  const g=await game();
  g.run('start(); score=100; arrowsLeft=7; magicFeathers=2; remainingTime=10; targets=[]; checkGameOver()');
  const saved=g.store.get('bowArrow.checkpoint');
  assert.equal(JSON.parse(saved).score,270);
  const reloaded=await game({savedCheckpoint:saved});
  assert.equal(reloaded.elements.continueButton.hidden,false);
  reloaded.elements.continueButton.handlers.click();
  assert.equal(reloaded.run('currLevel.id'),2);
  assert.equal(reloaded.run('score'),270);
  assert.equal(reloaded.run('arrowsLeft'),27);
  assert.equal(reloaded.run('magicFeathers'),2);
  assert.equal(reloaded.run('remainingTime'),90);
  reloaded.run('arrowsLeft=0; arrows=[]; checkGameOver(); continueCheckpoint()');
  assert.equal(reloaded.run('arrowsLeft'),27);
  assert.equal(reloaded.run('score'),270);
  assert.equal(reloaded.run('levelHits'),0);
  assert.equal(reloaded.run('protectionTime'),0);
});
test('invalid checkpoints are ignored and unavailable storage keeps an in-memory retry', async () => {
  for (const value of ['invalid', '{}', '{"version":1,"levelIndex":99,"score":0,"arrowsLeft":0,"magicFeathers":0}', '{"version":1,"levelIndex":1,"score":-1,"arrowsLeft":0,"magicFeathers":0}']) {
    const g=await game({savedCheckpoint:value});
    assert.equal(g.elements.continueButton.hidden,true);
    g.run('continueCheckpoint()');
    assert.equal(g.run('state'),'idle');
  }
  const g=await game({blockedStorage:true});
  g.run('start(); targets=[]; checkGameOver(); nextLevel(); state="lost"; continueCheckpoint()');
  assert.equal(g.run('currLevel.id'),2);
  assert.equal(g.run('arrowsLeft'),30);
});
test('new checkpoints replace previous progress and final victory removes the save', async () => {
  const g=await game();
  g.run('start(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver()');
  assert.equal(JSON.parse(g.store.get('bowArrow.checkpoint')).levelIndex,2);
  g.run('nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; messageDelivered=true; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver(); nextLevel(); targets=[]; checkGameOver()');
  assert.equal(g.run('state'),'won');
  assert.equal(g.run('checkpoint'),null);
  assert.equal(g.store.has('bowArrow.checkpoint'),false);
});
test('stage 5 is the same test as stage 10, with the target starting near the top', async () => {
  const g=await game();
  g.run('startLevel(4); update(1)');
  assert.equal(g.run('targets[0].x'),724);
  assert.equal(g.run('targets[0].y'),1);
  assert.equal(g.run('targets[0].direction'),-1);
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('targets[0].y'),1);
  assert.equal(g.run('LEVELS[4].targetType'),g.run('LEVELS[9].targetType'));
  assert.equal(g.run('LEVELS[4].speed'),g.run('LEVELS[9].speed'));
});
test('stage 5 outer rings score without returning the arrow and the center advances', async () => {
  const g=await game();
  g.run('startLevel(4); targets[0].speed=0; targets[0].y=260; arrowsLeft=3; arrows=[{x:680,y:267,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('arrows.length'),0);
  assert.equal(g.run('score'),20);
  assert.equal(g.run('arrowsLeft'),3);
  assert.equal(g.run('state'),'playing');
  // An arrow only strikes when its tip reaches the middle of the face.
  g.run('arrows=[{x:670,y:277,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('arrows.length'),1);
  g.run('arrows=[{x:680,y:277,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('arrowsLeft'),4);
  assert.equal(g.run('checkpoint.levelIndex'),5);
});
test('bullseye deadline and last missed arrow lose; checkpoint restores stage 5', async () => {
  const g=await game();
  g.run('startLevel(3); arrowsLeft=5; magicFeathers=2; targets=[]; checkGameOver(); nextLevel(); targets[0].speed=0; targets[0].y=260; arrowsLeft=0; arrows=[{x:680,y:267,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('state'),'lost');
  g.run('continueCheckpoint()');
  assert.equal(g.run('currLevel.id'),5);
  assert.equal(g.run('arrowsLeft'),25);
  assert.equal(g.run('magicFeathers'),2);
  g.run('remainingTime=0; checkGameOver()');
  assert.equal(g.run('state'),'lost');
});
test('fireballs advance left, pause, reward hits and activate feather protection', async () => {
  const g=await game();
  g.run('startLevel(5); targets[0].x=400; targets[0].y=100; update(1)');
  assert.equal(g.run('targets[0].x'),305);
  assert.equal(g.run('targets[0].y'),100);
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('targets[0].x'),305);
  g.run('pauseOrResume(); targets[0].x=100; arrows=[{x:90,y:110,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('score'),10);
  assert.equal(g.run('arrowsLeft'),21);
  g.run('magicFeathers=1; targets[1].x=60; targets[1].y=bow.y+20; update(1/120)');
  assert.equal(g.run('magicFeathers'),0);
  assert.equal(g.run('state'),'playing');
  g.run('protectionTime=0; targets[2].x=60; targets[2].y=bow.y+20; update(1/120)');
  assert.equal(g.run('state'),'lost');
});
test('phase 6 checkpoint restores supplies and completion advances', async () => {
  const g=await game();
  g.run('startLevel(4); arrowsLeft=6; magicFeathers=2; targets=[]; checkGameOver(); nextLevel()');
  assert.equal(g.run('currLevel.id'),6);
  assert.equal(g.run('targets.length'),18);
  assert.equal(g.run('arrowsLeft'),26);
  g.run('remainingTime=0; checkGameOver(); continueCheckpoint()');
  assert.equal(g.run('remainingTime'),90);
  assert.equal(g.run('arrowsLeft'),26);
  assert.equal(g.run('magicFeathers'),2);
  g.run('targets[0].x=-51; targets[0].y=0; update(1/120)');
  assert.equal(g.run('targets[0].hit'),true);
  g.run('targets.forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('checkpoint.levelIndex'),6);
});
test('stage 7 vultures fly straight behind the dove and pause freezes them', async () => {
  const g=await game();
  g.run('startLevel(6); targets[0].x=400; targets[0].y=100; update(1)');
  assert.equal(g.run('targets[0].x'),340);
  assert.equal(g.run('targets[0].y'),100);
  const dove=g.run('JSON.stringify(dove)');
  g.run('pauseOrResume(); update(2)');
  assert.equal(g.run('targets[0].x'),340);
  assert.equal(g.run('JSON.stringify(dove)'),dove);
});
test('no vulture touches the dove before it leaves', async () => {
  const g=await game();
  g.run('startLevel(6); targets.forEach(t=>t.y=dove.y)');
  assert.ok(g.run(`(() => {
    while (!messageDelivered) {
      update(1/120);
      if (state !== 'playing' || targets.some(t => t.x < dove.x + dove.w)) return false;
    }
    return true;
  })()`));
});
test('hitting the dove or allowing a vulture through loses regardless of feathers', async () => {
  for (const attack of ["dove.x=150; dove.y=280; arrows=[{x:120,y:290,w:50,h:5}]", "targets[0].x=-41"]) {
    const g=await game();
    g.run('startLevel(6); magicFeathers=5; '+attack+'; update(1/120)');
    assert.equal(g.run('state'),'lost');
    assert.equal(g.run('dove.hit'),true);
  }
});
test('stage 7 checkpoint retries and needs both the dove gone and every vulture shot', async () => {
  const g=await game();
  g.run('startLevel(5); arrowsLeft=8; targets=[]; checkGameOver(); nextLevel()');
  assert.equal(g.run('currLevel.id'),7);
  assert.equal(g.run('arrowsLeft'),28);
  g.run('remainingTime=0; checkGameOver(); continueCheckpoint()');
  assert.equal(g.run('arrowsLeft'),28);
  g.run('targets.forEach(registerTargetHit); checkGameOver()');
  assert.equal(g.run('state'),'playing');
  g.run('for(let i=0;i<6*120;i++) update(1/120)');
  assert.equal(g.run('messageDelivered'),true);
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('checkpoint.levelIndex'),7);
  g.run('start()');
  assert.equal(g.run('dove'),null);
  assert.equal(g.run('messageDelivered'),false);
});
test('stage 8 blades fly straight and evenly spaced, and dodging all of them clears it', async () => {
  const g=await game();
  g.run('startLevel(7)');
  assert.equal(g.run('currLevel.id'),8);
  assert.equal(g.run('targets.length'),75);
  assert.ok(g.run('targets.every((t,i)=>t.x===WIDTH+i*80 && t.y>=0 && t.y+t.h<=HEIGHT)'));
  const rows=g.run('JSON.stringify(targets.map(t=>t.y))');
  g.run('for(let i=0;i<120;i++) update(1/120)');
  assert.equal(g.run('JSON.stringify(targets.map(t=>t.y))'),rows);
  assert.ok(Math.abs(g.run('targets[0].x')-635)<1e-6);
  g.run('targets.forEach(t=>t.y=0); moveBowTo(400); for(let i=0;i<60*120 && state==="playing";i++) update(1/120)');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('levelHits'),0);
});
test('stage 8 blades can be shot and cost a feather or the game on contact', async () => {
  const g=await game();
  g.run('startLevel(7); targets[0].x=300; targets[0].y=100; arrows=[{x:265,y:114,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('targets[0].hit'),true);
  assert.equal(g.run('score'),10);
  const touch='targets[1].x=bow.x+20; targets[1].y=bow.y+20; update(1/120)';
  g.run('magicFeathers=1; '+touch);
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('magicFeathers'),0);
  g.run('startLevel(7); '+touch);
  assert.equal(g.run('state'),'lost');
});
test('stage 9 trees stop plain arrows and burn only with a lit one', async () => {
  const g=await game();
  g.run('startLevel(8); flame.y=-100; const shot=lit=>{ arrows=[{x:700,y:targets[0].y+20,w:50,h:5,lit}]; for(let i=0;i<30;i++) update(1/120); }; shot(false)');
  assert.equal(g.run('currLevel.id'),9);
  assert.equal(g.run('targets.length'),7);
  assert.ok(g.run('targets.every(t=>t.y>=0 && t.y+t.h<=HEIGHT && t.x+t.w===WIDTH)'));
  assert.equal(g.run('arrows.length'),0);
  assert.equal(g.run('targets[0].hit'),false);
  assert.equal(g.run('score'),0);
  g.run('shot(true)');
  assert.equal(g.run('targets[0].hit'),true);
  assert.equal(g.run('arrows.length'),0);
  assert.equal(g.run('score'),10);
  g.run('targets=targets.slice(1); targets.forEach(t=>t.hit=true); update(1/120)');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('checkpoint.levelIndex'),9);
});
test('stage 10 target leaves the screen at both ends and comes back at the same speed', async () => {
  const g=await game();
  g.run('startLevel(9)');
  assert.equal(g.run('currLevel.id'),10);
  assert.equal(g.run('targets.length'),1);
  g.run('targets[0].y=HEIGHT-1; updateTargetMotion(targets[0],0.1)');
  assert.equal(g.run('targets[0].direction'),-1);
  assert.ok(Math.abs(g.run('targets[0].y')-595.6)<1e-6);
  g.run('targets[0].y=-39; updateTargetMotion(targets[0],0.1)');
  assert.equal(g.run('targets[0].direction'),1);
  assert.ok(Math.abs(g.run('targets[0].y')+35.6)<1e-6);
});
test('stage 10 rings score and keep the arrow stuck; only the center clears the level', async () => {
  const g=await game();
  g.run('startLevel(9); const shot=offset=>{ const t=targets[0]; t.y=300; t.speed=0; arrows=[{x:660,y:300+20-2.5+offset,w:50,h:5}]; for(let i=0;i<60 && state==="playing";i++) update(1/120); }');
  g.run('shot(-25)');
  assert.equal(g.run('score'),0);
  assert.equal(g.run('arrows[0].passed'),true);
  let total=0;
  for (const [offset, points] of [[-18,10],[-10,20],[5,30]]) {
    g.run('shot('+offset+')');
    total+=points;
    assert.equal(g.run('score'),total);
    assert.equal(g.run('arrows.length'),0);
    assert.equal(g.run('state'),'playing');
  }
  assert.equal(g.run('targets[0].stuck.length'),3);
  assert.equal(g.run('levelHits'),0);
  assert.equal(g.run('arrowsLeft'),20);
  g.run('remainingTime=10; arrowsLeft=0; shot(2)');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('targets[0].stuck.length'),4);
  // The hit returns one arrow, which counts in the final bonus.
  assert.equal(g.run('score'),total+200+10+Math.ceil(g.run('remainingTime'))*10);
  assert.equal(g.run('checkpoint.levelIndex'),10);
});
test('stage 11 Pyronians enter dark, evenly spaced, and dodging the whole march unlocks stage 12', async () => {
  const g=await game();
  g.run('startLevel(10)');
  assert.equal(g.run('currLevel.id'),11);
  assert.equal(g.run('targets.length'),100);
  assert.ok(g.run('targets.every((t,i)=>t.x===WIDTH+i*80 && t.y>=0 && t.y+t.h<=HEIGHT)'));
  // Just inside the screen each one is dark; half a cycle later it is bright.
  assert.ok(g.run('targets.every((t,i)=>{ const at=s=>isBurning({...t,motionTime:i*80/currLevel.speed+s}); return !at(0.05) && !at(0.25) && at(0.3) && at(0.5) && !at(0.6); })'));
  g.run('targets.forEach(t=>t.y=0); moveBowTo(400); for(let i=0;i<90*120 && state==="playing";i++) update(1/120)');
  assert.equal(g.run('state'),'transition');
  assert.equal(g.run('levelHits'),0);
  assert.equal(g.run('checkpoint.levelIndex'),11);
});
test('stage 11 bright Pyronians burn the arrow; dark ones fall and let it fly on', async () => {
  const g=await game();
  g.run('startLevel(10); const shot=time=>{ Object.assign(targets[0],{x:300,y:100,phase:0,motionTime:time}); arrows=[{x:265,y:120,w:50,h:5}]; update(1/120); }; shot(0.4)');
  assert.equal(g.run('targets[0].hit'),false);
  assert.equal(g.run('arrows.length'),0);
  assert.equal(g.run('score'),0);
  assert.equal(g.run('arrowsLeft'),30);
  g.run('shot(0.1)');
  assert.equal(g.run('targets[0].hit'),true);
  assert.equal(g.run('arrows.length'),1);
  assert.equal(g.run('score'),20);
  assert.equal(g.run('arrowsLeft'),31);
});
test('stage 11 contact costs a feather or the game, whether dark or bright', async () => {
  for (const time of [0.1,0.4]) {
    const g=await game();
    const touch='Object.assign(targets[1],{x:bow.x+20,y:bow.y+10,phase:0,motionTime:'+time+'}); update(1/120)';
    g.run('startLevel(10); magicFeathers=1; '+touch);
    assert.equal(g.run('state'),'playing');
    assert.equal(g.run('magicFeathers'),0);
    g.run('startLevel(10); '+touch);
    assert.equal(g.run('state'),'lost');
  }
});
test('stage 11 supplies ten more arrows than the other levels', async () => {
  const g=await game();
  g.run('startLevel(10)');
  assert.equal(g.run('arrowsLeft'),30);
  assert.ok(g.run('LEVELS.every(l=>l.arrow===(l.id===11?30:20))'));
});
test('stage 12 bubbles and clouds share evenly spaced columns, leave the screen at both ends and keep their speed', async () => {
  const g=await game();
  g.run('startLevel(11)');
  assert.equal(g.run('currLevel.id'),12);
  assert.equal(g.run('targets.length'),10);
  assert.equal(g.run('clouds.length'),3);
  assert.ok(g.run('[...clouds,...targets].every((c,i)=>c.x===310+i*30 && c.speed===(c.direction>0?72:54))'));
  g.run('var all=[...clouds,...targets]; var before=all.map(c=>[c.x,c.speed]); var top=all.map(()=>0); var low=all.map(()=>0); for(let i=0;i<30*120;i++){ update(1/120); all.forEach((c,k)=>{ top[k]=Math.min(top[k],c.y); low[k]=Math.max(low[k],c.y); }); }');
  assert.ok(g.run('all.every((c,k)=>c.x===before[k][0] && c.speed===before[k][1])'));
  assert.ok(g.run('all.every((c,k)=>top[k]+c.h<1 && low[k]>HEIGHT-1)'));
  g.run('startLevel(0)');
  assert.equal(g.run('clouds.length'),0);
});
test('stage 12 arrows pass behind clouds unharmed and are drawn under them', async () => {
  const g=await game();
  g.run('startLevel(11); targets.forEach(t=>{t.y=500;t.speed=0}); clouds.forEach(c=>{c.y=100;c.speed=0}); arrows=[{x:250,y:120,w:50,h:5}]; for(let i=0;i<120;i++) update(1/120)');
  assert.equal(g.run('arrows.length'),1);
  assert.equal(g.run('score'),0);
  assert.equal(g.run('state'),'playing');
  g.run('targets[0].hit=true; var drawn=[]; drawSprite=name=>drawn.push(name); render()');
  const order=JSON.parse(g.run('JSON.stringify(drawn)'));
  assert.ok(order.indexOf('arrow')<order.indexOf('cloud'));
  assert.ok(order.lastIndexOf('cloud')<order.indexOf('fairy'));
});
test('stage 12 frees each fairy once, lets the arrow fly on and the last one wins', async () => {
  const g=await game();
  g.run('startLevel(11); targets.forEach((t,i)=>{t.y=i<2?100:500;t.speed=0}); arrows=[{x:350,y:114,w:50,h:5}]; for(let i=0;i<60;i++) update(1/120)');
  assert.deepEqual(JSON.parse(g.run('JSON.stringify(targets.map(t=>t.hit))')),[true,true,...Array(8).fill(false)]);
  assert.equal(g.run('score'),14);
  assert.equal(g.run('arrowsLeft'),22);
  assert.equal(g.run('arrows.length'),1);
  g.run('remainingTime=90; targets.forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'),'won');
  assert.equal(g.run('checkpoint'),null);
});
test('stage 9 flame lights the arrows that cross it and returns from below', async () => {
  const g=await game();
  g.run('startLevel(8); flame.y=300; arrows=[{x:flame.x-40,y:312,w:50,h:5},{x:flame.x-40,y:200,w:50,h:5}]; update(1/120)');
  assert.equal(g.run('Boolean(arrows[0].lit)'),true);
  assert.equal(g.run('Boolean(arrows[1].lit)'),false);
  g.run('flame.y=-flame.h-FLAME_GAP; update(1/120)');
  assert.ok(g.run('flame.y>HEIGHT-2 && flame.y<=HEIGHT'));
  g.run('startLevel(0)');
  assert.equal(g.run('flame'),null);
  assert.equal(g.run('apples.length'),0);
});
test('stage 9 trees take turns throwing apples, which cost a feather or the game', async () => {
  const g=await game();
  g.run('startLevel(8); moveBowTo(HEIGHT); for(let i=0;i<181;i++) update(1/120)');
  assert.equal(g.run('apples.length'),3);
  g.run('for(let i=0;i<180;i++) update(1/120)');
  assert.equal(g.run('apples.length'),7);
  const touch='apples=[{x:bow.x+20,y:bow.y+20,w:12,h:13,motionTime:0}]; update(1/120)';
  g.run('magicFeathers=1; '+touch);
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('magicFeathers'),0);
  assert.equal(g.run('apples.length'),0);
  g.run('protectionTime=0; '+touch);
  assert.equal(g.run('state'),'lost');
});
test('touch and pen move without firing; mouse and shoot button still fire', async () => {
  const g=await game();
  g.run('start()');
  const pointer=type=>({isPrimary:true,button:0,pointerType:type,pointerId:1,clientY:200,preventDefault(){}});
  g.elements['game-area'].handlers.pointerdown(pointer('touch'));
  g.elements['game-area'].handlers.pointermove({...pointer('touch'),buttons:1,clientY:300});
  assert.equal(g.run('bow.y'),468);
  assert.equal(g.run('arrowsLeft'),20);
  assert.equal(g.run('arrows.length'),0);
  g.elements['game-area'].handlers.pointerdown(pointer('pen'));
  assert.equal(g.run('arrowsLeft'),20);
  g.elements.shootButton.handlers.click();
  assert.equal(g.run('arrowsLeft'),19);
  g.elements.shootButton.handlers.click();
  g.elements['game-area'].handlers.pointerdown(pointer('mouse'));
  assert.equal(g.run('arrowsLeft'),18);
});
test('letterboxed fullscreen maps pointer to the visible game picture', async () => {
  const g=await game();
  g.elements['game-area'].getBoundingClientRect=()=>({top:100,width:400,height:600});
  g.run('start(); positionBow({clientY:400})');
  assert.equal(g.run('bow.y'),268);
  g.run('positionBow({clientY:250})');
  assert.equal(g.run('bow.y'),0);
  g.run('positionBow({clientY:550})');
  assert.equal(g.run('bow.y'),536);
});
test('fullscreen supports native entry and exit plus fallback when unavailable or denied', async () => {
  for (const mode of ['native','unsupported','denied']) {
    const g=await game();
    g.run("document.documentElement={classList:{toggle(name,value){this.active=value}}}");
    if(mode==='native') g.run('document.documentElement.requestFullscreen=async()=>{document.fullscreenElement=document.documentElement}; document.exitFullscreen=async()=>{document.fullscreenElement=null}');
    if(mode==='denied') g.run('document.documentElement.requestFullscreen=async()=>{throw Error("denied")}');
    await g.run('toggleFullscreen()');
    assert.equal(g.run('immersive'),true);
    assert.equal(g.elements.fullscreenButton['aria-pressed'],'true');
    assert.equal(g.run('document.documentElement.classList.active'),true);
    await g.run('toggleFullscreen()');
    assert.equal(g.run('immersive'),false);
    assert.equal(g.elements.fullscreenButton['aria-pressed'],'false');
  }
});
test('relative drag has no initial jump and ends on cancellation or pause', async () => {
  const g=await game();
  g.run('start()');
  const canvas=g.elements['game-area'];
  const event={pointerType:'touch',pointerId:4,button:0,isPrimary:false,clientY:900,preventDefault(){}};
  canvas.handlers.pointerdown(event);
  assert.equal(g.run('bow.y'),268);
  canvas.handlers.pointermove({...event,clientY:910});
  assert.equal(g.run('bow.y'),288);
  canvas.handlers.pointermove({...event,pointerId:5,clientY:100});
  assert.equal(g.run('bow.y'),288);
  canvas.handlers.pointercancel(event);
  canvas.handlers.pointermove({...event,clientY:920});
  assert.equal(g.run('bow.y'),288);
  canvas.handlers.pointerdown(event);
  g.run('pauseOrResume(); pauseOrResume()');
  canvas.handlers.pointermove({...event,clientY:920});
  assert.equal(g.run('bow.y'),288);
});
test('second finger shoots immediately while first continues dragging, with no double click', async () => {
  const g=await game();
  g.run('start()');
  const event={pointerType:'touch',pointerId:1,button:0,clientY:200,preventDefault(){}};
  g.elements['game-area'].handlers.pointerdown(event);
  g.elements.shootButton.handlers.pointerdown({...event,pointerId:2,isPrimary:false});
  assert.equal(g.run('arrowsLeft'),19);
  assert.equal(g.run('bow.empty'),true);
  g.elements.shootButton.handlers.click({detail:1});
  assert.equal(g.run('bow.empty'),true);
  g.elements['game-area'].handlers.pointermove({...event,clientY:210});
  assert.equal(g.run('bow.y'),288);
  assert.equal(g.run('movementPointer.id'),1);
  assert.equal(g.elements.shootButton['data-feedback'],'shoot');
});
test('hand preference persists and works when storage is unavailable', async () => {
  for(const blockedStorage of [false,true]) {
    const g=await game({blockedStorage});
    g.elements.handButton.handlers.click();
    assert.equal(g.run('leftHanded'),true);
    assert.equal(g.elements.handButton['aria-pressed'],'true');
    if(!blockedStorage) assert.equal(g.store.get('bowArrow.leftHanded'),'yes');
  }
});
test('mobile briefing freezes stage until Begin and returns for checkpoints', async () => {
  const g=await game();
  g.run('window.matchMedia=()=>({matches:true}); startLevel(6); update(10)');
  assert.equal(g.run('state'),'ready');
  assert.equal(g.run('remainingTime'),90);
  assert.equal(g.run('targets[0].x'),860);
  assert.equal(g.elements.stageIntro.hidden,false);
  assert.ok(g.elements.stageBrief.textContent.includes('Protect the white dove'));
  g.elements.beginButton.handlers.click();
  assert.equal(g.run('state'),'playing');
  assert.equal(g.elements.stageIntro.hidden,true);
  g.run('startLevel(4)');
  assert.ok(g.elements.stageBrief.textContent.includes('white center'));
});
test('shot feedback expires and feather damage is announced', async () => {
  const g=await game();
  g.run('start(); update(1/120)');
  assert.equal(g.elements.bowStatus.textContent,'');
  g.run('shootOrReload()');
  assert.equal(g.elements.shootButton['data-feedback'],'shoot');
  assert.ok(g.elements.bowStatus.textContent.includes('reload'));
  g.run('update(0.3)');
  assert.equal(g.elements.shootButton['data-feedback'],'');
  g.run('magicFeathers=1; receivePlayerHit()');
  assert.equal(g.elements.bowStatus.textContent,'Crow feather absorbed the hit!');
});
test('drag presets scale relative movement and persist across reloads', async () => {
  for (const [preset, expected] of [[0,281],[1,288],[2,298]]) {
    const g=await game({savedDragPreset:String(preset)});
    g.run('start()');
    const e={pointerType:'touch',pointerId:1,button:0,clientY:200,preventDefault(){}};
    g.elements['game-area'].handlers.pointerdown(e);
    g.elements['game-area'].handlers.pointermove({...e,clientY:210});
    assert.equal(g.run('bow.y'),expected);
    assert.equal(g.run('arrowsLeft'),20);
  }
  const g=await game();
  g.elements.sensitivityButton.handlers.click();
  assert.equal(g.store.get('bowArrow.dragPreset'),'2');
  const reloaded=await game({savedDragPreset:g.store.get('bowArrow.dragPreset')});
  assert.equal(reloaded.elements.sensitivityButton.textContent,'Drag: Fast');
});
test('invalid sensitivity falls back to normal and changing it ends the active drag', async () => {
  for(const value of ['bad','-1','3','1.5']) {
    const g=await game({savedDragPreset:value});
    assert.equal(g.run('dragPreset'),1);
  }
  const g=await game({blockedStorage:true});
  g.run('start(); movementPointer={id:1,y:200}');
  g.elements.sensitivityButton.handlers.click();
  assert.equal(g.run('movementPointer'),null);
  assert.equal(g.run('dragPreset'),2);
  g.elements.sensitivityButton.handlers.click();
  assert.equal(g.run('dragPreset'),0);
  g.elements.sensitivityButton.handlers.click();
  assert.equal(g.run('dragPreset'),1);
});
test('options pause active gameplay and closing does not silently resume', async () => {
  const g=await game();
  g.run('start()');
  g.elements.settingsMenu.open=true;
  g.elements.settingsMenu.handlers.toggle();
  assert.equal(g.run('state'),'paused');
  g.run('update(5)');
  assert.equal(g.run('remainingTime'),60);
  g.elements.settingsMenu.handlers.keydown({code:'Escape',preventDefault(){}});
  assert.equal(g.elements.settingsMenu.open,false);
  assert.equal(g.run('state'),'paused');
  g.run('pauseOrResume()');
  assert.equal(g.run('state'),'playing');
  assert.equal(g.elements.settingsMenu.open,false);
});
test('options leave initial and terminal states intact and restart closes them', async () => {
  const g=await game();
  for(const state of ['idle','lost','won','transition','ready']) {
    g.run("state='"+state+"'");
    g.elements.settingsMenu.open=true;
    g.elements.settingsMenu.handlers.toggle();
    assert.equal(g.run('state'),state);
  }
  g.run('start()');
  assert.equal(g.elements.settingsMenu.open,false);
});
test('native fullscreen requests landscape and releases orientation on exit', async () => {
  const g=await game();
  g.run("document.documentElement={classList:{toggle(){}},requestFullscreen:async()=>{document.fullscreenElement=document.documentElement}}; document.exitFullscreen=async()=>{document.fullscreenElement=null}; window.screen={orientation:{lock:async(value)=>{window.lockRequested=value},unlock:()=>{window.unlocked=true}}}");
  await g.run('toggleFullscreen()');
  assert.equal(g.run('window.lockRequested'),'landscape');
  assert.equal(g.run('landscapeLocked'),true);
  await g.run('toggleFullscreen()');
  assert.equal(g.run('window.unlocked'),true);
  assert.equal(g.run('landscapeLocked'),false);
});
test('denied landscape lock preserves fullscreen and unsupported API remains usable', async () => {
  const g=await game();
  g.run("document.documentElement={classList:{toggle(){}},requestFullscreen:async()=>{document.fullscreenElement=document.documentElement}}; window.screen={orientation:{lock:async()=>{throw Error('unsupported')}}}");
  await g.run('toggleFullscreen()');
  assert.equal(g.run('immersive'),true);
  assert.equal(g.run('landscapeLocked'),false);
});
test('mobile resume counts three seconds while freezing enemies, clock and shots', async () => {
  const g=await game();
  g.run('startLevel(5); window.matchMedia=()=>({matches:true}); pauseOrResume(); pauseOrResume()');
  const before=g.run('JSON.stringify(targets)');
  assert.equal(g.run('state'),'countdown');
  assert.equal(g.elements.shootButton.disabled,true);
  g.run('shootOrReload(); for(let i=0;i<360;i++) update(1/120)');
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('remainingTime'),90);
  assert.equal(g.run('arrowsLeft'),20);
  assert.equal(g.run('JSON.stringify(targets)'),before);
  g.run('update(1/120)');
  assert.ok(g.run('remainingTime<90'));
});
test('mobile countdown can be paused or interrupted by options and restart', async () => {
  const g=await game();
  g.run('start(); window.matchMedia=()=>({matches:true}); pauseOrResume(); pauseOrResume(); update(1); pauseOrResume()');
  assert.equal(g.run('state'),'paused');
  g.run('pauseOrResume()');
  assert.equal(g.run('resumeCountdown'),3);
  g.elements.settingsMenu.open=true;
  g.elements.settingsMenu.handlers.toggle();
  assert.equal(g.run('state'),'paused');
  g.run('pauseOrResume(); start()');
  assert.equal(g.run('state'),'ready');
  assert.equal(g.run('resumeCountdown'),0);
});
test('screen wake lock is requested only during fullscreen play and releases on pause', async () => {
  const g=await game();
  g.run("window.navigator={wakeLock:{request:async(type)=>{window.requestedWake=type; return {release:async()=>{window.wakeReleased=true},addEventListener(){}}}}}; start()");
  await g.run('syncScreenWakeLock()');
  assert.equal(g.run('screenWakeLock'),null);
  g.run('immersive=true');
  await g.run('syncScreenWakeLock()');
  assert.equal(g.run('window.requestedWake'),'screen');
  assert.equal(g.elements.wakeStatus.textContent,'Screen awake: active');
  g.run('pauseOrResume()');
  assert.equal(g.run('screenWakeLock'),null);
  assert.equal(g.run('window.wakeReleased'),true);
});
test('pending wake request is released if play ends before acquisition; denied API is harmless', async () => {
  const g=await game();
  g.run("window.navigator={wakeLock:{request:()=>new Promise(resolve=>window.resolveWake=resolve)}}; start(); immersive=true; window.pendingWake=syncScreenWakeLock(); setState('lost'); window.resolveWake({release:async()=>{window.wakeReleased=true},addEventListener(){}})");
  await g.run('window.pendingWake');
  assert.equal(g.run('screenWakeLock'),null);
  assert.equal(g.run('window.wakeReleased'),true);
  g.run("window.navigator.wakeLock.request=async()=>{throw Error('denied')}; start()");
  await g.run('syncScreenWakeLock()');
  assert.equal(g.run('state'),'playing');
  assert.equal(g.run('screenWakeLock'),null);
  assert.equal(g.elements.wakeStatus.textContent,'Screen awake: unavailable');
});
test('defeat reports timer, ammunition and unprotected enemy contact', async () => {
  for(const [setup,reason] of [
    ['remainingTime=0; checkGameOver()','Time ran out.'],
    ['arrowsLeft=0; arrows=[]; checkGameOver()','No arrows left.'],
    ['receivePlayerHit()','An enemy hit you with no crow feathers left.']
  ]) {
    const g=await game();
    g.run('start(); '+setup);
    assert.equal(g.run('defeatReason'),reason);
    assert.ok(g.elements.bowStatus.textContent.includes(reason));
    assert.ok(g.elements.bowStatus.textContent.includes('Restart'));
    g.run('start()');
    assert.equal(g.run('defeatReason'),'');
  }
});
test('messenger failure identifies friendly fire and escaped enemies', async () => {
  for(const [setup,reason] of [
    ['dove.x=150; dove.y=280; arrows=[{x:120,y:290,w:50,h:5}]','Your arrow hit the messenger dove.'],
    ['targets[0].x=-41','A vulture escaped. The message is unsafe.']
  ]) {
    const g=await game();
    g.run('startLevel(5); targets=[]; checkGameOver(); nextLevel(); '+setup+'; update(1/120)');
    assert.equal(g.run('defeatReason'),reason);
    assert.ok(g.elements.bowStatus.textContent.includes('Continue'));
    g.run('continueCheckpoint()');
    assert.equal(g.run('defeatReason'),'');
  }
});
test('page has no duplicate element ids', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});
test('every target type draws valid frames alive and through its whole hit animation', async () => {
  const g = await game();
  g.run('var drawn=[]; drawSprite=(name,box,frame=0)=>drawn.push([name,frame])');
  g.run(`for (const level of LEVELS) for (const target of createTargets(level)) {
    for (let i=0;i<60;i++) { target.motionTime=i/30; renderTarget(target); targetTypeOf(target).drawFront?.(target); }
    target.hit=true;
    for (let i=0;i<120;i++) { target.popTime=i/120*Math.min(2.5, targetTypeOf(target).popDuration); renderTarget(target); targetTypeOf(target).drawFront?.(target); }
  }`);
  const { SPRITES } = readConfig();
  const seen = new Map();
  for (const [name, frame] of JSON.parse(g.run('JSON.stringify(drawn)'))) seen.set(name, (seen.get(name) ?? new Set()).add(frame));
  for (const [name, frames] of seen) {
    assert.ok(SPRITES[name], name);
    assert.deepEqual([...frames].sort((a, b) => a - b), Array.from({ length: SPRITES[name].frames }, (_, i) => i), name);
  }
  for (const name of ['candle', 'candle_pop', 'grave', 'glow', 'soul', 'balloon_red', 'balloon_yellow', 'balloon_yellow_pop', 'bubble_pop', 'butterfly', 'slime_pop', 'fireball_pop', 'vulture_pop', 'whirl_pop', 'tree', 'tree_pop', 'target', 'pyronian', 'pyronian_pop', 'fairy']) assert.ok(seen.has(name), name);
});
test('page loads every script and every level has a complete target type', async () => {
  const root = path.join(__dirname, '..');
  const files = ['js', 'js/targets'].flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(name => name.endsWith('.js')).map(name => dir + '/' + name));
  const loaded = [...page.matchAll(/<script src="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual([...loaded].sort(), files.sort());
  assert.equal(loaded[loaded.length - 1], 'js/main.js');
  const g = await game();
  assert.equal(g.run('LEVELS.every(level => { const type = TARGET_TYPES[level.targetType]; return type && type.popDuration > 0 && [type.create, type.move, type.draw].every(fn => typeof fn === "function"); })'), true);
});
(async () => {
  let failures=0;
  for (const {name,fn} of tests) {
    try { await fn(); console.log('PASS ' + name); }
    catch (error) { failures++; console.error('FAIL ' + name, error); }
  }
  if (failures) process.exitCode=1;
})();

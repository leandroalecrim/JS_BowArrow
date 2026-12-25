const assert = require('assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { paletteOf } = require('../scripts/art/drawings.js');
const { readPng } = require('../scripts/png.js');
const { BACKGROUNDS, TERRACES, drawBackground } = require('../scripts/art/backgrounds.js');
const { CUTSCENE_PICTURES, FIRST_NAME, LETTERS, drawCutscenePicture } = require('../scripts/art/cutscenes.js');
const { encodeIndexedPng } = require('../scripts/png.js');
const { drawGameOverPicture } = require('../scripts/art/gameover.js');
const { INTERFACE } = require('../scripts/art/interface.js');
const { toImage } = require('../scripts/build-interface.js');
const { readConfig, buildSilhouettes } = require('../scripts/build-silhouettes.js');
// Load the same scripts, in the same order, as the page does.
const page = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
const scripts = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => {
  const filename = path.join(__dirname, '..', src);
  return new vm.Script(fs.readFileSync(filename, 'utf8'), { filename });
});
async function game({ blockedStorage = false, failImage = false, failScenes = false, savedCheckpoint = null, savedDragPreset = null, saved = {}, languages = null } = {}) {
  const elements = {};
  const store = new Map(Object.entries(saved));
  if (savedDragPreset !== null) store.set('bowArrow.dragPreset', savedDragPreset);
  if (savedCheckpoint !== null) store.set('tallowKing.checkpoint', savedCheckpoint);
  const context = new Proxy({}, { get: (target, name) => target[name] ?? (() => {}) });
  function element(id) {
    return elements[id] ||= { textContent: '', handlers: {}, addEventListener(type, fn) { this.handlers[type] = fn; }, setAttribute(name, value) { this[name] = value; }, getContext() { return context; }, focus() {}, setPointerCapture() {}, getBoundingClientRect() { return { top: 100, height: 300 }; } };
  }
  // The list of levels is built by the game.
  element('levelList').replaceChildren = function (...cards) { this.children = cards; };
  const createElement = () => ({ getContext() { return context; }, style: {}, handlers: {}, addEventListener(type, fn) { this.handlers[type] = fn; }, setAttribute(name, value) { this[name] = value; }, append(...children) { this.children = children; } });
  // The elements with fixed words, as the page has them.
  const fixed = [...page.matchAll(/<(\w+)([^>]*\sdata-(?:text|title|label)=[^>]*)>([^<]*)/g)].map(([, tag, attributes, textContent]) => ({
    tag, textContent, ...Object.fromEntries([...attributes.matchAll(/([\w-]+)="([^"]*)"/g)].map(([, name, value]) => [name, value])),
    dataset: Object.fromEntries([...attributes.matchAll(/data-(text|title|label)="([^"]*)"/g)].map(([, name, value]) => [name, value])),
    setAttribute(name, value) { this[name] = value; },
  }));
  const sandbox = {
    document: { createElement, querySelectorAll: selector => fixed.filter(({ dataset }) => selector.slice(6, -1) in dataset), querySelector: () => element('game-area'), getElementById: element, handlers: {}, addEventListener(type, fn) { this.handlers[type] = fn; } },
    window: { requestAnimationFrame() {}, addEventListener() {}, navigator: languages && { languages, language: languages[0] } },
    localStorage: { getItem(key) { if (blockedStorage) throw Error('blocked'); return store.get(key) ?? null; }, removeItem(key) { if (blockedStorage) throw Error('blocked'); store.delete(key); }, setItem(key, value) { if (blockedStorage) throw Error('blocked'); store.set(key, value); } },
    Image: class { set src(value) { this.path = value; queueMicrotask(() => failImage || (failScenes && value.includes('backgrounds/')) ? this.onerror() : this.onload()); } },
  };
  vm.createContext(sandbox);
  const run = code => vm.runInContext(code, sandbox);
  for (const script of scripts) script.runInContext(sandbox);
  await new Promise(resolve => setImmediate(resolve));
  return { run, elements, store, fixed };
}
// Skips the scene on screen, if there is one.
const SKIP = 'if (state === "cutscene") endCutscene();';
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
  const { SPRITES, SHEET_WIDTH } = readConfig();
  const used = Object.keys(SPRITES);
  for (const [name, { w, h, frames }] of Object.entries(SPRITES)) {
    const { width, height, data } = readPng(path.join(__dirname, '../images', name + '.png'));
    const columns = Math.min(frames, Math.floor(SHEET_WIDTH / w));
    assert.deepEqual([width, height], [w * columns, h * Math.ceil(frames / columns)], name);
    // Hard edges, and only the colors of the sprite's own palette.
    const palette = new Set(paletteOf(name).map(hex => parseInt(hex.slice(1) + 'ff', 16)));
    for (let i = 0; i < data.length; i += 4) assert.ok(data[i + 3] === 0 || palette.has(data.readUInt32BE(i)), name + ' leaves the palette');
    for (let frame = 0; frame < frames; frame++) {
      let visible = 0;
      const from = g.run(`framePlace('${name}', ${frame})`);
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) visible += data[((from.y + y) * width + from.x + x) * 4 + 3] > 0;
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
    return g.run(`startLevel(3); aimLine = false; tintedScene = (name, scene, img) => ({ path: img.path }); targets = []; var calls = []; ctx.drawImage = img => calls.push(img.path); ctx.fillRect = () => calls.push(ctx.fillStyle);
      drawSprite = () => {}; render(); calls.join()`);
  };
  // The dark picture first, then what the lights show of it.
  assert.match(await drawn(), /^images\/backgrounds\/swamp\.png,/);
  assert.equal(await drawn({ failScenes: true }), '#48566d');
});
test('at night only what burns lights the scene, and nothing gives away what hides', async () => {
  const g = await game();
  const lights = code => JSON.parse(g.run('JSON.stringify((() => { ' + code + ' })())'));
  for (let level = 0; level < g.run('LEVELS.length'); level++) {
    g.run(`startLevel(${level}); ${SKIP} for (let i = 0; i < 240; i++) update(1/120)`);
    for (const { x, y, r, strength = 1 } of lights('return nightLights()')) {
      assert.ok([x, y].every(Number.isFinite) && r > 0 && strength >= 0 && strength <= 1, 'level ' + (level + 1));
    }
    const [before, after] = lights('const seen = () => JSON.stringify([bow, targets, stage]); const a = seen(); nightLights(); return [a, seen()]');
    assert.equal(before, after);
    // The lantern and the moon stay when everything is out.
    g.run('targets.forEach(t => { t.hit = true; })');
    assert.equal(lights('return nightLights()').length, lights('return currLevel.moon ? 1 : 0') + 1, 'level ' + (level + 1));
  }
  // The wolves in the dark, a sleeping statue, a villager and a candle under the water.
  assert.equal(g.run('TARGET_TYPES.wolf.light'), undefined);
  assert.equal(g.run('TARGET_TYPES.statue.light({ hit: false, awake: false })'), null);
  assert.equal(g.run('TARGET_TYPES.servant.light({ hit: false, window: [0, 0], friendly: true })'), null);
  assert.equal(g.run('startLevel(3); TARGET_TYPES.drowned.light(Object.assign(targets[0], { dive: DIVE.up + 1 }))'), null);
});
test('no two scripts give the same name to a function', () => {
  const names = [...page.matchAll(/<script src="([^"]+)"/g)].flatMap(([, src]) => [...fs.readFileSync(path.join(__dirname, '..', src), 'utf8').matchAll(/^function (\w+)/gm)].map(([, name]) => name));
  assert.deepEqual(names.filter((name, i) => names.indexOf(name) !== i), []);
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
      const [before, after, drawn] = JSON.parse(g.run(`bow.y=${y}; drawn=[]; var snapshot=()=>JSON.stringify([bow, targets, arrows, stage, globs, score, arrowsLeft, remainingTime]);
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
  for (const name of ['lift_timber', 'lift_cloth', 'lift_iron', 'chain', 'rope', 'vine', 'perch_vine', 'raft', 'edran_steps', 'crows']) assert.ok(seen.has(name), name);
  // Before the first level the menu already shows the archer in the first scene.
  g.run('currLevel=null');
  assert.equal(g.run('currentRide() === RIDES.grave_hoist'), true);
});
test('in the pines the archer walks as far as he moves, and stands when he stops', async () => {
  const g = await game();
  g.run('startLevel(5); state="playing"; targets=[]; bow.y=300');
  const walk = (speed, seconds) => JSON.parse(g.run(`var seen=[]; for (let i=0;i<${seconds * 60};i++) { bow.y+=${speed}/60; updateSteps(1/60); seen.push(steps.frame); } JSON.stringify(seen)`));
  assert.deepEqual([...new Set(walk(0, 0.5))], [0]);
  // Fast steps are long and slow ones short; going back plays them the other way round.
  const away = walk(-200, 1).slice(30);
  assert.ok(away.every(step => step > 40 && step <= 60) && new Set(away).size > 8, away.join());
  assert.equal(walk(0, 1).pop(), 0);
  const slow = walk(30, 1).slice(30);
  assert.ok(slow.every(step => step > 0 && step <= 20), slow.join());
  const turns = walk(40, 1).slice(30).filter((step, i, all) => i && step !== all[i - 1]);
  assert.ok(turns.filter((step, i) => i && step < turns[i - 1]).length > turns.length / 2, turns.join());
  // A wolf never leaves the ground.
  assert.ok(g.run('WOLF_FIRST_LANE + SPRITES.wolf.h') > 62);
  assert.ok(g.run('LEVELS.every(({ ride }) => !RIDES[ride].walks || ["draw", "release", "empty"].every(name => ["", "_named"].every(garb => SPRITES["archer_" + name + garb + "_walk"])))'));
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
  assert.ok(g.elements.overlayText.textContent.includes('Hitting a villager costs'));
  g.run("nextLevel(); endCutscene(); loseGame('time')");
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
  assert.equal(g.elements.levelName.textContent, 'The Hollow Joust');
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
test('HUD shows a feather for each one carried and marks the warning of a hit', async () => {
  const g = await game();
  g.run('start(); magicFeathers=2; updateInfo()');
  assert.equal(g.elements.featherStat['data-count'], '2');
  assert.equal(g.elements.bowStatus['data-warning'], 'false');
  g.run('receivePlayerHit()');
  assert.equal(g.elements.featherStat['data-count'], '1');
  assert.equal(g.elements.bowStatus['data-warning'], 'true');
  assert.equal(g.elements.bowStatus.textContent, 'Crow feather absorbed the hit!');
  g.run("loseGame('hit')");
  assert.deepEqual([g.elements.bowStatus['data-warning'], g.elements.bowStatus['data-lost']], ['false', 'true']);
});
test('Options and How to play open from the menu and go back to it', async () => {
  const g = await game();
  const { settingsMenu, helpMenu, optionsButton, closeOptionsButton, closeHelpButton } = g.elements;
  assert.equal(optionsButton.hidden, false);
  optionsButton.handlers.click();
  assert.equal(settingsMenu.open, true);
  closeOptionsButton.handlers.click();
  assert.equal(settingsMenu.open, false);
  helpMenu.open = true;
  closeHelpButton.handlers.click();
  assert.equal(helpMenu.open, false);
  // Escape leaves the page of help, not the pause.
  g.run('start(); pauseOrResume()');
  helpMenu.open = true;
  let used = false;
  helpMenu.handlers.keydown({ code: 'Escape', preventDefault() { used = true; } });
  assert.deepEqual([helpMenu.open, used, g.run('state')], [false, true, 'paused']);
  g.run('setState("ready")');
  assert.equal(optionsButton.hidden, true);
});
test('the pictures of the menus and the HUD exist, are used and are up to date with their drawings', () => {
  const folder = path.join(__dirname, '../images/interface');
  const style = fs.readFileSync(path.join(__dirname, '../css/style.css'), 'utf8');
  assert.deepEqual(fs.readdirSync(folder).sort(), Object.keys(INTERFACE).map(name => name + '.png').sort());
  for (const [name, draw] of Object.entries(INTERFACE)) {
    const { width, height, data } = readPng(path.join(folder, name + '.png'));
    const drawn = toImage(draw());
    assert.ok(width === drawn.width && height === drawn.height && data.equals(drawn.data), name + ' is out of date');
    assert.ok(style.includes('interface/' + name + '.png'), name + ' is not used');
  }
  for (const [, file] of style.matchAll(/url\("\.\.\/([^"]+)"\)/g)) assert.ok(fs.existsSync(path.join(__dirname, '..', file)), file);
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
  assert.equal(g.run(SKIP+' state'), 'won');
  assert.equal(g.run('score'), 220);
  assert.equal(g.elements.score.textContent, '220');
  assert.equal(g.elements.highScore.textContent, 'High Score: 220');
  assert.equal(g.store.get('tallowKing.highScore'), '220');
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
// Levels 2 to 12. fly() puts an arrow in the air whose tip starts at x, on row y, and lets it go on for some seconds.
const FLY = 'var fly = (x, y, seconds = 0.5) => { arrows = [{ x: x - 50, y: y - 2, w: 50, h: 5 }]; for (let i = 0; i < seconds * 120; i++) update(1/120); };';
async function level(id, setup = '') {
  const g = await game();
  g.run(FLY + 'startLevel(' + (id - 1) + ');' + setup);
  return g;
}
test('hits score once and only the tip of the arrow hits', async () => {
  const g = await level(8, 'var moth=targets[0]; Object.assign(moth,{x:300,y:300,baseY:300,speed:0,phase:0}); targets=[moth, targets[1]]; targets[1].x=700; targets[1].speed=0');
  // An arrow whose shaft crosses the moth, with the tip already past it.
  g.run('fly(362, 322, 0.05)');
  assert.equal(g.run('moth.hit'), false);
  g.run('fly(296, 322)');
  assert.deepEqual([g.run('moth.hit'), g.run('score')], [true, 10]);
  g.run('targets=targets.slice(0,2); fly(296, 322, 0.1)');
  assert.equal(g.run('score'), 10);
});
test('arrows cannot hit enemies that are still off screen', async () => {
  const g = await level(8, 'targets=targets.slice(0,1); Object.assign(targets[0],{x:802,y:300,baseY:300,speed:0,phase:0}); fly(796, 322, 0.1)');
  assert.equal(g.run('targets[0].hit'), false);
});
test('pause freezes every level, targets and stage alike', async () => {
  for (let id = 1; id <= 12; id++) {
    const g = await level(id, 'update(0.5)');
    const before = g.run('JSON.stringify([targets, stage, globs, remainingTime])');
    g.run('pauseOrResume(); update(2)');
    assert.equal(g.run('JSON.stringify([targets, stage, globs, remainingTime])'), before, 'level ' + id);
  }
});
test('every level runs to its end without a player and never wins alone', async () => {
  for (let id = 1; id <= 12; id++) {
    const g = await level(id, 'receivePlayerHit=()=>{}; for (let i=0; i<currLevel.time*60+60 && state==="playing"; i++) { update(1/60); if (i%30===0) render(); }');
    // Enemies end by touching the archer, here without harm; everything else has to be shot.
    if (![6, 7, 8].includes(id)) assert.equal(g.run('state'), 'lost', 'level ' + id);
  }
});
test('level 2 villagers cost points and time, give nothing back and do not block the end', async () => {
  const g = await level(2, 'for(let i=0;i<360;i++) update(1/120); score=25; var before=[arrowsLeft, remainingTime]; var man=targets.find(t=>t.friendly&&t.window&&visitShown(t)===1); registerTargetHit(man)');
  assert.deepEqual([g.run('score'), g.run('arrowsLeft-before[0]'), g.run('remainingTime-before[1]'), g.run('levelHits')], [15, 0, -5, 0]);
  g.run('targets.filter(t=>!t.friendly).forEach(t=>t.hit=true); checkGameOver()');
  assert.equal(g.run('state'), 'transition');
});
test('level 2 visitors share the windows and are out of reach while hidden', async () => {
  const g = await level(2);
  for (let i = 0; i < 60; i++) {
    g.run('for(let i=0;i<60;i++) update(1/120)');
    const seen = JSON.parse(g.run('JSON.stringify(targets.filter(t=>t.window).map(t=>[currLevel.windows.indexOf(t.window), t.friendly]))'));
    assert.equal(new Set(seen.map(([place]) => place)).size, seen.length, 'one visitor per window');
    assert.ok(seen.filter(([, friendly]) => !friendly).length <= 4 && seen.filter(([, friendly]) => friendly).length <= 3);
  }
  g.run('var t=targets.find(t=>t.window); t.shown=0; arrows=[]');
  assert.equal(g.run('targetCollision({x:t.x-30,y:t.window[1]+30,w:50,h:5}, t)'), false);
});
test('level 3 statues stop arrows asleep, and a melting one takes its neighbors but no more', async () => {
  const g = await level(3, 'fly(420, 140)');
  assert.deepEqual([g.run('targets[0].hit'), g.run('arrows.length')], [false, 0]);
  g.run('targets[0].awake=true; targets[0].wakeAt=0; targets[0].motionTime=0; fly(420, 140)');
  // 440 and 512 stand side by side; 650 is too far.
  assert.equal(g.run('targets.map(t=>+t.hit).join("")'), '1100000000000000');
  assert.equal(g.run('score'), 20);
});
test('level 3 statues turn to stone again halfway, stop arrows there and then go on', async () => {
  const g = await level(3, 'var t=targets[0]; targets=[t]; receivePlayerHit=()=>{}; var until=(done,most=20)=>{let time=0; while(!done()&&time<most){update(1/120); time+=1/120} return time}; until(()=>t.speed>0)');
  g.run('until(()=>!t.awake)');
  const middle = g.run('(440 + bow.x + bow.w) / 2');
  assert.ok(Math.abs(g.run('t.x') - middle) < 1);
  assert.equal(g.run('targetSprite(t)'), 'statue');
  // Stone: it stays, and an arrow stops on it.
  g.run('var x=t.x; arrows=[{x:t.x-60,y:t.y+30,w:50,h:5}]');
  assert.ok(Math.abs(g.run('until(()=>t.awake)') - g.run('STONE_TIME')) < 0.05);
  assert.deepEqual([g.run('t.hit'), g.run('arrows.length'), g.run('t.x === x')], [false, 0, true]);
  // It rests once on each way.
  assert.ok(g.run('until(()=>t.x>700)') < 20);
  assert.equal(g.run('t.awake'), true);
  g.run('until(()=>!t.awake)');
  assert.ok(Math.abs(g.run('t.x') - g.run('(WIDTH + bow.x + bow.w) / 2')) < 1);
});
test('level 4 flames go out only in order, and a wrong one lights the last again without paying twice', async () => {
  const g = await level(4, 'targets.forEach(t=>{t.dive=1}); var inOrder=[...targets].sort((a,b)=>a.order-b.order); var shoot=t=>{t.dive=1; targetTypeOf(t).move(t,0); arrows=[{x:t.x-44,y:t.y+15,w:50,h:5}]; for(let i=0;i<30;i++) update(1/120)}');
  g.run('shoot(inOrder[0])');
  assert.deepEqual([g.run('inOrder[0].hit'), g.run('score')], [true, 10]);
  g.run('shoot(inOrder[5])');
  assert.deepEqual([g.run('inOrder[5].hit'), g.run('inOrder[0].hit'), g.run('arrows.length')], [false, false, 0]);
  const arrows = g.run('arrowsLeft');
  g.run('shoot(inOrder[0])');
  assert.deepEqual([g.run('inOrder[0].hit'), g.run('score'), g.run('arrowsLeft'), g.run('levelHits')], [true, 10, arrows + 1, 1]);
});
test('level 4 candles under the water are out of reach', async () => {
  const g = await level(4, 'var t=targets.find(isAmber); t.dive=DIVE.up+0.5; targetTypeOf(t).move(t,0); arrows=[]');
  assert.equal(g.run('Array.from({length:60},(_,i)=>targetCollision({x:t.x-40,y:t.water-50+i,w:50,h:5},t)).some(Boolean)'), false);
});
test('level 4 has two amber flames, to put out in any order, and lights the last one put out again', async () => {
  const g = await level(4, 'targets.forEach(t=>{t.dive=1}); var inOrder=[...targets].sort((a,b)=>a.order-b.order); var shoot=t=>{t.dive=1; targetTypeOf(t).move(t,0); arrows=[{x:t.x-44,y:t.y+15,w:50,h:5}]; for(let i=0;i<30;i++) update(1/120)}; var amber=()=>inOrder.map((t,i)=>isAmber(t)?i:-1).filter(i=>i>=0).join()');
  assert.equal(g.run('amber()'), '0,1');
  g.run('shoot(inOrder[1])');
  assert.equal(g.run('amber()'), '0,2');
  g.run('shoot(inOrder[0])');
  assert.equal(g.run('amber()'), '2,3');
  // The second flame went out before the first one.
  g.run('shoot(inOrder[7])');
  assert.deepEqual([g.run('inOrder[0].hit'), g.run('inOrder[1].hit'), g.run('amber()')], [false, true, '0,2']);
});
test('level 4 amber candles stay up for 8 seconds and pale ones for 4.8', async () => {
  const g = await level(4, 'var up=t=>{t.dive=0; let time=0; do { updateTargetMotion(t, 1/120); time+=1/120 } while(afloat(t)>0); return time}');
  assert.ok(Math.abs(g.run('up(targets.find(isAmber))') - 8) < 0.05);
  assert.ok(Math.abs(g.run('up(targets.find(t=>!isAmber(t)))') - 4.8) < 0.05);
});
test('level 5 bones stop arrows and leave gaps to shoot through', async () => {
  const g = await level(5, 'targets.forEach(t=>t.x=2000); STAGES.mill.update=()=>{}; var all=stage.columns; var pass=(i,y)=>{stage.columns=[all[i]]; arrows=[{x:80,y,w:50,h:5}]; for(let n=0;n<480;n++) update(1/120); return arrows.length}');
  [184, 144, 120].forEach((opening, i) => {
    const middle = 280;
    assert.equal(g.run(`pass(${i}, ${middle})`), 1);
    // Near both ends of the opening, and the bones above and below.
    assert.equal(g.run(`pass(${i}, ${middle - opening / 2 + 4})`), 1);
    assert.equal(g.run(`pass(${i}, ${middle + opening / 2 - 10})`), 1);
    assert.equal(g.run(`pass(${i}, ${middle - opening / 2 - 40})`), 0);
    assert.equal(g.run(`pass(${i}, ${middle + opening / 2 + 30})`), 0);
  });
});
test('level 5 openings line up at every rest, each column turns its own way and every soul can be reached', async () => {
  const g = await level(5, 'var middles=time=>{stage.time=time; return stage.columns.map(millOpening)}; var cycle=MILL_REST+MILL_TURN');
  // The same height, give or take whole turns of the column.
  g.run('var apart=time=>middles(time).map((y,i)=>{const {spacing}=stage.columns[i]; const off=(((y-middles(time)[0])%spacing)+spacing)%spacing; return Math.min(off,spacing-off)}).reduce((a,b)=>Math.max(a,b))');
  for (let rest = 0; rest < 6; rest++) {
    for (const time of ['0.01', 'MILL_REST/2', 'MILL_REST']) assert.ok(g.run(`apart(${rest}*cycle+${time})`) < 0.01);
    const moved = JSON.parse(g.run(`JSON.stringify(middles(${rest}*cycle+MILL_REST+MILL_TURN*0.75).map((y,i)=>Math.sign(y-middles(${rest}*cycle+MILL_REST)[i])))`));
    assert.deepEqual(moved, [1, -1, 1]);
    // No jump when a turn ends.
    assert.ok(g.run(`var a=middles(${rest + 1}*cycle-0.001), b=middles(${rest + 1}*cycle+0.001); a.every((y,i)=>{const {spacing}=stage.columns[i]; const off=(((b[i]-y)%spacing)+spacing)%spacing; return Math.min(off,spacing-off)<0.1})`));
  }
  // An arrow shot when a rest begins gets to some rest's way through, at the height of each soul.
  const reached = JSON.parse(g.run(`JSON.stringify(targets.map(({baseY,h})=>currLevel.openings.some((_,rest)=>{for(let y=baseY;y<baseY+h;y+=4){stage.time=rest*cycle; arrows=[{x:80,y,w:50,h:5}]; let clear=true; const kept=targets; targets=[]; for(let n=0;n<330&&clear;n++){stage.time+=1/120; arrows[0].x+=ARROW_SPEED/120; clear=!STAGES.mill.blocks(arrows[0])} targets=kept; arrows=[]; if(clear) return true} return false})))`));
  assert.deepEqual(reached, Array(10).fill(true));
});
test('level 6 shows wolves only by the lantern or when they are close', async () => {
  const g = await level(6, 'var seen=x=>{const names=[];const old=drawSprite;drawSprite=n=>names.push(n);targets[0].x=x;targets[0].motionTime=1;renderTarget(targets[0]);drawSprite=old;return names.join()}; stage.time=2');
  assert.equal(g.run('seen(600)'), 'wolf_eyes');
  assert.equal(g.run('seen(150)'), 'wolf,wolf_eyes');
  assert.equal(g.run('stage.time=0.4; seen(600)'), 'wolf,wolf_eyes');
});
test('enemies cost a feather or the game on contact, and only by their visible part', async () => {
  const g = await level(6, 'targets=targets.slice(0,2); targets.forEach(t=>{t.speed=0;t.veer=0;t.x=600}); magicFeathers=1; Object.assign(targets[0],{x:50,lane:bow.y+20}); update(1/120)');
  assert.deepEqual([g.run('state'), g.run('magicFeathers'), g.run('score')], ['playing', 0, 0]);
  g.run('protectionTime=0; Object.assign(targets[1],{x:86,lane:bow.y+70}); update(1/120)');
  assert.equal(g.run('state'), 'playing');
  g.run('Object.assign(targets[1],{x:50,lane:bow.y+20}); update(1/120)');
  assert.equal(g.run('state'), 'lost');
});
test('level 7 knights lose the shield, then the flame, and come back when they pass', async () => {
  const g = await level(7, 'targets=targets.slice(0,2); targets.forEach(t=>t.speed=0); targets[0].x=400; var y=targets[0].y+30; fly(390, y)');
  assert.deepEqual([g.run('targets[0].shield'), g.run('targets[0].hit'), g.run('arrows.length')], [false, false, 0]);
  g.run('fly(390, y)');
  assert.deepEqual([g.run('targets[0].hit'), g.run('score')], [true, 20]);
  g.run('targets[1].x=-90; update(1/120)');
  assert.deepEqual([g.run('targets[1].hit'), g.run('targets[1].x>=WIDTH')], [false, true]);
});
test('level 8 moths split in two, and the small ones do not', async () => {
  const g = await level(8, 'targets.forEach(t=>t.speed=0); registerTargetHit(targets[0]); targetTypeOf(targets[0]).onArrowHit({}, targets[0])');
  assert.equal(g.run('targets.length'), 11);
  assert.equal(g.run('targets.filter(t=>t.type==="mothling"&&!t.hit).length'), 2);
  assert.equal(g.run('TARGET_TYPES.mothling.onArrowHit'), undefined);
});
test('level 9 furnaces can only be put out through the open hatch', async () => {
  const g = await level(9, 'var t=targets[3]; targets=[t, targets[0]]; var shoot=(clock,dy)=>{t.phase=clock; t.motionTime=0; t.spits=0; fly(t.x-6, t.y+dy, 0.2); return [t.hit, arrows.length].join()}');
  assert.equal(g.run('shoot(5, 36)'), 'false,0', 'closed');
  assert.equal(g.run('shoot(0.5, 15)'), 'false,0', 'the pot');
  assert.equal(g.run('shoot(0.5, 36)'), 'true,0');
  assert.equal(g.run('arrowsLeft'), 21);
  g.run('fly(t.x-6, t.y+36, 0.2)');
  assert.equal(g.run('arrows.length'), 0, 'a cold furnace still stops arrows');
});
test('boiling tallow lands where it was aimed and costs a feather or the game', async () => {
  const g = await level(1, 'magicFeathers=1; throwGlob(600,200,bow.y+30,2); for(let i=0;i<239;i++) update(1/120)');
  assert.deepEqual([g.run('magicFeathers'), g.run('state'), g.run('globs.length')], [0, 'playing', 0]);
  g.run('protectionTime=0; throwGlob(600,200,bow.y+30,2); for(let i=0;i<240;i++) update(1/120)');
  assert.equal(g.run('state'), 'lost');
  const missed = await level(1, 'throwGlob(600,200,bow.y+30,2); bow.y=500; for(let i=0;i<600;i++) update(1/120)');
  assert.deepEqual([missed.run('state'), missed.run('globs.length')], ['playing', 0]);
});
test('level 9 tallow takes 4.4 seconds to reach the archer and each hatch waits for an arrow shot 3 seconds after it opens', async () => {
  const g = await level(9, 'magicFeathers=1; targets=[targets[3]]; var t=targets[0]; Math.random=()=>0.5; t.phase=VAT.period-1/120; t.motionTime=0; t.spits=0; update(1/120); update(1/120); var landed=0; for(let i=0;i<600;i++){ if(!landed && magicFeathers===0) landed=i/120; update(1/120); }');
  const landed = g.run('landed');
  assert.ok(landed > 3.6 && landed <= 4.45, 'landed ' + landed);
  // From the height of each hatch, as a player shoots, with the other furnaces in place.
  for (let index = 0; index < 8; index++) {
    const shot = await level(9, `magicFeathers=99; var t=targets[${index}]; t.phase=0; t.motionTime=0; t.spits=0; receivePlayerHit=()=>{}; for(let i=0;i<2.9*120;i++) update(1/120); moveBowTo(t.y+36-bow.h/2); shootOrReload(); for(let i=0;i<4*120;i++) update(1/120)`);
    assert.equal(shot.run('t.hit'), true, 'furnace ' + index);
  }
});
test('level 10 procession walks only while the bell rings and the ringer needs three arrows', async () => {
  const g = await level(10, 'var x=()=>targets[1].x; var start=x(); for(let i=0;i<120;i++) update(1/120)');
  assert.equal(g.run('x()===start'), true);
  g.run('for(let i=0;i<120;i++) update(1/120)');
  assert.equal(g.run('x()<start'), true);
  g.run('for(let i=0;i<120;i++) update(1/120); var rest=x(); for(let i=0;i<60;i++) update(1/120)');
  assert.equal(g.run('x()===rest'), true);
  g.run('var ringer=targets[0]; targets.slice(1).forEach(t=>t.y=-500);');
  for (const lives of [2, 1]) {
    g.run('fly(ringer.x-10, ringer.y+30, 0.15)');
    assert.deepEqual([g.run('ringer.lives'), g.run('ringer.hit'), g.run('state')], [lives, false, 'playing']);
  }
  g.run('fly(ringer.x-10, ringer.y+30, 0.15)');
  assert.equal(g.run('state'), 'transition');
});
test('level 11 slabs stop straight arrows and every niche can be reached by a bounce', async () => {
  const g = await level(11, 'var bare=targets[3]; arrows=[{x:bare.x-60,y:bare.y+20,w:50,h:5}]; for(let i=0;i<60;i++) update(1/120)');
  assert.deepEqual([g.run('bare.hit'), g.run('arrows.length')], [false, 0]);
  const reached = JSON.parse(g.run('var all=targets; for(let pass=0;pass<4;pass++) for(let y=0;y<=536&&state==="playing";y+=4){ remainingTime=99; arrowsLeft=9; bow.empty=false; bow.y=y; shootOrReload(); for(let i=0;i<1500&&arrows.length&&state==="playing";i++) update(1/120); } JSON.stringify(all.filter(t=>t.hit).map(t=>t.x))'));
  assert.equal(reached.length, 10);
});
test('level 11 dots follow the flight of the arrow', async () => {
  const g = await level(11, 'bow.y=230; var path=cryptPath(2); shootOrReload(); var worst=0; for(const p of path){ update(1/120); if(!arrows.length) break; worst=Math.max(worst, Math.hypot(arrows[0].flight.tx-p.x, arrows[0].flight.ty-p.y)); }');
  assert.ok(g.run('path.length') > 100);
  assert.ok(g.run('worst') < 2, 'off by ' + g.run('worst'));
});
test('level 12 king lights his candles again without paying twice, and only a dark crown wins', async () => {
  const g = await level(12, 'receivePlayerHit=()=>{}; update(1/120); registerTargetHit(targets[2])');
  assert.equal(g.run('score'), 30);
  g.run('for(let i=0;i<120*(KING.relight-0.5);i++) update(1/120)');
  assert.equal(g.run('targets[2].hit'), true);
  g.run('for(let i=0;i<120;i++) update(1/120)');
  assert.deepEqual([g.run('targets[2].hit'), g.run('targets[2].paid')], [false, true]);
  g.run('registerTargetHit(targets[2])');
  assert.equal(g.run('score'), 30);
  g.run('targets.forEach(t=>{if(!t.hit) registerTargetHit(t)}); checkGameOver()');
  assert.equal(g.run(SKIP+' state'), 'won');
});
test('level 12 every candle of the crown can be shot from the lift, and the king stops arrows', async () => {
  const g = await level(12);
  for (let i = 0; i < 7; i++) {
    g.run('startLevel(11); stage.attack=1e9; var c=' + i + '; targets.forEach((t,i)=>{if(i<c) t.hit=true}); update(1/120)');
    // From the left the candles behind are seen between the others or once those are out.
    g.run('fly(targets[c].x-4, targets[c].y+10, 0.15)');
    assert.equal(g.run('targets[c].hit'), true, 'candle ' + (i + 1));
    assert.ok(g.run('targets[c].y+10') >= 34 && g.run('targets[c].y+10') <= 566);
  }
  g.run('startLevel(11); stage.attack=1e9; update(1/120); fly(500, kingPlace().y+200, 1.5)');
  assert.equal(g.run('arrows.length'), 0);
});
test('level 12 every candle of the crown can be reached from the bow while the king rises and while he sinks', async () => {
  const g = await level(12);
  // The way of each arrow, over the last 280 pixels, against the king alone: the other candles are out.
  g.run(`var reach=(c, time, y)=>{ for(let i=0;i<190;i++){ const arrow={x:520+i*1.5,y,w:50,h:5}; stage.time=time+i/120; followCrown(targets[c]); if(STAGES.throne.blocks(arrow)) return false; if(targetCollision(arrow,targets[c])) return true; } return false; };
    var share=(c, from)=>{ let open=0; for(let i=0;i<8;i++){ const time=(from+Math.PI*(i+0.5)/8-1.2+Math.PI*2)/KING.pace; stage.time=time; const top=Math.round(kingPlace().y); for(let y=top-60;y<=top+60;y+=2) if(reach(c,time,y)){ open++; break; } } return open/8; }`);
  for (let i = 0; i < 7; i++) for (const [way, from] of [['sinks', 0], ['rises', Math.PI]]) {
    assert.ok(g.run('share(' + i + ',' + from + ')') >= 0.75, 'candle ' + (i + 1) + ' while he ' + way);
  }
});
test('on touch screens small targets forgive a near miss, and only there', async () => {
  for (const [id, rows] of [[1, 15], [9, 26], [12, 5]]) for (const touch of [false, true]) {
    const g = await level(id, 'targets=targets.slice(0,1); var t=targets[0]; if(currLevel.id===9){t.phase=0;t.spits=0} KING.pace=0; update(1/120)');
    // The first row over the target that no longer hits by itself.
    const top = g.run('var y=t.y+' + rows + '; while(Array.from({length:40},(_,x)=>targetCollision({x:t.x-46+x,y,w:50,h:5},t)).some(Boolean)) y--; y');
    g.run('arrows=[{x:t.x-60,y:' + (top - 1) + ',w:50,h:5,aided:' + touch + '}]; for(let i=0;i<40&&!t.hit;i++) update(1/120)');
    assert.equal(g.run('t.hit'), touch, 'level ' + id);
  }
  const g = await level(1, 'window.matchMedia=()=>({matches:true}); shootOrReload()');
  assert.equal(g.run('arrows[0].aided'), true);
});
test('on touch screens the small moths forgive a near miss, and the big ones do not', async () => {
  for (const type of ['moth', 'mothling']) for (const touch of [false, true]) {
    const g = await level(8, 'var mother=targets[0]; mother.x=400; mother.y=mother.baseY=300; var t=' + (type === 'moth' ? 'mother' : 'TARGET_TYPES.mothling.create(mother,1)') + '; Object.assign(t,{born:false,speed:0,push:0,phase:0}); FLUTTER.reach=0; targets=[t]; update(1/120)');
    // The lowest row that hits no frame of the wings, over them.
    const top = g.run('var y=t.y; const rows=SILHOUETTES[t.type]; while(rows.some(frame=>Array.from({length:60},(_,x)=>tipTouches({x:t.x-46+x,y,w:50,h:5},frame,t)).some(Boolean))) y--; y');
    g.run('arrows=[{x:t.x-60,y:' + top + ',w:50,h:5,aided:' + touch + '}]; for(let i=0;i<120&&!t.hit;i++) update(1/120)');
    assert.equal(g.run('t.hit'), touch && type === 'mothling', type);
  }
});
test('a slow finger aims finely and a fast one crosses the screen', async () => {
  const drag = async (step, ms) => {
    const g = await game();
    g.run('start()');
    const send = (type, y, time) => g.elements['game-area'].handlers[type]({ pointerType: 'touch', pointerId: 1, button: 0, clientY: y, timeStamp: time, preventDefault() {} });
    send('pointerdown', 200, 1000);
    for (let i = 1; i <= 60 / step; i++) send('pointermove', 200 + i * step, 1000 + i * ms);
    return g.run('bow.y') - 268;
  };
  const slow = await drag(1, 30);
  const fast = await drag(10, 10);
  assert.ok(slow > 55 && slow < 65, String(slow));
  assert.ok(fast > slow * 1.7, String(fast));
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
test('every level after the first has a scene of its own before it', async () => {
  const g = await game();
  assert.equal(g.run('LEVELS.slice(1).filter(level => !CUTSCENES["before" + level.id]).length'), 0);
  const pictures = g.run('Object.values(CUTSCENES).flat().map(shot => shot.draw.name)');
  assert.equal(new Set(pictures).size, pictures.length);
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
  assert.equal(g.run('cutscene.name'), 'before3');
  g.run('endCutscene()');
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
test('valid hits return arrows and award feathers with each ten-hit bonus', async () => {
  const g = await game();
  g.run('start(); targets.slice(0,10).forEach(registerTargetHit); updateInfo()');
  assert.equal(g.run('score'), 200);
  assert.equal(g.run('arrowsLeft'), 30);
  assert.equal(g.run('magicFeathers'), 1);
  assert.equal(g.elements.magicFeathers.textContent, '1');
  g.run('targets.forEach(t=>t.hit=true); checkGameOver(); nextLevel(); endCutscene()');
  assert.equal(g.run('arrowsLeft'), 30, 'only 10 unused arrows are carried');
  assert.equal(g.run('magicFeathers'), 3, 'all the feathers for the level completed');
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
test('checkpoint persists between levels and survives page reload without doubling resources', async () => {
  const g=await game();
  g.run('start(); score=100; arrowsLeft=7; magicFeathers=2; remainingTime=10; targets=[]; checkGameOver()');
  const saved=g.store.get('tallowKing.checkpoint');
  assert.equal(JSON.parse(saved).score,270);
  const reloaded=await game({savedCheckpoint:saved});
  assert.equal(reloaded.elements.continueButton.hidden,false);
  reloaded.elements.continueButton.handlers.click();
  assert.equal(reloaded.run('cutscene.name'),'before2');
  reloaded.run('endCutscene()');
  assert.equal(reloaded.run('currLevel.id'),2);
  assert.equal(reloaded.run('score'),270);
  assert.equal(reloaded.run('arrowsLeft'),27);
  assert.equal(reloaded.run('magicFeathers'),3);
  assert.equal(reloaded.run('remainingTime'),90);
  reloaded.run('arrowsLeft=0; arrows=[]; checkGameOver(); continueCheckpoint()');
  assert.equal(reloaded.run('arrowsLeft'),27);
  assert.equal(reloaded.run('score'),270);
  assert.equal(reloaded.run('levelHits'),0);
  assert.equal(reloaded.run('protectionTime'),0);
});
test('each completed level gives back all the feathers, and earlier progress continues with them', async () => {
  const g = await game({ savedCheckpoint: journey(6) });
  g.elements.continueButton.handlers.click();
  g.run('endCutscene()');
  assert.equal(g.run('magicFeathers'), 3);
  g.run('magicFeathers=0; targets=[]; checkGameOver()');
  assert.equal(JSON.parse(g.store.get('tallowKing.checkpoint')).magicFeathers, 3);
  assert.equal(g.run('magicFeathers'), 3);
  g.run('start()');
  assert.equal(g.run('magicFeathers'), 0);
});
test('progress saved before 2.0.0 is not continued, but preferences are kept', async () => {
  const g=await game({saved:{
    'bowArrow.checkpoint':JSON.stringify({version:1,levelIndex:6,score:900,arrowsLeft:12,magicFeathers:5}),
    'bowArrow.highScore':'5000','bowArrow.sound':'off','bowArrow.leftHanded':'yes','bowArrow.dragPreset':'2',
  }});
  assert.equal(g.run('checkpoint'),null);
  assert.equal(g.run('highScore'),0);
  assert.equal(g.run('soundEnabled'),false);
  assert.equal(g.run('leftHanded'),true);
  assert.equal(g.run('dragPreset'),2);
});

const journey = levelIndex => JSON.stringify({ version: 1, levelIndex, score: 900, arrowsLeft: 4, magicFeathers: 1 });
const openLevels = g => g.elements.levelList.children.filter(card => !card.disabled).length;
test('completed levels are recognized in the progress of earlier versions and outlive a new game', async () => {
  const fresh = await game();
  assert.deepEqual([fresh.elements.levelsMenu.hidden, fresh.run('completed'), openLevels(fresh)], [true, 0, 0]);
  const g = await game({ savedCheckpoint: journey(6) });
  assert.deepEqual([g.elements.levelsMenu.hidden, openLevels(g), g.elements.levelList.children.length], [false, 6, 12]);
  // A new game replaces the checkpoint, but not the levels already completed.
  g.run('start(); targets=[]; checkGameOver()');
  assert.equal(JSON.parse(g.store.get('tallowKing.checkpoint')).levelIndex, 1);
  assert.equal(g.store.get('tallowKing.completed'), '6');
  const reloaded = await game({ saved: Object.fromEntries(g.store) });
  assert.equal(openLevels(reloaded), 6);
  // The ending removes the checkpoint and leaves every level open.
  reloaded.run('startLevel(11); targets=[]; checkGameOver(); endCutscene()');
  assert.deepEqual([reloaded.run('state'), reloaded.elements.levelsMenu.hidden, openLevels(reloaded)], ['won', false, 12]);
  assert.deepEqual([reloaded.store.get('tallowKing.completed'), reloaded.store.has('tallowKing.checkpoint')], ['12', false]);
  for (const value of ['x', '-1', '99', '2.5', '']) assert.equal(openLevels(await game({ saved: { 'tallowKing.completed': value } })), 0, value);
  const blocked = await game({ blockedStorage: true });
  blocked.run('start(); targets=[]; checkGameOver()');
  assert.equal(openLevels(blocked), 1);
});
test('replaying a level, won or lost, leaves the saved progress and the high score alone', async () => {
  const g = await game({ savedCheckpoint: journey(6), saved: { 'tallowKing.highScore': '5' } });
  const before = JSON.stringify([...g.store]);
  const { levelList, levelsMenu, replayButton, titleButton, startButton, continueButton, nextLevelButton, overlayText } = g.elements;
  levelsMenu.open = true;
  levelList.children[3].handlers.click();
  // No scene before it, and the feathers of who gets there.
  assert.deepEqual([g.run('state'), g.run('currLevel.id'), g.run('score'), g.run('arrowsLeft'), g.run('magicFeathers'), levelsMenu.open], ['playing', 4, 0, 20, 3, false]);
  g.run('pauseOrResume()');
  assert.deepEqual([titleButton.hidden, levelsMenu.hidden, startButton.hidden, replayButton.hidden], [false, false, true, true]);
  g.run('pauseOrResume(); score=9000; targets=[]; checkGameOver()');
  assert.deepEqual([g.run('state'), replayButton.hidden, nextLevelButton.hidden, continueButton.hidden, startButton.hidden], ['transition', false, true, true, true]);
  assert.ok(overlayText.textContent.includes(g.run('String(score)')));
  g.run('nextLevel()');
  assert.equal(g.run('state'), 'transition');
  replayButton.handlers.click();
  assert.deepEqual([g.run('state'), g.run('currLevel.id'), g.run('score'), g.run('arrowsLeft')], ['playing', 4, 0, 20]);
  g.run('score=9000; magicFeathers=0; receivePlayerHit()');
  assert.deepEqual([g.run('state'), replayButton.hidden, continueButton.hidden], ['lost', false, true]);
  assert.ok(g.elements.bowStatus.textContent.includes('Play Again'));
  g.run('bow.empty=true');
  titleButton.handlers.click();
  assert.deepEqual([g.run('state'), g.run('currLevel'), continueButton.hidden, startButton.textContent, titleButton.hidden], ['idle', null, false, 'Start', true]);
  g.run('render()');
  // Only the names are written, and none is new.
  assert.equal(JSON.stringify([...g.store].filter(([key]) => key !== 'tallowKing.names')), before);
  assert.equal(g.store.get('tallowKing.names'), '[0,1,2,3,4,5]');
  continueButton.handlers.click();
  assert.equal(g.run('cutscene.name'), 'before7');
  g.run('endCutscene()');
  assert.deepEqual([g.run('currLevel.id'), g.run('score'), g.run('replaying')], [7, 900, false]);
});
test('only completed levels can be replayed, never over a level being played, and the last one has no ending', async () => {
  const g = await game({ savedCheckpoint: journey(2) });
  g.run('replayLevel(2); replayLevel(-1)');
  assert.equal(g.run('state'), 'idle');
  g.run('continueCheckpoint(); replayLevel(0)');
  assert.equal(g.run('cutscene.name'), 'before3');
  g.run('endCutscene(); replayLevel(0)');
  assert.equal(g.run('currLevel.id'), 3);
  g.run('pauseOrResume(); replayLevel(0); leaveReplay()');
  assert.deepEqual([g.run('state'), g.run('currLevel.id'), g.elements.levelsMenu.hidden], ['paused', 3, true]);
  const last = await game({ saved: { 'tallowKing.completed': '12' } });
  for (let i = 0; i < 12; i++) assert.equal(last.run(`replayLevel(${i}); var seen = state; setState('transition'); leaveReplay(); seen`), 'playing');
  last.run('replayLevel(11); targets=[]; checkGameOver()');
  assert.equal(last.run('state'), 'transition');
  // Escape and Back leave the page of levels.
  last.elements.levelsMenu.open = true;
  last.elements.levelsMenu.handlers.keydown({ code: 'Escape', preventDefault() {} });
  assert.equal(last.elements.levelsMenu.open, false);
  last.elements.levelsMenu.open = true;
  last.elements.closeLevelsButton.handlers.click();
  assert.equal(last.elements.levelsMenu.open, false);
  last.run('leaveReplay(); beginStory()');
  assert.equal(last.run('cutscene.name'), 'opening');
});
test('the list of levels names them in the language of the game', async () => {
  const g = await game({ savedCheckpoint: journey(1), languages: ['pt-BR'] });
  const [first, second] = g.elements.levelList.children;
  assert.equal(first['aria-label'], 'Fase 1: A vigília. Nome de volta: Aldith');
  assert.ok(second['aria-label'].startsWith('Fase 2') && !second['aria-label'].includes('Ninguém'));
  g.elements.languageButton.handlers.click();
  assert.equal(g.elements.levelList.children[0]['aria-label'], 'Nivel 1: La vigilia. Nombre recuperado: Aldith');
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
  g.run('start(); targets=[]; checkGameOver(); nextLevel(); endCutscene(); targets=[]; checkGameOver()');
  assert.equal(JSON.parse(g.store.get('tallowKing.checkpoint')).levelIndex,2);
  for (let level=2; level<12; level++) g.run('nextLevel(); '+SKIP+' targets=[]; checkGameOver()');
  assert.equal(g.run('cutscene.name'),'ending');
  g.run('endCutscene()');
  assert.equal(g.run('cutscene.name'),'names');
  g.run('endCutscene()');
  assert.equal(g.run('state'),'won');
  assert.equal(g.run('checkpoint'),null);
  assert.equal(g.store.has('tallowKing.checkpoint'),false);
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
test('the aim line shows where the next arrow flies, only with an arrow on the string, and can be turned off', async () => {
  const g = await game();
  g.run('var rows=[]; ctx.fillRect=(x,y,w,h)=>{ if (h===1) rows.push(y); }; var line=()=>{ rows.length=0; drawAimLine(); return rows.length; }');
  assert.equal(g.run('line()'), 0);
  g.run('start(); if (state==="ready") setState("playing"); bow.y=200.4');
  assert.ok(g.run('line()') > 20);
  assert.equal(g.run('new Set(rows).size'), 1);
  g.run('shootOrReload()');
  assert.equal(g.run('rows[0]'), g.run('Math.round(arrows[0].y) + 2'));
  assert.equal(g.run('line()'), 0);
  g.run('reloadBow(); bow.animationTime=BOW_DRAW_TIME');
  assert.ok(g.run('line()') > 20);
  // The crypt has dots of its own.
  g.run('startLevel(10)');
  assert.equal(g.run('line()'), 0);
  g.run('startLevel(0)');
  g.elements.aimLineButton.handlers.click();
  assert.equal(g.run('line()'), 0);
  assert.deepEqual([g.elements.aimLineButton.textContent, g.elements.aimLineButton['aria-pressed'], g.store.get('tallowKing.aimLine')], ['Aim line: Off', 'false', 'off']);
  assert.equal((await game({ saved: { 'tallowKing.aimLine': 'off' } })).run('aimLine'), false);
  assert.equal((await game({ blockedStorage: true })).run('aimLine'), true);
});
test('mobile briefing freezes stage until Begin and returns for checkpoints', async () => {
  const g=await game();
  g.run('window.matchMedia=()=>({matches:true}); startLevel(6); update(10)');
  assert.equal(g.run('state'),'ready');
  assert.equal(g.run('remainingTime'),100);
  assert.equal(g.run('targets[0].x'),830);
  assert.equal(g.elements.stageIntro.hidden,false);
  assert.ok(g.elements.stageBrief.textContent.includes('Break the shield'));
  g.elements.beginButton.handlers.click();
  assert.equal(g.run('state'),'playing');
  assert.equal(g.elements.stageIntro.hidden,true);
  g.run('startLevel(4)');
  assert.ok(g.elements.stageBrief.textContent.includes('lined up'));
});
test('shot feedback expires and feather damage is announced', async () => {
  const g=await game();
  g.run('start(); update(1/120)');
  assert.equal(g.elements.bowStatus.textContent,'');
  g.run('shootOrReload()');
  assert.equal(g.elements.shootButton['data-feedback'],'shoot');
  assert.equal(g.elements.bowStatus.textContent,'');
  assert.equal(g.elements.shootButton.textContent,'Reload');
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
test('Easy has no time limit, reloads by itself and gives no points for the time left', async () => {
  const g = await game({ saved: { 'tallowKing.difficulty': 'easy' } });
  g.run('start(); update(1/120); shootOrReload(); update(0.2)');
  assert.deepEqual([g.elements.timeLeft.textContent, g.elements.difficultyButton.textContent], ['∞', 'Difficulty: Easy']);
  assert.equal(g.run('bow.empty'), true);
  g.run('update(0.11)');
  assert.equal(g.run('bow.empty'), false);
  // Long after the clock would have run out, with animations still going.
  g.run('arrows=[]; for (let i = 0; i < 200; i++) update(1)');
  assert.deepEqual([g.run('state'), g.run('remainingTime'), g.run('levelTime') > 200], ['playing', 60, true]);
  // The last arrow does not come back to the bow by itself.
  g.run('arrowsLeft=1; shootOrReload(); update(0.4)');
  assert.equal(g.run('bow.empty'), true);
  g.run('arrowsLeft=3; score=0; targets=[]; checkGameOver()');
  assert.equal(g.run('score'), 30);
});
const ALL_NAMES = JSON.stringify([...Array(12).keys()]);
test('a level won in Normal gives its name back once; in Easy, or begun in Easy, it gives none', async () => {
  const g = await game();
  const win = () => g.run(SKIP + ' targets=[]; checkGameOver()');
  g.run('start()');
  win();
  assert.deepEqual([g.run('state'), g.store.get('tallowKing.names')], ['transition', '[0]']);
  assert.equal(g.elements.overlayStory.textContent, 'A name came back: Aldith.');
  assert.ok(g.elements.announcer.textContent.includes('Aldith'));
  g.elements.difficultyButton.handlers.click();
  g.run('nextLevel()');
  win();
  assert.deepEqual([g.store.get('tallowKing.names'), g.run('completed'), g.run('recovered')], ['[0]', 2, null]);
  // The level completed in Easy is not taken for one of the old saves.
  assert.equal((await game({ saved: Object.fromEntries(g.store) })).run('names.size'), 1);
  // Normal again, on a level begun in Easy.
  g.run('nextLevel(); ' + SKIP);
  g.elements.difficultyButton.handlers.click();
  assert.equal(g.run('difficulty.name'), 'normal');
  win();
  assert.equal(g.store.get('tallowKing.names'), '[0]');
});
test('levels completed before there were names count as Normal, and damaged names are ignored', async () => {
  assert.equal((await game({ savedCheckpoint: journey(5) })).run('[...names].join()'), '0,1,2,3,4');
  assert.equal((await game({ saved: { 'tallowKing.names': '[1,1,99,-1,"2",null,3]' } })).run('[...names].join()'), '1,3');
  assert.equal((await game({ savedCheckpoint: journey(3), saved: { 'tallowKing.names': '{' } })).run('names.size'), 3);
});
test('the rewards wait for the twelve names, and the last one, even in a replay, brings the last scene', async () => {
  const locked = await game({ saved: { 'tallowKing.names': '[0,1,2]', 'tallowKing.difficulty': 'hard', 'tallowKing.garb': 'names' } });
  const { difficultyButton, garbButton, namesButton } = locked.elements;
  assert.deepEqual([locked.run('difficulty.name'), garbButton.hidden, namesButton.hidden], ['normal', true, true]);
  difficultyButton.handlers.click(); difficultyButton.handlers.click();
  assert.equal(locked.run('difficulty.name'), 'normal');
  locked.run('retellNames()');
  assert.equal(locked.run('state'), 'idle');

  const g = await game({ savedCheckpoint: journey(6), saved: { 'tallowKing.names': '[0,1,2,4,5,6,7,8,9,10,11]' } });
  g.elements.levelList.children[3].handlers.click();
  g.run('targets=[]; checkGameOver()');
  assert.equal(g.run('cutscene.name'), 'names');
  g.run('endCutscene()');
  assert.deepEqual([g.run('state'), g.elements.garbButton.hidden, g.run('names.size')], ['transition', false, 12]);
  assert.ok(g.elements.overlayStory.textContent.includes('Hard'));
  g.elements.titleButton.handlers.click();
  assert.equal(g.elements.namesButton.hidden, false);
  g.elements.namesButton.handlers.click();
  assert.equal(g.run('cutscene.name'), 'names');
  g.run('endCutscene()');
  assert.equal(g.run('state'), 'idle');
});
test('Hard gives fewer arrows, and feathers neither protect nor are won', async () => {
  const g = await game({ saved: { 'tallowKing.names': ALL_NAMES, 'tallowKing.difficulty': 'hard' } });
  g.run('start(); ' + SKIP);
  assert.deepEqual([g.run('difficulty.name'), g.run('arrowsLeft'), g.run('untimed')], ['hard', 12, false]);
  g.run('magicFeathers=2; updateInfo()');
  assert.equal(g.elements.magicFeathers.textContent, '0');
  g.run('receivePlayerHit()');
  assert.deepEqual([g.run('state'), g.run('magicFeathers')], ['lost', 2]);
});
test('the cloak of the names is saved, and only changes the drawing', async () => {
  const g = await game({ saved: { 'tallowKing.names': ALL_NAMES } });
  g.run('var drawn=[]; drawSprite=name=>drawn.push(name)');
  g.run('start(); ' + SKIP + ' render()');
  assert.ok(g.run("drawn.includes('archer_draw')"));
  g.elements.garbButton.handlers.click();
  g.run('drawn=[]; render()');
  assert.ok(g.run("drawn.includes('archer_draw_named') && !drawn.includes('archer_draw')"));
  assert.equal(g.store.get('tallowKing.garb'), 'names');
  const { SPRITES } = readConfig();
  for (const name of ['archer_draw', 'archer_release', 'archer_empty']) assert.deepEqual(SPRITES[name + '_named'], SPRITES[name], name);
});
test('difficulty changes in the middle of a level, is remembered, and a level begun in Easy gives no time points', async () => {
  const g = await game();
  assert.equal(g.elements.difficultyButton.textContent, 'Difficulty: Normal');
  const change = () => g.elements.difficultyButton.handlers.click();
  g.run('start(); update(10); pauseOrResume()');
  change();
  assert.equal(g.store.get('tallowKing.difficulty'), 'easy');
  g.run('pauseOrResume(); update(5)');
  assert.equal(g.run('remainingTime'), 50);
  change();
  g.run('update(5)');
  assert.equal(g.run('remainingTime'), 45);
  g.run('arrowsLeft=0; score=0; targets=[]; checkGameOver()');
  assert.equal(g.run('score'), 0);
  g.run('nextLevel(); endCutscene(); arrowsLeft=0; targets=[]; checkGameOver()');
  assert.equal(g.run('score'), 900);
  assert.equal((await game({ saved: { 'tallowKing.difficulty': 'x' } })).run('difficulty.name'), 'normal');
});
test('game speed slows the level but not the scenes or the archer, and is remembered', async () => {
  const g = await game();
  const change = () => g.elements.speedButton.handlers.click();
  change(); change();
  assert.deepEqual([g.elements.speedButton.textContent, g.store.get('tallowKing.gameSpeed')], ['Game speed: 70%', '0.7']);
  g.run('start(); previousTimestamp=0; for (let t=100; t<=1000; t+=100) loop(t)');
  assert.ok(Math.abs(g.run('60 - remainingTime') - 0.7) < 0.01);
  g.run("bow.y=0; keys.add('ArrowDown'); previousTimestamp=0; accumulator=0; for (let t=100; t<=1000; t+=100) loop(t)");
  assert.ok(Math.abs(g.run('bow.y') - 300) < 4);
  g.run("playCutscene('before4', start); previousTimestamp=0; for (let t=100; t<=1000; t+=100) loop(t)");
  assert.ok(Math.abs(g.run('cutscene.time') - 1) < 0.01);
  assert.equal((await game({ saved: { 'tallowKing.gameSpeed': '0.7' } })).run('gameSpeed'), 0.7);
  assert.equal((await game({ saved: { 'tallowKing.gameSpeed': '9' } })).run('gameSpeed'), 1);
});
test('less motion: nothing blinks, trembles or slides when the device asks for it', async () => {
  const g = await game();
  g.run("window.matchMedia=query=>({matches:query.includes('reduced-motion')}); start(); var seen=new Set(); drawSprite=(name,box,frame,alpha)=>seen.add(alpha)");
  const alphas = () => g.run('seen.clear(); for (protectionTime=1; protectionTime>0.02; protectionTime-=0.02) drawArcher(); seen.size');
  assert.equal(alphas(), 1);
  assert.equal(g.run('seen.clear(); for (levelTime=0; levelTime<1; levelTime+=0.05) drawGlow(10, 10); seen.size'), 1);
  g.run('window.matchMedia=undefined');
  assert.equal(alphas(), 2);
});
test('menus that open by themselves take the focus after a moment, and are announced', async () => {
  const g = await game();
  g.run("var focused=[]; for (const [name, element] of Object.entries(ui)) element.focus=()=>focused.push(name); cnv.focus=()=>focused.push('canvas'); start(); focused=[]; pauseOrResume()");
  assert.equal(g.run('focused.join()'), 'resumeButton');
  assert.ok(g.elements.announcer.textContent.startsWith('Paused. Shoot'));
  g.run('pauseOrResume()');
  assert.deepEqual([g.run('focused.join()'), g.elements.announcer.textContent], ['resumeButton,canvas', '']);
  g.run('focused=[]; targets=[]; checkGameOver(); update(0.9)');
  assert.equal(g.run('focused.length'), 0);
  assert.ok(g.elements.announcer.textContent.startsWith('Level 1 complete! '));
  g.run('update(0.2); update(1)');
  assert.equal(g.run('focused.join()'), 'nextLevelButton');
  g.run("nextLevel(); endCutscene(); focused=[]; loseGame('time'); update(1.1)");
  assert.equal(g.run('focused.join()'), 'continueButton');
  // Who already went to another control stays there.
  g.run("start(); focused=[]; loseGame('time'); document.activeElement=ui.optionsButton; update(1.1)");
  assert.equal(g.run('focused.length'), 0);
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
  g.run("window.navigator={wakeLock:{request:()=>new Promise(resolve=>window.resolveWake=resolve)}}; start(); immersive=true; window.pendingWake=syncScreenWakeLock(); defeatReason='time'; setState('lost'); window.resolveWake({release:async()=>{window.wakeReleased=true},addEventListener(){}})");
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
  for(const [setup,reason,message] of [
    ['remainingTime=0; checkGameOver()','time','Time ran out.'],
    ['arrowsLeft=0; arrows=[]; checkGameOver()','arrows','No arrows left.'],
    ['receivePlayerHit()','hit','An enemy hit you with no crow feathers left.']
  ]) {
    const g=await game();
    g.run('start(); '+setup);
    assert.equal(g.run('defeatReason'),reason);
    assert.ok(g.elements.bowStatus.textContent.includes(message));
    assert.ok(g.elements.bowStatus.textContent.includes('Restart'));
    g.run('start()');
    assert.equal(g.run('defeatReason'),'');
  }
});
test('Game Over goes dark, lights the flame once and shows what each defeat left behind', async () => {
  const picture = fs.readFileSync(path.join(__dirname, '../images/gameover/niche.png'));
  assert.ok(encodeIndexedPng(drawGameOverPicture()).equals(picture), 'niche is out of date');
  const { SPRITES } = readConfig();
  for (const [index, reason] of ['time', 'arrows', 'hit'].entries()) {
    const g = await game();
    g.run('globalThis.drawn=[]; globalThis.heard=[]; drawSprite=(name,{x,y},frame=0,alpha=1)=>drawn.push([name,frame,alpha,x,y]); playSound=name=>heard.push(name)');
    g.run('start(); loseGame("' + reason + '"); drawn=[]; render()');
    assert.ok(g.run('drawn.some(([name]) => name.startsWith("archer"))'), 'the level is still there at first');
    assert.equal(g.elements.overlayStory.textContent, 'The king has lit another candle.');
    assert.equal(g.elements.overlayStory.hidden, false);
    g.run('while (lostTime < GAME_OVER.dark) update(1/60); drawn=[]; for (let i = 0; i < 900; i++) { update(1/60); render(); }');
    assert.equal(g.run('state'), 'lost');
    assert.deepEqual(JSON.parse(g.run('JSON.stringify(heard)')), ['lose', 'rekindle', 'toll']);
    const drawn = JSON.parse(g.run('JSON.stringify(drawn)'));
    for (const [name, frame, alpha, x, y] of drawn) {
      assert.ok(SPRITES[name] && Number.isInteger(frame) && frame >= 0 && frame < SPRITES[name].frames, name + ' ' + frame);
      assert.ok(alpha >= 0 && alpha <= 1 && Number.isFinite(x) && Number.isFinite(y), name + ' ' + alpha);
    }
    assert.deepEqual([...new Set(drawn.filter(([name]) => name === 'left_behind').map(([, frame]) => frame))], [index]);
    assert.ok(!drawn.some(([name]) => name.startsWith('archer')));
    // Losing again starts it over, and a new level leaves nothing of it.
    g.run('start()');
    assert.equal(g.elements.overlay.hidden, true);
    g.run('loseGame("hit")');
    assert.equal(g.run('lostTime'), 0);
  }
});
test('the opening plays from the title, one picture at a time, and ends in level 1', async () => {
  const g = await game();
  const shots = g.run('CUTSCENES.opening.length');
  g.elements.startButton.handlers.click();
  assert.equal(g.run('state'), 'cutscene');
  assert.equal(g.elements.cutscene.hidden, false);
  assert.equal(g.elements.overlay.hidden, true);
  assert.equal(g.elements.cutsceneText.textContent, g.run('TEXTS.en.scenes.opening[0]'));
  // A double click shows the second picture, not the third.
  g.run('update(1)');
  g.elements.cutscene.handlers.click();
  g.elements.cutscene.handlers.click();
  assert.equal(g.run('cutscene.shot'), 1);
  assert.equal(g.elements.cutsceneText.textContent, g.run('TEXTS.en.scenes.opening[1]'));
  // Left alone, it goes on by itself.
  g.run('for (let i = 0; i < 120 * 60 && state === "cutscene"; i++) update(1 / 120)');
  assert.ok(shots > 1);
  assert.equal(g.run('state'), 'playing');
  assert.equal(g.run('levelIndex'), 0);
  assert.equal(g.run('remainingTime'), 60);
  assert.equal(g.elements.cutscene.hidden, true);
  // Restart does not tell the story again.
  g.run('pauseOrResume()');
  g.elements.startButton.handlers.click();
  assert.equal(g.run('state'), 'playing');
});
test('a scene can be skipped with the button or Escape, and Space shows the next picture', async () => {
  const g = await game();
  const press = code => g.run('document').handlers.keydown({ code, target: {}, preventDefault() {} });
  g.elements.startButton.handlers.click();
  g.run('update(1)');
  press('Space');
  assert.equal(g.run('cutscene.shot'), 1);
  press('Escape');
  assert.equal(g.run('state'), 'playing');
  assert.equal(g.run('arrowsLeft'), 20);
  const other = await game();
  other.elements.startButton.handlers.click();
  other.elements.skipButton.handlers.click({ stopPropagation() {} });
  assert.equal(other.run('state'), 'playing');
  assert.equal(other.run('levelIndex'), 0);
});
test('a scene waits while the options are open, and a click closes them first', async () => {
  const g = await game();
  g.elements.startButton.handlers.click();
  g.run('update(1)');
  g.elements.settingsMenu.open = true;
  g.elements.settingsMenu.handlers.toggle();
  g.run('update(30)');
  assert.deepEqual(JSON.parse(g.run('JSON.stringify([state, cutscene.shot, cutscene.time])')), ['cutscene', 0, 1]);
  g.elements.cutscene.handlers.click();
  assert.equal(g.elements.settingsMenu.open, false);
  assert.equal(g.run('cutscene.shot'), 0);
});
test('the scene before level 4 plays on arrival and on Continue, not after a defeat', async () => {
  const g = await game();
  g.run('startLevel(2); score=50; targets=[]; checkGameOver()');
  const saved = g.store.get('tallowKing.checkpoint');
  g.elements.nextLevelButton.handlers.click();
  assert.equal(g.run('cutscene.name'), 'before4');
  g.run('endCutscene()');
  assert.equal(g.run('currLevel.id'), 4);
  g.run("loseGame('time')");
  g.elements.continueButton.handlers.click();
  assert.equal(g.run('state'), 'playing');
  const reloaded = await game({ savedCheckpoint: saved });
  reloaded.elements.continueButton.handlers.click();
  assert.equal(reloaded.run('cutscene.name'), 'before4');
  reloaded.run('window.matchMedia=()=>({matches:true}); endCutscene()');
  assert.equal(reloaded.run('state'), 'ready');
  assert.equal(reloaded.run('arrowsLeft'), g.run('arrowsLeft'));
});
test('the name lights up on the first grave where it is carved', async () => {
  const g = await game();
  const [place, letters] = JSON.parse(g.run('JSON.stringify([FIRST_NAME, CUT_LETTERS])'));
  assert.deepEqual(place, FIRST_NAME);
  for (const letter of 'ALDITH') assert.deepEqual(letters[letter], [...LETTERS[letter]], letter);
});
test('every scene draws valid frames, has its picture and sounds, and time to read it', async () => {
  const g = await game();
  g.run('var drawn=[]; drawSprite=(name,box,frame=0,alpha=1)=>drawn.push([name,frame,alpha,box.x,box.y])');
  const { SPRITES, LEVELS } = readConfig();
  const scenes = JSON.parse(g.run('JSON.stringify(CUTSCENES)'));
  for (const name of Object.keys(scenes)) assert.ok(['opening', 'ending', 'names', ...LEVELS.map(level => 'before' + level.id)].includes(name), name);
  const pictures = new Set(Object.values(scenes).flat().map(shot => shot.picture));
  assert.deepEqual([...pictures].sort(), Object.keys(CUTSCENE_PICTURES).sort());
  assert.deepEqual(fs.readdirSync(path.join(__dirname, '../images/cutscenes')).sort(), [...pictures].map(name => name + '.png').sort());
  for (const name of pictures) {
    const picture = drawCutscenePicture(name);
    assert.ok(encodeIndexedPng(picture).equals(fs.readFileSync(path.join(__dirname, '../images/cutscenes', name + '.png'))), name + ' is out of date');
  }
  const audio = fs.readFileSync(path.join(__dirname, '../js/audio.js'), 'utf8');
  for (const texts of Object.values(JSON.parse(g.run('JSON.stringify(TEXTS)')))) {
    assert.deepEqual(Object.keys(texts.scenes), Object.keys(scenes), texts.tag);
    for (const [name, shots] of Object.entries(scenes)) {
      assert.equal(texts.scenes[name].length, shots.length, texts.tag + ' ' + name);
      texts.scenes[name].forEach((text, i) => assert.ok(text && text.length <= 85 && shots[i].seconds >= 2 + text.length / 18, text));
    }
  }
  for (const { picture, seconds, pan, sounds } of Object.values(scenes).flat()) {
    assert.ok(pan.every(x => x >= 0 && x <= 40), picture);
    for (const [at, sound] of sounds) assert.ok(at > 0 && at < seconds && audio.includes(sound + ': [['), sound);
  }
  g.run('for (const shots of Object.values(CUTSCENES)) for (const shot of shots) for (let i = 0; i <= 240; i++) drawShot(shot, shot.seconds * i / 240, 1)');
  for (const [name, frame, alpha, x, y] of JSON.parse(g.run('JSON.stringify(drawn)'))) {
    assert.ok(SPRITES[name], name);
    assert.ok(Number.isInteger(frame) && frame >= 0 && frame < SPRITES[name].frames, name + ' ' + frame);
    assert.ok(alpha >= 0 && alpha <= 1 && Number.isFinite(x) && Number.isFinite(y), name + ' ' + alpha);
  }
});
test('every language has every text, with the same values to fill in', async () => {
  const g = await game();
  const all = JSON.parse(g.run('JSON.stringify(TEXTS)'));
  assert.deepEqual(Object.keys(all), JSON.parse(g.run('JSON.stringify(LANGUAGES)')));
  const holes = text => [...text.matchAll(/\{\w+\}/g)].map(String).sort();
  const { LEVELS } = readConfig();
  for (const { tag, ui, levels } of Object.values(all)) {
    assert.deepEqual(Object.keys(ui), Object.keys(all.en.ui), tag);
    for (const [key, text] of Object.entries(ui)) assert.ok(text && String(holes(text)) === String(holes(all.en.ui[key])), tag + ' ' + key);
    assert.deepEqual(Object.keys(levels), Array.from(LEVELS, level => String(level.id)), tag);
    assert.ok(Object.values(levels).every(({ name, goal }) => name && goal), tag);
  }
  // Every key the code and the page ask for exists.
  const code = ['hud', 'ui', 'screen'].map(name => fs.readFileSync(path.join(__dirname, '../js', name + '.js'), 'utf8')).join('');
  const asked = [...code.matchAll(/\btr\(([^)]*)\)/g)].flatMap(([, inside]) => [...inside.matchAll(/'(\w+)'(?! \+)/g)].map(match => match[1]));
  assert.ok(asked.length > 30);
  for (const key of asked) assert.ok(key in all.en.ui, key);
  for (const { name } of JSON.parse(g.run('JSON.stringify(DRAG_PRESETS)'))) assert.ok(name in all.en.ui, name);
  for (const { name } of JSON.parse(g.run('JSON.stringify(DIFFICULTIES)'))) assert.ok(name in all.en.ui && 'hint_' + name in all.en.ui, name);
  // The page itself is written in English, for before the scripts run.
  const { fixed } = await game({ languages: ['en'] });
  const source = [...page.matchAll(/data-text="(\w+)"[^>]*>([^<]*)/g)];
  assert.ok(fixed.length > 20 && source.length > 15);
  for (const [, key, text] of source) assert.equal(text, all.en.ui[key], key);
  for (const [, key, text] of page.matchAll(/data-title="(\w+)" title="([^"]*)"/g)) assert.equal(text, all.en.ui[key], key);
});
test('the game opens in the language of the browser, or in English', async () => {
  for (const [languages, expected] of [[['pt-BR', 'en'], 'pt'], [['es-419'], 'es'], [['fr-FR', 'pt-PT'], 'pt'], [['de'], 'en'], [['EN-us', 'es'], 'en'], [null, 'en']]) {
    const g = await game({ languages });
    assert.equal(g.run('language'), expected, String(languages));
  }
  const g = await game({ languages: ['pt-BR'] });
  assert.equal(g.elements.startButton.textContent, 'Começar');
  assert.equal(g.fixed.find(({ dataset }) => dataset.text === 'help').textContent, 'Como jogar');
  assert.equal(g.fixed.find(({ dataset }) => dataset.title === 'pauseTitle').title, 'Pausar (P)');
  assert.equal(g.elements.overlayTitle.textContent, 'The Tallow King');
});
test('the language can be changed at any moment, changes every text on screen and is remembered', async () => {
  const g = await game({ languages: ['pt-BR'] });
  const change = () => g.elements.languageButton.handlers.click();
  g.elements.startButton.handlers.click();
  assert.equal(g.elements.cutsceneText.textContent, g.run('TEXTS.pt.scenes.opening[0]'));
  change();
  assert.equal(g.elements.cutsceneText.textContent, g.run('TEXTS.es.scenes.opening[0]'));
  assert.equal(g.store.get('tallowKing.language'), 'es');
  g.run('endCutscene(); pauseOrResume()');
  assert.deepEqual([g.elements.overlayTitle.textContent, g.elements.levelName.textContent, g.elements.startButton.textContent], ['Pausa', 'La vigilia', 'Reiniciar']);
  change();
  assert.deepEqual([g.elements.overlayTitle.textContent, g.elements.levelName.textContent, g.elements.languageButton.textContent], ['Paused', 'The Vigil', 'Language: English']);
  assert.equal(g.run('state'), 'paused');
  change();
  g.run('pauseOrResume(); receivePlayerHit()');
  assert.equal(g.elements.overlayText.textContent, g.run('TEXTS.pt.ui.lost_hit'));
  const saved = { 'tallowKing.language': 'es' };
  assert.equal((await game({ languages: ['pt-BR'], saved })).run('language'), 'es');
  assert.equal((await game({ languages: ['pt-BR'], saved: { 'tallowKing.language': 'xx' } })).run('language'), 'pt');
  const blocked = await game({ blockedStorage: true });
  blocked.elements.languageButton.handlers.click();
  assert.equal(blocked.run('language'), 'pt');
});
test('page has no duplicate element ids', () => {
  const html = fs.readFileSync(path.join(__dirname, '../index.html'), 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
  assert.deepEqual(ids.filter((id, index) => ids.indexOf(id) !== index), []);
});
test('every target type draws valid frames alive and through its whole hit animation', async () => {
  const g = await game();
  g.run('var drawn=[]; drawSprite=(name,box,frame=0)=>drawn.push([name,frame])');
  g.run(`receivePlayerHit = () => {};
    for (let level = 0; level < LEVELS.length; level++) {
      startLevel(level);
      const show = () => { currentStage().drawBack?.(); currentStage().draw?.(); targets.forEach(renderTarget); targets.forEach(target => targetTypeOf(target).drawFront?.(target)); };
      if (levelIndex === 8) throwGlob(700, 100, 300, 3);
      for (let i = 0; i < 1000; i++) { update(1/60); show(); globs.forEach(glob => drawSprite('glob', glob, loopFrame('glob', glob.motionTime))); if (state !== 'playing') state = 'playing'; }
      targets.filter(target => target.type === 'statue').forEach(target => target.source = true);
      if (levelIndex === 7) targets = [TARGET_TYPES.mothling.create(TARGET_TYPES.moth.create(0, currLevel), 1), TARGET_TYPES.moth.create(1, currLevel)];
      for (let i = 0; i < 120; i++) { targets.forEach(target => target.motionTime = i / 60); show(); }
      targets.forEach(target => target.hit = true);
      for (let i = 0; i < 240; i++) { targets.forEach(target => target.popTime = i / 240 * Math.min(2.5, targetTypeOf(target).popDuration)); show(); }
    }`);
  const { SPRITES } = readConfig();
  const seen = new Map();
  for (const [name, frame] of JSON.parse(g.run('JSON.stringify(drawn)'))) seen.set(name, (seen.get(name) ?? new Set()).add(frame));
  for (const [name, frames] of seen) {
    assert.ok(SPRITES[name], name);
    assert.deepEqual([...frames].sort((a, b) => a - b), Array.from({ length: SPRITES[name].frames }, (_, i) => i), name);
  }
  for (const name of ['candle', 'candle_pop', 'grave', 'glow', 'soul', 'servant_pop', 'villager_pop', 'statue_awake_pop', 'candle_cold', 'ripple', 'prisoner_pop', 'wolf_pop', 'knight_pop', 'shield', 'moth_pop', 'vat', 'vat_open_pop', 'penitent_pop', 'ringer_pop', 'niche', 'crown_flame_pop']) assert.ok(seen.has(name), name);
});
test('what moves in a cutscene gets at least 10 drawings a second, and the camera never jumps', async () => {
  const g = await game();
  // The canvas of a browser that enlarges the game twice: four places for each pixel of a scene.
  g.run('cnv.width = 1600; globalThis.cameras = []; ctx.translate = x => cameras.push(-x);');
  const rates = JSON.parse(g.run(`(() => {
    const rates = [];
    const paint = drawPart;
    for (const shots of Object.values(CUTSCENES)) for (const shot of shots) {
      const seen = new Map();
      drawPart = (name, x, y, passed) => seen.set(name, (seen.get(name) ?? []).concat(passed));
      const steps = shot.seconds * 120;
      for (let i = 0; i <= steps; i++) drawShot(shot, i / 120, 1);
      // passed may go from 0 to 1 in only a part of the shot.
      for (const [name, passed] of seen) rates.push([name, SPRITES[name].frames * (passed[121] - passed[120]) * 120]);
    }
    drawPart = paint;
    return JSON.stringify(rates);
  })()`));
  assert.ok(rates.length >= 24);
  for (const [name, rate] of rates) assert.ok(rate >= 10, name + ' has only ' + rate.toFixed(1) + ' drawings a second');
  assert.equal(g.run('placesPerPixel'), 1, 'the levels keep to whole pixels');
  g.run('cameras.length = 0; { const shot = { ...CUTSCENES.before2[0], draw() {} }; for (let i = 0; i <= shot.seconds * 60; i++) drawShot(shot, i / 60, 1); }');
  const cameras = JSON.parse(g.run('JSON.stringify(cameras)')).filter((_, i) => i % 2);
  assert.equal(cameras[cameras.length - 1], 40);
  for (let i = 1; i < cameras.length; i++) assert.ok(cameras[i] - cameras[i - 1] <= 0.25, 'the camera jumps');
});
test('a cutscene keeps only the large sprites of two shots open, and none after it ends', async () => {
  const g = await game();
  g.run(`globalThis.openNow = 0; globalThis.most = 0;
    window.createImageBitmap = async () => { most = Math.max(most, ++openNow); return { close() { openNow--; } }; };`);
  for (const name of ['before12', 'ending']) {
    g.run("playCutscene('" + name + "', () => setState('idle'))");
    for (let shots = g.run("CUTSCENES['" + name + "'].length"); shots > 0; shots--) {
      await new Promise(resolve => setImmediate(resolve));
      assert.ok(g.run('(currentShot().cast ?? []).every(name => openImages.get(name))'));
      assert.ok(g.run('openNow === openImages.size'));
      g.run('nextShot()');
    }
    await new Promise(resolve => setImmediate(resolve));
    assert.equal(g.run('openNow'), 0);
  }
  // Skipped before the pictures open: they close as soon as they do.
  g.run("playCutscene('before12', () => setState('idle')); endCutscene()");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(g.run('openNow'), 0);
  // Every shot names all of its large sprites.
  assert.deepEqual(JSON.parse(g.run(`(() => {
    const missing = [];
    const paint = drawSprite;
    let shot;
    drawSprite = name => { const { w, h, frames } = SPRITES[name]; if (w * h * frames > 5e5 && !shot.cast?.includes(name)) missing.push(name); };
    for (shot of Object.values(CUTSCENES).flat()) for (let i = 0; i <= 60; i++) drawShot(shot, shot.seconds * i / 60, 1);
    drawSprite = paint;
    return JSON.stringify([...new Set(missing)]);
  })()`)), []);
});
test('page loads every script and every level has a complete target type', async () => {
  const root = path.join(__dirname, '..');
  const files = ['js', 'js/stages', 'js/targets', 'js/texts'].flatMap(dir => fs.readdirSync(path.join(root, dir)).filter(name => name.endsWith('.js')).map(name => dir + '/' + name));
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

// Game rules: state changes, level flow, scoring and the simulation step.
let previousTimestamp = null;
let accumulator = 0;
const MENU_DELAY = 1;

function resetClock() {
  previousTimestamp = null;
  accumulator = 0;
}
function setState(next) {
  stopSounds();
  state = next;
  if (next !== 'countdown') resumeCountdown = 0;
  movementPointer = null;
  keys.clear();
  resetClock();
  // Not at once: a key pressed for the last shot must not choose something in the menu.
  menuDelay = ['transition', 'lost', 'won'].includes(next) ? MENU_DELAY : 0;
  updateInfo();
  announceMenu();
  syncScreenWakeLock();
}

// Progress
function saveCheckpoint() {
  checkpoint = { version: 1, levelIndex: levelIndex + 1, score, arrowsLeft, magicFeathers };
  // The in-memory checkpoint still works when storage is unavailable.
  writeStored(CHECKPOINT_KEY, JSON.stringify(checkpoint));
}
function saveCompleted() {
  completed = Math.max(completed, levelIndex + 1);
  writeStored(COMPLETED_KEY, String(completed));
  updateLevelList();
}
function clearCheckpoint() {
  checkpoint = null;
  removeStored(CHECKPOINT_KEY);
}
function continueCheckpoint() {
  if (!checkpoint || !['idle', 'lost'].includes(state)) return;
  const retry = state === 'lost';
  replaying = false;
  unlockAudio();
  score = checkpoint.score;
  arrowsLeft = checkpoint.arrowsLeft;
  magicFeathers = checkpoint.magicFeathers;
  // Progress saved by earlier versions may have fewer.
  restoreFeathers();
  // The saved stock excludes the next level's supply; startLevel adds it once.
  // Who lost has just seen the scene.
  if (retry) startLevel(checkpoint.levelIndex);
  else enterLevel(checkpoint.levelIndex);
  focusGame();
}
function updateHighScore() {
  if (replaying || score <= highScore) return;
  highScore = score;
  writeStored(HIGH_SCORE_KEY, String(highScore));
}

// Level flow
function startLevel(index) {
  defeatReason = '';
  recovered = null;
  ui.settingsMenu.open = false;
  ui.levelsMenu.open = false;
  levelIndex = index;
  currLevel = LEVELS[index];
  remainingTime = currLevel.time;
  levelTime = 0;
  untimed = !difficulty.timed;
  arrowsLeft = Math.min(MAX_CARRIED_ARROWS, arrowsLeft) + Math.ceil(currLevel.arrow * difficulty.supply);
  levelHits = 0;
  protectionTime = 0;
  arrows = [];
  globs = [];
  stage = currentStage().create?.(currLevel) ?? null;
  steps = standing();
  Object.assign(bow, { y: (HEIGHT - bow.h) / 2, empty: false, animationTime: null });
  targets = createTargets(currLevel);
  feedbackTime = 0;
  setState(isCoarsePointer() ? 'ready' : 'playing');
  if (state === 'ready') ui.beginButton.focus({ preventScroll: true });
}
// Some levels have a scene before them.
function enterLevel(index) {
  const scene = 'before' + LEVELS[index].id;
  const begin = () => { startLevel(index); focusGame(); };
  if (CUTSCENES[scene]) playCutscene(scene, begin);
  else begin();
}
// From the title the story comes first; Restart goes straight to the game.
function beginStory() {
  if (state !== 'idle') return start();
  unlockAudio();
  ui.settingsMenu.open = false;
  playCutscene('opening', start);
  focusGame();
}
function start() {
  if (state === 'loading' || state === 'error') return;
  unlockAudio();
  replaying = false;
  score = 0;
  arrowsLeft = 0;
  magicFeathers = 0;
  startLevel(0);
  focusGame();
}
// A completed level by itself, with its own arrows and the feathers of who gets there.
function replayLevel(index) {
  if (!canReplay() || !(index >= 0 && index < completed)) return;
  unlockAudio();
  replaying = true;
  score = 0;
  arrowsLeft = 0;
  magicFeathers = index > 0 ? MAX_FEATHERS : 0;
  startLevel(index);
  focusGame();
}
// From a replay back to the title, where Continue has the journey as it was.
function leaveReplay() {
  if (!replaying || !canReplay()) return;
  replaying = false;
  currLevel = null;
  stage = null;
  levelIndex = score = arrowsLeft = magicFeathers = remainingTime = levelTime = protectionTime = feedbackTime = 0;
  arrows = [];
  targets = [];
  globs = [];
  Object.assign(bow, { y: (HEIGHT - bow.h) / 2, empty: false, animationTime: null });
  setState('idle');
  (checkpoint ? ui.continueButton : ui.startButton).focus({ preventScroll: true });
}
function nextLevel() {
  if (state !== 'transition' || replaying) return;
  unlockAudio();
  ui.settingsMenu.open = false;
  enterLevel(levelIndex + 1);
  focusGame();
}
function pauseOrResume() {
  if (!['playing', 'paused', 'countdown'].includes(state)) return;
  unlockAudio();
  if (state === 'paused') ui.settingsMenu.open = false;
  if (state === 'paused' && isCoarsePointer()) {
    resumeCountdown = 3;
    setState('countdown');
  } else {
    setState(state === 'paused' ? 'playing' : 'paused');
  }
  focusGame();
}
// Every level starts with all the feathers, except the first of a new game. Hard does not use them.
function restoreFeathers() {
  magicFeathers = Math.max(MAX_FEATHERS, magicFeathers);
}
function finishLevel() {
  score += (untimed ? 0 : Math.ceil(remainingTime) * 10) + arrowsLeft * 10;
  updateHighScore();
  restoreFeathers();
  saveName();
  // The last name missing brings the last scene, whichever level it came from.
  const tell = then => () => (recovered?.all ? playCutscene('names', then) : then());
  const rest = tell(() => { setState('transition'); playSound('level'); });
  if (replaying) return rest();
  saveCompleted();
  if (levelIndex === LEVELS.length - 1) {
    clearCheckpoint();
    playCutscene('ending', tell(() => { setState('won'); playSound('win'); }));
  } else {
    saveCheckpoint();
    rest();
  }
}
// A level won against the clock from start to end gives a name back, in a replay too.
function saveName() {
  if (!untimed && !names.has(levelIndex)) {
    names.add(levelIndex);
    recovered = { name: SOUL_NAMES[levelIndex], all: hasAllNames() };
  }
  // Also without a new one: from now on, levels completed in Easy must not count as the old ones do.
  writeStored(NAMES_KEY, JSON.stringify([...names]));
  updateLevelList();
  updateRewards();
}
// Who has all the names can see the last scene again, and goes back to the same menu.
function retellNames() {
  if (!hasAllNames() || !canReplay() || replaying) return;
  unlockAudio();
  const back = state;
  playCutscene('names', () => setState(back));
  focusGame();
}
function checkGameOver() {
  if (state !== 'playing') return;
  // Hits count immediately: the last hit at the deadline wins, even during its pop animation.
  if (targets.every(t => t.hit || t.friendly)) return finishLevel();
  if (remainingTime <= 0 || (arrowsLeft <= 0 && arrows.length === 0)) {
    loseGame(remainingTime <= 0 ? 'time' : 'arrows');
  }
}
function loseGame(reason) {
  if (state !== 'playing') return;
  defeatReason = reason;
  lostTime = 0;
  updateHighScore();
  setState('lost');
  playSound('lose');
}

// Player actions
function moveBowTo(y) {
  bow.y = Math.max(0, Math.min(HEIGHT - bow.h, y));
}
function shootOrReload() {
  if (state !== 'playing' || remainingTime <= 0 || arrowsLeft <= 0) return;
  unlockAudio();
  feedbackTime = 0.25;
  feedbackAction = bow.empty ? 'reload' : 'shoot';
  if (bow.empty) {
    reloadBow();
  } else {
    playSound('shoot');
    // The arrow leaves from the resting string.
    arrows.push({ x: bow.x + 56, y: bow.y + bow.h / 2 - 2, w: SPRITES.arrow.w, h: SPRITES.arrow.h, launched: true, aided: isCoarsePointer() });
    arrowsLeft--;
    bow.empty = true;
    bow.animationTime = 0;
  }
  updateInfo();
}
function reloadBow() {
  playSound('reload');
  bow.empty = false;
  bow.animationTime = 0;
}
// In the middle of a level too: the clock stops where it is, or goes on from there.
function changeDifficulty() {
  const offered = DIFFICULTIES.filter(({ reward }) => !reward || hasAllNames());
  difficulty = offered[(offered.indexOf(difficulty) + 1) % offered.length];
  if (!difficulty.timed) untimed = true;
  writeStored(DIFFICULTY_KEY, difficulty.name);
  updateDifficulty();
  updateInfo();
}
function changeGarb() {
  namedGarb = !namedGarb;
  writeStored(GARB_KEY, namedGarb ? 'names' : 'old');
  updateRewards();
}
function changeGameSpeed() {
  gameSpeed = GAME_SPEEDS[(GAME_SPEEDS.indexOf(gameSpeed) + 1) % GAME_SPEEDS.length];
  writeStored(GAME_SPEED_KEY, String(gameSpeed));
  updateDifficulty();
}
function registerTargetHit(t) {
  t.hit = true;
  t.popTime = 0;
  if (t.friendly) {
    score = Math.max(0, score - FRIENDLY_PENALTY.points);
    if (difficulty.timed) remainingTime = Math.max(0, remainingTime - FRIENDLY_PENALTY.seconds);
  } else if (t.paid) {
    // Lit again after a first hit: only the arrow comes back.
    arrowsLeft++;
  } else {
    score += targetTypeOf(t).points ?? 10;
    arrowsLeft++;
    levelHits++;
    if (levelHits % BONUS_HITS === 0) {
      score += BONUS_POINTS;
      if (difficulty.feathers) magicFeathers = Math.max(magicFeathers, Math.min(MAX_FEATHERS, magicFeathers + 1));
    }
  }
  playSound(t.friendly ? 'scream' : targetTypeOf(t).sound ?? 'hit');
}
// In Hard, those already won stay put away.
function feathersAtHand() {
  return difficulty.feathers ? magicFeathers : 0;
}
// Enemy stages can call this once on contact/projectile collision.
function receivePlayerHit() {
  if (state !== 'playing' || protectionTime > 0) return false;
  if (feathersAtHand() > 0) {
    magicFeathers--;
    protectionTime = 1;
    updateInfo();
    return true;
  }
  loseGame('hit');
  return true;
}

// Simulation
function updateTimers(dt) {
  feedbackTime = Math.max(0, feedbackTime - dt);
  protectionTime = Math.max(0, protectionTime - dt);
  levelTime += dt;
  if (difficulty.timed) remainingTime = Math.max(0, remainingTime - dt);
  if (remainingTime < 1e-9) remainingTime = 0;
}
function updateBow(dt) {
  const direction = (keys.has('ArrowDown') ? 1 : 0) - (keys.has('ArrowUp') ? 1 : 0);
  // At the player's pace, like the mouse and the finger, however slow the level runs.
  moveBowTo(bow.y + direction * BOW_SPEED * dt / gameSpeed);
  if (bow.animationTime !== null) bow.animationTime = Math.min(BOW_DRAW_TIME, bow.animationTime + dt);
  if (difficulty.autoReload && bow.empty && arrowsLeft > 0 && bow.animationTime >= BOW_RELEASE_TIME) reloadBow();
}
function updateTargets(dt) {
  for (const t of targets) {
    if (t.hit) t.popTime += dt;
    else updateTargetMotion(t, dt);
  }
}
function hitTarget(arrow, t) {
  const type = targetTypeOf(t);
  registerTargetHit(t);
  type.onArrowHit?.(arrow, t);
  if (type.stopsArrow) arrow.spent = true;
}
function hitNearby(arrow) {
  const near = targets.find(t => !t.hit && targetTypeOf(t).small && [-TOUCH_AIM, TOUCH_AIM].some(rows => targetCollision({ ...arrow, y: arrow.y + rows }, t)));
  if (near) hitTarget(arrow, near);
}
function updateArrows(dt) {
  const { moveArrow, blocks } = currentStage();
  for (const a of arrows) {
    if (moveArrow) moveArrow(a, dt);
    else a.x += ARROW_SPEED * dt;
    // A thumb hides part of the picture and aims less finely, so small targets forgive a near miss.
    if (a.aided && !a.spent) hitNearby(a);
    if (!a.spent && blocks?.(a)) { a.spent = true; playSound('block'); }
    for (const t of targets) {
      if (a.spent) continue;
      const type = targetTypeOf(t);
      if (type.blocks?.(a, t)) { a.spent = true; playSound('block'); continue; }
      if (t.hit) continue;
      if (targetCollision(a, t)) {
        hitTarget(a, t);
      } else {
        type.onArrowMiss?.(a, t);
      }
    }
    a.launched = false;
  }
}
function resolveEnemyContact() {
  for (const t of targets) {
    if (state !== 'playing') return;
    const type = targetTypeOf(t);
    if (!type.hostile || t.hit) continue;
    if (silhouetteTouches(targetRows(t), t, bow)) {
      t.hit = true;
      t.popTime = 0;
      receivePlayerHit();
    } else if (t.x + t.w < 0) {
      if (type.onPass) { type.onPass(t); continue; }
      // Dodged enemies have passed the archer; survival also completes the wave.
      t.hit = true;
      t.popTime = 0;
    }
  }
}
function update(dt) {
  if (menuDelay > 0) {
    menuDelay = Math.max(0, menuDelay - dt);
    if (menuDelay < 1e-9) focusMenu();
  }
  if (state === 'cutscene') return updateCutscene(dt);
  if (state === 'lost') return updateGameOver(dt);
  if (state === 'countdown') {
    resumeCountdown = Math.max(0, resumeCountdown - dt);
    if (resumeCountdown < 1e-9) setState('playing');
    else updateOverlay();
    return;
  }
  if (state !== 'playing') return;
  updateTimers(dt);
  updateBow(dt);
  if (currentRide().walks) updateSteps(dt);
  updateTargets(dt);
  updateArrows(dt);
  currentStage().update?.(dt);
  updateGlobs(dt);
  // Resolve enemy contact after arrow hits so a successful shot prevents damage.
  resolveEnemyContact();
  arrows = arrows.filter(a => !a.spent && a.x <= WIDTH);
  targets = targets.filter(t => !t.hit || t.popTime < targetTypeOf(t).popDuration);
  checkGameOver();
  updateInfo();
}

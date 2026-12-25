// Mouse, touch, keyboard and button events. Translates input into calls to the game rules.
const keys = new Set();
let movementPointer = null;
let suppressShootClick = false;

// Full-screen canvas may have letterboxing; map touches to the actual picture.
function visiblePicture() {
  const rect = cnv.getBoundingClientRect();
  const height = Number.isFinite(rect.width) ? Math.min(rect.height, rect.width * HEIGHT / WIDTH) : rect.height;
  return { top: rect.top + (rect.height - height) / 2, height };
}
function positionBow(event) {
  if (state !== 'playing') return;
  const picture = visiblePicture();
  if (picture.height <= 0) return;
  moveBowTo((event.clientY - picture.top) * HEIGHT / picture.height - bow.h / 2);
}

// How much of the finger's movement counts, from its speed smoothed over the last moves.
function dragPace(event) {
  const elapsed = event.timeStamp - movementPointer.time;
  if (!(elapsed > 0)) return 1;
  const { slow, fast, fine, wide } = DRAG_PACE;
  const speed = Math.abs(event.clientY - movementPointer.y) / elapsed;
  movementPointer.speed += (speed - movementPointer.speed) * Math.min(1, elapsed / 40);
  const at = Math.max(0, Math.min(1, (movementPointer.speed - slow) / (fast - slow)));
  return fine + (wide - fine) * at;
}

// Canvas: mouse aims and shoots, touch and pen only drag.
cnv.addEventListener('pointermove', event => {
  if (event.pointerType === 'mouse') return positionBow(event);
  if (state !== 'playing' || !movementPointer || event.pointerId !== movementPointer.id) return;
  const { height } = visiblePicture();
  if (height <= 0) return;
  moveBowTo(bow.y + (event.clientY - movementPointer.y) * HEIGHT / height * DRAG_PRESETS[dragPreset].multiplier * dragPace(event));
  movementPointer.y = event.clientY;
  movementPointer.time = event.timeStamp;
});
cnv.addEventListener('pointerdown', event => {
  if (event.button !== 0 || state !== 'playing') return;
  if (event.pointerType !== 'mouse' && movementPointer) return;
  event.preventDefault();
  focusGame();
  cnv.setPointerCapture(event.pointerId);
  if (event.pointerType === 'mouse') {
    positionBow(event);
    shootOrReload();
  } else {
    // Accept a second finger here too when the shooting finger touched first.
    movementPointer = { id: event.pointerId, y: event.clientY, time: event.timeStamp, speed: 0 };
  }
});
function endMovement(event) {
  if (movementPointer?.id === event.pointerId) movementPointer = null;
}
cnv.addEventListener('pointerup', endMovement);
cnv.addEventListener('pointercancel', endMovement);
cnv.addEventListener('lostpointercapture', endMovement);
window.addEventListener('resize', () => { movementPointer = null; });
// Space, Enter or the right arrow show the next picture of a scene; Escape ends it.
function handleCutsceneKey(event) {
  if (!['Space', 'Enter', 'ArrowRight', 'Escape'].includes(event.code)) return;
  event.preventDefault();
  if (event.repeat) return;
  if (event.code === 'Escape') endCutscene();
  else advanceCutscene();
}
function handleKeyDown(event) {
  if (state === 'cutscene') return handleCutsceneKey(event);
  if (!['ArrowUp', 'ArrowDown', 'Space', 'KeyP', 'Escape'].includes(event.code)) return;
  event.preventDefault();
  if (event.code === 'KeyP' || event.code === 'Escape') {
    if (!event.repeat) pauseOrResume();
  } else if (state === 'playing') {
    if (event.code === 'Space') { if (!event.repeat) shootOrReload(); }
    else keys.add(event.code);
  }
}
cnv.addEventListener('keydown', handleKeyDown);
// Keys also work when the focus is outside the canvas, except where a control already uses them.
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.target === cnv || event.ctrlKey || event.altKey || event.metaKey) return;
  if (['Space', 'Enter'].includes(event.code) && event.target?.closest?.('button, summary')) return;
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code) && !['playing', 'cutscene'].includes(state)) return;
  handleKeyDown(event);
});
document.addEventListener('keyup', event => keys.delete(event.code));
cnv.addEventListener('keyup', event => {
  keys.delete(event.code);
  if (['ArrowUp', 'ArrowDown', 'Space'].includes(event.code)) event.preventDefault();
});
cnv.addEventListener('blur', () => keys.clear());

// Leaving the page pauses the game.
window.addEventListener('blur', () => {
  if (state === 'playing' || state === 'countdown') {
    setState('paused');
    focusMenu();
  }
  keys.clear();
});
document.addEventListener('visibilitychange', () => {
  if (document.hidden && ['playing', 'countdown'].includes(state)) setState('paused');
  resetClock();
});

// Game buttons
ui.fullscreenButton.addEventListener('click', toggleFullscreen);
ui.continueButton.addEventListener('click', continueCheckpoint);
ui.nextLevelButton.addEventListener('click', nextLevel);
ui.startButton.addEventListener('click', beginStory);
// A click, not a press: the finger is up before a menu can appear under it.
ui.cutscene.addEventListener('click', advanceCutscene);
ui.skipButton.addEventListener('click', event => {
  event?.stopPropagation?.();
  endCutscene();
});
ui.pauseButton.addEventListener('click', pauseOrResume);
ui.resumeButton.addEventListener('click', pauseOrResume);
ui.shootButton.addEventListener('pointerdown', event => {
  suppressShootClick = false;
  if (!['touch', 'pen'].includes(event.pointerType) || event.button !== 0 || ui.shootButton.disabled) return;
  event.preventDefault();
  suppressShootClick = true;
  shootOrReload();
});
ui.shootButton.addEventListener('click', event => {
  if (suppressShootClick && event?.detail !== 0) { suppressShootClick = false; return; }
  suppressShootClick = false;
  shootOrReload();
  focusGame();
});
ui.beginButton.addEventListener('click', () => {
  if (state !== 'ready') return;
  unlockAudio();
  setState('playing');
  focusGame();
});

// Options menu
ui.settingsMenu.addEventListener('toggle', () => {
  if (ui.settingsMenu.open && ['playing', 'countdown'].includes(state)) setState('paused');
});
ui.settingsMenu.addEventListener('keydown', event => {
  if (event.code !== 'Escape' || !ui.settingsMenu.open) return;
  event.preventDefault();
  closeOptions();
});
function closeOptions() {
  ui.settingsMenu.open = false;
  ui.settingsSummary.focus({ preventScroll: true });
}
ui.optionsButton.addEventListener('click', () => {
  ui.settingsMenu.open = true;
  ui.languageButton.focus({ preventScroll: true });
});
ui.closeOptionsButton.addEventListener('click', closeOptions);
// How to play takes the place of the menu it was opened from.
function closeHelp() {
  ui.helpMenu.open = false;
  ui.helpSummary.focus({ preventScroll: true });
}
ui.helpMenu.addEventListener('keydown', event => {
  if (event.code !== 'Escape' || !ui.helpMenu.open) return;
  event.preventDefault();
  closeHelp();
});
ui.closeHelpButton.addEventListener('click', closeHelp);
// The levels already completed, the same way.
function closeLevels() {
  ui.levelsMenu.open = false;
  ui.levelsSummary.focus({ preventScroll: true });
}
ui.levelsMenu.addEventListener('keydown', event => {
  if (event.code !== 'Escape' || !ui.levelsMenu.open) return;
  event.preventDefault();
  closeLevels();
});
ui.closeLevelsButton.addEventListener('click', closeLevels);
ui.replayButton.addEventListener('click', () => replayLevel(levelIndex));
ui.titleButton.addEventListener('click', leaveReplay);
ui.languageButton.addEventListener('click', nextLanguage);
ui.soundButton.addEventListener('click', toggleSound);
ui.difficultyButton.addEventListener('click', changeDifficulty);
ui.speedButton.addEventListener('click', changeGameSpeed);
ui.garbButton.addEventListener('click', changeGarb);
ui.namesButton.addEventListener('click', retellNames);
ui.handButton.addEventListener('click', () => {
  leftHanded = !leftHanded;
  writeStored(LEFT_HANDED_KEY, leftHanded ? 'yes' : 'no');
  updateHandPreference();
});
ui.aimLineButton.addEventListener('click', () => {
  aimLine = !aimLine;
  writeStored(AIM_LINE_KEY, aimLine ? 'on' : 'off');
  updateAimLine();
});
ui.sensitivityButton.addEventListener('click', () => {
  dragPreset = (dragPreset + 1) % DRAG_PRESETS.length;
  // Releasing the old gesture prevents a held finger from jumping after a change.
  movementPointer = null;
  writeStored(DRAG_PRESET_KEY, String(dragPreset));
  updateSensitivity();
});

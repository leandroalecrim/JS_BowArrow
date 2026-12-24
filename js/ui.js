// Page elements and the text around the canvas. Reads the game state, never changes it.
const cnv = document.querySelector('#game-area');
const ui = Object.fromEntries(['score', 'highScore', 'level', 'description', 'arrowLeft', 'magicFeathers', 'timeLeft', 'targetsLeft', 'bowStatus', 'pauseButton', 'startButton', 'shootButton', 'soundButton', 'nextLevelButton', 'continueButton', 'fullscreenButton', 'handButton', 'stageIntro', 'stageBrief', 'beginButton', 'sensitivityButton', 'settingsMenu', 'settingsSummary', 'wakeStatus'].map(id => [id, document.getElementById(id)]));

function bowStatusText() {
  if (state === 'lost') return defeatReason + (checkpoint ? ' Use Continue to retry.' : ' Use Restart to try again.');
  if (protectionTime > 0) return 'Magic feather absorbed the hit!';
  if (feedbackTime > 0) return feedbackAction === 'shoot' ? 'Arrow fired!' : 'Bow reloaded!';
  return bow.empty ? 'Bow: click or press Space to reload' : 'Bow: ready';
}
function descriptionText() {
  if (state === 'loading') return 'Loading sprites...';
  if (state === 'error') return 'Sprites failed to load. Reload to retry.';
  return currLevel?.description ?? 'Press Start';
}
function updateInfo() {
  ui.soundButton.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
  ui.soundButton.setAttribute('aria-pressed', String(soundEnabled));
  ui.score.textContent = 'Score: ' + score;
  ui.highScore.textContent = 'High Score: ' + highScore;
  ui.level.textContent = 'Level: ' + (currLevel?.id ?? 0);
  ui.description.textContent = descriptionText();
  ui.arrowLeft.textContent = 'Arrows Left: ' + arrowsLeft;
  ui.magicFeathers.textContent = 'Magic Feathers: ' + magicFeathers;
  ui.timeLeft.textContent = 'Time Left: ' + Math.ceil(remainingTime) + 's';
  ui.targetsLeft.textContent = 'Targets Left: ' + targets.filter(t => !t.hit && !t.friendly).length;
  ui.stageIntro.hidden = state !== 'ready';
  ui.stageBrief.textContent = 'Level ' + currLevel?.id + ': ' + (LEVELS[levelIndex].goal ?? '');
  ui.beginButton.disabled = state !== 'ready';
  ui.shootButton.setAttribute('data-feedback', feedbackTime > 0 ? feedbackAction : '');
  ui.bowStatus.textContent = bowStatusText();
  ui.startButton.disabled = state === 'loading' || state === 'error';
  ui.continueButton.hidden = !checkpoint || !['idle', 'lost'].includes(state);
  ui.continueButton.disabled = ui.continueButton.hidden;
  ui.continueButton.textContent = checkpoint ? 'Continue — Level ' + LEVELS[checkpoint.levelIndex].id : 'Continue';
  ui.nextLevelButton.hidden = state !== 'transition';
  ui.nextLevelButton.disabled = state !== 'transition';
  ui.pauseButton.hidden = !['playing', 'paused', 'countdown'].includes(state);
  ui.pauseButton.textContent = state === 'paused' ? 'Resume' : 'Pause';
  ui.shootButton.disabled = state !== 'playing' || arrowsLeft <= 0 || remainingTime <= 0;
  ui.shootButton.textContent = bow.empty ? 'Reload' : 'Shoot';
}
function updateHandPreference() {
  document.documentElement?.classList.toggle('left-handed', leftHanded);
  ui.handButton.textContent = leftHanded ? 'Controls: Left' : 'Controls: Right';
  ui.handButton.setAttribute('aria-pressed', String(leftHanded));
}
function updateSensitivity() {
  ui.sensitivityButton.textContent = 'Drag: ' + DRAG_PRESETS[dragPreset].label;
  ui.sensitivityButton.setAttribute('aria-label', 'Drag sensitivity: ' + DRAG_PRESETS[dragPreset].label + '. Activate to change.');
}
function focusGame() {
  (state === 'ready' ? ui.beginButton : cnv).focus({ preventScroll: true });
}
function isCoarsePointer() {
  return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}

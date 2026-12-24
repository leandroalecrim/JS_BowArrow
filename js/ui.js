// Page elements: HUD, the menu shown over the canvas and buttons. Reads the game state, never changes it.
const cnv = document.querySelector('#game-area');
const ui = Object.fromEntries(['score', 'highScore', 'level', 'description', 'arrowLeft', 'magicFeathers', 'timeLeft', 'targetsLeft', 'bowStatus', 'pauseButton', 'startButton', 'shootButton', 'soundButton', 'nextLevelButton', 'continueButton', 'fullscreenButton', 'handButton', 'stageIntro', 'stageBrief', 'beginButton', 'sensitivityButton', 'settingsMenu', 'settingsSummary', 'wakeStatus', 'overlay', 'overlayTitle', 'overlayText', 'resumeButton', 'helpMenu'].map(id => [id, document.getElementById(id)]));

function bowStatusText() {
  if (state === 'lost') return defeatReason + (checkpoint ? ' Use Continue to retry.' : ' Use Restart to try again.');
  if (protectionTime > 0) return 'Magic feather absorbed the hit!';
  if (feedbackTime > 0) return feedbackAction === 'shoot' ? 'Arrow fired!' : 'Bow reloaded!';
  return bow.empty ? 'Bow: click or press Space to reload' : 'Bow: ready';
}
function descriptionText() {
  if (state === 'loading') return 'Loading sprites...';
  if (state === 'error') return 'Sprites failed to load. Reload to retry.';
  return currLevel?.description ?? '';
}
// Title and text of the menu over the canvas. Null while playing: nothing covers the game.
function overlayContent() {
  switch (state) {
    case 'playing': return null;
    case 'loading': return { title: 'Loading...' };
    case 'error': return { title: 'Unable to load sprites', text: 'Reload the page to retry.' };
    case 'ready': return { title: 'Level ' + currLevel.id };
    case 'paused': return { title: 'Paused' };
    case 'countdown': return { title: String(Math.max(1, Math.ceil(resumeCountdown))) };
    case 'transition': return { title: 'Level ' + currLevel.id + ' complete!', text: 'Next: ' + (LEVELS[levelIndex + 1]?.goal ?? '') };
    case 'lost': return { title: 'Game Over', text: defeatReason };
    case 'won': return { title: 'You win!', text: 'Final score: ' + score };
    default: return { title: 'Bow and Arrow' };
  }
}
function updateOverlay() {
  const content = overlayContent();
  ui.overlay.hidden = !content;
  if (!content) { ui.helpMenu.open = false; return; }
  ui.overlay.setAttribute('data-state', state);
  ui.overlayTitle.textContent = content.title;
  ui.overlayText.textContent = content.text ?? '';
  ui.overlayText.hidden = !content.text;
}
function updateInfo() {
  ui.soundButton.textContent = soundEnabled ? 'Sound: On' : 'Sound: Off';
  ui.soundButton.setAttribute('aria-pressed', String(soundEnabled));
  ui.score.textContent = String(score);
  ui.highScore.textContent = 'High Score: ' + highScore;
  ui.level.textContent = String(currLevel?.id ?? 0);
  ui.description.textContent = descriptionText();
  ui.arrowLeft.textContent = String(arrowsLeft);
  ui.magicFeathers.textContent = String(magicFeathers);
  ui.timeLeft.textContent = Math.ceil(remainingTime) + 's';
  ui.targetsLeft.textContent = String(targets.filter(t => !t.hit && !t.friendly).length);
  updateOverlay();
  ui.stageIntro.hidden = state !== 'ready';
  ui.stageBrief.textContent = LEVELS[levelIndex].goal ?? '';
  ui.beginButton.disabled = state !== 'ready';
  ui.shootButton.setAttribute('data-feedback', feedbackTime > 0 ? feedbackAction : '');
  ui.bowStatus.textContent = bowStatusText();
  ui.startButton.hidden = ['loading', 'error', 'ready', 'countdown'].includes(state);
  ui.startButton.disabled = state === 'loading' || state === 'error';
  ui.continueButton.hidden = !checkpoint || !['idle', 'lost'].includes(state);
  ui.continueButton.disabled = ui.continueButton.hidden;
  ui.continueButton.textContent = checkpoint ? 'Continue — Level ' + LEVELS[checkpoint.levelIndex].id : 'Continue';
  ui.nextLevelButton.hidden = state !== 'transition';
  ui.nextLevelButton.disabled = state !== 'transition';
  ui.resumeButton.hidden = state !== 'paused';
  ui.pauseButton.hidden = !['playing', 'countdown'].includes(state);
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

// Page elements: the menu shown over the canvas and buttons. Reads the game state, never changes it.
const cnv = document.querySelector('#game-area');
const ui = Object.fromEntries(['score', 'highScore', 'level', 'levelName', 'arrowLeft', 'magicFeathers', 'timeLeft', 'targetsLeft', 'bowStatus', 'pauseButton', 'startButton', 'shootButton', 'soundButton', 'nextLevelButton', 'continueButton', 'fullscreenButton', 'handButton', 'stageIntro', 'stageBrief', 'beginButton', 'sensitivityButton', 'settingsMenu', 'settingsSummary', 'wakeStatus', 'overlay', 'overlayTitle', 'overlayText', 'resumeButton', 'helpMenu', 'hud', 'stats', 'targetIcon', 'arrowStat', 'featherStat', 'timeStat', 'timeBar', 'cutscene', 'cutsceneText', 'skipButton'].map(id => [id, document.getElementById(id)]));

// Title and text of the menu over the canvas. Null while playing: nothing covers the game.
function overlayContent() {
  switch (state) {
    case 'playing':
    case 'cutscene': return null;
    case 'loading': return { title: 'Loading...' };
    case 'error': return { title: 'Unable to load sprites', text: 'Reload the page to retry.' };
    case 'ready': return { title: 'Level ' + currLevel.id };
    case 'paused': return { title: 'Paused', text: currLevel.goal };
    case 'countdown': return { title: String(Math.max(1, Math.ceil(resumeCountdown))) };
    case 'transition': return { title: 'Level ' + currLevel.id + ' complete!', text: 'Next: ' + (LEVELS[levelIndex + 1]?.goal ?? '') };
    case 'lost': return { title: 'Game Over', text: defeatReason };
    case 'won': return { title: 'The last candle is out', text: 'The king is gone and the dead can rest. Final score: ' + score };
    default: return { title: 'The Tallow King', text: 'While his candles burn, the king cannot die. Take back the souls.' };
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
  ui.highScore.textContent = 'High Score: ' + highScore;
  updateHud();
  updateOverlay();
  ui.cutscene.hidden = state !== 'cutscene';
  if (cutscene) setText(ui.cutsceneText, currentShot().text);
  ui.stageIntro.hidden = state !== 'ready';
  ui.stageBrief.textContent = LEVELS[levelIndex].goal ?? '';
  ui.beginButton.disabled = state !== 'ready';
  ui.shootButton.setAttribute('data-feedback', state === 'playing' && feedbackTime > 0 ? feedbackAction : '');
  ui.startButton.hidden = ['loading', 'error', 'ready', 'countdown', 'cutscene'].includes(state);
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

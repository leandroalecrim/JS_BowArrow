// Page elements: the menu shown over the canvas and buttons. Reads the game state, never changes it.
const cnv = document.querySelector('#game-area');
const ui = Object.fromEntries(['score', 'highScore', 'level', 'levelName', 'arrowLeft', 'magicFeathers', 'timeLeft', 'targetsLeft', 'bowStatus', 'pauseButton', 'startButton', 'shootButton', 'soundButton', 'nextLevelButton', 'continueButton', 'fullscreenButton', 'handButton', 'stageIntro', 'stageBrief', 'beginButton', 'sensitivityButton', 'settingsMenu', 'settingsSummary', 'wakeStatus', 'overlay', 'overlayTitle', 'overlayText', 'overlayStory', 'resumeButton', 'optionsButton', 'closeOptionsButton', 'helpMenu', 'helpSummary', 'closeHelpButton', 'hud', 'stats', 'targetIcon', 'arrowStat', 'featherStat', 'timeStat', 'timeBar', 'cutscene', 'cutsceneText', 'skipButton', 'languageButton'].map(id => [id, document.getElementById(id)]));

// Title and text of the menu over the canvas. Null while playing: nothing covers the game.
function overlayContent() {
  switch (state) {
    case 'playing':
    case 'cutscene': return null;
    case 'loading': return { title: tr('loading') };
    case 'error': return { title: tr('loadError'), text: tr('loadErrorText') };
    case 'ready': return { title: tr('levelTitle', { level: currLevel.id }) };
    case 'paused': return { title: tr('paused'), text: levelText(currLevel).goal };
    case 'countdown': return { title: String(Math.max(1, Math.ceil(resumeCountdown))) };
    case 'transition': return { title: tr('levelComplete', { level: currLevel.id }), text: tr('nextGoal', { goal: levelText(LEVELS[levelIndex + 1]).goal }) };
    case 'lost': return { title: tr('lost'), story: tr('lostStory'), text: tr('lost_' + defeatReason) };
    case 'won': return { title: tr('won'), text: tr('wonText', { score }) };
    default: return { title: 'The Tallow King', text: tr('titleText') };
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
  ui.overlayStory.textContent = content.story ?? '';
  ui.overlayStory.hidden = !content.story;
}
// "Sound: On" becomes a name and a value, so the panel can set them apart. The words stay the same.
function setOption(button, text) {
  if (!setText(button, text) || !button.replaceChildren) return;
  const at = text.indexOf(': ') + 2;
  const [name, value] = [document.createElement('span'), document.createElement('strong')];
  name.textContent = text.slice(0, at);
  value.textContent = text.slice(at);
  button.replaceChildren(name, value);
}
function updateInfo() {
  setOption(ui.soundButton, tr(soundEnabled ? 'soundOn' : 'soundOff'));
  ui.soundButton.setAttribute('aria-pressed', String(soundEnabled));
  ui.highScore.textContent = tr('highScore', { score: highScore });
  updateHud();
  updateOverlay();
  ui.cutscene.hidden = state !== 'cutscene';
  if (cutscene) setText(ui.cutsceneText, shotText(cutscene.name, cutscene.shot));
  ui.stageIntro.hidden = state !== 'ready';
  ui.stageBrief.textContent = levelText(LEVELS[levelIndex]).goal;
  ui.beginButton.disabled = state !== 'ready';
  ui.shootButton.setAttribute('data-feedback', state === 'playing' && feedbackTime > 0 ? feedbackAction : '');
  ui.startButton.hidden = ['loading', 'error', 'ready', 'countdown', 'cutscene'].includes(state);
  // The first level started or continued turns Start into Restart.
  ui.startButton.textContent = tr(currLevel ? 'restart' : 'start');
  ui.startButton.disabled = state === 'loading' || state === 'error';
  ui.continueButton.hidden = !checkpoint || !['idle', 'lost'].includes(state);
  ui.continueButton.disabled = ui.continueButton.hidden;
  ui.continueButton.textContent = checkpoint ? tr('continueLevel', { level: LEVELS[checkpoint.levelIndex].id }) : tr('continue');
  ui.nextLevelButton.hidden = state !== 'transition';
  ui.nextLevelButton.disabled = state !== 'transition';
  ui.resumeButton.hidden = state !== 'paused';
  ui.optionsButton.hidden = ui.startButton.hidden;
  ui.pauseButton.hidden = !['playing', 'countdown'].includes(state);
  ui.pauseButton.textContent = tr(state === 'paused' ? 'resume' : 'pause');
  ui.shootButton.disabled = state !== 'playing' || arrowsLeft <= 0 || remainingTime <= 0;
  ui.shootButton.textContent = tr(bow.empty ? 'reload' : 'shoot');
}
function updateHandPreference() {
  document.documentElement?.classList.toggle('left-handed', leftHanded);
  setOption(ui.handButton, tr(leftHanded ? 'controlsLeft' : 'controlsRight'));
  ui.handButton.setAttribute('aria-pressed', String(leftHanded));
}
function updateSensitivity() {
  const speed = tr(DRAG_PRESETS[dragPreset].name);
  setOption(ui.sensitivityButton, tr('drag', { speed }));
  ui.sensitivityButton.setAttribute('aria-label', tr('dragLabel', { speed }));
}
// Every word on the page, at startup and when the language changes.
function updateLanguage() {
  translatePage();
  setOption(ui.languageButton, tr('language'));
  updateFullscreen();
  updateHandPreference();
  updateSensitivity();
  updateWakeStatus();
  updateInfo();
}
function focusGame() {
  (state === 'ready' ? ui.beginButton : cnv).focus({ preventScroll: true });
}
function isCoarsePointer() {
  return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}

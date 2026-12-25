// Page elements: the menu shown over the canvas and buttons. Reads the game state, never changes it.
const cnv = document.querySelector('#game-area');
const ui = Object.fromEntries(['score', 'highScore', 'level', 'levelName', 'arrowLeft', 'magicFeathers', 'timeLeft', 'targetsLeft', 'bowStatus', 'pauseButton', 'startButton', 'shootButton', 'soundButton', 'nextLevelButton', 'continueButton', 'fullscreenButton', 'handButton', 'stageIntro', 'stageBrief', 'beginButton', 'sensitivityButton', 'settingsMenu', 'settingsSummary', 'wakeStatus', 'overlay', 'overlayTitle', 'overlayText', 'overlayStory', 'resumeButton', 'optionsButton', 'closeOptionsButton', 'helpMenu', 'helpSummary', 'closeHelpButton', 'hud', 'stats', 'targetIcon', 'arrowStat', 'featherStat', 'timeStat', 'timeBar', 'cutscene', 'cutsceneText', 'skipButton', 'languageButton', 'levelsMenu', 'levelsSummary', 'levelList', 'closeLevelsButton', 'replayButton', 'titleButton', 'difficultyButton', 'difficultyHint', 'speedButton', 'announcer', 'garbButton', 'namesCount', 'namesButton', 'aimLineButton'].map(id => [id, document.getElementById(id)]));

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
    case 'transition': if (replaying) return { title: tr('levelComplete', { level: currLevel.id }), text: tr('replayDone', { score }) };
      return { title: tr('levelComplete', { level: currLevel.id }), text: tr('nextGoal', { goal: levelText(LEVELS[levelIndex + 1]).goal }) };
    case 'lost': return { title: tr('lost'), story: tr('lostStory'), text: tr('lost_' + defeatReason) };
    case 'won': return { title: tr('won'), text: tr('wonText', { score }) };
    default: return { title: 'The Tallow King', text: tr('titleText') };
  }
}
// The name a won level brought back, or what came with the last one.
function withReward(content) {
  if (!content || !recovered || !['transition', 'won'].includes(state)) return content;
  return { ...content, story: recovered.all ? tr('allNames') : tr('nameBack', { name: recovered.name }) };
}
function updateOverlay() {
  const content = withReward(overlayContent());
  ui.overlay.hidden = !content;
  if (!content) { ui.helpMenu.open = ui.levelsMenu.open = false; return; }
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
// Whether the menu on screen offers the levels already completed.
function canReplay() {
  return completed > 0 && (['idle', 'lost', 'won'].includes(state) || (replaying && ['paused', 'transition'].includes(state)));
}
// A picture for each level. Those not completed keep their name and place in the dark.
function updateLevelList() {
  ui.levelList.replaceChildren?.(...LEVELS.map((level, index) => {
    const [button, number, name, soul] = ['button', 'strong', 'span', 'em'].map(tag => document.createElement(tag));
    const open = index < completed;
    button.type = 'button';
    button.className = 'level-card';
    button.disabled = !open;
    number.textContent = level.id;
    name.textContent = open ? levelText(level).name : '';
    // Beside a flame, the name that came back.
    const lit = open && names.has(index);
    soul.textContent = lit ? SOUL_NAMES[index] : '';
    soul.hidden = !lit;
    button.setAttribute('aria-label', open ? tr('levelTitle', { level: level.id }) + ': ' + levelText(level).name + (lit ? '. ' + tr('nameOf', { name: SOUL_NAMES[index] }) : '') : tr('levelLocked', { level: level.id }));
    if (open) button.style.backgroundImage = `url("images/backgrounds/${level.scene}.png")`;
    button.addEventListener('click', () => replayLevel(index));
    button.append(number, soul, name);
    return button;
  }));
  ui.namesCount.textContent = hasAllNames() ? tr('namesAll') : tr('namesCount', { count: names.size, total: LEVELS.length });
}
function updateRewards() {
  ui.garbButton.hidden = !hasAllNames();
  setOption(ui.garbButton, tr('garb', { name: tr(namedGarb ? 'garb_names' : 'garb_old') }));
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
  const noChoices = ['loading', 'error', 'ready', 'countdown', 'cutscene'].includes(state);
  // Restart begins a new journey, so a replay offers its own level again instead.
  ui.startButton.hidden = noChoices || replaying;
  // The first level started or continued turns Start into Restart.
  ui.startButton.textContent = tr(currLevel ? 'restart' : 'start');
  ui.startButton.disabled = state === 'loading' || state === 'error';
  ui.continueButton.hidden = !checkpoint || replaying || !['idle', 'lost'].includes(state);
  ui.continueButton.disabled = ui.continueButton.hidden;
  ui.continueButton.textContent = checkpoint ? tr('continueLevel', { level: LEVELS[checkpoint.levelIndex].id }) : tr('continue');
  ui.nextLevelButton.hidden = state !== 'transition' || replaying;
  ui.nextLevelButton.disabled = ui.nextLevelButton.hidden;
  ui.levelsMenu.hidden = !canReplay();
  ui.namesButton.hidden = !hasAllNames() || replaying;
  ui.replayButton.hidden = !replaying || !['lost', 'transition'].includes(state);
  ui.titleButton.hidden = !replaying || noChoices;
  ui.resumeButton.hidden = state !== 'paused';
  // In a replay its place goes to the way back; the button above the game still opens them.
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
function updateAimLine() {
  setOption(ui.aimLineButton, tr(aimLine ? 'aimLineOn' : 'aimLineOff'));
  ui.aimLineButton.setAttribute('aria-pressed', String(aimLine));
}
function updateDifficulty() {
  setOption(ui.difficultyButton, tr('difficulty', { name: tr(difficulty.name) }));
  ui.difficultyHint.textContent = tr('hint_' + difficulty.name);
  setOption(ui.speedButton, tr('gameSpeed', { percent: Math.round(gameSpeed * 100) }));
}
// Every word on the page, at startup and when the language changes.
function updateLanguage() {
  translatePage();
  setOption(ui.languageButton, tr('language'));
  updateFullscreen();
  updateHandPreference();
  updateSensitivity();
  updateAimLine();
  updateDifficulty();
  updateRewards();
  updateWakeStatus();
  updateLevelList();
  updateInfo();
}
// The main choice of the menu on screen, if it has one.
function mainButton() {
  if (state === 'ready') return ui.beginButton;
  if (!['idle', 'paused', 'transition', 'lost', 'won'].includes(state)) return null;
  return [ui.resumeButton, ui.nextLevelButton, ui.continueButton, ui.replayButton, ui.startButton].find(button => !button.hidden);
}
function focusGame() {
  (mainButton() ?? cnv).focus({ preventScroll: true });
}
// For a menu that opens by itself: Enter works at once, but a control the player already went to keeps the focus.
function focusMenu() {
  const at = document.activeElement;
  if (ui.settingsMenu.open || (at && at !== cnv && at !== document.body && !at.disabled)) return;
  mainButton()?.focus({ preventScroll: true });
}
// Tells screen readers which menu opened. The HUD already announces a defeat.
function announceMenu() {
  const { title, story, text } = ['paused', 'transition', 'won'].includes(state) ? withReward(overlayContent()) : {};
  setText(ui.announcer, title ? [title.replace(/[^.!?]$/, '$&.'), story, text].filter(Boolean).join(' ') : '');
}
function isCoarsePointer() {
  return Boolean(window.matchMedia?.('(pointer: coarse)')?.matches);
}

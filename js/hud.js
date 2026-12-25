// The HUD: a strip of the scene above the play area, so it never covers a target, an enemy or an arrow.
// Reads the game state, never changes it.
const LOW_ARROWS = 3;
const LOW_TIME = 10;
const TARGET_ICON_SIZE = 30;
// Level types whose sprite has another name.
const TARGET_ICONS = { drowned: 'candle', statue: 'statue_awake', crown: 'crown_flame', niche: 'soul', penitent: 'ringer' };
let hudLevel = null;
let hudPhoto = false;

function bowStatusText() {
  if (state === 'lost') return tr('lost_' + defeatReason) + ' ' + tr(replaying ? 'replayHint' : checkpoint ? 'retryHint' : 'restartHint');
  if (protectionTime > 0) return tr('featherUsed');
  if (feedbackTime > 0 && feedbackAction === 'reload') return tr('reloaded');
  return '';
}
// The simulation calls this up to 120 times a second: touch the page only when something changed.
function setText(element, value) {
  if (element.textContent === value) return false;
  element.textContent = value;
  return true;
}
function setCount(element, value) {
  if (!setText(element, String(value)) || state !== 'playing') return;
  if (reducedMotion()) return;
  element.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
}
function setFlag(element, name, on) {
  const value = String(on);
  if (element[name] === value) return;
  element[name] = value;
  element.setAttribute('data-' + name, value);
}
function showLevelInHud() {
  setText(ui.levelName, levelText(currLevel).name);
  if (hudLevel === currLevel && hudPhoto === photoLook()) return;
  hudLevel = currLevel;
  hudPhoto = photoLook();
  setFlag(ui.hud, 'photo', hudPhoto);
  ui.hud.style?.setProperty('--scene', currLevel.background);
  const name = TARGET_ICONS[currLevel.targetType] ?? currLevel.targetType;
  const { w, h, frames } = SPRITES[name];
  const scale = Math.min(1, TARGET_ICON_SIZE / Math.max(w, h));
  if (ui.targetIcon.style) Object.assign(ui.targetIcon.style, {
    width: w * scale + 'px', height: h * scale + 'px',
    backgroundImage: `url("images/${hudPhoto ? `photo/${name}.webp` : `${name}.png`}")`, backgroundSize: `${w * frames * scale}px ${h * scale}px`,
  });
}
function updateHud() {
  setFlag(ui.stats, 'idle', !currLevel || state === 'cutscene');
  if (currLevel) showLevelInHud();
  setText(ui.level, String(currLevel?.id ?? 0));
  setCount(ui.score, score);
  setCount(ui.targetsLeft, targets.filter(t => !t.hit && !t.friendly).length);
  setCount(ui.arrowLeft, arrowsLeft);
  setCount(ui.magicFeathers, feathersAtHand());
  setText(ui.timeLeft, difficulty.timed ? Math.ceil(remainingTime) + 's' : '∞');
  setText(ui.bowStatus, bowStatusText());
  setFlag(ui.bowStatus, 'warning', state === 'playing' && protectionTime > 0);
  setFlag(ui.bowStatus, 'lost', state === 'lost');
  setFlag(ui.arrowStat, 'low', Boolean(currLevel) && arrowsLeft <= LOW_ARROWS);
  setFlag(ui.featherStat, 'empty', feathersAtHand() === 0);
  setFlag(ui.featherStat, 'count', Math.min(MAX_FEATHERS, feathersAtHand()));
  const low = difficulty.timed && remainingTime <= LOW_TIME;
  setFlag(ui.timeStat, 'low', Boolean(currLevel) && low);
  setFlag(ui.timeBar, 'low', low);
  const left = !currLevel ? 0 : difficulty.timed ? remainingTime / currLevel.time : 1;
  // The candle slides out to the left, so its flame is always at the time left.
  if (ui.timeBar.style) ui.timeBar.style.transform = `translateX(${((left - 1) * 100).toFixed(1)}%)`;
}

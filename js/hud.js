// The HUD: a strip of the scene above the play area, so it never covers a target, an enemy or an arrow.
// Reads the game state, never changes it.
const LOW_ARROWS = 3;
const LOW_TIME = 10;
const TARGET_ICON_SIZE = 30;
// Level types whose sprite has another name.
const TARGET_ICONS = { drowned: 'candle', statue: 'statue_awake', crown: 'crown_flame', niche: 'soul', penitent: 'ringer' };
let hudLevel = null;

function bowStatusText() {
  if (state === 'lost') return defeatReason + (checkpoint ? ' Use Continue to retry.' : ' Use Restart to try again.');
  if (protectionTime > 0) return 'Crow feather absorbed the hit!';
  if (feedbackTime > 0 && feedbackAction === 'reload') return 'Bow reloaded!';
  return bow.empty ? 'Bow: click or press Space to reload' : '';
}
// The simulation calls this up to 120 times a second: touch the page only when something changed.
function setText(element, value) {
  if (element.textContent === value) return false;
  element.textContent = value;
  return true;
}
function setCount(element, value) {
  if (!setText(element, String(value)) || state !== 'playing') return;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches) return;
  element.animate?.([{ transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 220, easing: 'ease-out' });
}
function setFlag(element, name, on) {
  const value = String(on);
  if (element[name] === value) return;
  element[name] = value;
  element.setAttribute('data-' + name, value);
}
function showLevelInHud() {
  if (hudLevel === currLevel) return;
  hudLevel = currLevel;
  ui.levelName.textContent = currLevel.description.split(' — ')[0];
  ui.hud.style?.setProperty('--scene', currLevel.background);
  const name = TARGET_ICONS[currLevel.targetType] ?? currLevel.targetType;
  const { w, h, frames } = SPRITES[name];
  const scale = Math.min(1, TARGET_ICON_SIZE / Math.max(w, h));
  if (ui.targetIcon.style) Object.assign(ui.targetIcon.style, {
    width: w * scale + 'px', height: h * scale + 'px',
    backgroundImage: `url("images/${name}.png")`, backgroundSize: `${w * frames * scale}px ${h * scale}px`,
  });
}
function updateHud() {
  setFlag(ui.stats, 'idle', !currLevel || state === 'cutscene');
  if (currLevel) showLevelInHud();
  setText(ui.level, String(currLevel?.id ?? 0));
  setCount(ui.score, score);
  setCount(ui.targetsLeft, targets.filter(t => !t.hit && !t.friendly).length);
  setCount(ui.arrowLeft, arrowsLeft);
  setCount(ui.magicFeathers, magicFeathers);
  setText(ui.timeLeft, Math.ceil(remainingTime) + 's');
  setText(ui.bowStatus, bowStatusText());
  setFlag(ui.arrowStat, 'low', Boolean(currLevel) && arrowsLeft <= LOW_ARROWS);
  setFlag(ui.featherStat, 'empty', magicFeathers === 0);
  setFlag(ui.timeStat, 'low', Boolean(currLevel) && remainingTime <= LOW_TIME);
  setFlag(ui.timeBar, 'low', remainingTime <= LOW_TIME);
  const left = currLevel ? remainingTime / currLevel.time : 0;
  if (ui.timeBar.style) ui.timeBar.style.transform = `scaleX(${left.toFixed(3)})`;
}

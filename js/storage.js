// Browser storage. Every access is optional: the game must keep working when storage is blocked.
// Progress and high score saved before 2.0.0 belong to other levels, so the game does not read them.
const CHECKPOINT_KEY = 'tallowKing.checkpoint';
const HIGH_SCORE_KEY = 'tallowKing.highScore';
// How many levels, from the first, were ever completed. Unlike the checkpoint, a new game or the ending does not erase it.
const COMPLETED_KEY = 'tallowKing.completed';
// Preferences keep their first names, so choices made in earlier versions still count.
const SOUND_KEY = 'bowArrow.sound';
const LEFT_HANDED_KEY = 'bowArrow.leftHanded';
const DRAG_PRESET_KEY = 'bowArrow.dragPreset';
const AIM_LINE_KEY = 'tallowKing.aimLine';
const LANGUAGE_KEY = 'tallowKing.language';
const DIFFICULTY_KEY = 'tallowKing.difficulty';
const GAME_SPEED_KEY = 'tallowKing.gameSpeed';
// The levels won against the clock, by index, and what Edran wears.
const NAMES_KEY = 'tallowKing.names';
const GARB_KEY = 'tallowKing.garb';

function readStored(key) {
  try { return localStorage.getItem(key); } catch { return null; }
}
function writeStored(key, value) {
  try { localStorage.setItem(key, value); } catch { /* Storage is optional. */ }
}
function removeStored(key) {
  try { localStorage.removeItem(key); } catch { /* Storage is optional. */ }
}
function readHighScore() {
  const value = Number(readStored(HIGH_SCORE_KEY));
  return Number.isSafeInteger(value) && value >= 0 ? value : 0;
}
// Versions before this key only have the checkpoint, which stands at the first level not completed.
function readCompleted(saved) {
  const value = Number(readStored(COMPLETED_KEY));
  const known = Number.isInteger(value) && value >= 0 && value <= LEVELS.length ? value : 0;
  return Math.max(known, saved?.levelIndex ?? 0);
}
function readDragPreset() {
  const saved = readStored(DRAG_PRESET_KEY);
  const parsed = Number(saved);
  return saved !== null && Number.isInteger(parsed) && parsed >= 0 && parsed < DRAG_PRESETS.length ? parsed : 1;
}
// Before there were names the only difficulty was Normal, so every level completed then counts.
function readNames(completed) {
  try {
    const saved = JSON.parse(readStored(NAMES_KEY));
    if (Array.isArray(saved)) return new Set(saved.filter(index => Number.isInteger(index) && index >= 0 && index < LEVELS.length));
  } catch { /* Counted below. */ }
  return new Set(Array.from({ length: completed }, (_, index) => index));
}
// Normal, unless the player chose another: it is how every earlier version was played.
function readDifficulty(rewarded) {
  const saved = readStored(DIFFICULTY_KEY);
  return DIFFICULTIES.find(({ name, reward }) => name === saved && (rewarded || !reward)) ?? DIFFICULTIES.find(({ name }) => name === 'normal');
}
function readGameSpeed() {
  const saved = Number(readStored(GAME_SPEED_KEY));
  return GAME_SPEEDS.includes(saved) ? saved : 1;
}
function readCheckpoint() {
  try {
    const data = JSON.parse(readStored(CHECKPOINT_KEY));
    if (!data || data.version !== 1 ||
        !Number.isInteger(data.levelIndex) || data.levelIndex < 1 || data.levelIndex >= LEVELS.length ||
        !['score', 'arrowsLeft', 'magicFeathers'].every(key => Number.isSafeInteger(data[key]) && data[key] >= 0)) return null;
    return { version: 1, levelIndex: data.levelIndex, score: data.score, arrowsLeft: data.arrowsLeft, magicFeathers: data.magicFeathers };
  } catch { return null; }
}

// Mutable state shared by the other scripts. Only game rules and input should change it.
// state: loading, error, idle, ready, playing, paused, countdown, transition, cutscene, lost or won.
let state = 'loading';
let resumeCountdown = 0;
// Why the last level was lost: time, arrows or hit. Empty before a defeat.
let defeatReason = '';
// Seconds since that defeat, for the Game Over screen (js/gameover.js).
let lostTime = 0;
// The scene on screen (js/cutscenes.js): its name, shot, seconds of that shot and what comes after it.
let cutscene = null;

// Current level
let levelIndex = 0;
let currLevel = null;
let remainingTime = 0;
// Seconds played in it. Animations follow this clock, which runs even without a time limit.
let levelTime = 0;
// Whether any part of it was played without the time limit. Then the time left gives no points.
let untimed = false;
let levelHits = 0;
let arrows = [];
let targets = [];
// What the level has besides targets (js/stages.js), and the boiling tallow in the air.
let stage = null;
let globs = [];
const bow = { x: 24, y: 268, w: 64, h: 64, empty: false, animationTime: null };

// Progress carried between levels
let score = 0;
let highScore = readHighScore();
let arrowsLeft = 0;
let magicFeathers = 0;
let checkpoint = readCheckpoint();
let completed = readCompleted(checkpoint);
// The levels whose names came back. All of them bring the last scene, the cloak of the names and the Hard difficulty.
const names = readNames(completed);
const hasAllNames = () => names.size === LEVELS.length;
// What the level just won brought: name, the first time, and all, when it was the last one missing.
let recovered = null;
// Playing again a level already completed, apart from the journey: it changes neither the checkpoint nor the high score.
let replaying = false;

// Short-lived effects, in seconds
let protectionTime = 0;
let feedbackTime = 0;
let feedbackAction = '';

// Player preferences
let soundEnabled = readStored(SOUND_KEY) !== 'off';
let leftHanded = readStored(LEFT_HANDED_KEY) === 'yes';
let dragPreset = readDragPreset();
let aimLine = readStored(AIM_LINE_KEY) !== 'off';
let difficulty = readDifficulty(hasAllNames());
let gameSpeed = readGameSpeed();
let namedGarb = readStored(GARB_KEY) === 'names';
// Seconds until the menu that ends a level takes the focus (js/game.js).
let menuDelay = 0;

// Static game data: levels, sprite names and balance values. No behavior here.
const WIDTH = 800;
const HEIGHT = 600;
const STEP = 1 / 120;
const ARROW_SPEED = 180;
const BOW_SPEED = 300;
const BONUS_HITS = 10;
const BONUS_POINTS = 100;
const YELLOW_PENALTY = 10;
const DEFAULT_BACKGROUND = 'green';

// targetType names an entry of TARGET_TYPES (js/targets/). messenger adds the dove to protect.
const LEVELS = [
  {
    id: 1, description: 'Practice', goal: 'Shoot all red balloons.',
    targetType: 'balloon', targets: 15, arrow: 20, time: 60, speed: 60,
    spawnType: 'line', sway: 0, swayRate: 0,
  },
  {
    id: 2, description: 'Avoid the yellow balloons', goal: 'Shoot red balloons. Avoid yellow balloons.',
    targetType: 'balloon', targets: 15, friendlyTargets: 5, arrow: 20, time: 75, speed: 80,
    spawnType: 'random', sway: 10, swayRate: 1.0,
  },
  {
    id: 3, description: 'Butterflies in bubbles', goal: 'Pop the bubbles to free every butterfly.',
    targetType: 'bubble', targets: 15, arrow: 20, time: 75, speed: 75,
  },
  {
    id: 4, description: 'SLIMED — survive the swamp', goal: 'Shoot or dodge the slimes. Feathers protect against contact.',
    targetType: 'slime', targets: 12, arrow: 20, time: 90, speed: 55, background: '#314b32',
  },
  {
    id: 5, description: 'Bulls Eye — hit the gold center', goal: 'Aim through the gold center of the moving target.',
    targetType: 'bullseye', targets: 1, arrow: 20, time: 75, speed: 70,
  },
  {
    id: 6, description: 'FIREBALLS — shoot or dodge the lava rocks', goal: 'Shoot or dodge the fireballs. Feathers protect against contact.',
    targetType: 'fireball', targets: 18, arrow: 20, time: 90, speed: 95, background: '#493b32',
  },
  {
    id: 7, description: 'Unfriendly Skies — protect the white dove', goal: 'Shoot every vulture. Protect the white dove and let none pass.',
    targetType: 'vulture', targets: 12, arrow: 20, time: 90, speed: 80, background: '#688c9d', messenger: true,
  },
];

// images/<name>.png holds the frames side by side. w and h are canvas pixels; the file is SPRITE_SCALE
// times larger, so the art stays sharp on dense screens. fps loops; sprites without it play once.
const SPRITE_SCALE = 4;
const SPRITES = {
  arrow: { w: 32, h: 5, frames: 1 },
  archer_draw: { w: 64, h: 64, frames: 8 },
  archer_release: { w: 64, h: 64, frames: 8 },
  archer_empty: { w: 64, h: 64, frames: 8, fps: 6 },
  balloon_red: { w: 25, h: 46, frames: 8, fps: 10 },
  balloon_yellow: { w: 25, h: 46, frames: 8, fps: 10 },
  balloon_red_pop: { w: 25, h: 46, frames: 10 },
  balloon_yellow_pop: { w: 25, h: 46, frames: 10 },
  bubble: { w: 32, h: 32, frames: 8, fps: 8 },
  bubble_pop: { w: 32, h: 32, frames: 8 },
  butterfly: { w: 18, h: 18, frames: 8, fps: 20 },
  slime: { w: 32, h: 24, frames: 10, fps: 12 },
  slime_pop: { w: 32, h: 24, frames: 10 },
  fireball: { w: 40, h: 24, frames: 10, fps: 18 },
  fireball_pop: { w: 40, h: 24, frames: 10 },
  vulture: { w: 40, h: 28, frames: 10, fps: 14 },
  vulture_pop: { w: 40, h: 28, frames: 10 },
  dove: { w: 32, h: 24, frames: 10, fps: 16 },
  target: { w: 80, h: 80, frames: 2 },
};

// Seconds to draw the string, and to settle it after a shot.
const BOW_ANIMATION_TIME = 0.3;

const DRAG_PRESETS = [
  { label: 'Slow', multiplier: 0.65 },
  { label: 'Normal', multiplier: 1 },
  { label: 'Fast', multiplier: 1.5 },
];

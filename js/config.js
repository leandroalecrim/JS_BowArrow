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

// Reloading nocks an arrow and draws the string; the last frame is held until the shot.
const BOW_DRAW_FRAMES = ['bow', 'bow_shoot_01', 'bow_shoot_02'];
const BOW_EMPTY_FRAME = 'bow_reload';
const BOW_FRAME_TIME = 0.1;
const POP_FRAMES = ['baloon', 'baloon_pop_01', 'baloon_pop_02', 'baloon_pop_03', 'baloon_pop_04', 'baloon_pop_05'];
const YELLOW_POP_FRAMES = POP_FRAMES.map(name => name.replace('baloon', 'baloon_yellow'));
const BUTTERFLY_FRAMES = ['butterfly_01', 'butterfly_02'];
const SPRITE_NAMES = [
  ...BOW_DRAW_FRAMES, BOW_EMPTY_FRAME, ...POP_FRAMES, ...YELLOW_POP_FRAMES, ...BUTTERFLY_FRAMES,
  'bubble', 'arrow', 'archer', 'slime', 'target', 'fireball', 'vulture', 'dove',
];

const DRAG_PRESETS = [
  { label: 'Slow', multiplier: 0.65 },
  { label: 'Normal', multiplier: 1 },
  { label: 'Fast', multiplier: 1.5 },
];

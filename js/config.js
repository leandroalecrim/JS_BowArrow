// Static game data: levels, sprite names and balance values. No behavior here.
const WIDTH = 800;
const HEIGHT = 600;
const STEP = 1 / 120;
const ARROW_SPEED = 180;
const BOW_SPEED = 300;
const BONUS_HITS = 10;
const BONUS_POINTS = 100;
const YELLOW_PENALTY = 10;
// More unused arrows than this stay behind when a level starts, so a miss keeps its cost.
const MAX_CARRIED_ARROWS = 10;

// targetType names an entry of TARGET_TYPES (js/targets/). messenger adds the dove that must not be hit,
// forest the flame that lights arrows and the apples the trees throw, clouds the ones that hide arrows.
// ride names what carries the archer up and down (js/rides.js); it is only seen, never hit.
// scene names the picture in images/backgrounds/; background is its main color, used by the HUD and until it loads.
const LEVELS = [
  {
    id: 1, description: 'The Vigil — snuff out the candles', goal: 'Shoot the flames to free the souls. Wax and stone stop your arrows.',
    // Each grave: left edge, the ground it stands on (a terrace of the scene) and its stone, from low to tall.
    graves: [
      [560, 150, 0], [640, 150, 1], [722, 150, 2],
      [450, 285, 0], [540, 285, 0], [640, 285, 1], [732, 285, 2],
      [340, 420, 0], [440, 420, 1], [560, 420, 1], [700, 420, 2],
      [300, 560, 0], [430, 560, 1], [640, 560, 2],
    ],
    targetType: 'candle', targets: 14, arrow: 20, time: 60, speed: 0,
    scene: 'graveyard', ride: 'grave_hoist', background: '#4a5674',
  },
  {
    id: 2, description: 'Avoid the yellow balloons', goal: 'Shoot red balloons. Avoid yellow balloons.',
    targetType: 'balloon', targets: 15, friendlyTargets: 5, arrow: 20, time: 90, speed: 80,
    firstColumn: 290, sway: 10, swayRate: 1.0,
    scene: 'village', ride: 'barn_lift', background: '#558ab0',
  },
  {
    id: 3, description: 'Glass and wings', goal: 'Pop the bubbles to free every butterfly.',
    targetType: 'bubble', targets: 15, arrow: 20, time: 75, speed: 75,
    scene: 'garden', ride: 'vine', background: '#458162',
  },
  {
    id: 4, description: 'Bog walkers — survive the swamp', goal: 'Shoot or dodge the slimes. Feathers protect against contact.',
    targetType: 'slime', targets: 12, arrow: 20, time: 90, speed: 55,
    scene: 'swamp', ride: 'dry_vine', background: '#5c5b77',
  },
  {
    id: 5, description: 'The Range — hit the white center', goal: 'Hit the white center of the moving target.',
    targetType: 'bullseye', targets: 1, arrow: 20, time: 90, speed: 54, start: { y: 55, direction: -1 },
    scene: 'tournament_day', ride: 'tournament_lift', background: '#548fa6',
  },
  {
    id: 6, description: 'Burning Slope — shoot or dodge the lava rocks', goal: 'Shoot or dodge the fireballs. Feathers protect against contact.',
    targetType: 'fireball', targets: 18, arrow: 20, time: 90, speed: 95,
    scene: 'volcano', ride: 'mine_lift', background: '#536375',
  },
  {
    id: 7, description: 'The Messenger — protect the white dove', goal: 'Shoot every vulture. Protect the white dove and let none pass.',
    targetType: 'vulture', targets: 12, arrow: 20, time: 90, speed: 60, messenger: true,
    scene: 'skies', ride: 'airship', background: '#5487aa',
  },
  {
    id: 8, description: 'Spinning Blades — survive the whirling blades', goal: 'Shoot or dodge the whirling blades. Feathers protect against contact.',
    targetType: 'whirl', targets: 75, arrow: 20, time: 75, speed: 165,
    scene: 'windmills', ride: 'mill_lift', background: '#478883',
  },
  {
    id: 9, description: 'Angry Grove — burn the angry trees', goal: 'Shoot through the rising flame to light your arrow and burn every tree. Dodge the apples.',
    targetType: 'tree', targets: 7, arrow: 20, time: 120, speed: 0, forest: true,
    scene: 'dark_forest', ride: 'rope', background: '#456876',
  },
  {
    id: 10, description: 'The Range at Dusk — hit the center again', goal: 'Hit the white center. The outer rings only give points.',
    targetType: 'bullseye', targets: 1, arrow: 20, time: 90, speed: 54, start: { y: 390, direction: 1 },
    scene: 'tournament_dusk', ride: 'tournament_lift', background: '#64638d',
  },
  {
    id: 11, description: 'Fire Walkers — shoot them while they are dark', goal: 'Bright walkers burn your arrows. Shoot them while they are dark, or get out of their way.',
    targetType: 'pyronian', targets: 100, arrow: 30, time: 90, speed: 127,
    scene: 'ash_valley', ride: 'eagle', background: '#6a848b',
  },
  {
    id: 12, description: 'The Cells — free the fairies', goal: 'Pop the bubbles to free every fairy. The mist hides your arrows.',
    targetType: 'fairy', targets: 10, arrow: 20, time: 90, speed: 54, clouds: true,
    scene: 'dungeon', ride: 'dungeon_lift', background: '#646474',
  },
];

// images/<name>.png holds the frames side by side. w and h are the size of a frame.
// fps loops; sprites without it play once.
const SPRITES = {
  arrow: { w: 50, h: 5, frames: 1 },
  archer_draw: { w: 132, h: 112, frames: 24 },
  archer_release: { w: 132, h: 112, frames: 16 },
  archer_empty: { w: 132, h: 112, frames: 16, fps: 12 },
  // The flame gutters once per loop. The last frame of candle_pop is the cold candle left on the grave.
  candle: { w: 20, h: 40, frames: 32, fps: 12 },
  candle_pop: { w: 20, h: 40, frames: 16 },
  // One frame per stone, from low to tall; STONE_HEIGHTS in js/targets/candle.js has their heights.
  grave: { w: 40, h: 56, frames: 3 },
  soul: { w: 24, h: 32, frames: 16, fps: 12 },
  // One frame per ring of light.
  glow: { w: 120, h: 120, frames: 3 },
  balloon_red: { w: 25, h: 46, frames: 16, fps: 16 },
  balloon_yellow: { w: 25, h: 46, frames: 16, fps: 16 },
  balloon_red_pop: { w: 25, h: 46, frames: 16 },
  balloon_yellow_pop: { w: 25, h: 46, frames: 16 },
  bubble: { w: 32, h: 32, frames: 16, fps: 14 },
  bubble_pop: { w: 32, h: 32, frames: 12 },
  butterfly: { w: 19, h: 19, frames: 16, fps: 30 },
  fairy: { w: 22, h: 30, frames: 16, fps: 30 },
  cloud: { w: 30, h: 43, frames: 24, fps: 12 },
  slime: { w: 40, h: 49, frames: 20, fps: 20 },
  slime_pop: { w: 40, h: 49, frames: 16 },
  fireball: { w: 50, h: 22, frames: 16, fps: 30 },
  fireball_pop: { w: 50, h: 22, frames: 16 },
  vulture: { w: 40, h: 28, frames: 20, fps: 26 },
  vulture_pop: { w: 40, h: 28, frames: 16 },
  whirl: { w: 32, h: 32, frames: 10, fps: 60 },
  whirl_pop: { w: 32, h: 32, frames: 12 },
  // One loop of the tree is one throw: the apple leaves its hand when the loop restarts.
  tree: { w: 56, h: 65, frames: 48, fps: 16 },
  tree_pop: { w: 56, h: 65, frames: 16 },
  apple: { w: 12, h: 13, frames: 12, fps: 16 },
  flame: { w: 22, h: 28, frames: 16, fps: 20 },
  arrow_fire: { w: 50, h: 13, frames: 12, fps: 24 },
  // One loop is a step: cool in the first half, burning in the second.
  pyronian: { w: 32, h: 48, frames: 24, fps: 44 },
  pyronian_pop: { w: 32, h: 48, frames: 12 },
  dove: { w: 28, h: 26, frames: 20, fps: 30 },
  // Quivers when an arrow strikes; the last frame is the target at rest.
  target: { w: 20, h: 40, frames: 16 },
  // What carries the archer. A pulley shows a quarter of a turn; ropes are pieces to stack.
  lift_timber: { w: 96, h: 17, frames: 1 },
  lift_cloth: { w: 96, h: 26, frames: 1 },
  lift_iron: { w: 96, h: 23, frames: 1 },
  pulley_wood: { w: 40, h: 37, frames: 8 },
  pulley_iron: { w: 40, h: 37, frames: 8 },
  weight_stone: { w: 24, h: 34, frames: 1 },
  weight_coffin: { w: 24, h: 34, frames: 1 },
  weight_sack: { w: 24, h: 34, frames: 1 },
  weight_iron: { w: 24, h: 34, frames: 1 },
  rope: { w: 8, h: 24, frames: 1 },
  chain: { w: 8, h: 24, frames: 1 },
  vine: { w: 20, h: 24, frames: 1 },
  vine_dry: { w: 20, h: 24, frames: 1 },
  perch_vine: { w: 70, h: 66, frames: 16, fps: 8 },
  perch_dry: { w: 70, h: 66, frames: 16, fps: 6 },
  perch_rope: { w: 70, h: 66, frames: 16, fps: 7 },
  airship: { w: 108, h: 230, frames: 16, fps: 8 },
  basket: { w: 72, h: 35, frames: 1 },
  eagle: { w: 122, h: 104, frames: 16, fps: 16 },
};

// Seconds to take an arrow and draw it, and for the string to settle after a shot.
const BOW_DRAW_TIME = 0.5;
const BOW_RELEASE_TIME = 0.3;
// The archer's drawing around the 64x64 box that moves and gets hit.
const ARCHER_OFFSET = { x: -24, y: -16 };

const DRAG_PRESETS = [
  { label: 'Slow', multiplier: 0.65 },
  { label: 'Normal', multiplier: 1 },
  { label: 'Fast', multiplier: 1.5 },
];

// Static game data: levels, sprite names and balance values. No behavior here.
const WIDTH = 800;
const HEIGHT = 600;
const STEP = 1 / 120;
const ARROW_SPEED = 180;
const BOW_SPEED = 300;
// Crow feathers the archer can carry at once.
const MAX_FEATHERS = 3;
const BONUS_HITS = 10;
const BONUS_POINTS = 100;
// What a friendly target costs when it is hit.
const FRIENDLY_PENALTY = { points: 10, seconds: 5 };
// More unused arrows than this stay behind when a level starts, so a miss keeps its cost.
const MAX_CARRIED_ARROWS = 10;

// targetType names an entry of TARGET_TYPES (js/targets/). stage names what the level has besides targets (js/stages/).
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
    id: 2, description: 'Nobody Sleeps — spare the living', goal: 'Shoot the wax servants at the windows. Hitting a villager costs points and time.',
    // Upper left corner of the opening of each window.
    windows: [
      [330, 120], [410, 120], [540, 78], [620, 78], [712, 150],
      [330, 220], [410, 220], [540, 178], [620, 178], [712, 250],
      [330, 320], [410, 320], [540, 278], [620, 278], [712, 350],
      [410, 430], [540, 390], [620, 390], [712, 460],
    ],
    targetType: 'servant', targets: 16, friendlyTargets: 6, arrow: 20, time: 90, speed: 0,
    scene: 'village', ride: 'barn_lift', background: '#4c5873',
  },
  {
    id: 3, description: 'The Wax Garden — melt the waking statues', goal: 'Shoot the statues that wake. Melting wax also takes the ones beside them.',
    // Left edge and ground of each statue, on the paths of the scene.
    statues: [
      [440, 170], [512, 170], [650, 170], [722, 170],
      [380, 300], [560, 300], [632, 300], [704, 300],
      [470, 430], [542, 430], [690, 430], [752, 430],
      [400, 560], [472, 560], [600, 560], [720, 560],
    ],
    targetType: 'statue', targets: 16, arrow: 20, time: 90, speed: 54, wakeEvery: 2.1,
    scene: 'garden', ride: 'vine', background: '#3f4d5d',
  },
  {
    id: 4, description: 'Drowned Candles — oldest flames first', goal: 'Put out the amber flames, two at a time. A pale flame shot too soon lights the last one again.',
    // Left edge of each candle and the height of its water; order is the one they were lit in.
    pools: [[560, 160], [360, 205], [690, 230], [470, 275], [620, 320], [310, 350], [740, 385], [420, 425], [570, 465], [680, 510], [350, 545], [500, 580]],
    order: [4, 9, 1, 6, 11, 3, 8, 0, 5, 10, 2, 7],
    targetType: 'drowned', targets: 12, arrow: 20, time: 120, speed: 0, stage: 'swamp',
    scene: 'swamp', ride: 'raft', background: '#48566d',
  },
  {
    id: 5, description: 'The Bone Mill — shoot between the bones', goal: 'Shoot between the moving bones to break the chains of the souls.',
    // Left edge and speed of each column of bones, and where each soul hangs.
    mill: [[270, 46], [390, -62], [510, 38]],
    prisoners: [[590, 70], [650, 150], [720, 60], [590, 230], [720, 240], [650, 320], [590, 410], [720, 400], [650, 490], [720, 510]],
    targetType: 'prisoner', targets: 10, arrow: 20, time: 100, speed: 0, stage: 'mill',
    scene: 'windmills', ride: 'mill_lift', background: '#485c70',
  },
  {
    id: 6, description: 'Eyes in the Pines — wolves in the dark', goal: 'Shoot or dodge the wax wolves. Your lantern only shows them for a moment.',
    targetType: 'wolf', targets: 24, arrow: 20, time: 90, speed: 94, stage: 'pines',
    scene: 'dark_forest', ride: 'rope', background: '#445266',
  },
  {
    id: 7, description: 'The Hollow Joust — shield first, then the flame', goal: 'Break the shield of each knight, then put out its flame. Get out of their way: they come back.',
    lanes: [120, 215, 310, 405, 500, 590],
    targetType: 'knight', targets: 10, arrow: 20, time: 100, speed: 106,
    scene: 'tournament_dusk', ride: 'tilt_lift', background: '#4a5a6d',
  },
  {
    id: 8, description: 'Crow Road — moths around the lantern', goal: 'Shoot the giant moths. Each one splits in two. Do not let them touch you.',
    targetType: 'moth', targets: 9, arrow: 20, time: 100, speed: 46,
    scene: 'skies', ride: 'crows', background: '#556d95',
  },
  {
    id: 9, description: 'The Rendering Pits — shoot the open furnaces', goal: 'Put out each furnace while its hatch is open. Dodge the boiling tallow.',
    // Left edge and ground of each vat, on the ledges of the scene.
    vats: [[690, 118], [540, 180], [720, 245], [420, 305], [620, 365], [730, 430], [480, 490], [650, 560]],
    targetType: 'vat', targets: 8, arrow: 20, time: 90, speed: 0,
    scene: 'volcano', ride: 'pit_lift', background: '#4e5063',
  },
  {
    id: 10, description: 'The Penitents — silence the bell', goal: 'The procession walks while the bell rings. Hit the ringer three times to free them all.',
    lanes: [120, 235, 350, 465, 580],
    targetType: 'penitent', targets: 28, arrow: 25, time: 90, speed: 62, stage: 'bell',
    scene: 'ash_valley', ride: 'crows', background: '#4f5a6d',
  },
  {
    id: 11, description: 'Crypt of Names — bounce your arrows', goal: 'The slabs stop straight arrows. Glance them off the wedges and walls. The dots show the way.',
    // Wedges: left edge, top and the side they turn an arrow to, -1 up and 1 down. brother is the niche that glows.
    wedges: [[274, 41, 1], [226, 88, 1], [226, 226, -1], [274, 349, -1], [190, 407, 1], [346, 481, 1], [286, 525, -1]],
    niches: [[450, 60], [560, 130], [690, 90], [390, 240], [610, 250], [720, 300], [510, 400], [650, 440], [400, 500], [730, 510]],
    brother: 5,
    targetType: 'niche', targets: 10, arrow: 25, time: 120, speed: 0, stage: 'crypt',
    scene: 'dungeon', ride: 'crypt_lift', background: '#4a5269',
  },
  {
    id: 12, description: 'The Tallow King — put out his crown', goal: 'Put out every candle of the crown before the king lights them again. Dodge the boiling tallow.',
    targetType: 'crown', targets: 7, arrow: 30, time: 120, speed: 0, stage: 'throne',
    scene: 'throne', ride: 'throne_lift', background: '#474a65',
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
  // Level 2.
  servant: { w: 28, h: 36, frames: 16, fps: 12 },
  servant_pop: { w: 28, h: 36, frames: 16 },
  villager: { w: 28, h: 36, frames: 16, fps: 8 },
  villager_pop: { w: 28, h: 36, frames: 12 },
  // Level 3.
  statue: { w: 36, h: 62, frames: 1, fps: 1 },
  statue_awake: { w: 36, h: 62, frames: 16, fps: 12 },
  statue_awake_pop: { w: 36, h: 62, frames: 16 },
  splash: { w: 150, h: 60, frames: 12 },
  // Level 4: a pale flame, whose turn has not come.
  candle_cold: { w: 20, h: 40, frames: 32, fps: 12 },
  ripple: { w: 44, h: 10, frames: 12, fps: 6 },
  // Level 5.
  bone: { w: 22, h: 76, frames: 1 },
  prisoner: { w: 28, h: 46, frames: 16, fps: 10 },
  prisoner_pop: { w: 28, h: 46, frames: 12 },
  // Level 6. The eyes are the only part of the wolf that shows in the dark.
  wolf: { w: 62, h: 38, frames: 16, fps: 22 },
  wolf_eyes: { w: 62, h: 38, frames: 16, fps: 22 },
  wolf_pop: { w: 62, h: 38, frames: 14 },
  // Level 7.
  knight: { w: 78, h: 72, frames: 16, fps: 20 },
  knight_pop: { w: 78, h: 72, frames: 16 },
  shield: { w: 20, h: 28, frames: 1 },
  // Level 8.
  moth: { w: 56, h: 44, frames: 16, fps: 18 },
  moth_pop: { w: 56, h: 44, frames: 12 },
  mothling: { w: 30, h: 24, frames: 16, fps: 26 },
  mothling_pop: { w: 30, h: 24, frames: 12 },
  // Level 9.
  vat: { w: 56, h: 56, frames: 16, fps: 10 },
  vat_open: { w: 56, h: 56, frames: 16, fps: 12 },
  vat_open_pop: { w: 56, h: 56, frames: 14 },
  glob: { w: 16, h: 16, frames: 12, fps: 14 },
  // Level 10. The ringer swings the bell once per loop.
  penitent: { w: 36, h: 62, frames: 16, fps: 14 },
  penitent_pop: { w: 36, h: 62, frames: 14 },
  ringer: { w: 46, h: 66, frames: 24 },
  ringer_pop: { w: 46, h: 66, frames: 16 },
  // Level 11: a wedge that turns arrows up or down, and a niche closed or broken.
  wedge: { w: 30, h: 34, frames: 2 },
  niche: { w: 42, h: 44, frames: 2 },
  mote: { w: 3, h: 3, frames: 1 },
  // Level 12. The skirt repeats down to the floor.
  king: { w: 150, h: 250, frames: 16, fps: 8 },
  king_skirt: { w: 150, h: 24, frames: 1 },
  crown_flame: { w: 16, h: 26, frames: 16, fps: 14 },
  crown_flame_pop: { w: 16, h: 26, frames: 14 },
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
  perch_vine: { w: 70, h: 66, frames: 16, fps: 8 },
  raft: { w: 124, h: 40, frames: 16, fps: 7 },
  perch_rope: { w: 70, h: 66, frames: 16, fps: 7 },
  crows: { w: 122, h: 64, frames: 16, fps: 14 },
  // Cutscenes.
  edran_back: { w: 74, h: 112, frames: 16, fps: 8 },
  crow: { w: 30, h: 28, frames: 12, fps: 12 },
  // Oswin has a drawing of his own in each scene. Those without fps play once, along the shot.
  oswin_dying: { w: 120, h: 172, frames: 32 },
  oswin_turning: { w: 176, h: 194, frames: 22 },
  oswin_listening: { w: 162, h: 180, frames: 24 },
  oswin_hand: { w: 180, h: 184, frames: 20 },
  oswin_bent: { w: 178, h: 162, frames: 16, fps: 9 },
  oswin_dread: { w: 194, h: 194, frames: 20 },
  oswin_fall: { w: 178, h: 162, frames: 23 },
  oswin_walking: { w: 156, h: 170, frames: 26 },
  oswin_poured: { w: 180, h: 182, frames: 22 },
  oswin_wall: { w: 200, h: 192, frames: 20 },
  oswin_crowned: { w: 192, h: 202, frames: 20 },
  chandler: { w: 80, h: 106, frames: 16, fps: 7 },
  chandler_dips: { w: 80, h: 106, frames: 16, fps: 7 },
  taker: { w: 74, h: 106, frames: 16, fps: 8 },
  edran_shoulder: { w: 130, h: 160, frames: 12, fps: 6 },
  edran_pole: { w: 114, h: 126, frames: 24, fps: 8 },
  edran_reach: { w: 102, h: 112, frames: 16, fps: 8 },
  edran_kneel: { w: 92, h: 94, frames: 16, fps: 8 },
  edran_ledge: { w: 100, h: 112, frames: 16, fps: 9 },
  edran_pushes: { w: 120, h: 118, frames: 16, fps: 8 },
  edran_carves: { w: 272, h: 164, frames: 15 },
  wax_doors: { w: 168, h: 172, frames: 20 },
  brother: { w: 48, h: 86, frames: 16, fps: 10 },
  shade: { w: 68, h: 28, frames: 16, fps: 12 },
  flame: { w: 14, h: 24, frames: 16, fps: 12 },
  flame_tall: { w: 32, h: 56, frames: 16, fps: 12 },
};

// Seconds to take an arrow and draw it, and for the string to settle after a shot.
const BOW_DRAW_TIME = 0.5;
const BOW_RELEASE_TIME = 0.3;
// The archer's drawing around the 64x64 box that moves and gets hit.
const ARCHER_OFFSET = { x: -24, y: -16 };

// On touch screens a slow finger moves the archer less than a fast one: fine aim, and still the whole screen in one drag.
// Speeds in CSS pixels per millisecond.
const DRAG_PACE = { slow: 0.05, fast: 0.5, fine: 0.5, wide: 1.2 };
// Rows above and below a small target that still count for an arrow shot on a touch screen.
const TOUCH_AIM = 4;

const DRAG_PRESETS = [
  { label: 'Slow', multiplier: 0.65 },
  { label: 'Normal', multiplier: 1 },
  { label: 'Fast', multiplier: 1.5 },
];

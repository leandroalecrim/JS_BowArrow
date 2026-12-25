// Static game data: levels, sprite names and balance values. No behavior here.
const WIDTH = 800;
const HEIGHT = 600;
const STEP = 1 / 120;
const ARROW_SPEED = 180;
// Where the tip of an arrow leaves the bow.
const ARROW_START = 130;
const BOW_SPEED = 300;
// Crow feathers the archer can carry at once.
const MAX_FEATHERS = 3;
const BONUS_HITS = 10;
const BONUS_POINTS = 100;
// What a friendly target costs when it is hit.
const FRIENDLY_PENALTY = { points: 10, seconds: 5 };
// More unused arrows than this stay behind when a level starts, so a miss keeps its cost.
const MAX_CARRIED_ARROWS = 10;

// timed: the clock runs and can end the level. autoReload: the bow takes the next arrow by itself.
// feathers: whether they protect and can be won. supply: the part of each level's arrows that it gives.
// reward: only for who has all the names.
const DIFFICULTIES = [
  { name: 'easy', timed: false, autoReload: true, feathers: true, supply: 1 },
  { name: 'normal', timed: true, autoReload: false, feathers: true, supply: 1 },
  { name: 'hard', timed: true, autoReload: false, feathers: false, supply: 0.6, reward: true },
];
// How fast the levels run, as a part of the full speed.
const GAME_SPEEDS = [1, 0.85, 0.7];

// Whose name comes back with each level won against the clock. The same in every language.
const SOUL_NAMES = ['Aldith', 'Perrin', 'Ysolt', 'Corwen', 'Hob', 'Maerwyn', 'Garrick', 'Wren', 'Bettany', 'Osric', 'Tobin', 'Oswin'];

// The name and goal of each level are in js/texts/, by its id.
// targetType names an entry of TARGET_TYPES (js/targets/). stage names what the level has besides targets (js/stages/).
// ride names what carries the archer up and down (js/rides.js); it is only seen, never hit.
// moon is the light of the moon of the scene, and shade how dark the night is, when not the usual (js/night.js).
// scene names the picture in images/backgrounds/; background is its main color, used by the HUD and until it loads.
const LEVELS = [
  {
    id: 1,
    // Each grave: left edge, the ground it stands on (a terrace of the scene) and its stone, from low to tall.
    graves: [
      [560, 150, 0], [640, 150, 1], [722, 150, 2],
      [450, 285, 0], [540, 285, 0], [640, 285, 1], [732, 285, 2],
      [340, 420, 0], [440, 420, 1], [560, 420, 1], [700, 420, 2],
      [300, 560, 0], [430, 560, 1], [640, 560, 2],
    ],
    targetType: 'candle', targets: 14, arrow: 20, time: 60, speed: 0,
    scene: 'graveyard', ride: 'grave_hoist', background: '#4a5674', moon: { x: 236, y: 116, r: 96, cold: true },
  },
  {
    id: 2,
    // Upper left corner of the opening of each window.
    windows: [
      [330, 120], [410, 120], [540, 78], [620, 78], [712, 150],
      [330, 220], [410, 220], [540, 178], [620, 178], [712, 250],
      [330, 320], [410, 320], [540, 278], [620, 278], [712, 350],
      [410, 430], [540, 390], [620, 390], [712, 460],
    ],
    targetType: 'servant', targets: 16, friendlyTargets: 6, arrow: 20, time: 90, speed: 0,
    scene: 'village', ride: 'barn_lift', background: '#4c5873', moon: { x: 200, y: 96, r: 72, cold: true },
  },
  {
    id: 3,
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
    id: 4,
    // Left edge of each candle and the height of its water; order is the one they were lit in.
    pools: [[560, 160], [360, 205], [690, 230], [470, 275], [620, 320], [310, 350], [740, 385], [420, 425], [570, 465], [680, 510], [350, 545], [500, 580]],
    order: [4, 9, 1, 6, 11, 3, 8, 0, 5, 10, 2, 7],
    targetType: 'drowned', targets: 12, arrow: 20, time: 120, speed: 0, stage: 'swamp',
    scene: 'swamp', ride: 'raft', background: '#48566d', moon: { x: 560, y: 32, r: 40, cold: true },
  },
  {
    id: 5,
    // Left edge, way it turns (1 is down) and opening between the bones of each column, the heights where the
    // openings line up in turn, and where each soul hangs.
    mill: [[270, 1, 184], [390, -1, 144], [510, 1, 120]],
    openings: [280, 170, 390],
    prisoners: [[590, 70], [650, 150], [720, 60], [590, 230], [720, 240], [650, 320], [590, 410], [720, 400], [650, 490], [720, 510]],
    targetType: 'prisoner', targets: 10, arrow: 20, time: 100, speed: 0, stage: 'mill',
    scene: 'windmills', ride: 'mill_lift', background: '#485c70',
  },
  {
    id: 6,
    targetType: 'wolf', targets: 24, arrow: 20, time: 90, speed: 94, stage: 'pines',
    scene: 'dark_forest', ride: 'trail', background: '#445266', moon: { x: 300, y: 28, r: 56, cold: true }, shade: '#a09cb8',
  },
  {
    id: 7,
    lanes: [120, 215, 310, 405, 500, 590],
    targetType: 'knight', targets: 10, arrow: 20, time: 100, speed: 106,
    scene: 'tournament_dusk', ride: 'trail', background: '#4a5a6d',
  },
  {
    id: 8,
    targetType: 'moth', targets: 9, arrow: 20, time: 100, speed: 46,
    scene: 'skies', ride: 'crows', background: '#556d95', moon: { x: 664, y: 96, r: 86, cold: true },
  },
  {
    id: 9,
    // Left edge and ground of each vat, on the ledges of the scene.
    vats: [[690, 118], [540, 180], [720, 245], [420, 305], [620, 365], [730, 430], [480, 490], [650, 560]],
    targetType: 'vat', targets: 8, arrow: 20, time: 90, speed: 0,
    scene: 'volcano', ride: 'pit_lift', background: '#4e5063',
  },
  {
    id: 10,
    lanes: [120, 235, 350, 465, 580],
    targetType: 'penitent', targets: 28, arrow: 25, time: 90, speed: 62, stage: 'bell',
    scene: 'ash_valley', ride: 'trail', background: '#4f5a6d',
  },
  {
    id: 11,
    // Wedges: left edge, top and the side they turn an arrow to, -1 up and 1 down. brother is the niche that glows.
    wedges: [[274, 41, 1], [226, 88, 1], [226, 226, -1], [274, 349, -1], [190, 407, 1], [346, 481, 1], [286, 525, -1]],
    niches: [[450, 60], [560, 130], [690, 90], [390, 240], [610, 250], [720, 300], [510, 400], [650, 440], [400, 500], [730, 510]],
    brother: 5,
    targetType: 'niche', targets: 10, arrow: 25, time: 120, speed: 0, stage: 'crypt',
    scene: 'dungeon', ride: 'crypt_lift', background: '#4a5269',
  },
  {
    id: 12,
    targetType: 'crown', targets: 7, arrow: 30, time: 120, speed: 0, stage: 'throne',
    scene: 'throne', ride: 'throne_lift', background: '#474a65',
  },
];

// images/<name>.png holds the frames side by side, in as many rows as they need to fit in SHEET_WIDTH:
// phones may shrink or refuse a wider picture. w and h are the size of a frame.
// fps loops; sprites without it play once.
const SHEET_WIDTH = 4096;
const SPRITES = {
  arrow: { w: 50, h: 5, frames: 1 },
  archer_draw: { w: 132, h: 112, frames: 24 },
  archer_release: { w: 132, h: 112, frames: 16 },
  archer_empty: { w: 132, h: 112, frames: 16, fps: 12 },
  // The same, with the cloak of the names.
  archer_draw_named: { w: 132, h: 112, frames: 24 },
  archer_release_named: { w: 132, h: 112, frames: 16 },
  archer_empty_named: { w: 132, h: 112, frames: 16, fps: 12 },
  // Without the legs, for the level where he walks (edran_steps).
  archer_draw_walk: { w: 132, h: 112, frames: 24 },
  archer_release_walk: { w: 132, h: 112, frames: 16 },
  archer_empty_walk: { w: 132, h: 112, frames: 16, fps: 12 },
  archer_draw_named_walk: { w: 132, h: 112, frames: 24 },
  archer_release_named_walk: { w: 132, h: 112, frames: 16 },
  archer_empty_named_walk: { w: 132, h: 112, frames: 16, fps: 12 },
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
  moth: { w: 64, h: 50, frames: 16, fps: 18 },
  moth_pop: { w: 64, h: 50, frames: 12 },
  mothling: { w: 40, h: 32, frames: 16, fps: 22 },
  mothling_pop: { w: 40, h: 32, frames: 12 },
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
  // The tallow he stands in: all of it, behind him, and what is in front of his robe.
  king_pool: { w: 270, h: 66, frames: 16, fps: 6 },
  king_pool_front: { w: 270, h: 66, frames: 16, fps: 6 },
  crown_flame: { w: 16, h: 26, frames: 16, fps: 14 },
  crown_flame_pop: { w: 16, h: 26, frames: 14 },
  // What carries the archer. A pulley shows a quarter of a turn; ropes are pieces to stack.
  lift_timber: { w: 96, h: 17, frames: 1 },
  lift_cloth: { w: 96, h: 26, frames: 1 },
  lift_iron: { w: 96, h: 23, frames: 1 },
  pulley_wood: { w: 40, h: 37, frames: 8 },
  pulley_iron: { w: 40, h: 37, frames: 8 },
  weight_coffin: { w: 24, h: 34, frames: 1 },
  weight_sack: { w: 24, h: 34, frames: 1 },
  weight_iron: { w: 24, h: 34, frames: 1 },
  rope: { w: 8, h: 24, frames: 1 },
  chain: { w: 8, h: 24, frames: 1 },
  vine: { w: 20, h: 24, frames: 1 },
  perch_vine: { w: 70, h: 66, frames: 16, fps: 8 },
  raft: { w: 124, h: 40, frames: 16, fps: 7 },
  // Edran on foot: standing, then short, middle and long steps, 20 frames each.
  edran_steps: { w: 88, h: 64, frames: 61 },
  crows: { w: 122, h: 64, frames: 16, fps: 14 },
  // Cutscenes.
  edran_back: { w: 74, h: 112, frames: 32, fps: 16 },
  crow: { w: 30, h: 28, frames: 12, fps: 12 },
  // Oswin has a drawing of his own in each scene. Those without fps play once, along the shot,
  // with 12 frames for each of its seconds: with fewer, the scene seems to stutter.
  oswin_dying: { w: 120, h: 172, frames: 84 },
  oswin_turning: { w: 176, h: 194, frames: 78 },
  widow_tries: { w: 184, h: 150, frames: 96 },
  edran_names: { w: 136, h: 116, frames: 102 },
  oswin_listening: { w: 162, h: 180, frames: 78 },
  oswin_hand: { w: 180, h: 184, frames: 54 },
  oswin_bent: { w: 178, h: 162, frames: 32, fps: 18 },
  oswin_dread: { w: 194, h: 194, frames: 72 },
  oswin_fall: { w: 178, h: 162, frames: 41 },
  oswin_walking: { w: 156, h: 170, frames: 78 },
  oswin_poured: { w: 180, h: 182, frames: 78 },
  oswin_wall: { w: 200, h: 192, frames: 84 },
  oswin_crowned: { w: 192, h: 202, frames: 78 },
  chandler: { w: 80, h: 106, frames: 32, fps: 14 },
  chandler_dips: { w: 80, h: 106, frames: 32, fps: 14 },
  taker: { w: 74, h: 106, frames: 32, fps: 16 },
  edran_shoulder: { w: 130, h: 160, frames: 24, fps: 12 },
  edran_pole: { w: 114, h: 126, frames: 48, fps: 16 },
  edran_reach: { w: 102, h: 112, frames: 32, fps: 16 },
  edran_kneel: { w: 92, h: 94, frames: 32, fps: 16 },
  edran_ledge: { w: 100, h: 112, frames: 32, fps: 18 },
  edran_pushes: { w: 120, h: 118, frames: 32, fps: 16 },
  edran_carves: { w: 272, h: 164, frames: 84 },
  wax_doors: { w: 168, h: 172, frames: 78 },
  brother: { w: 48, h: 86, frames: 16, fps: 10 },
  shade: { w: 68, h: 28, frames: 16, fps: 12 },
  // The scenes before levels 2, 3, 5, 6, 7, 8, 10 and 11 (scripts/art/interludes.js).
  edran_walks: { w: 104, h: 112, frames: 16, fps: 14 },
  sleepless: { w: 118, h: 130, frames: 78 },
  servant_looms: { w: 164, h: 176, frames: 78 },
  oswin_pours: { w: 170, h: 196, frames: 78 },
  guest_sets: { w: 92, h: 120, frames: 78 },
  angel_wakes: { w: 180, h: 200, frames: 84 },
  bone_sails: { w: 196, h: 196, frames: 32, fps: 12 },
  bone_cart: { w: 146, h: 95, frames: 16, fps: 10 },
  miller: { w: 178, h: 154, frames: 40, fps: 16 },
  hound_poured: { w: 194, h: 136, frames: 78 },
  edran_lantern: { w: 114, h: 132, frames: 32, fps: 16 },
  wolf_stalks: { w: 138, h: 64, frames: 32, fps: 18 },
  crowd: { w: 200, h: 60, frames: 32, fps: 18 },
  herald: { w: 106, h: 124, frames: 78 },
  empty_helm: { w: 172, h: 196, frames: 78 },
  edran_calls: { w: 156, h: 128, frames: 84 },
  edran_flies: { w: 78, h: 84, frames: 16, fps: 10 },
  moth_moon: { w: 252, h: 176, frames: 32, fps: 18 },
  bell_ringer: { w: 200, h: 196, frames: 48, fps: 16 },
  veil_lifts: { w: 160, h: 186, frames: 84 },
  edran_descends: { w: 98, h: 132, frames: 32, fps: 18 },
  oswin_erases: { w: 202, h: 210, frames: 40, fps: 16 },
  edran_listens: { w: 124, h: 156, frames: 24, fps: 12 },
  // The last scene, of who won every level in Normal (scripts/art/epilogue.js).
  edran_hauls: { w: 184, h: 118, frames: 16, fps: 12 },
  edran_chisels: { w: 190, h: 150, frames: 12, fps: 11 },
  soul_woman: { w: 40, h: 64, frames: 32, fps: 16 },
  soul_child: { w: 40, h: 64, frames: 32, fps: 16 },
  soul_elder: { w: 40, h: 64, frames: 32, fps: 16 },
  soul_smith: { w: 40, h: 64, frames: 32, fps: 16 },
  name_stone: { w: 34, h: 40, frames: 3 },
  edran_sits: { w: 110, h: 88, frames: 32, fps: 14 },
  edran_crowns: { w: 144, h: 116, frames: 96 },
  // Game Over (js/gameover.js): Edran as a candle, along the scene; the crow; what is left behind, by reason.
  edran_candle: { w: 156, h: 214, frames: 20 },
  crow_waits: { w: 48, h: 44, frames: 32, fps: 7 },
  left_behind: { w: 68, h: 42, frames: 3 },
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

// The dashes that show the height an arrow will fly at. They fade with the distance.
const AIM_LINE = { color: '#e8dcc0', dash: 6, gap: 10, near: 0.55, far: 0.3 };

const DRAG_PRESETS = [
  { name: 'slow', multiplier: 0.65 },
  { name: 'normal', multiplier: 1 },
  { name: 'fast', multiplier: 1.5 },
];

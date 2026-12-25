// The look of a level with look: 'photo' in js/config.js: 3D models rendered by scripts/build-photo.js into images/photo/.
// Only the pictures change. Places, sizes and animations are the ones of SPRITES, but for what is written here:
// h, a picture taller than the sprite, and frames, one with fewer frames.
const PHOTO_SCALE = 2;
const PHOTOS = {
  king: {},
  king_skirt: { h: 316 },
  archer_draw: {}, archer_release: {}, archer_empty: {},
  archer_draw_named: {}, archer_release_named: {}, archer_empty_named: {},
  arrow: {}, lift_cloth: {}, chain: {}, pulley_iron: {}, weight_coffin: {}, glob: {},
  crown_flame: {}, crown_flame_pop: {}, soul: {},
  glow: { frames: 1 },
};
const photos = new Map();
let photosAsked = false;

// They are heavy, so they are asked for only when a level that uses them is close. Until all of them arrive,
// or if one never does, the level shows its pixel art.
function loadPhotos() {
  if (photosAsked) return;
  photosAsked = true;
  const scenes = LEVELS.filter(({ look }) => look === 'photo').map(({ scene }) => scene);
  const arrived = new Map();
  const names = [...Object.keys(PHOTOS), ...scenes];
  for (const name of names) {
    const img = new Image();
    img.onload = () => {
      arrived.set(name, img);
      if (arrived.size === names.length) arrived.forEach((picture, key) => photos.set(key, picture));
    };
    // Asked again by the next level that needs them.
    img.onerror = () => { photosAsked = false; };
    img.src = 'images/photo/' + name + '.webp';
  }
}
function preparePhotos(index) {
  if ([LEVELS[index], LEVELS[index + 1]].some(level => level?.look === 'photo')) loadPhotos();
}
// The scenes and the Game Over screen after the level are pixel art.
function photoLook() {
  if (currLevel?.look !== 'photo' || !photos.size || cutscene || state === 'won') return false;
  return state !== 'lost' || lostTime < GAME_OVER.dark;
}
function spriteHeight(name) {
  return (photoLook() && PHOTOS[name]?.h) || SPRITES[name].h;
}
function drawPhoto(name, x, y, frame) {
  const { w } = SPRITES[name];
  const h = spriteHeight(name);
  const at = PHOTOS[name].frames ? frame % PHOTOS[name].frames : frame;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(photos.get(name), at * w * PHOTO_SCALE, 0, w * PHOTO_SCALE, h * PHOTO_SCALE, x, y, w, h);
}

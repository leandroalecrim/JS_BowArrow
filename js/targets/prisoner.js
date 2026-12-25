// Level 5: souls that hang from chains behind the bones of the mill. An arrow breaks the chain.
TARGET_TYPES.prisoner = {
  popDuration: 2,
  sound: 'chain',
  create(index, level) {
    const [x, y] = level.prisoners[index];
    const { w, h } = SPRITES.prisoner;
    return baseTarget('prisoner', { x, y, baseY: y, w, h, speed: 0, phase: index * 0.7 });
  },
  move(target) { target.y = target.baseY + 26 * Math.sin((target.motionTime + target.phase) * 0.8); },
  light: target => (target.hit ? null : { x: target.x + target.w / 2, y: target.y + target.h / 2, r: 56, cold: true }),
  draw(target) { drawTarget(target, 0.5); },
  drawFront: drawSoul,
};

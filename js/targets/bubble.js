// Level 3: bubbles that release a butterfly when popped.
const BUBBLE_SIZE = 32;
const BUTTERFLY_SIZE = 18;

TARGET_TYPES.bubble = {
  popDuration: 0.75,
  create(index, level) {
    const baseX = 360 + index * 28;
    return baseTarget('bubble', {
      x: baseX, baseX, w: BUBBLE_SIZE, h: BUBBLE_SIZE,
      y: 16 + Math.random() * (HEIGHT - BUBBLE_SIZE - 32),
      direction: index % 2 === 0 ? -1 : 1, phase: index * 0.7,
      speed: level.speed * (0.85 + 0.3 * index / Math.max(1, level.targets - 1)),
    });
  },
  move: moveBetweenEdges,
  collides(box, target) {
    // 32px bubble has a 2px transparent margin and a 14px radius.
    return circleCollision(box, target.x + target.w / 2, target.y + target.h / 2, target.w / 2 - 2);
  },
  draw(target) {
    drawSprite('bubble', target, hitFade(target, 0.18));
    const frame = Math.floor((target.motionTime + target.popTime + target.phase) / 0.12) % BUTTERFLY_FRAMES.length;
    drawSprite(BUTTERFLY_FRAMES[frame], {
      x: target.x + (target.w - BUTTERFLY_SIZE) / 2,
      y: target.y + (target.h - BUTTERFLY_SIZE) / 2 - (target.hit ? target.popTime * 80 : 0),
      w: BUTTERFLY_SIZE, h: BUTTERFLY_SIZE,
    }, hitFade(target, this.popDuration));
  },
};

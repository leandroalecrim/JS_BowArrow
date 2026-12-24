// Level 3: bubbles that release a butterfly when popped.
const BUBBLE_SIZE = 32;
const BUTTERFLY_SIZE = SPRITES.butterfly.w;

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
  draw(target) {
    drawTarget(target, 0.35);
    drawSprite('butterfly', {
      x: target.x + (target.w - BUTTERFLY_SIZE) / 2,
      y: target.y + (target.h - BUTTERFLY_SIZE) / 2 - (target.hit ? target.popTime * 80 : 0),
    }, loopFrame('butterfly', target.motionTime + target.popTime + target.phase), hitFade(target, this.popDuration));
  },
};

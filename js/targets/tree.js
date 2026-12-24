// Level 9: a line of angry trees on the right edge. Only a burning arrow destroys one; a plain
// arrow is lost against the bark. Neighbors take turns throwing apples (see js/forest.js).
const TREE_SPACING = 85;
const TREE_THROW_TIME = SPRITES.tree.frames / SPRITES.tree.fps;

function arrowTouchesTree(arrow, target) {
  return arrowTouches(arrow, SILHOUETTES.tree[0], target);
}

TARGET_TYPES.tree = {
  popDuration: 0.6,
  stopsArrow: true,
  create(index) {
    const { w, h } = SPRITES.tree;
    return baseTarget('tree', {
      x: WIDTH - w, y: 8 + index * TREE_SPACING, w, h,
      phase: index % 2 * TREE_THROW_TIME / 2, throws: 0,
    });
  },
  move(target) {
    // motionTime already includes this step; an apple leaves each time the animation restarts.
    const throws = Math.floor((target.motionTime + target.phase) / TREE_THROW_TIME + 1e-9);
    if (throws > target.throws) {
      target.throws = throws;
      throwApple(target);
    }
  },
  collides: (arrow, target) => Boolean(arrow.lit) && arrowTouchesTree(arrow, target),
  onArrowMiss(arrow, target) {
    if (arrowTouchesTree(arrow, target)) arrow.spent = true;
  },
  draw(target) { drawTarget(target, this.popDuration); },
};

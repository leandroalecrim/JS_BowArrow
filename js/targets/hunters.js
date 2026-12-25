// What crosses the screen toward the archer: wolves (6), knights (7) and moths (8).
// Wax wolves. In the dark only their eyes show, until the lantern flares or they come close.
const WOLF_SEEN_AT = 210;
// The farthest a wolf goes and still has ground under its feet.
const WOLF_FIRST_LANE = 36;
TARGET_TYPES.wolf = {
  popDuration: 0.6,
  sound: 'snuff',
  hostile: true,
  create(index, level) {
    const { w, h } = SPRITES.wolf;
    const lane = 40 + Math.random() * (HEIGHT - h - 80);
    return baseTarget('wolf', {
      x: WIDTH + 20 + index * 105, w, h, y: lane, lane, speed: level.speed + index % 4 * 9, phase: index * 0.21,
      // Each one veers once, somewhere on the way.
      veerAt: 330 + Math.random() * 330, veer: (Math.random() < 0.5 ? -1 : 1) * (60 + Math.random() * 60),
    });
  },
  move(target, dt) {
    target.x -= target.speed * dt;
    if (target.x < target.veerAt && target.veer) {
      const step = Math.sign(target.veer) * Math.min(Math.abs(target.veer), 110 * dt);
      target.veer -= step;
      target.lane = Math.max(WOLF_FIRST_LANE, Math.min(HEIGHT - target.h - 10, target.lane + step));
    }
    target.y = target.lane - 8 * Math.abs(Math.sin((target.motionTime + target.phase) * 6));
  },
  draw(target) {
    const seen = target.hit ? 1 : Math.max(lanternLight(), Math.min(1, (WOLF_SEEN_AT + 60 - target.x) / 60));
    if (target.hit) return drawTarget(target, this.popDuration);
    // The shadow stays on the ground while the wolf leaps.
    if (seen > 0) drawShadow(target.x + target.w / 2, target.lane + target.h - 1, target.w * 0.8, 0.4 * seen);
    if (seen > 0) drawSprite('wolf', target, targetFrame(target), seen);
    if ((target.motionTime + target.phase) % 2.3 > 0.14) drawSprite('wolf_eyes', target, targetFrame(target));
  },
};

// Hollow knights. The first arrow takes the shield, the next one the flame inside. Those that ride past come back.
const SHIELD_FALL = 0.7;
TARGET_TYPES.knight = {
  popDuration: 0.8,
  sound: 'snuff',
  points: 20,
  hostile: true,
  create(index, level) {
    const { w, h } = SPRITES.knight;
    return baseTarget('knight', { x: WIDTH + 30 + index * 190, y: level.lanes[index * 2 % level.lanes.length] - h, w, h, speed: level.speed + index % 3 * 10, phase: index * 0.13, shield: true, shieldTime: 0 });
  },
  move(target, dt) {
    target.x -= target.speed * dt;
    if (!target.shield) target.shieldTime += dt;
  },
  collides: (arrow, target) => !target.shield && tipTouches(arrow, SILHOUETTES.knight[targetFrame(target)], target),
  onArrowMiss(arrow, target) {
    if (!target.shield || !(tipTouches(arrow, SILHOUETTES.shield[0], shieldPlace(target)) || tipTouches(arrow, SILHOUETTES.knight[targetFrame(target)], target))) return;
    arrow.spent = true;
    target.shield = false;
    playSound('block');
  },
  onPass(target) {
    target.x = WIDTH + 40 + Math.random() * 160;
    target.y = currLevel.lanes[Math.floor(Math.random() * currLevel.lanes.length)] - target.h;
  },
  light: target => (target.hit ? null : { x: target.x + target.w / 2, y: target.y + 16, r: 72 }),
  draw(target) {
    if (!target.hit) drawShadow(target.x + target.w / 2, target.y + target.h - 1, target.w * 0.8, 0.4);
    drawTarget(target, this.popDuration);
    const { x, y } = shieldPlace(target);
    if (target.shield && !target.hit) drawSprite('shield', { x, y });
    else if (target.shieldTime < SHIELD_FALL && !target.hit) drawSprite('shield', { x: x + 20 * target.shieldTime, y: y + 90 * target.shieldTime ** 2 }, 0, 1 - target.shieldTime / SHIELD_FALL);
  },
};
function shieldPlace(target) {
  return { x: target.x + 12, y: target.y + 20 };
}

// Giant moths drawn to the lantern. Each one splits in two when shot; the small ones do not.
const FLUTTER = { reach: 34, pace: 1.2 };
// The small ones: how much faster than their mother they fly, and how fast they part from each other.
const MOTHLING = { haste: 1.25, part: 60 };
const SPLIT_GRACE = 0.45;
function flutter(target, dt) {
  target.x -= target.speed * dt;
  target.drift = Math.max(-40, Math.min(40, target.drift + target.push * dt));
  // Never where no arrow can reach.
  target.y = Math.max(24, Math.min(HEIGHT - target.h - 24, target.baseY + target.drift + FLUTTER.reach * Math.sin((target.motionTime + target.phase) * FLUTTER.pace) - FLUTTER.reach * Math.sin(target.phase * FLUTTER.pace)));
}
function comeBack(target) {
  target.x = WIDTH + 10 + Math.random() * 60;
}
function defineMoth(type, small) {
  TARGET_TYPES[type] = {
    popDuration: 0.6,
    sound: 'snuff',
    hostile: true,
    small,
    move: flutter,
    onPass: comeBack,
    // Just born, it is still under the arrow that split its mother.
    collides: (arrow, target) => !(target.born && target.motionTime < SPLIT_GRACE) && tipTouches(arrow, SILHOUETTES[type][targetFrame(target)], target),
    draw(target) { drawTarget(target, this.popDuration); },
  };
}
defineMoth('moth', false);
defineMoth('mothling', true);
TARGET_TYPES.moth.create = (index, level) => {
  const { w, h } = SPRITES.moth;
  const y = 50 + (index * 3 % level.targets) * (HEIGHT - h - 100) / (level.targets - 1);
  return baseTarget('moth', { x: 430 + index * 95, y, baseY: y, w, h, speed: level.speed, drift: 0, push: 0, phase: index * 0.9 });
};
TARGET_TYPES.mothling.create = (parent, side) => {
  const { w, h } = SPRITES.mothling;
  const y = parent.y + (parent.h - h) / 2;
  return baseTarget('mothling', { x: parent.x + 10, y, baseY: y, w, h, speed: currLevel.speed * MOTHLING.haste, drift: 0, push: side * MOTHLING.part, phase: 0, born: true });
};
TARGET_TYPES.moth.onArrowHit = (arrow, target) => {
  targets.push(TARGET_TYPES.mothling.create(target, -1), TARGET_TYPES.mothling.create(target, 1));
};

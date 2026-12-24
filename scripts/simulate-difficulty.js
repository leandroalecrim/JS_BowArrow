// Estimates the difficulty of each level with simulated players, using the game's own rules.
// Usage: node scripts/simulate-difficulty.js [--games=200] [--root=folder of another version] [--player=beginner|average|expert] [--json]
//          [--set='LEVELS[7].time = 60'] [--aim=1.5]
// The players are models, not people: compare levels and versions with them, do not read the
// percentages as what a person will get.
const fs = require('fs');
const path = require('path');

const options = Object.fromEntries(process.argv.slice(2).map(arg => {
  const [, key, value] = arg.match(/^--([^=]+)=?([\s\S]*)$/);
  return [key, value || true];
}));
const root = path.resolve(options.root || path.join(__dirname, '..'));
const games = Number(options.games || 200);
const errorScale = Number(options.aim || 1);

// aim: pixels of error when placing the bow. lead: error when guessing how far a target will move.
// shots: seconds from one shot to the next. look: seconds between two looks at the threats.
// ahead: seconds of danger the player foresees. hand: pixels per second. options: shots compared.
const PLAYERS = {
  beginner: { aim: 10, lead: 0.18, shots: 1.3, look: 0.5, ahead: 0.9, hand: 350, options: 2 },
  average: { aim: 6, lead: 0.10, shots: 0.9, look: 0.3, ahead: 1.4, hand: 600, options: 4 },
  expert: { aim: 3, lead: 0.05, shots: 0.6, look: 0.2, ahead: 2, hand: 900, options: 12 },
};

// Runs inside the game's scope.
function simulatedPlayer(p, seed) {
  const random = () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  Math.random = random;
  const gauss = () => Math.sqrt(-2 * Math.log(1 - random())) * Math.cos(2 * Math.PI * random());
  const TIP = 130;
  const middle = 32; // From the top of the bow to its arrow.
  const clampBow = y => Math.max(0, Math.min(HEIGHT - bow.h, y));

  // Height of the target's middle after t seconds.
  function heightAfter(t, time) {
    const half = t.h / 2;
    if (t.type === 'balloon') {
      let y = t.y - t.speed * time;
      while (y + t.h <= 0) y += HEIGHT + t.h;
      return y + half;
    }
    if (t.type === 'bubble' || t.type === 'fairy' || t.type === 'bullseye') {
      const margin = t.type === 'bubble' ? 16 : t.type === 'fairy' ? -SPRITES.cloud.h : -t.h;
      const range = HEIGHT - t.h - 2 * margin;
      let at = (t.y - margin + t.direction * t.speed * time) % (2 * range);
      if (at < 0) at += 2 * range;
      return margin + (at > range ? 2 * range - at : at) + half;
    }
    if (t.type === 'vulture' && dove) {
      const gap = dove.y - t.y;
      const hunting = dove.flying ? 0 : time; // A flying dove, as in the original, is not chased.
      return t.y + Math.sign(gap) * Math.min(Math.abs(gap), 25 * hunting) + half;
    }
    return t.y + half;
  }
  const hostile = t => Boolean(targetTypeOf(t).hostile);
  // Seconds an arrow shot after `wait` needs to meet the target, counted from now.
  function meeting(t, wait) {
    const speed = hostile(t) ? t.speed : 0;
    return wait + Math.max(0, (t.x + t.w / 2 - speed * wait - TIP) / (ARROW_SPEED + speed));
  }

  function play() {
    let clock = 0, nextShot = 0.8, nextLook = 0, plan = null, refuge = null, shots = 0;
    let spent = 0;
    const flying = [];
    const lesson = () => currLevel.targetType === 'bullseye' ? Math.max(0.4, 0.85 ** shots) : 1;
    const claimed = t => flying.some(f => f.targets.includes(t) && clock < f.until);
    const canHit = t => !t.hit && !t.friendly;
    const visibleAt = (t, time) => (hostile(t) ? t.x - t.speed * time : t.x) < WIDTH - 8;

    function planTree() {
      const cross = (425 - 105) / ARROW_SPEED;
      const cycle = (HEIGHT + flame.h + FLAME_GAP) / FLAME_SPEED;
      let best = null;
      for (const t of targets.filter(t => canHit(t) && !claimed(t))) {
        // Apples may ask for a shot a little higher, lower, sooner or later than the ideal one.
        for (const shift of [0, -18, 18]) for (const early of [0, -0.25, 0.25]) {
          const y = clampBow(t.y + t.h / 2 + shift - middle);
          let wait = (flame.y + flame.h / 2 - (y + middle)) / FLAME_SPEED - cross + early;
          while (wait < Math.abs(y - bow.y) / p.hand) wait += cycle;
          if (wait > 1.2 || dangerMap(wait + 0.3)(y) > 0) continue;
          const cost = wait + (shift ? 0.3 : 0) + Math.abs(early);
          if (!best || cost < best.cost) best = { cost, wait, y, targets: [t] };
        }
      }
      if (!best) return null;
      const timing = gauss() * (p.lead * FLAME_SPEED * cross + p.aim) / FLAME_SPEED;
      return { y: clampBow(best.y + gauss() * p.aim), at: clock + Math.max(0, best.wait + timing), targets: best.targets, until: clock + best.wait + 4 };
    }
    function planShot() {
      if (currLevel.forest) return planTree();
      const alive = targets.filter(t => canHit(t) && visibleAt(t, 0.3));
      let choices = alive.filter(t => !claimed(t));
      // With many arrows left, shoot again before knowing whether the last shot missed.
      if (!choices.length && arrowsLeft > 5) choices = alive;
      // Aim at what can be reached before it gets to the bow. Vultures: the closest first.
      choices = choices.filter(t => !hostile(t) || t.x > 220);
      if (currLevel.messenger) choices = choices.sort((a, b) => a.x - b.x).slice(0, 2);
      else choices = choices.map(t => [random(), t]).sort((a, b) => a[0] - b[0]).map(c => c[1]).slice(0, p.options);
      let best = null;
      for (const t of choices) {
        let y = bow.y, wait = 0;
        for (let i = 0; i < 4; i++) {
          wait = Math.abs(y - bow.y) / p.hand + 0.05;
          y = clampBow(heightAfter(t, meeting(t, wait)) - middle);
        }
        if (Math.abs(heightAfter(t, meeting(t, wait)) - y - middle) > t.h * 0.4) continue;
        // A dark Pyronian is half of the time; the better the player, the more they wait for it.
        if (t.type === 'pyronian') {
          const cycle = SPRITES.pyronian.frames / SPRITES.pyronian.fps;
          const burnsAt = w => (t.motionTime + t.phase + meeting(t, w) + gauss() * p.lead * meeting(t, w) * 0.5) % cycle >= cycle / 2;
          if (burnsAt(wait)) wait += cycle / 2;
        }
        let value = 0;
        const hits = [];
        for (const other of targets) {
          if (other.hit || Math.abs(heightAfter(other, meeting(other, wait)) - y - middle) > other.h * 0.4) continue;
          if (hostile(other) && !visibleAt(other, meeting(other, wait))) continue;
          if (other.friendly) value -= 0.7;
          else { value += claimed(other) ? 0.3 : 1; hits.push(other); }
        }
        // A vulture lined up with the dove only leaves its lower edge in sight.
        if (dove?.flying && dove.y > 0 && Math.abs(dove.y - 86 * Math.max(0, (dove.x - 130) / 295) + 13 - y - middle) < 45) continue;
        if (dove && !dove.flying && Math.abs(dove.y + dove.h / 2 - y - middle) < 16) y = clampBow(dove.y + 19.5 - middle);
        value -= wait * 0.3;
        if (!best || value > best.value) best = { value, y, wait, hits, aimed: t };
      }
      if (!best || best.value < 0.1 && arrowsLeft < 10) return null;
      const time = meeting(best.aimed, best.wait);
      const moved = (hostile(best.aimed) ? 0 : best.aimed.speed) * time;
      const error = (gauss() * p.aim + gauss() * p.lead * moved) * lesson();
      const last = Math.max(...best.hits.concat(best.aimed).map(t => meeting(t, best.wait)));
      return { y: clampBow(best.y + error), at: clock + best.wait, targets: best.hits, until: clock + last + 0.3 };
    }
    // How dangerous it is to go to a height: enemies and apples foreseen there or on the way.
    function dangerMap(horizon) {
      const threats = [];
      for (const t of [...targets.filter(t => hostile(t) && !t.hit), ...apples]) {
        const speed = t.speed ?? APPLE_SPEED;
        const arrives = (t.x - bow.x - bow.w) / speed;
        if (arrives < horizon && t.x + t.w > bow.x) threats.push({ y: t.y, h: t.h, arrives, leaves: arrives + (bow.w + t.w) / speed });
      }
      const slack = p.aim * 0.5 * gauss();
      return y => {
        const travel = Math.abs(y - bow.y) / p.hand;
        const [from, to] = [Math.min(y, bow.y), Math.max(y, bow.y) + bow.h];
        return threats.reduce((sum, t) => {
          if (t.y + t.h + 3 + slack > y && t.y - 3 + slack < y + bow.h) return sum + (t.leaves > travel ? 4 - t.arrives : 0);
          return sum + (t.arrives < travel && t.y + t.h > from && t.y < to ? 4 : 0);
        }, 0);
      };
    }
    // The closest height that no enemy or apple reaches in the foreseen time.
    function findRefuge() {
      // With a shot ready, only what arrives before it matters.
      const danger = dangerMap(plan ? Math.min(p.ahead, plan.at - clock + 0.2) : p.ahead);
      if (danger(bow.y) === 0) return null;
      let best = null;
      for (let y = 0; y <= HEIGHT - bow.h; y += 8) {
        const cost = danger(y) * 1000 + Math.abs(y - bow.y);
        if (!best || cost < best.cost) best = { y, cost };
      }
      return best.y;
    }

    while (state === 'playing' && clock < 300) {
      if (clock >= nextLook) {
        nextLook = clock + p.look * (0.7 + 0.6 * random());
        refuge = findRefuge();
        if (refuge !== null) plan = null;
      }
      const reserve = targets.some(hostile) && !currLevel.messenger ? 2 : 0;
      if (refuge === null && !plan && clock >= nextShot && arrowsLeft > reserve) {
        plan = planShot();
        if (plan && !currLevel.messenger && !currLevel.forest && dangerMap(Math.min(p.ahead, plan.at - clock + 0.3))(plan.y) > 0) plan = null;
        if (!plan) nextShot = clock + 0.15;
      }
      const goal = refuge ?? plan?.y ?? bow.y;
      const step = p.hand * STEP;
      moveBowTo(bow.y + Math.max(-step, Math.min(step, goal - bow.y)));
      if (bow.empty && clock >= nextShot - p.shots * 0.4) shootOrReload();
      if (plan && !bow.empty && clock >= plan.at && Math.abs(plan.y - bow.y) < 1) {
        shootOrReload();
        shots++; spent++;
        flying.push(plan);
        plan = null;
        nextShot = clock + p.shots * (0.8 + 0.4 * random());
      }
      update(STEP);
      clock += STEP;
    }
    return { won: state === 'transition' || state === 'won', reason: defeatReason, time: clock, timeLeft: remainingTime, shots: spent, hits: levelHits, arrows: arrowsLeft, feathers: magicFeathers };
  }
  return { play };
}

function loadGame(player, seed) {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const context = new Proxy({}, { get: () => () => {} });
  const elements = {};
  const element = id => elements[id] ||= { addEventListener() {}, setAttribute() {}, getContext: () => context, focus() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ top: 0, height: 600 }) };
  const sandbox = {
    document: { querySelector: () => element('game-area'), getElementById: element, addEventListener() {} },
    window: { requestAnimationFrame() {}, addEventListener() {} },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    Image: class { set src(value) { this.path = value; } },
  };
  // One function scope instead of a vm context: looking up globals in a context is very slow.
  const source = [...page.matchAll(/<script src="([^"]+)"/g)].map(([, src]) => fs.readFileSync(path.join(root, src), 'utf8'));
  return new Function(...Object.keys(sandbox), `${source.join('\n')}
    // Only the rules matter here.
    updateInfo = updateOverlay = playSound = stopSounds = unlockAudio = focusGame = syncScreenWakeLock = () => {};
    ${options.set || ''}
    const simulated = (${simulatedPlayer})(${JSON.stringify(player)}, ${seed});
    return code => eval(code);`)(...Object.values(sandbox));
}

const mean = values => values.length ? values.reduce((a, b) => a + b, 0) / values.length : NaN;
function median(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return sorted.length ? sorted[sorted.length >> 1] : NaN;
}

// Plays every level in order. A defeat retries the level with the same stock, as Continue does.
function campaign(player) {
  const run = loadGame(player, 12345);
  const count = run('LEVELS.length');
  const levels = Array.from({ length: count }, () => []);
  for (let game = 0; game < games; game++) {
    run('score = 0; arrowsLeft = 0; magicFeathers = 0; messageDelivered = false;');
    for (let level = 0; level < count; level++) {
      const stock = run('[arrowsLeft, magicFeathers].join()').split(',').map(Number);
      let result;
      for (let attempt = 1; attempt <= 15; attempt++) {
        run(`arrowsLeft = ${stock[0]}; magicFeathers = ${stock[1]}; startLevel(${level});`);
        const startArrows = run('arrowsLeft');
        result = JSON.parse(run('JSON.stringify(simulated.play())'));
        levels[level].push({ ...result, attempt, startArrows, startFeathers: stock[1] });
        if (result.won) break;
      }
      // Stuck: go on with the stock the level started with, to measure the rest.
      if (!result.won) run(`arrowsLeft = ${stock[0]}; magicFeathers = ${stock[1]};`);
    }
  }
  return levels.map(results => {
    const wins = results.filter(r => r.won);
    const reasons = {};
    for (const { won, reason } of results) if (!won) reasons[reason] = (reasons[reason] || 0) + 1;
    for (const key in reasons) reasons[key] = Math.round(100 * reasons[key] / results.length);
    const first = results.filter(r => r.attempt === 1);
    return {
      win: Math.round(100 * wins.length / results.length), firstTry: Math.round(100 * mean(first.map(r => Number(r.won)))),
      time: Math.round(median(wins.map(r => r.time))), startArrows: median(first.map(r => r.startArrows)),
      endArrows: median(wins.map(r => r.arrows)), startFeathers: median(first.map(r => r.startFeathers)),
      hitsPerShot: Number((mean(results.map(r => r.hits)) / mean(results.map(r => r.shots))).toFixed(2)), reasons,
    };
  });
}

const report = {};
for (const [name, player] of Object.entries(PLAYERS)) {
  if (options.player && options.player !== name) continue;
  report[name] = campaign({ ...player, aim: player.aim * errorScale, lead: player.lead * errorScale });
}
if (options.json) console.log(JSON.stringify(report));
else for (const [name, levels] of Object.entries(report)) {
  console.log(`\n${name}\nlevel  win%  1st%  time  arrows in/out  feathers  hits/shot  defeats (% of attempts)`);
  levels.forEach((l, i) => console.log([
    String(i + 1).padStart(5), String(l.win).padStart(5), String(l.firstTry).padStart(5), String(l.time).padStart(5),
    `${l.startArrows}/${l.endArrows}`.padStart(13), String(l.startFeathers).padStart(9), String(l.hitsPerShot).padStart(10),
    ' ' + Object.entries(l.reasons).map(([r, n]) => `${r} ${n}`).join(' '),
  ].join(' ')));
}

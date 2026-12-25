// Estimates the difficulty of each level with simulated players, using the game's own rules.
// Usage: node scripts/simulate-difficulty.js [--games=200] [--root=folder of another version] [--player=beginner|average|expert] [--json]
//          [--set='LEVELS[7].time = 60'] [--aim=1.5] [--level=8]
// With --level, only that level is played, always with 10 arrows and no feathers kept from before: much faster.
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
const onlyLevel = options.level ? Number(options.level) - 1 : null;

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
  const COARSE = 1 / 30;
  const clampBow = y => Math.max(0, Math.min(HEIGHT - bow.h, y));
  const canHit = t => !t.hit && !t.friendly;
  // What an arrow has to meet, from the top of the target.
  const HEART = { candle: 15, drowned: 14, vat: 36, crown: 10 };
  const heart = t => t.y + (HEART[t.type] ?? t.h / 2);

  // Lets a copy of the level run ahead, with one more arrow if there is a shot, and says what it is worth.
  // The archer is out of the way: danger is judged apart.
  let gain = 0;
  const register = registerTargetHit;
  function foresee(seconds, shot, watch) {
    const kept = { targets, arrows, globs, stage, state, score, arrowsLeft, levelHits, magicFeathers, remainingTime, protectionTime, feedbackTime, y: bow.y, animationTime: bow.animationTime, checkGameOver, receivePlayerHit, playSound };
    targets = targets.map(t => ({ ...t, stuck: t.stuck && [...t.stuck] }));
    arrows = arrows.map(arrow => ({ ...arrow, flight: arrow.flight && { ...arrow.flight } }));
    globs = globs.map(glob => ({ ...glob }));
    stage = stage && { ...stage, columns: stage.columns?.map(column => ({ ...column })) };
    gain = 0;
    registerTargetHit = t => { gain += t.friendly ? -1.2 : 1; register(t); };
    checkGameOver = receivePlayerHit = () => {};
    playSound = name => { if (name === 'rekindle' && currLevel.targetType === 'drowned') gain -= 1; };
    Math.random = () => 0.5;
    const armor = () => targets.reduce((sum, t) => sum + (t.shield && !t.hit ? 0.8 : 0) + (t.lives ?? 0) * 3, 0);
    const before = armor();
    remainingTime = 1000;
    bow.y = -5000;
    const seen = targets;
    for (let time = 0; time < seconds; time += COARSE) {
      if (shot && time >= shot.wait) { arrows.push({ x: TIP - 50, y: shot.y + middle - 2, w: 50, h: 5, launched: true }); shot = null; }
      watch?.(time, seen);
      const move = moveBowTo;
      moveBowTo = () => {};
      update(COARSE);
      moveBowTo = move;
    }
    const worth = gain + before - armor();
    ({ targets, arrows, globs, stage, state, score, arrowsLeft, levelHits, magicFeathers, remainingTime, protectionTime, feedbackTime, checkGameOver, receivePlayerHit, playSound } = kept);
    registerTargetHit = register;
    bow.y = kept.y;
    bow.animationTime = kept.animationTime;
    Math.random = random;
    return worth;
  }

  function play() {
    let clock = 0, nextShot = 0.8, nextLook = 0, plan = null, refuge = null;
    let spent = 0;

    function planShot() {
      const bounces = currLevel.stage === 'crypt';
      const horizon = bounces ? 9 : 5;
      // Where each target will be when an arrow shot in a moment gets to it.
      const real = targets;
      const starts = real.map(heart);
      const meetings = new Map();
      const idle = foresee(horizon, null, (time, seen) => seen.forEach((t, i) => {
        const tip = TIP + (time - 0.3) * ARROW_SPEED;
        if (i < real.length && !meetings.has(i) && canHit(t) && time > 0.3 && tip >= t.x + t.w / 2) meetings.set(i, { y: heart(t), moved: heart(t) - starts[i], time });
      }));
      let choices = targets.map((t, i) => meetings.get(i)).filter((meeting, i) => meeting && canHit(targets[i]) && targets[i].x > 180 && meeting.time < 4.4);
      choices = choices.map(meeting => [random(), meeting]).sort((a, b) => a[0] - b[0]).map(([, meeting]) => ({ ...meeting, wait: 0.1 }));
      if (bounces) choices = Array.from({ length: 24 }, () => ({ y: 32 + random() * 536, moved: 0 }));
      // Gaps, hatches and turns: the same height a little later may do.
      choices = choices.slice(0, p.options).flatMap(choice => [0, 0.5, 1].map(later => ({ ...choice, later: bounces ? 0 : later }))).slice(0, p.options * (bounces ? 1 : 3));
      let best = null;
      for (const { y: height, moved, later } of choices) {
        const y = clampBow(height - middle);
        const wait = Math.max(0.3, Math.abs(y - bow.y) / p.hand + 0.05) + later;
        const value = foresee(horizon, { y, wait }) - idle - wait * 0.2;
        if (!best || value > best.value) best = { value, y, wait, moved };
      }
      if (!best || best.value < 0.2) return null;
      return { y: clampBow(best.y + gauss() * p.aim + gauss() * p.lead * best.moved), at: clock + best.wait + gauss() * p.lead };
    }
    // How dangerous it is to go to a height: enemies and boiling tallow foreseen there or on the way.
    function dangerMap(horizon) {
      const threats = [];
      foresee(horizon, null, (time, seen) => {
        for (const t of [...seen.filter(t => targetTypeOf(t).hostile && !t.hit), ...globs]) if (t.x < bow.x + bow.w && t.x + t.w > bow.x) threats.push({ y: t.y, h: t.h, time });
      });
      const slack = p.aim * 0.5 * gauss();
      return y => threats.reduce((sum, t) => {
        // Where the bow will be by then, on its way there.
        const at = bow.y + Math.max(-p.hand * t.time, Math.min(p.hand * t.time, y - bow.y));
        return sum + (t.y + t.h + 3 + slack > at && t.y - 3 + slack < at + bow.h ? 3 - t.time : 0);
      }, 0);
    }
    // The closest height that no threat reaches in the foreseen time.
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
      if (refuge === null && !plan && clock >= nextShot && arrowsLeft > 0) {
        plan = planShot();
        if (plan && dangerMap(Math.min(p.ahead, plan.at - clock + 0.3))(plan.y) > 0) plan = null;
        if (!plan) nextShot = clock + 0.3;
      }
      const goal = refuge ?? plan?.y ?? bow.y;
      const step = p.hand * STEP;
      moveBowTo(bow.y + Math.max(-step, Math.min(step, goal - bow.y)));
      if (bow.empty && clock >= nextShot - p.shots * 0.4) shootOrReload();
      if (plan && !bow.empty && clock >= plan.at && Math.abs(plan.y - bow.y) < 1) {
        shootOrReload();
        spent++;
        plan = null;
        nextShot = clock + p.shots * (0.8 + 0.4 * random());
      }
      update(STEP);
      clock += STEP;
    }
    return { won: state === 'transition' || state === 'cutscene', reason: defeatReason, time: clock, timeLeft: remainingTime, shots: spent, hits: levelHits, arrows: arrowsLeft, feathers: magicFeathers };
  }
  return { play };
}

function loadGame(player, seed) {
  const page = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const context = new Proxy({}, { get: () => () => {} });
  const elements = {};
  const element = id => elements[id] ||= { addEventListener() {}, setAttribute() {}, getContext: () => context, focus() {}, setPointerCapture() {}, getBoundingClientRect: () => ({ top: 0, height: 600 }) };
  const sandbox = {
    document: { querySelector: () => element('game-area'), getElementById: element, querySelectorAll: () => [], addEventListener() {} },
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
    run('score = 0; arrowsLeft = 0; magicFeathers = 0;');
    for (let level = 0; level < count; level++) {
      if (onlyLevel !== null && level !== onlyLevel) continue;
      if (onlyLevel !== null) run('arrowsLeft = 10; magicFeathers = 0;');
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
  levels.forEach((l, i) => (onlyLevel === null || i === onlyLevel) && console.log([
    String(i + 1).padStart(5), String(l.win).padStart(5), String(l.firstTry).padStart(5), String(l.time).padStart(5),
    `${l.startArrows}/${l.endArrows}`.padStart(13), String(l.startFeathers).padStart(9), String(l.hitsPerShot).padStart(10),
    ' ' + Object.entries(l.reasons).map(([r, n]) => `${r} ${n}`).join(' '),
  ].join(' ')));
}

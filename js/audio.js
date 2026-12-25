// Short synthesized effects keep the game self-contained. Audio starts only after a user gesture.
let audioContext = null;
let audioGain = null;
const activeSounds = new Set();
function unlockAudio() {
  if (!soundEnabled) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return;
    if (!audioContext) {
      audioContext = new Audio();
      audioGain = audioContext.createGain();
      audioGain.gain.value = 0.12;
      audioGain.connect(audioContext.destination);
    }
    if (audioContext.state === 'suspended') audioContext.resume().catch(() => {});
  } catch { /* Audio support is optional. */ }
}
function stopSounds() {
  for (const oscillator of activeSounds) {
    try { oscillator.stop(); } catch { /* Already stopped. */ }
    oscillator.disconnect();
  }
  activeSounds.clear();
}
function playSound(effect) {
  if (!soundEnabled || !audioContext || audioContext.state !== 'running') return;
  const notes = {
    shoot: [[520, 140, 0.12, 0]], reload: [[200, 420, 0.08, 0]], hit: [[900, 180, 0.09, 0]],
    block: [[150, 70, 0.1, 0]], snuff: [[420, 110, 0.1, 0], [587, 880, 0.4, 0.08]],
    rekindle: [[180, 520, 0.25, 0]], chain: [[1200, 500, 0.06, 0], [900, 300, 0.08, 0.05], [587, 880, 0.4, 0.12]],
    bell: [[330, 326, 0.9, 0], [660, 655, 0.6, 0]], ricochet: [[1500, 900, 0.07, 0]], spit: [[90, 240, 0.16, 0]], scream: [[500, 760, 0.12, 0], [700, 320, 0.2, 0.12]],
    // Cutscenes: slow and low.
    toll: [[110, 109, 2.4, 0], [220, 218, 1.6, 0], [277, 274, 1, 0]], gutter: [[420, 90, 0.35, 0]], plunge: [[260, 60, 0.3, 0], [90, 50, 0.5, 0.08]],
    lament: [[330, 330, 0.9, 0], [392, 392, 0.9, 0.7], [370, 370, 0.9, 1.4], [247, 246, 1.8, 2.1]], melt: [[160, 42, 2.8, 0], [120, 36, 2.6, 0.4]],
    farewell: [[330, 330, 0.9, 0], [392, 392, 0.9, 0.6], [494, 494, 0.9, 1.2], [659, 657, 2, 1.8]],
    // Before levels 5, 6, 7, 8 and 11.
    grind: [[72, 52, 0.9, 0], [58, 66, 0.9, 0.5]], howl: [[220, 440, 0.6, 0], [440, 415, 1, 0.5], [415, 196, 0.8, 1.4]], fanfare: [[294, 294, 0.2, 0], [294, 294, 0.2, 0.24], [440, 392, 0.8, 0.48]],
    whistle: [[1200, 1700, 0.18, 0], [1500, 2100, 0.28, 0.26]], chisel: [[1900, 1100, 0.05, 0], [240, 110, 0.08, 0]], knock: [[130, 60, 0.1, 0], [130, 60, 0.1, 0.3]],
    // The opening: a knife on an arrow.
    whittle: [[900, 640, 0.07, 0], [760, 520, 0.09, 0.16]],
    level: [[440, 440, 0.12, 0], [660, 660, 0.18, 0.14]],
    win: [[440, 440, 0.12, 0], [554, 554, 0.12, 0.14], [660, 660, 0.24, 0.28]],
    lose: [[300, 100, 0.3, 0]],
  }[effect];
  if (!notes) return;
  try {
    for (const [from, to, duration, delay] of notes) {
      const oscillator = audioContext.createOscillator();
      const envelope = audioContext.createGain();
      const time = audioContext.currentTime + delay;
      oscillator.type = 'triangle';
      oscillator.frequency.setValueAtTime(from, time);
      oscillator.frequency.exponentialRampToValueAtTime(to, time + duration);
      envelope.gain.setValueAtTime(0.001, time);
      envelope.gain.exponentialRampToValueAtTime(0.6, time + 0.01);
      envelope.gain.exponentialRampToValueAtTime(0.001, time + duration);
      oscillator.connect(envelope);
      envelope.connect(audioGain);
      activeSounds.add(oscillator);
      oscillator.onended = () => { activeSounds.delete(oscillator); oscillator.disconnect(); envelope.disconnect(); };
      oscillator.start(time);
      oscillator.stop(time + duration);
    }
  } catch { /* A failed effect must not interrupt gameplay. */ }
}
function toggleSound() {
  soundEnabled = !soundEnabled;
  if (!soundEnabled) stopSounds();
  else unlockAudio();
  writeStored(SOUND_KEY, soundEnabled ? 'on' : 'off');
  updateInfo();
}

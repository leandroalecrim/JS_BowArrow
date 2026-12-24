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

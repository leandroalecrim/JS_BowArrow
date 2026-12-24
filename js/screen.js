// Full screen, landscape orientation and screen wake lock. All three APIs are optional.
// The layout always fills the window; immersive only tracks full screen.
let immersive = false;
let landscapeLocked = false;
let screenWakeLock = null;
let wakeRequestPending = false;
// active, inactive or unavailable
let wakeState = 'inactive';

function updateWakeStatus(next = wakeState) {
  wakeState = next;
  ui.wakeStatus.textContent = tr('awake_' + wakeState);
}

function needsScreenAwake() {
  return immersive && !document.hidden && ['playing', 'countdown', 'cutscene'].includes(state);
}
async function syncScreenWakeLock() {
  if (!needsScreenAwake()) {
    const previous = screenWakeLock;
    screenWakeLock = null;
    updateWakeStatus('inactive');
    if (previous) { try { await previous.release(); } catch { /* Optional API. */ } }
    return;
  }
  const api = window.navigator?.wakeLock;
  if (!api?.request) { updateWakeStatus('unavailable'); return; }
  if (screenWakeLock || wakeRequestPending) return;
  wakeRequestPending = true;
  try {
    const lock = await api.request('screen');
    if (!needsScreenAwake()) {
      await lock.release();
      return;
    }
    screenWakeLock = lock;
    updateWakeStatus('active');
    lock.addEventListener('release', () => {
      if (screenWakeLock !== lock) return;
      screenWakeLock = null;
      updateWakeStatus('inactive');
    });
  } catch { updateWakeStatus('unavailable'); }
  finally { wakeRequestPending = false; }
}
function updateFullscreen() {
  document.documentElement?.classList.toggle('immersive', immersive);
  ui.fullscreenButton.textContent = tr(immersive ? 'exitFullscreen' : 'fullscreen');
  ui.fullscreenButton.setAttribute('aria-pressed', String(immersive));
  syncScreenWakeLock();
}
// Without native full screen (iPhone) the button would change nothing: hide it and keep the screen awake while playing.
function adaptToMissingFullscreen() {
  const root = document.documentElement;
  if (!root || root.requestFullscreen) return;
  immersive = true;
  ui.fullscreenButton.hidden = true;
}
async function lockLandscape() {
  const orientation = window.screen?.orientation;
  if (!document.fullscreenElement || !orientation?.lock) return;
  try {
    await orientation.lock('landscape');
    landscapeLocked = true;
  } catch { /* Some mobile browsers require rotating the device manually. */ }
}
function unlockLandscape() {
  if (!landscapeLocked) return;
  try { window.screen?.orientation?.unlock?.(); } catch { /* Optional browser API. */ }
  landscapeLocked = false;
}
async function toggleFullscreen() {
  if (immersive) {
    if (document.fullscreenElement && document.exitFullscreen) {
      try { await document.exitFullscreen(); } catch { return; }
    }
    unlockLandscape();
    immersive = false;
  } else {
    if (document.documentElement?.requestFullscreen) {
      try { await document.documentElement.requestFullscreen(); } catch { /* Use viewport mode when native fullscreen is unavailable. */ }
    }
    immersive = true;
    await lockLandscape();
  }
  updateFullscreen();
  focusGame();
}
document.addEventListener('fullscreenchange', () => {
  immersive = Boolean(document.fullscreenElement);
  if (!immersive) unlockLandscape();
  updateFullscreen();
});

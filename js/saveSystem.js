/* =========================================================
   saveSystem.js — save local (localStorage)
   saveGame · loadGame · resetGame · hasSave · continueGame
   ========================================================= */

const SAVE_VERSION = 1;
let _saveWarned = false;

function saveGame(opts = {}) {
  const { silent = false } = opts;
  try {
    const payload = { v: SAVE_VERSION, savedAt: Date.now(), state: gameState };
    localStorage.setItem(GAME_CONFIG.saveKey, JSON.stringify(payload));
    if (!silent) UI.toast(TEXTS.saved);
    return true;
  } catch (err) {
    if (!_saveWarned) { _saveWarned = true; UI.toast(TEXTS.saveFailed, 3000); }
    return false;
  }
}

function loadGame() {
  try {
    const raw = localStorage.getItem(GAME_CONFIG.saveKey);
    if (!raw) return false;
    const data = JSON.parse(raw);
    if (!data || typeof data.state !== "object" || data.state === null) return false;
    // mescla com o padrão: saves antigos ganham campos novos sem quebrar
    gameState = Object.assign(createDefaultState(), data.state);
    syncCorruptionVisuals();
    return true;
  } catch (err) {
    return false;
  }
}

function hasSave() {
  try {
    const raw = localStorage.getItem(GAME_CONFIG.saveKey);
    if (!raw) return false;
    const data = JSON.parse(raw);
    return !!(data && data.state);
  } catch (err) {
    return false;
  }
}

function resetGame() {
  try { localStorage.removeItem(GAME_CONFIG.saveKey); } catch (err) { /* ignora */ }
  gameState = createDefaultState();
  syncCorruptionVisuals();
}

function continueGame() {
  if (!loadGame()) return false;
  let target = gameState.currentScreen;
  if (!GAME_STATES[target] || NON_RESUMABLE.includes(target)) target = GAME_STATES.INTRO;
  Navigation.go(target, { save: false });
  return true;
}

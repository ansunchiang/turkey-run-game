// Safe localStorage persistence for best score, best stage stars, and audio mute state.

const KEY = 'gobblers_great_escape_save_v1';
const blank = () => ({ bestScore: 0, bestStars: [0, 0, 0], escapes: 0, muted: false });
const hasStore = () => { try { return typeof localStorage !== 'undefined' && localStorage !== null; } catch { return false; } };

// Loads saved progress or returns defaults when storage is unavailable.
export function loadSave() {
  if (!hasStore()) return blank();
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return blank();
    const p = JSON.parse(raw);
    return {
      bestScore: Number(p.bestScore) || 0,
      bestStars: Array.isArray(p.bestStars) ? [0, 1, 2].map((i) => Math.max(0, Math.min(3, Number(p.bestStars[i]) || 0))) : [0, 0, 0],
      escapes: Number(p.escapes) || 0,
      muted: Boolean(p.muted),
    };
  } catch { return blank(); }
}

// Writes the save object to localStorage safely.
export function persistSave(save) {
  if (!hasStore()) return;
  try { localStorage.setItem(KEY, JSON.stringify(save)); } catch {}
}

// Updates best score, best stage stars, and escape count after a run ends.
export function recordRunResult(save, score, stageStars, escaped) {
  let dirty = false;
  if (score > save.bestScore) { save.bestScore = Math.round(score); dirty = true; }
  for (let i = 0; i < 3; i++) {
    if ((stageStars[i] || 0) > save.bestStars[i]) { save.bestStars[i] = stageStars[i]; dirty = true; }
  }
  if (escaped) { save.escapes += 1; dirty = true; }
  if (dirty) persistSave(save);
  return save;
}

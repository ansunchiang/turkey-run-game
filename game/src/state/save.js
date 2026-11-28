// Safe localStorage persistence for best score, best stage stars, and audio mute state.

const STORAGE_KEY = 'gobblers_great_escape_save_v1';

const DEFAULT_SAVE = {
  bestScore: 0,
  bestStars: [0, 0, 0],
  escapes: 0,
  muted: false,
};

function hasStorage() {
  try {
    return typeof localStorage !== 'undefined' && localStorage !== null;
  } catch {
    return false;
  }
}

export function loadSave() {
  if (!hasStorage()) {
    return { ...DEFAULT_SAVE, bestStars: [...DEFAULT_SAVE.bestStars] };
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SAVE, bestStars: [...DEFAULT_SAVE.bestStars] };
    const parsed = JSON.parse(raw);
    return {
      bestScore: Number(parsed.bestScore) || 0,
      bestStars: Array.isArray(parsed.bestStars)
        ? [0, 1, 2].map((i) => Math.max(0, Math.min(3, Number(parsed.bestStars[i]) || 0)))
        : [0, 0, 0],
      escapes: Number(parsed.escapes) || 0,
      muted: Boolean(parsed.muted),
    };
  } catch {
    return { ...DEFAULT_SAVE, bestStars: [...DEFAULT_SAVE.bestStars] };
  }
}

export function persistSave(save) {
  if (!hasStorage()) return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(save));
  } catch {
    // Ignore storage quota or private-mode restrictions.
  }
}

export function recordRunResult(save, score, stageStars, escaped) {
  let changed = false;
  if (score > save.bestScore) {
    save.bestScore = Math.round(score);
    changed = true;
  }
  for (let i = 0; i < 3; i++) {
    const earned = stageStars[i] || 0;
    if (earned > save.bestStars[i]) {
      save.bestStars[i] = earned;
      changed = true;
    }
  }
  if (escaped) {
    save.escapes += 1;
    changed = true;
  }
  if (changed) persistSave(save);
  return save;
}

// Collectibles scoring, narrow-escape combo bonuses, stage stars, and run medal calculation.

import { SCORE_VALUES } from '../config.js';
import { distance } from '../util/vec.js';

// Collects overlapping corn and pumpkins and updates score and lure ammo.
export function collectPickups(state, emit) {
  const t = state.turkey;
  for (const item of state.stage.pickups) {
    if (item.collected) continue;
    if (distance(t.x, t.y, item.x, item.y) <= t.radius + (item.radius || 16)) {
      item.collected = true;
      if (item.kind === 'pumpkin') {
        state.score += SCORE_VALUES.pumpkin; state.stats.pumpkins += 1;
        emit('pickup', { kind: 'pumpkin', x: item.x, y: item.y, points: SCORE_VALUES.pumpkin });
      } else {
        state.score += SCORE_VALUES.corn; state.stats.corn += 1;
        if (item.grantsLure) t.lures = Math.min(5, t.lures + 1);
        emit('pickup', { kind: 'corn', x: item.x, y: item.y, points: SCORE_VALUES.corn, grantsLure: Boolean(item.grantsLure) });
      }
    }
  }
}

// Awards escalating narrow-escape combo points with a short cooldown.
export function awardNarrowEscape(state, x, y, label, emit) {
  if (state.narrowCooldown > 0) return;
  state.narrowCooldown = 1.1;
  state.narrowCombo = Math.min(5, state.narrowCombo + 1);
  state.narrowComboTimer = 4.0;
  const points = SCORE_VALUES.narrowEscape * state.narrowCombo;
  state.score += points; state.stats.narrowEscapes += 1;
  emit('narrow', { x, y, points, combo: state.narrowCombo, label: label || 'NARROW ESCAPE!' });
}

// Calculates 1-3 star rating for a cleared stage based on par time and hits taken.
export function computeStageStars(meta, elapsed, lives, hits) {
  let stars = 1;
  if (elapsed <= meta.parTime && lives >= 2) stars = 2;
  if ((elapsed <= meta.parTime * 0.85 && hits === 0) || (elapsed <= meta.parTime && lives === 3 && hits === 0)) stars = 3;
  return stars;
}

// Calculates end-of-stage bonus points from remaining lives and time saved.
export function computeStageClearBonus(meta, elapsed, lives) {
  return SCORE_VALUES.stageClearBase + lives * SCORE_VALUES.lifeBonus + Math.max(0, Math.round(meta.parTime - elapsed)) * SCORE_VALUES.timeBonusPerSec;
}

// Determines the final run medal tier from total stars and score.
export function computeRunMedal(totalStars, score) {
  if (totalStars >= 8 || score >= 3600) return { name: 'GOLDEN FEATHER', tier: 'gold' };
  if (totalStars >= 5 || score >= 2400) return { name: 'SILVER DRUMSTICK', tier: 'silver' };
  return { name: 'AUTUMN SURVIVOR', tier: 'bronze' };
}

// Collectibles scoring, narrow-escape combo bonuses, stage stars, and run medal calculation.

import { SCORE_VALUES } from '../config.js';
import { distance } from '../util/vec.js';

export function collectPickups(state, emitEvent) {
  const turkey = state.turkey;
  for (let i = 0; i < state.stage.pickups.length; i++) {
    const item = state.stage.pickups[i];
    if (item.collected) continue;
    const hitDist = turkey.radius + (item.radius || 16);
    if (distance(turkey.x, turkey.y, item.x, item.y) <= hitDist) {
      item.collected = true;
      if (item.kind === 'pumpkin') {
        state.score += SCORE_VALUES.pumpkin;
        state.stats.pumpkins += 1;
        emitEvent('pickup', { kind: 'pumpkin', x: item.x, y: item.y, points: SCORE_VALUES.pumpkin });
      } else {
        state.score += SCORE_VALUES.corn;
        state.stats.corn += 1;
        if (item.grantsLure) {
          turkey.lures = Math.min(5, turkey.lures + 1);
        }
        emitEvent('pickup', {
          kind: 'corn',
          x: item.x,
          y: item.y,
          points: SCORE_VALUES.corn,
          grantsLure: Boolean(item.grantsLure),
        });
      }
    }
  }
}

export function awardNarrowEscape(state, x, y, label, emitEvent) {
  if (state.narrowCooldown > 0) return;
  state.narrowCooldown = 1.1;
  state.narrowCombo = Math.min(5, state.narrowCombo + 1);
  state.narrowComboTimer = 4.0;
  const points = SCORE_VALUES.narrowEscape * state.narrowCombo;
  state.score += points;
  state.stats.narrowEscapes += 1;
  emitEvent('narrow', {
    x,
    y,
    points,
    combo: state.narrowCombo,
    label: label || 'NARROW ESCAPE!',
  });
}

export function computeStageStars(stageMeta, elapsedSec, livesRemaining, hitsTaken) {
  let stars = 1;
  if (elapsedSec <= stageMeta.parTime && livesRemaining >= 2) stars = 2;
  if (elapsedSec <= stageMeta.parTime * 0.85 && hitsTaken === 0) stars = 3;
  else if (elapsedSec <= stageMeta.parTime && livesRemaining === 3 && hitsTaken === 0) stars = 3;
  return stars;
}

export function computeStageClearBonus(stageMeta, elapsedSec, livesRemaining) {
  const timeSaved = Math.max(0, Math.round(stageMeta.parTime - elapsedSec));
  return (
    SCORE_VALUES.stageClearBase +
    livesRemaining * SCORE_VALUES.lifeBonus +
    timeSaved * SCORE_VALUES.timeBonusPerSec
  );
}

export function computeRunMedal(totalStars, score) {
  if (totalStars >= 8 || score >= 3600) return { name: 'GOLDEN FEATHER', tier: 'gold' };
  if (totalStars >= 5 || score >= 2400) return { name: 'SILVER DRUMSTICK', tier: 'silver' };
  return { name: 'AUTUMN SURVIVOR', tier: 'bronze' };
}

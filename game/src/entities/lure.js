// Thrown corn kernel / acorn lure projectiles that distract the farmer and farm dog on landing.

import { clamp, distance, normalize } from '../util/vec.js';

// Spawns a corn lure projectile arcing toward a target point if ammo remains.
export function spawnLure(turkey, tx, ty, stage) {
  if (turkey.lures <= 0) return null;
  turkey.lures -= 1;
  const dir = normalize(tx - turkey.x, ty - turkey.y);
  const dist = clamp(distance(turkey.x, turkey.y, tx, ty), 90, 340);
  const fx = dir.len > 0.01 ? dir.x : Math.cos(turkey.facing);
  const fy = dir.len > 0.01 ? dir.y : Math.sin(turkey.facing);
  return {
    startX: turkey.x, startY: turkey.y, x: turkey.x, y: turkey.y,
    endX: clamp(turkey.x + fx * dist, 36, stage.width - 36),
    endY: clamp(turkey.y + fy * dist, 36, stage.height - 36),
    progress: 0, flightDuration: clamp(dist / 520, 0.24, 0.62),
    landed: false, life: 5.5, noiseRadius: 430, ripplePhase: 0, alerted: false, dogChecked: false,
  };
}

// Advances flying lures and active ground distraction ripples.
export function updateLures(lures, dt, emit) {
  for (let i = lures.length - 1; i >= 0; i--) {
    const l = lures[i];
    if (!l.landed) {
      l.progress += dt / l.flightDuration;
      if (l.progress >= 1) {
        l.progress = 1; l.landed = true; l.x = l.endX; l.y = l.endY;
        emit('lureLand', { x: l.x, y: l.y, radius: l.noiseRadius });
      } else {
        l.x = l.startX + (l.endX - l.startX) * l.progress;
        l.y = l.startY + (l.endY - l.startY) * l.progress;
      }
    } else {
      l.life -= dt; l.ripplePhase += dt * 3.4;
      if (l.life <= 0) lures.splice(i, 1);
    }
  }
}

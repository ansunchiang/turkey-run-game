// Thrown corn kernel / acorn lure projectiles that distract the farmer on impact.

import { clamp, distance, normalize } from '../util/vec.js';

export function spawnLure(turkey, targetX, targetY, stage) {
  if (turkey.lures <= 0) return null;
  turkey.lures -= 1;

  const dir = normalize(targetX - turkey.x, targetY - turkey.y);
  const rawDist = distance(turkey.x, turkey.y, targetX, targetY);
  const throwDist = clamp(rawDist, 90, 340);
  const fx = dir.len > 0.01 ? dir.x : Math.cos(turkey.facing);
  const fy = dir.len > 0.01 ? dir.y : Math.sin(turkey.facing);
  const endX = clamp(turkey.x + fx * throwDist, 36, stage.width - 36);
  const endY = clamp(turkey.y + fy * throwDist, 36, stage.height - 36);

  return {
    startX: turkey.x,
    startY: turkey.y,
    x: turkey.x,
    y: turkey.y,
    endX,
    endY,
    progress: 0,
    flightDuration: clamp(throwDist / 520, 0.24, 0.62),
    landed: false,
    life: 5.5,
    noiseRadius: 430,
    ripplePhase: 0,
    alerted: false,
  };
}

export function updateLures(lures, dt, emitEvent) {
  for (let i = lures.length - 1; i >= 0; i--) {
    const lure = lures[i];
    if (!lure.landed) {
      lure.progress += dt / lure.flightDuration;
      if (lure.progress >= 1) {
        lure.progress = 1;
        lure.landed = true;
        lure.x = lure.endX;
        lure.y = lure.endY;
        emitEvent('lureLand', { x: lure.x, y: lure.y, radius: lure.noiseRadius });
      } else {
        lure.x = lure.startX + (lure.endX - lure.startX) * lure.progress;
        lure.y = lure.startY + (lure.endY - lure.startY) * lure.progress;
      }
    } else {
      lure.life -= dt;
      lure.ripplePhase += dt * 3.4;
      if (lure.life <= 0) {
        lures.splice(i, 1);
      }
    }
  }
}

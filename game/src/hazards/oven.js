// Timed oven hazards: idle -> telegraph glow -> door snaps open & flame jet -> cool down.

import { circleIntersectsRect } from '../systems/collision.js';

// Creates a timed oven hazard instance from stage definition data.
export function createOven(def) {
  return {
    x: def.x, y: def.y, w: def.w || 104, h: def.h || 72,
    dir: def.dir || 'down', style: def.style || 'iron',
    flameLength: def.flameLength || 155, flameWidth: def.flameWidth || 68,
    idleTime: def.idleTime ?? 1.8, warnTime: def.warnTime ?? 0.85, fireTime: def.fireTime ?? 1.55,
    timer: def.initialOffset ?? 0, phase: 'idle', doorOpen: 0, flamePower: 0, nearMissed: false,
  };
}

// Computes the active flame jet hitbox rectangle for an oven.
export function getOvenFlameRect(oven) {
  const pad = (oven.w - oven.flameWidth) * 0.5;
  const vPad = (oven.h - oven.flameWidth) * 0.5;
  const len = oven.flameLength * Math.max(0.25, oven.flamePower);
  if (oven.dir === 'down') return { x: oven.x + pad, y: oven.y + oven.h, w: oven.flameWidth, h: len };
  if (oven.dir === 'up') return { x: oven.x + pad, y: oven.y - len, w: oven.flameWidth, h: len };
  if (oven.dir === 'right') return { x: oven.x + oven.w, y: oven.y + vPad, w: len, h: oven.flameWidth };
  return { x: oven.x - len, y: oven.y + vPad, w: len, h: oven.flameWidth };
}

// Advances oven timing cycles and checks flame jet damage and near-miss bonuses.
export function updateOvens(ovens, turkey, dt, emitEvent, onHit, onNearMiss) {
  for (const oven of ovens) {
    const prev = oven.phase;
    const cycle = oven.idleTime + oven.warnTime + oven.fireTime;
    oven.timer = (oven.timer + dt) % cycle;

    if (oven.timer < oven.idleTime) {
      oven.phase = 'idle';
      oven.doorOpen = Math.max(0, oven.doorOpen - dt * 5);
      oven.flamePower = Math.max(0, oven.flamePower - dt * 6);
      oven.nearMissed = false;
    } else if (oven.timer < oven.idleTime + oven.warnTime) {
      oven.phase = 'warn';
      oven.doorOpen = ((oven.timer - oven.idleTime) / oven.warnTime) * 0.35;
      oven.flamePower = 0;
    } else {
      oven.phase = 'fire';
      const ft = (oven.timer - oven.idleTime - oven.warnTime) / oven.fireTime;
      oven.doorOpen = Math.min(1, oven.doorOpen + dt * 9);
      oven.flamePower = ft < 0.15 ? ft / 0.15 : ft > 0.85 ? (1 - ft) / 0.15 : 1;
      if (prev !== 'fire') emitEvent('ovenFire', { x: oven.x + oven.w * 0.5, y: oven.y + oven.h * 0.5 });
    }

    if (oven.phase === 'fire' && oven.flamePower > 0.25) {
      const r = getOvenFlameRect(oven);
      if (circleIntersectsRect(turkey.x, turkey.y, turkey.radius * 0.72, r)) {
        onHit(oven, r);
      } else if (!oven.nearMissed && turkey.invulnTimer <= 0) {
        const exp = { x: r.x - 30, y: r.y - 30, w: r.w + 60, h: r.h + 60 };
        if (circleIntersectsRect(turkey.x, turkey.y, turkey.radius, exp)) {
          oven.nearMissed = true; onNearMiss(oven);
        }
      }
    }
  }
}

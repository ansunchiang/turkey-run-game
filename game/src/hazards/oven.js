// Timed oven hazards: idle -> telegraph glow -> door snaps open & flame jet -> cool down.

import { circleIntersectsRect } from '../systems/collision.js';

export function createOven(def) {
  return {
    x: def.x,
    y: def.y,
    w: def.w || 104,
    h: def.h || 72,
    dir: def.dir || 'down', // 'down' | 'up' | 'left' | 'right'
    style: def.style || 'iron', // 'brick' | 'iron'
    flameLength: def.flameLength || 155,
    flameWidth: def.flameWidth || 68,
    idleTime: def.idleTime ?? 1.8,
    warnTime: def.warnTime ?? 0.85,
    fireTime: def.fireTime ?? 1.55,
    timer: def.initialOffset ?? 0,
    phase: 'idle',
    doorOpen: 0,
    flamePower: 0,
    nearMissed: false,
  };
}

export function getOvenFlameRect(oven) {
  const pad = (oven.w - oven.flameWidth) * 0.5;
  const vPad = (oven.h - oven.flameWidth) * 0.5;
  const len = oven.flameLength * Math.max(0.25, oven.flamePower);
  if (oven.dir === 'down') {
    return { x: oven.x + pad, y: oven.y + oven.h, w: oven.flameWidth, h: len };
  }
  if (oven.dir === 'up') {
    return { x: oven.x + pad, y: oven.y - len, w: oven.flameWidth, h: len };
  }
  if (oven.dir === 'right') {
    return { x: oven.x + oven.w, y: oven.y + vPad, w: len, h: oven.flameWidth };
  }
  return { x: oven.x - len, y: oven.y + vPad, w: len, h: oven.flameWidth };
}

export function updateOvens(ovens, turkey, dt, emitEvent, onHit, onNearMiss) {
  for (let i = 0; i < ovens.length; i++) {
    const oven = ovens[i];
    const prevPhase = oven.phase;
    const cycle = oven.idleTime + oven.warnTime + oven.fireTime;
    oven.timer = (oven.timer + dt) % cycle;

    if (oven.timer < oven.idleTime) {
      oven.phase = 'idle';
      oven.doorOpen = Math.max(0, oven.doorOpen - dt * 5);
      oven.flamePower = Math.max(0, oven.flamePower - dt * 6);
      oven.nearMissed = false;
    } else if (oven.timer < oven.idleTime + oven.warnTime) {
      oven.phase = 'warn';
      const warnT = (oven.timer - oven.idleTime) / oven.warnTime;
      oven.doorOpen = warnT * 0.35;
      oven.flamePower = 0;
    } else {
      oven.phase = 'fire';
      const fireT = (oven.timer - oven.idleTime - oven.warnTime) / oven.fireTime;
      oven.doorOpen = Math.min(1, oven.doorOpen + dt * 9);
      oven.flamePower = fireT < 0.15 ? fireT / 0.15 : fireT > 0.85 ? (1 - fireT) / 0.15 : 1;
      if (prevPhase !== 'fire') {
        emitEvent('ovenFire', { x: oven.x + oven.w * 0.5, y: oven.y + oven.h * 0.5 });
      }
    }

    if (oven.phase === 'fire' && oven.flamePower > 0.25) {
      const rect = getOvenFlameRect(oven);
      if (circleIntersectsRect(turkey.x, turkey.y, turkey.radius * 0.72, rect)) {
        onHit(oven, rect);
      } else if (!oven.nearMissed && turkey.invulnTimer <= 0) {
        const expanded = {
          x: rect.x - 30,
          y: rect.y - 30,
          w: rect.w + 60,
          h: rect.h + 60,
        };
        if (circleIntersectsRect(turkey.x, turkey.y, turkey.radius, expanded)) {
          oven.nearMissed = true;
          onNearMiss(oven);
        }
      }
    }
  }
}

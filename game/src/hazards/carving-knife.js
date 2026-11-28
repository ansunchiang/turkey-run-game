// Carving knife hazards: farmer-thrown blades, sliding kitchen counter blades, and swinging cleavers.

import { distance, normalize } from '../util/vec.js';
import { circleIntersectsRect } from '../systems/collision.js';

export function createThrownKnife(x, y, targetX, targetY, speed = 415) {
  const dir = normalize(targetX - x, targetY - y);
  const vx = (dir.len > 0.01 ? dir.x : 1) * speed;
  const vy = (dir.len > 0.01 ? dir.y : 0) * speed;
  return {
    kind: 'thrown',
    x,
    y,
    vx,
    vy,
    angle: Math.atan2(vy, vx),
    spin: 13,
    radius: 17,
    life: 2.3,
    nearMissed: false,
    trail: [],
  };
}

export function createSliderKnife(def) {
  return {
    kind: 'slider',
    ax: def.ax,
    ay: def.ay,
    bx: def.bx,
    by: def.by,
    x: def.ax,
    y: def.ay,
    speed: def.speed || 1.35,
    phase: def.phase || 0,
    angle: Math.atan2(def.by - def.ay, def.bx - def.ax),
    radius: 18,
    nearMissed: false,
    trail: [],
  };
}

export function createSwingingKnife(def) {
  return {
    kind: 'swing',
    pivotX: def.pivotX,
    pivotY: def.pivotY,
    armLength: def.armLength || 96,
    baseAngle: def.baseAngle ?? Math.PI * 0.5,
    sweep: def.sweep ?? 1.05,
    speed: def.speed || 2.1,
    phase: def.phase || 0,
    x: def.pivotX,
    y: def.pivotY + (def.armLength || 96),
    angle: def.baseAngle ?? Math.PI * 0.5,
    radius: 19,
    nearMissed: false,
    trail: [],
  };
}

export function updateKnives(knives, stage, turkey, dt, onHit, onNearMiss) {
  for (let i = knives.length - 1; i >= 0; i--) {
    const k = knives[i];
    k.trail.push({ x: k.x, y: k.y, angle: k.angle });
    if (k.trail.length > 7) k.trail.shift();

    if (k.kind === 'thrown') {
      k.x += k.vx * dt;
      k.y += k.vy * dt;
      k.angle += k.spin * dt;
      k.life -= dt;

      let hitWall =
        k.life <= 0 ||
        k.x < 12 ||
        k.x > stage.width - 12 ||
        k.y < 12 ||
        k.y > stage.height - 12;
      if (!hitWall) {
        for (let o = 0; o < stage.obstacles.length; o++) {
          const obs = stage.obstacles[o];
          if (obs.low) continue;
          if (circleIntersectsRect(k.x, k.y, 10, obs)) {
            hitWall = true;
            break;
          }
        }
      }
      if (hitWall) {
        knives.splice(i, 1);
        continue;
      }
    } else if (k.kind === 'slider') {
      k.phase += k.speed * dt;
      const t = 0.5 + 0.5 * Math.sin(k.phase);
      const prevX = k.x;
      const prevY = k.y;
      k.x = k.ax + (k.bx - k.ax) * t;
      k.y = k.ay + (k.by - k.ay) * t;
      const dx = k.x - prevX;
      const dy = k.y - prevY;
      if (Math.hypot(dx, dy) > 0.2) {
        k.angle = Math.atan2(dy, dx);
      }
    } else if (k.kind === 'swing') {
      k.phase += k.speed * dt;
      const swingAngle = k.baseAngle + Math.sin(k.phase) * k.sweep;
      k.x = k.pivotX + Math.cos(swingAngle) * k.armLength;
      k.y = k.pivotY + Math.sin(swingAngle) * k.armLength;
      k.angle = swingAngle;
    }

    const d = distance(k.x, k.y, turkey.x, turkey.y);
    const hitRadius = k.radius + turkey.radius * 0.72;
    if (d <= hitRadius) {
      if (onHit(k)) {
        if (k.kind === 'thrown') {
          knives.splice(i, 1);
        }
      }
    } else if (!k.nearMissed && d <= hitRadius + 38 && turkey.invulnTimer <= 0) {
      k.nearMissed = true;
      onNearMiss(k);
    } else if (k.kind !== 'thrown' && d > hitRadius + 85) {
      k.nearMissed = false;
    }
  }
}

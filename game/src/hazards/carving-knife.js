// Carving knife hazards: farmer-thrown blades, sliding counter knives, swinging cleavers, and near-misses.

import { distance, normalize } from '../util/vec.js';
import { circleIntersectsRect } from '../systems/collision.js';

// Spawns a thrown spinning carving knife aimed toward a target point.
export function createThrownKnife(x, y, tx, ty, speed = 415) {
  const dir = normalize(tx - x, ty - y);
  const vx = (dir.len > 0.01 ? dir.x : 1) * speed;
  const vy = (dir.len > 0.01 ? dir.y : 0) * speed;
  return { kind: 'thrown', x, y, vx, vy, angle: Math.atan2(vy, vx), spin: 13, radius: 17, life: 2.3, nearMissed: false, trail: [] };
}

// Spawns a rhythmic sliding carving knife moving back and forth along a counter lane.
export function createSliderKnife(def) {
  return {
    kind: 'slider', ax: def.ax, ay: def.ay, bx: def.bx, by: def.by, x: def.ax, y: def.ay,
    speed: def.speed || 1.35, phase: def.phase || 0, angle: Math.atan2(def.by - def.ay, def.bx - def.ax),
    radius: 18, nearMissed: false, trail: [],
  };
}

// Spawns a swinging pendulum butcher knife attached to a kitchen rack pivot.
export function createSwingingKnife(def) {
  const base = def.baseAngle ?? Math.PI * 0.5;
  const arm = def.armLength || 96;
  return {
    kind: 'swing', pivotX: def.pivotX, pivotY: def.pivotY, armLength: arm, baseAngle: base,
    sweep: def.sweep ?? 1.05, speed: def.speed || 2.1, phase: def.phase || 0,
    x: def.pivotX + Math.cos(base) * arm, y: def.pivotY + Math.sin(base) * arm,
    angle: base, radius: 19, nearMissed: false, trail: [],
  };
}

// Updates all carving knives and detects turkey hits or close-shave near-misses.
export function updateKnives(knives, stage, turkey, dt, onHit, onNearMiss) {
  for (let i = knives.length - 1; i >= 0; i--) {
    const k = knives[i];
    k.trail.push({ x: k.x, y: k.y, angle: k.angle });
    if (k.trail.length > 7) k.trail.shift();

    if (k.kind === 'thrown') {
      k.x += k.vx * dt; k.y += k.vy * dt; k.angle += k.spin * dt; k.life -= dt;
      let hitWall = k.life <= 0 || k.x < 12 || k.x > stage.width - 12 || k.y < 12 || k.y > stage.height - 12;
      if (!hitWall) {
        for (const obs of stage.obstacles) {
          if (!obs.low && circleIntersectsRect(k.x, k.y, 10, obs)) { hitWall = true; break; }
        }
      }
      if (hitWall) { knives.splice(i, 1); continue; }
    } else if (k.kind === 'slider') {
      k.phase += k.speed * dt;
      const t = 0.5 + 0.5 * Math.sin(k.phase);
      const px = k.x; const py = k.y;
      k.x = k.ax + (k.bx - k.ax) * t; k.y = k.ay + (k.by - k.ay) * t;
      if (Math.hypot(k.x - px, k.y - py) > 0.2) k.angle = Math.atan2(k.y - py, k.x - px);
    } else if (k.kind === 'swing') {
      k.phase += k.speed * dt;
      const a = k.baseAngle + Math.sin(k.phase) * k.sweep;
      k.x = k.pivotX + Math.cos(a) * k.armLength; k.y = k.pivotY + Math.sin(a) * k.armLength;
      k.angle = a;
    }

    const d = distance(k.x, k.y, turkey.x, turkey.y);
    const hitR = k.radius + turkey.radius * 0.72;
    if (d <= hitR) {
      if (onHit(k) && k.kind === 'thrown') knives.splice(i, 1);
    } else if (!k.nearMissed && d <= hitR + 38 && turkey.invulnTimer <= 0) {
      k.nearMissed = true; onNearMiss(k);
    } else if (k.kind !== 'thrown' && d > hitR + 85) {
      k.nearMissed = false;
    }
  }
}

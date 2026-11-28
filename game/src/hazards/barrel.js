// Rolling wooden barrel hazards for the Barn stage.

import { distance } from '../util/vec.js';

export function createRollingBarrel(def) {
  return {
    ax: def.ax,
    ay: def.ay,
    bx: def.bx,
    by: def.by,
    x: def.ax,
    y: def.ay,
    radius: def.radius || 24,
    speed: def.speed || 185,
    dir: 1,
    rollAngle: 0,
    nearMissed: false,
  };
}

export function updateBarrels(barrels, turkey, dt, onHit, onNearMiss) {
  for (let i = 0; i < barrels.length; i++) {
    const b = barrels[i];
    const tx = b.dir > 0 ? b.bx : b.ax;
    const ty = b.dir > 0 ? b.by : b.ay;
    const dx = tx - b.x;
    const dy = ty - b.y;
    const dist = Math.hypot(dx, dy);
    const step = b.speed * dt;
    if (dist <= step) {
      b.x = tx;
      b.y = ty;
      b.dir *= -1;
      b.nearMissed = false;
    } else if (dist > 0.01) {
      b.x += (dx / dist) * step;
      b.y += (dy / dist) * step;
    }
    b.rollAngle += (step / b.radius) * b.dir;

    // A flapping/dashing turkey can hop cleanly over a rolling barrel.
    if (turkey.dashing) continue;

    const td = distance(b.x, b.y, turkey.x, turkey.y);
    const hitDist = b.radius + turkey.radius * 0.78;
    if (td <= hitDist) {
      onHit(b);
    } else if (!b.nearMissed && td <= hitDist + 34 && turkey.invulnTimer <= 0) {
      b.nearMissed = true;
      onNearMiss(b);
    }
  }
}

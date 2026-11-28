// Rolling wooden barrel hazards for the Barn stage.

import { distance } from '../util/vec.js';

// Creates a rolling barrel patrolling between two endpoints.
export function createRollingBarrel(d) {
  return { ax: d.ax, ay: d.ay, bx: d.bx, by: d.by, x: d.ax, y: d.ay, radius: d.radius || 24, speed: d.speed || 185, dir: 1, rollAngle: 0, nearMissed: false };
}

// Advances barrels and checks turkey collisions (Flap Dash hops cleanly over them).
export function updateBarrels(barrels, turkey, dt, onHit, onNearMiss) {
  for (const b of barrels) {
    const tx = b.dir > 0 ? b.bx : b.ax;
    const ty = b.dir > 0 ? b.by : b.ay;
    const dx = tx - b.x; const dy = ty - b.y;
    const dist = Math.hypot(dx, dy); const step = b.speed * dt;
    if (dist <= step) { b.x = tx; b.y = ty; b.dir *= -1; b.nearMissed = false; }
    else if (dist > 0.01) { b.x += (dx / dist) * step; b.y += (dy / dist) * step; }
    b.rollAngle += (step / b.radius) * b.dir;
    if (turkey.dashing) continue;
    const td = distance(b.x, b.y, turkey.x, turkey.y);
    const hit = b.radius + turkey.radius * 0.78;
    if (td <= hit) onHit(b);
    else if (!b.nearMissed && td <= hit + 34 && turkey.invulnTimer <= 0) { b.nearMissed = true; onNearMiss(b); }
  }
}

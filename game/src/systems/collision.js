// Circle-vs-rectangle solid collision, dash vaulting, mud zones, exit checks, and ray-rect intersection.

import { clamp, pointInRect } from '../util/vec.js';

// Returns true if a circle overlaps an axis-aligned rectangle.
export function circleIntersectsRect(cx, cy, r, rect) {
  const dx = cx - clamp(cx, rect.x, rect.x + rect.w);
  const dy = cy - clamp(cy, rect.y, rect.y + rect.h);
  return dx * dx + dy * dy < r * r;
}

// Pushes a circular entity out of an axis-aligned rectangle.
export function resolveCircleRect(entity, rect) {
  const cx = clamp(entity.x, rect.x, rect.x + rect.w);
  const cy = clamp(entity.y, rect.y, rect.y + rect.h);
  const dx = entity.x - cx; const dy = entity.y - cy;
  const d2 = dx * dx + dy * dy; const r = entity.radius;
  if (d2 >= r * r) return false;
  if (d2 > 1e-6) {
    const d = Math.sqrt(d2); const push = r - d;
    entity.x += (dx / d) * push; entity.y += (dy / d) * push;
    return true;
  }
  const l = entity.x - rect.x; const ri = rect.x + rect.w - entity.x;
  const t = entity.y - rect.y; const b = rect.y + rect.h - entity.y;
  const m = Math.min(l, ri, t, b);
  if (m === l) entity.x = rect.x - r;
  else if (m === ri) entity.x = rect.x + rect.w + r;
  else if (m === t) entity.y = rect.y - r;
  else entity.y = rect.y + rect.h + r;
  return true;
}

// Resolves solid obstacles and clamps the entity inside stage walls.
export function resolveObstacleCollisions(entity, obstacles, w, h, canVaultLow = false) {
  let hit = false;
  for (let pass = 0; pass < 2; pass++) {
    for (const obs of obstacles) {
      if (canVaultLow && obs.low) continue;
      if (resolveCircleRect(entity, obs)) hit = true;
    }
  }
  const pad = entity.radius + 14;
  entity.x = clamp(entity.x, pad, w - pad);
  entity.y = clamp(entity.y, pad, h - pad);
  return hit;
}

// Returns true when coordinates lie inside any mud or gravy puddle ellipse.
export function isInMud(x, y, puddles) {
  for (const p of puddles) {
    const dx = (x - p.x) / (p.rx || p.w * 0.5);
    const dy = (y - p.y) / (p.ry || p.h * 0.5);
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

// Returns true when an entity enters the stage exit region.
export function isInExit(entity, exitZone) {
  return circleIntersectsRect(entity.x, entity.y, entity.radius * 0.75, exitZone);
}

// Liang-Barsky line segment vs rectangle intersection for line-of-sight checks.
export function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  if (pointInRect(x1, y1, rect) || pointInRect(x2, y2, rect)) return true;
  let t0 = 0; let t1 = 1;
  const dx = x2 - x1; const dy = y2 - y1;
  for (const [p, q] of [[-dx, x1 - rect.x], [dx, rect.x + rect.w - x1], [-dy, y1 - rect.y], [dy, rect.y + rect.h - y1]]) {
    if (Math.abs(p) < 1e-8) { if (q < 0) return false; }
    else {
      const r = q / p;
      if (p < 0) { if (r > t1) return false; if (r > t0) t0 = r; }
      else { if (r < t0) return false; if (r < t1) t1 = r; }
    }
  }
  return t0 <= t1;
}

// Circle-vs-rectangle solid obstacle collision, dash vaulting, mud zones, and exit checks.

import { clamp, pointInRect } from '../util/vec.js';

export function circleIntersectsRect(cx, cy, radius, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < radius * radius;
}

export function resolveCircleRect(entity, rect) {
  const closestX = clamp(entity.x, rect.x, rect.x + rect.w);
  const closestY = clamp(entity.y, rect.y, rect.y + rect.h);
  const dx = entity.x - closestX;
  const dy = entity.y - closestY;
  const distSq = dx * dx + dy * dy;
  const r = entity.radius;
  if (distSq >= r * r) return false;

  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    const push = r - dist;
    entity.x += (dx / dist) * push;
    entity.y += (dy / dist) * push;
    return true;
  }

  // Circle center is inside the rectangle; push out along the shallowest axis.
  const leftPen = entity.x - rect.x;
  const rightPen = rect.x + rect.w - entity.x;
  const topPen = entity.y - rect.y;
  const bottomPen = rect.y + rect.h - entity.y;
  const minPen = Math.min(leftPen, rightPen, topPen, bottomPen);
  if (minPen === leftPen) entity.x = rect.x - r;
  else if (minPen === rightPen) entity.x = rect.x + rect.w + r;
  else if (minPen === topPen) entity.y = rect.y - r;
  else entity.y = rect.y + rect.h + r;
  return true;
}

export function resolveObstacleCollisions(entity, obstacles, worldWidth, worldHeight, canVaultLow = false) {
  let hitAny = false;
  for (let pass = 0; pass < 2; pass++) {
    for (let i = 0; i < obstacles.length; i++) {
      const obs = obstacles[i];
      if (canVaultLow && obs.low) continue;
      if (resolveCircleRect(entity, obs)) {
        hitAny = true;
      }
    }
  }
  const margin = entity.radius + 14;
  entity.x = clamp(entity.x, margin, worldWidth - margin);
  entity.y = clamp(entity.y, margin, worldHeight - margin);
  return hitAny;
}

export function isInMud(x, y, puddles) {
  for (let i = 0; i < puddles.length; i++) {
    const p = puddles[i];
    const rx = p.rx || p.w * 0.5;
    const ry = p.ry || p.h * 0.5;
    const dx = (x - p.x) / rx;
    const dy = (y - p.y) / ry;
    if (dx * dx + dy * dy <= 1) return true;
  }
  return false;
}

export function isInExit(entity, exitZone) {
  return circleIntersectsRect(entity.x, entity.y, entity.radius * 0.75, exitZone);
}

export function segmentIntersectsRect(x1, y1, x2, y2, rect) {
  if (pointInRect(x1, y1, rect) || pointInRect(x2, y2, rect)) return true;
  let t0 = 0;
  let t1 = 1;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const checks = [
    [-dx, x1 - rect.x],
    [dx, rect.x + rect.w - x1],
    [-dy, y1 - rect.y],
    [dy, rect.y + rect.h - y1],
  ];
  for (let i = 0; i < 4; i++) {
    const p = checks[i][0];
    const q = checks[i][1];
    if (Math.abs(p) < 1e-8) {
      if (q < 0) return false;
    } else {
      const r = q / p;
      if (p < 0) {
        if (r > t1) return false;
        if (r > t0) t0 = r;
      } else {
        if (r < t0) return false;
        if (r < t1) t1 = r;
      }
    }
  }
  return t0 <= t1;
}

// Stealth checks: hiding spot overlap, line-of-sight raycasts, and farmer vision/hearing tests.

import { FARMER_CONFIG } from '../config.js';
import { angleDiff, distance } from '../util/vec.js';
import { segmentIntersectsRect } from './collision.js';

// Finds a hiding spot covering the given point, or null.
export function findHidingSpot(x, y, spots) {
  for (const s of spots) if (distance(x, y, s.x, s.y) <= s.radius) return s;
  return null;
}

// Returns true when no tall solid obstacle blocks sight between two points.
export function hasLineOfSight(ax, ay, bx, by, obstacles) {
  for (const obs of obstacles) {
    if (!obs.low && !obs.transparent && segmentIntersectsRect(ax, ay, bx, by, obs)) return false;
  }
  return true;
}

// Tests whether the farmer currently sees the turkey inside his vision cone.
export function canFarmerSeeTurkey(farmer, turkey, obstacles) {
  if (turkey.mercyTimer > 0) return false;
  const dist = distance(farmer.x, farmer.y, turkey.x, turkey.y);
  if (dist > farmer.visionRange) return false;
  if (turkey.hidden && dist > FARMER_CONFIG.closeRevealDist) return false;
  if (dist <= FARMER_CONFIG.closeRevealDist) return hasLineOfSight(farmer.x, farmer.y, turkey.x, turkey.y, obstacles);
  const diff = Math.abs(angleDiff(farmer.facing, Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x)));
  return diff <= farmer.visionHalfAngle && hasLineOfSight(farmer.x, farmer.y, turkey.x, turkey.y, obstacles);
}

// Returns true when a sound event falls within hearing range.
export function canFarmerHear(farmer, nx, ny, radius) {
  return distance(farmer.x, farmer.y, nx, ny) <= radius;
}

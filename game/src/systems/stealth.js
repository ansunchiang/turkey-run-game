// Stealth checks: hiding spot overlap, line-of-sight raycasts, and farmer vision/hearing tests.

import { FARMER_CONFIG } from '../config.js';
import { angleDiff, distance } from '../util/vec.js';
import { segmentIntersectsRect } from './collision.js';

export function findHidingSpot(x, y, hidingSpots) {
  for (let i = 0; i < hidingSpots.length; i++) {
    const spot = hidingSpots[i];
    const dist = distance(x, y, spot.x, spot.y);
    if (dist <= spot.radius) {
      return spot;
    }
  }
  return null;
}

export function hasLineOfSight(ax, ay, bx, by, obstacles) {
  for (let i = 0; i < obstacles.length; i++) {
    const obs = obstacles[i];
    if (obs.low || obs.transparent) continue;
    if (segmentIntersectsRect(ax, ay, bx, by, obs)) {
      return false;
    }
  }
  return true;
}

export function canFarmerSeeTurkey(farmer, turkey, obstacles) {
  if (turkey.mercyTimer > 0) return false;
  const dist = distance(farmer.x, farmer.y, turkey.x, turkey.y);
  if (dist > farmer.visionRange) return false;

  if (turkey.hidden && dist > FARMER_CONFIG.closeRevealDist) {
    return false;
  }

  if (dist <= FARMER_CONFIG.closeRevealDist) {
    return hasLineOfSight(farmer.x, farmer.y, turkey.x, turkey.y, obstacles);
  }

  const angleToTurkey = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
  const diff = Math.abs(angleDiff(farmer.facing, angleToTurkey));
  if (diff > farmer.visionHalfAngle) return false;

  return hasLineOfSight(farmer.x, farmer.y, turkey.x, turkey.y, obstacles);
}

export function canFarmerHear(farmer, noiseX, noiseY, noiseRadius) {
  return distance(farmer.x, farmer.y, noiseX, noiseY) <= noiseRadius;
}

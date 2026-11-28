// Farm Hound helper AI (Stage 2 Barn & Stage 3 Kitchen): sniffs out hiding spots and barks to alert the farmer.

import { distance, normalize, rotateToward } from '../util/vec.js';
import { resolveObstacleCollisions } from '../systems/collision.js';

// Creates a patrolling farm dog entity from stage definition data.
export function createFarmDog(def) {
  if (!def || !def.waypoints || def.waypoints.length === 0) return null;
  const start = def.waypoints[0];
  return {
    x: start.x, y: start.y, vx: 0, vy: 0, radius: 20, facing: 0,
    waypoints: def.waypoints, wpIndex: 1 % def.waypoints.length,
    speed: def.speed || 138, sniffRadius: def.sniffRadius || 160,
    sniffTimer: 0, alertTimer: 0, barkCooldown: 0, distractTimer: 0,
    targetX: start.x, targetY: start.y, walkPhase: 0, bubble: null,
  };
}

// Updates farm dog patrol, corn-lure distraction, and stealth-flushing scent detection.
export function updateFarmDog(dog, turkey, farmer, stage, lures, dt, emit) {
  if (!dog) return;
  if (dog.barkCooldown > 0) dog.barkCooldown = Math.max(0, dog.barkCooldown - dt);
  if (dog.alertTimer > 0) dog.alertTimer = Math.max(0, dog.alertTimer - dt);

  // Check if a landed corn lure distracts the hound.
  for (const l of lures) {
    if (l.landed && !l.dogChecked && distance(dog.x, dog.y, l.x, l.y) <= l.noiseRadius * 0.9) {
      l.dogChecked = true;
      dog.distractTimer = 4.2;
      dog.targetX = l.x; dog.targetY = l.y;
      dog.sniffTimer = 0; dog.bubble = 'YUM?';
    }
  }

  let gx = dog.x; let gy = dog.y; let spd = dog.speed;
  if (dog.distractTimer > 0) {
    dog.distractTimer -= dt;
    gx = dog.targetX; gy = dog.targetY; spd = dog.speed * 1.1;
    if (dog.distractTimer <= 0) dog.bubble = null;
  } else {
    const wp = dog.waypoints[dog.wpIndex];
    if (distance(dog.x, dog.y, wp.x, wp.y) < 26) dog.wpIndex = (dog.wpIndex + 1) % dog.waypoints.length;
    gx = wp.x; gy = wp.y;
  }

  // Sniff out Gobbler even when hidden in cover, with a fair 0.65s telegraph before barking.
  const td = distance(dog.x, dog.y, turkey.x, turkey.y);
  if (dog.distractTimer <= 0 && turkey.mercyTimer <= 0 && td <= dog.sniffRadius) {
    dog.sniffTimer += dt;
    dog.bubble = dog.alertTimer > 0 ? 'WOOF!' : 'SNIFF?';
    gx = turkey.x; gy = turkey.y; spd = dog.speed * 1.18;
    if (dog.sniffTimer >= 0.65 && dog.barkCooldown <= 0) {
      dog.barkCooldown = 3.2;
      dog.alertTimer = 1.1;
      dog.bubble = 'WOOF!';
      turkey.hidden = false;
      // Alert farmer to Gobbler's exact hiding spot!
      if (farmer && farmer.state !== 'chase') {
        farmer.state = 'search';
        farmer.investigateX = turkey.x;
        farmer.investigateY = turkey.y;
        farmer.searchTimer = 4.2;
        farmer.checkedHideSpot = false;
        farmer.bubble = '?';
      }
      emit('dogBark', { x: dog.x, y: dog.y });
    }
  } else if (dog.distractTimer <= 0) {
    dog.sniffTimer = Math.max(0, dog.sniffTimer - dt * 1.5);
    if (dog.alertTimer <= 0) dog.bubble = null;
  }

  const dir = normalize(gx - dog.x, gy - dog.y);
  if (dir.len > 0.05 && distance(dog.x, dog.y, gx, gy) > 18) {
    dog.vx = dir.x * spd; dog.vy = dir.y * spd;
    dog.x += dog.vx * dt; dog.y += dog.vy * dt;
    resolveObstacleCollisions(dog, stage.obstacles, stage.width, stage.height, true);
    dog.facing = rotateToward(dog.facing, Math.atan2(dir.y, dir.x), 10 * dt);
    dog.walkPhase += (spd / 18) * dt;
  } else {
    dog.vx = 0; dog.vy = 0;
  }
}

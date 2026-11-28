// Farmer AI state machine: patrol -> notice ("!") -> chase -> search ("?") -> return to patrol.

import { FARMER_CONFIG } from '../config.js';
import { distance, normalize, rotateToward } from '../util/vec.js';
import { resolveObstacleCollisions } from '../systems/collision.js';
import { canFarmerHear, canFarmerSeeTurkey, hasLineOfSight } from '../systems/stealth.js';
import { createThrownKnife } from '../hazards/carving-knife.js';

export function createFarmer(stageDef, stageMeta) {
  const start = stageDef.farmerPatrol[0];
  return {
    x: start.x,
    y: start.y,
    vx: 0,
    vy: 0,
    radius: FARMER_CONFIG.radius,
    facing: stageDef.farmerStartFacing ?? Math.PI,
    state: 'patrol', // 'patrol' | 'notice' | 'chase' | 'search'
    waypoints: stageDef.farmerPatrol,
    waypointIndex: 1 % stageDef.farmerPatrol.length,
    visionRange: FARMER_CONFIG.visionRange,
    visionHalfAngle: FARMER_CONFIG.visionHalfAngle,
    noticeTimer: 0,
    chaseTime: 0,
    lostSightTimer: 0,
    searchTimer: 0,
    searchSweepPhase: 0,
    checkedHideSpot: false,
    lastSeenX: start.x,
    lastSeenY: start.y,
    investigateX: start.x,
    investigateY: start.y,
    walkPhase: 0,
    knifeEnabled: stageMeta.farmerKnifeEnabled,
    knifeCooldown: stageMeta.farmerKnifeCooldown * 0.7,
    knifeCooldownBase: stageMeta.farmerKnifeCooldown,
    windupTimer: 0,
    bubble: null, // '!' | '?' | null
    angryLevel: 0,
    stuckTimer: 0,
    lastPosX: start.x,
    lastPosY: start.y,
  };
}

function moveFarmerToward(farmer, tx, ty, speed, stage, dt) {
  const dir = normalize(tx - farmer.x, ty - farmer.y);
  if (dir.len < 0.01) {
    farmer.vx = 0;
    farmer.vy = 0;
    return false;
  }

  let mx = dir.x;
  let my = dir.y;

  // Simple obstacle steering when nudging around corners.
  if (farmer.stuckTimer > 0.28) {
    const perpX = -dir.y;
    const perpY = dir.x;
    const sign = Math.sin(farmer.walkPhase * 0.7) >= 0 ? 1 : -1;
    mx = dir.x * 0.45 + perpX * 0.88 * sign;
    my = dir.y * 0.45 + perpY * 0.88 * sign;
    const n = normalize(mx, my);
    mx = n.x;
    my = n.y;
  }

  farmer.vx = mx * speed;
  farmer.vy = my * speed;
  farmer.x += farmer.vx * dt;
  farmer.y += farmer.vy * dt;

  const hitObstacle = resolveObstacleCollisions(
    farmer,
    stage.obstacles,
    stage.width,
    stage.height,
    false
  );

  const moved = distance(farmer.x, farmer.y, farmer.lastPosX, farmer.lastPosY);
  if (hitObstacle && moved < speed * dt * 0.35) {
    farmer.stuckTimer += dt;
  } else {
    farmer.stuckTimer = Math.max(0, farmer.stuckTimer - dt * 2);
  }
  farmer.lastPosX = farmer.x;
  farmer.lastPosY = farmer.y;

  const targetAngle = Math.atan2(my, mx);
  farmer.facing = rotateToward(farmer.facing, targetAngle, 8.5 * dt);
  farmer.walkPhase += (speed / 24) * dt;
  return true;
}

export function updateFarmer(farmer, turkey, stage, lures, knives, dt, emitEvent, onCatch) {
  const seesTurkey = canFarmerSeeTurkey(farmer, turkey, stage.obstacles);
  const hearsTurkey =
    turkey.mercyTimer <= 0 &&
    turkey.noiseRadius > 0 &&
    canFarmerHear(farmer, turkey.noiseX, turkey.noiseY, turkey.noiseRadius);

  // Check landed corn lures for distraction (stronger than patrol/search, and breaks far chases).
  let activeLure = null;
  for (let i = 0; i < lures.length; i++) {
    const l = lures[i];
    if (l.landed && !l.alerted && canFarmerHear(farmer, l.x, l.y, l.noiseRadius)) {
      activeLure = l;
      break;
    }
  }

  if (activeLure && (farmer.state !== 'chase' || distance(farmer.x, farmer.y, turkey.x, turkey.y) > 210)) {
    activeLure.alerted = true;
    farmer.state = 'search';
    farmer.investigateX = activeLure.x;
    farmer.investigateY = activeLure.y;
    farmer.searchTimer = FARMER_CONFIG.searchDuration + 1.0;
    farmer.bubble = '?';
    emitEvent('farmerDistracted', { x: farmer.x, y: farmer.y });
  }

  if (farmer.knifeCooldown > 0) {
    farmer.knifeCooldown = Math.max(0, farmer.knifeCooldown - dt);
  }

  if (farmer.state === 'patrol') {
    farmer.bubble = null;
    farmer.angryLevel = Math.max(0, farmer.angryLevel - dt * 2);
    const wp = farmer.waypoints[farmer.waypointIndex];
    if (distance(farmer.x, farmer.y, wp.x, wp.y) < 26) {
      farmer.waypointIndex = (farmer.waypointIndex + 1) % farmer.waypoints.length;
    }
    moveFarmerToward(farmer, wp.x, wp.y, FARMER_CONFIG.patrolSpeed, stage, dt);

    if (seesTurkey) {
      farmer.state = 'notice';
      farmer.noticeTimer = FARMER_CONFIG.noticeDuration;
      farmer.lastSeenX = turkey.x;
      farmer.lastSeenY = turkey.y;
      farmer.bubble = '!';
      emitEvent('spotted', { x: farmer.x, y: farmer.y });
    } else if (hearsTurkey) {
      farmer.state = 'search';
      farmer.investigateX = turkey.noiseX;
      farmer.investigateY = turkey.noiseY;
      farmer.searchTimer = FARMER_CONFIG.searchDuration;
      farmer.bubble = '?';
      emitEvent('suspicious', { x: farmer.x, y: farmer.y });
    }
  } else if (farmer.state === 'notice') {
    farmer.bubble = '!';
    farmer.angryLevel = Math.min(1, farmer.angryLevel + dt * 3);
    farmer.vx = 0;
    farmer.vy = 0;
    const lookAngle = Math.atan2(turkey.y - farmer.y, turkey.x - farmer.x);
    farmer.facing = rotateToward(farmer.facing, lookAngle, 12 * dt);
    farmer.noticeTimer -= dt;
    if (seesTurkey) {
      farmer.lastSeenX = turkey.x;
      farmer.lastSeenY = turkey.y;
    }
    if (farmer.noticeTimer <= 0) {
      farmer.state = 'chase';
      farmer.chaseTime = 0;
      farmer.lostSightTimer = 0;
    }
  } else if (farmer.state === 'chase') {
    farmer.bubble = '!';
    farmer.angryLevel = Math.min(1, farmer.angryLevel + dt * 2.5);
    farmer.chaseTime += dt;

    if (seesTurkey || hearsTurkey) {
      farmer.lastSeenX = turkey.x;
      farmer.lastSeenY = turkey.y;
      farmer.lostSightTimer = 0;
    } else {
      farmer.lostSightTimer += dt;
    }

    const chaseSpeed = Math.min(
      FARMER_CONFIG.chaseMaxSpeed,
      FARMER_CONFIG.chaseBaseSpeed + farmer.chaseTime * FARMER_CONFIG.chaseAccelPerSec
    );

    // Predictive cut-off when chasing directly.
    const distToTurkey = distance(farmer.x, farmer.y, turkey.x, turkey.y);
    const leadTime = seesTurkey ? Math.min(0.32, distToTurkey / 900) : 0;
    const aimX = seesTurkey ? turkey.x + turkey.vx * leadTime : farmer.lastSeenX;
    const aimY = seesTurkey ? turkey.y + turkey.vy * leadTime : farmer.lastSeenY;
    moveFarmerToward(farmer, aimX, aimY, chaseSpeed, stage, dt);

    // Occasional carving knife throw when chasing at mid-range with clear line of sight.
    if (
      farmer.knifeEnabled &&
      seesTurkey &&
      farmer.knifeCooldown <= 0 &&
      distToTurkey > 155 &&
      distToTurkey < 540 &&
      hasLineOfSight(farmer.x, farmer.y, turkey.x, turkey.y, stage.obstacles)
    ) {
      farmer.windupTimer += dt;
      if (farmer.windupTimer >= 0.28) {
        farmer.windupTimer = 0;
        farmer.knifeCooldown = farmer.knifeCooldownBase;
        const knife = createThrownKnife(
          farmer.x + Math.cos(farmer.facing) * 20,
          farmer.y + Math.sin(farmer.facing) * 20,
          turkey.x + turkey.vx * 0.22,
          turkey.y + turkey.vy * 0.22,
          410
        );
        knives.push(knife);
        emitEvent('knifeThrow', { x: farmer.x, y: farmer.y });
      }
    } else {
      farmer.windupTimer = Math.max(0, farmer.windupTimer - dt * 2);
    }

    if (farmer.lostSightTimer >= 1.35) {
      farmer.state = 'search';
      farmer.investigateX = farmer.lastSeenX;
      farmer.investigateY = farmer.lastSeenY;
      farmer.searchTimer = FARMER_CONFIG.searchDuration;
      farmer.searchSweepPhase = 0;
      farmer.checkedHideSpot = false;
      farmer.bubble = '?';
    }
  } else if (farmer.state === 'search') {
    farmer.bubble = '?';
    farmer.angryLevel = Math.max(0.2, farmer.angryLevel - dt * 0.6);

    if (seesTurkey) {
      farmer.state = 'chase';
      farmer.lastSeenX = turkey.x;
      farmer.lastSeenY = turkey.y;
      farmer.lostSightTimer = 0;
      farmer.bubble = '!';
      emitEvent('spotted', { x: farmer.x, y: farmer.y });
    } else {
      const d = distance(farmer.x, farmer.y, farmer.investigateX, farmer.investigateY);
      if (d > 26) {
        moveFarmerToward(farmer, farmer.investigateX, farmer.investigateY, FARMER_CONFIG.searchSpeed, stage, dt);
      } else {
        // After reaching last seen spot, walk over to inspect the closest hiding spot nearby.
        if (!farmer.checkedHideSpot) {
          farmer.checkedHideSpot = true;
          let nearest = null;
          let bestDist = 190;
          for (let h = 0; h < stage.hidingSpots.length; h++) {
            const spot = stage.hidingSpots[h];
            const sd = distance(farmer.x, farmer.y, spot.x, spot.y);
            if (sd > 35 && sd < bestDist) {
              bestDist = sd;
              nearest = spot;
            }
          }
          if (nearest) {
            farmer.investigateX = nearest.x;
            farmer.investigateY = nearest.y;
            return;
          }
        }
        farmer.vx = 0;
        farmer.vy = 0;
        farmer.searchSweepPhase += dt * 2.8;
        farmer.facing = rotateToward(
          farmer.facing,
          farmer.facing + Math.sin(farmer.searchSweepPhase) * 1.4,
          3.4 * dt
        );
        farmer.searchTimer -= dt;
      }

      if (hearsTurkey) {
        farmer.investigateX = turkey.noiseX;
        farmer.investigateY = turkey.noiseY;
        farmer.searchTimer = FARMER_CONFIG.searchDuration;
      }

      if (farmer.searchTimer <= 0) {
        farmer.state = 'patrol';
        farmer.bubble = null;
      }
    }
  }

  // Check farmer grab collision.
  const grabDist = distance(farmer.x, farmer.y, turkey.x, turkey.y);
  if (grabDist <= FARMER_CONFIG.grabDistance && turkey.mercyTimer <= 0) {
    onCatch(farmer);
  }
}

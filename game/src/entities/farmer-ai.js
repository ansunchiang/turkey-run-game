// Farmer AI: patrol -> notice ("!") -> chase (predictive + knife throw) -> search ("?", checks cover) -> patrol.

import { FARMER_CONFIG } from '../config.js';
import { distance, normalize, rotateToward } from '../util/vec.js';
import { resolveObstacleCollisions } from '../systems/collision.js';
import { canFarmerHear, canFarmerSeeTurkey, hasLineOfSight } from '../systems/stealth.js';
import { createThrownKnife } from '../hazards/carving-knife.js';

// Creates the farmer pursuer with multi-zone patrol circuits and stage difficulty tuning.
export function createFarmer(stageDef, stageMeta) {
  const circuits = stageDef.farmerZones || [stageDef.farmerPatrol];
  const start = circuits[0][0];
  return {
    x: start.x, y: start.y, vx: 0, vy: 0, radius: FARMER_CONFIG.radius,
    facing: stageDef.farmerStartFacing ?? Math.PI, state: 'patrol',
    zoneCircuits: circuits, activeZone: 0,
    waypoints: circuits[0], waypointIndex: 1 % circuits[0].length,
    visionRange: FARMER_CONFIG.visionRange, visionHalfAngle: FARMER_CONFIG.visionHalfAngle,
    noticeTimer: 0, chaseTime: 0, lostSightTimer: 0, searchTimer: 0, searchSweepPhase: 0,
    checkedHideSpot: false, lastSeenX: start.x, lastSeenY: start.y,
    investigateX: start.x, investigateY: start.y, walkPhase: 0,
    knifeEnabled: stageMeta.farmerKnifeEnabled,
    knifeCooldown: stageMeta.farmerKnifeCooldown * 0.7,
    knifeCooldownBase: stageMeta.farmerKnifeCooldown,
    windupTimer: 0, bubble: null, angryLevel: 0,
    stuckTimer: 0, lastPosX: start.x, lastPosY: start.y,
  };
}

function moveFarmer(f, tx, ty, spd, stage, dt) {
  const dir = normalize(tx - f.x, ty - f.y);
  if (dir.len < 0.01) { f.vx = 0; f.vy = 0; return; }
  let mx = dir.x; let my = dir.y;
  if (f.stuckTimer > 0.25) {
    const sign = Math.sin(f.walkPhase * 0.7) >= 0 ? 1 : -1;
    const n = normalize(dir.x * 0.42 - dir.y * 0.9 * sign, dir.y * 0.42 + dir.x * 0.9 * sign);
    mx = n.x; my = n.y;
  }
  f.vx = mx * spd; f.vy = my * spd;
  f.x += f.vx * dt; f.y += f.vy * dt;
  const hit = resolveObstacleCollisions(f, stage.obstacles, stage.width, stage.height, false);
  const moved = distance(f.x, f.y, f.lastPosX, f.lastPosY);
  f.stuckTimer = hit && moved < spd * dt * 0.35 ? f.stuckTimer + dt : Math.max(0, f.stuckTimer - dt * 2);
  f.lastPosX = f.x; f.lastPosY = f.y;
  f.facing = rotateToward(f.facing, Math.atan2(my, mx), 8.5 * dt);
  f.walkPhase += (spd / 24) * dt;
}

// Updates the farmer state machine, zone escalation, knife throws, and grab check.
export function updateFarmer(f, turkey, stage, lures, knives, dt, emit, onCatch) {
  // Escalate farmer patrol circuit & sharpness as Gobbler enters deeper zones of the stage.
  const targetZone = Math.min(f.zoneCircuits.length - 1, Math.floor((turkey.x / stage.width) * f.zoneCircuits.length));
  if (targetZone > f.activeZone) {
    f.activeZone = targetZone;
    f.waypoints = f.zoneCircuits[targetZone];
    f.waypointIndex = 0;
    f.visionRange = FARMER_CONFIG.visionRange + targetZone * 24;
  }

  const sees = canFarmerSeeTurkey(f, turkey, stage.obstacles);
  const hears = turkey.mercyTimer <= 0 && turkey.noiseRadius > 0 && canFarmerHear(f, turkey.noiseX, turkey.noiseY, turkey.noiseRadius);

  // Landed corn lures pull the farmer to investigate unless he is right on top of Gobbler.
  for (const l of lures) {
    if (l.landed && !l.alerted && canFarmerHear(f, l.x, l.y, l.noiseRadius)) {
      if (f.state !== 'chase' || distance(f.x, f.y, turkey.x, turkey.y) > 200) {
        l.alerted = true; f.state = 'search'; f.investigateX = l.x; f.investigateY = l.y;
        f.searchTimer = FARMER_CONFIG.searchDuration + 1.0; f.checkedHideSpot = true; f.bubble = '?';
        emit('farmerDistracted', { x: f.x, y: f.y });
      }
      break;
    }
  }

  if (f.knifeCooldown > 0) f.knifeCooldown = Math.max(0, f.knifeCooldown - dt);

  if (f.state === 'patrol') {
    f.bubble = null; f.angryLevel = Math.max(0, f.angryLevel - dt * 2);
    const wp = f.waypoints[f.waypointIndex];
    if (distance(f.x, f.y, wp.x, wp.y) < 30) f.waypointIndex = (f.waypointIndex + 1) % f.waypoints.length;
    const patrolSpd = FARMER_CONFIG.patrolSpeed + f.activeZone * 12;
    // Catch up swiftly if farmer is far behind the newly entered zone.
    const moveSpd = distance(f.x, f.y, wp.x, wp.y) > 700 ? patrolSpd * 1.45 : patrolSpd;
    moveFarmer(f, wp.x, wp.y, moveSpd, stage, dt);

    if (sees) {
      f.state = 'notice'; f.noticeTimer = FARMER_CONFIG.noticeDuration;
      f.lastSeenX = turkey.x; f.lastSeenY = turkey.y; f.bubble = '!';
      emit('spotted', { x: f.x, y: f.y });
    } else if (hears) {
      f.state = 'search'; f.investigateX = turkey.noiseX; f.investigateY = turkey.noiseY;
      f.searchTimer = FARMER_CONFIG.searchDuration; f.checkedHideSpot = false; f.bubble = '?';
      emit('suspicious', { x: f.x, y: f.y });
    }
  } else if (f.state === 'notice') {
    f.bubble = '!'; f.angryLevel = Math.min(1, f.angryLevel + dt * 3); f.vx = 0; f.vy = 0;
    f.facing = rotateToward(f.facing, Math.atan2(turkey.y - f.y, turkey.x - f.x), 12 * dt);
    f.noticeTimer -= dt;
    if (sees) { f.lastSeenX = turkey.x; f.lastSeenY = turkey.y; }
    if (f.noticeTimer <= 0) { f.state = 'chase'; f.chaseTime = 0; f.lostSightTimer = 0; }
  } else if (f.state === 'chase') {
    f.bubble = '!'; f.angryLevel = Math.min(1, f.angryLevel + dt * 2.5); f.chaseTime += dt;
    if (sees || hears) { f.lastSeenX = turkey.x; f.lastSeenY = turkey.y; f.lostSightTimer = 0; }
    else f.lostSightTimer += dt;

    const maxSpd = FARMER_CONFIG.chaseMaxSpeed + f.activeZone * 12;
    const spd = Math.min(maxSpd, FARMER_CONFIG.chaseBaseSpeed + f.activeZone * 10 + f.chaseTime * FARMER_CONFIG.chaseAccelPerSec);
    const td = distance(f.x, f.y, turkey.x, turkey.y);
    const lead = sees ? Math.min(0.32, td / 900) : 0;
    moveFarmer(f, sees ? turkey.x + turkey.vx * lead : f.lastSeenX, sees ? turkey.y + turkey.vy * lead : f.lastSeenY, spd, stage, dt);

    if (f.knifeEnabled && sees && f.knifeCooldown <= 0 && td > 160 && td < 540 && hasLineOfSight(f.x, f.y, turkey.x, turkey.y, stage.obstacles)) {
      f.windupTimer += dt;
      if (f.windupTimer >= 0.3) {
        f.windupTimer = 0; f.knifeCooldown = Math.max(2.2, f.knifeCooldownBase - f.activeZone * 0.3);
        knives.push(createThrownKnife(f.x + Math.cos(f.facing) * 20, f.y + Math.sin(f.facing) * 20, turkey.x + turkey.vx * 0.2, turkey.y + turkey.vy * 0.2, 410));
        emit('knifeThrow', { x: f.x, y: f.y });
      }
    } else f.windupTimer = Math.max(0, f.windupTimer - dt * 2);

    if (f.lostSightTimer >= 1.35) {
      f.state = 'search'; f.investigateX = f.lastSeenX; f.investigateY = f.lastSeenY;
      f.searchTimer = FARMER_CONFIG.searchDuration; f.searchSweepPhase = 0; f.checkedHideSpot = false; f.bubble = '?';
    }
  } else if (f.state === 'search') {
    f.bubble = '?'; f.angryLevel = Math.max(0.2, f.angryLevel - dt * 0.6);
    if (sees) {
      f.state = 'chase'; f.lastSeenX = turkey.x; f.lastSeenY = turkey.y; f.lostSightTimer = 0; f.bubble = '!';
      emit('spotted', { x: f.x, y: f.y });
    } else {
      if (distance(f.x, f.y, f.investigateX, f.investigateY) > 28) {
        moveFarmer(f, f.investigateX, f.investigateY, FARMER_CONFIG.searchSpeed, stage, dt);
      } else {
        if (!f.checkedHideSpot) {
          f.checkedHideSpot = true;
          let nearest = null; let best = 190;
          for (const spot of stage.hidingSpots) {
            const sd = distance(f.x, f.y, spot.x, spot.y);
            if (sd > 35 && sd < best) { best = sd; nearest = spot; }
          }
          if (nearest) { f.investigateX = nearest.x; f.investigateY = nearest.y; return; }
        }
        f.vx = 0; f.vy = 0; f.searchSweepPhase += dt * 2.8;
        f.facing = rotateToward(f.facing, f.facing + Math.sin(f.searchSweepPhase) * 1.4, 3.4 * dt);
        f.searchTimer -= dt;
      }
      if (hears) { f.investigateX = turkey.noiseX; f.investigateY = turkey.noiseY; f.searchTimer = FARMER_CONFIG.searchDuration; }
      if (f.searchTimer <= 0) { f.state = 'patrol'; f.bubble = null; }
    }
  }

  if (distance(f.x, f.y, turkey.x, turkey.y) <= FARMER_CONFIG.grabDistance && turkey.mercyTimer <= 0) onCatch(f);
}

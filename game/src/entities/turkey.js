// Player turkey entity: movement, sprinting, flap-dash vaulting, hiding, and damage response.

import { TURKEY_CONFIG } from '../config.js';
import { normalize, rotateToward } from '../util/vec.js';
import { createStaminaState, tryStartDash, updateStamina } from '../systems/stamina.js';
import { isInMud, resolveObstacleCollisions } from '../systems/collision.js';
import { findHidingSpot } from '../systems/stealth.js';

export function createTurkey(spawnX, spawnY, lives = TURKEY_CONFIG.maxLives, lures = TURKEY_CONFIG.startingLures) {
  return {
    x: spawnX,
    y: spawnY,
    vx: 0,
    vy: 0,
    radius: TURKEY_CONFIG.radius,
    facing: 0,
    dashDirX: 1,
    dashDirY: 0,
    lives,
    maxLives: TURKEY_CONFIG.maxLives,
    lures,
    stamina: createStaminaState(),
    mercyTimer: TURKEY_CONFIG.spawnMercySeconds,
    invulnTimer: 0,
    hurtFlash: 0,
    hidden: false,
    hidingSpot: null,
    inMud: false,
    sprinting: false,
    dashing: false,
    bobPhase: 0,
    flapPhase: 0,
    noiseRadius: 0,
    noiseX: spawnX,
    noiseY: spawnY,
    expression: 'calm',
  };
}

export function updateTurkey(turkey, input, stage, dt, emitEvent) {
  if (turkey.mercyTimer > 0) turkey.mercyTimer = Math.max(0, turkey.mercyTimer - dt);
  if (turkey.invulnTimer > 0) turkey.invulnTimer = Math.max(0, turkey.invulnTimer - dt);
  if (turkey.hurtFlash > 0) turkey.hurtFlash = Math.max(0, turkey.hurtFlash - dt);

  const dir = normalize(input.moveX, input.moveY);
  const isMoving = dir.len > 0.05;

  if (input.dashPressed) {
    if (tryStartDash(turkey.stamina)) {
      if (isMoving) {
        turkey.dashDirX = dir.x;
        turkey.dashDirY = dir.y;
      } else {
        turkey.dashDirX = Math.cos(turkey.facing);
        turkey.dashDirY = Math.sin(turkey.facing);
      }
      turkey.facing = Math.atan2(turkey.dashDirY, turkey.dashDirX);
      emitEvent('dash', { x: turkey.x, y: turkey.y });
    }
  }

  turkey.dashing = turkey.stamina.dashTimer > 0;
  turkey.sprinting = updateStamina(turkey.stamina, dt, input.sprint, isMoving);
  turkey.inMud = !turkey.dashing && isInMud(turkey.x, turkey.y, stage.puddles);

  let speed = TURKEY_CONFIG.walkSpeed;
  if (turkey.dashing) {
    speed = TURKEY_CONFIG.dashSpeed;
    turkey.vx = turkey.dashDirX * speed;
    turkey.vy = turkey.dashDirY * speed;
  } else if (isMoving) {
    if (turkey.sprinting) speed = TURKEY_CONFIG.sprintSpeed;
    if (turkey.inMud) speed *= TURKEY_CONFIG.mudFactor;
    turkey.vx = dir.x * speed;
    turkey.vy = dir.y * speed;
    const targetAngle = Math.atan2(dir.y, dir.x);
    turkey.facing = rotateToward(turkey.facing, targetAngle, 14 * dt);
  } else {
    turkey.vx = 0;
    turkey.vy = 0;
  }

  turkey.x += turkey.vx * dt;
  turkey.y += turkey.vy * dt;

  // Dash allows hopping over low obstacles (fences, puddles, low counters).
  resolveObstacleCollisions(turkey, stage.obstacles, stage.width, stage.height, turkey.dashing);

  // Hiding requires standing nearly still inside a hiding spot (bush, hay pile, barrel).
  const spot = findHidingSpot(turkey.x, turkey.y, stage.hidingSpots);
  const wasHidden = turkey.hidden;
  turkey.hidingSpot = spot;
  turkey.hidden = Boolean(spot && !isMoving && !turkey.dashing);
  if (turkey.hidden && !wasHidden) {
    emitEvent('hide', { x: turkey.x, y: turkey.y, kind: spot.kind });
  }

  // Emit movement noise when sprinting or dashing.
  turkey.noiseRadius = 0;
  if (turkey.dashing) {
    turkey.noiseRadius = TURKEY_CONFIG.dashNoiseRadius;
    turkey.noiseX = turkey.x;
    turkey.noiseY = turkey.y;
  } else if (turkey.sprinting && isMoving) {
    turkey.noiseRadius = TURKEY_CONFIG.sprintNoiseRadius;
    turkey.noiseX = turkey.x;
    turkey.noiseY = turkey.y;
  }

  // Animation timers.
  const moveRate = turkey.dashing ? 26 : turkey.sprinting ? 17 : isMoving ? 11 : 3;
  turkey.bobPhase += moveRate * dt;
  turkey.flapPhase += (turkey.dashing ? 34 : turkey.sprinting ? 16 : 6) * dt;
}

export function damageTurkey(turkey, sourceX, sourceY, reason, emitEvent) {
  if (turkey.invulnTimer > 0 || turkey.mercyTimer > 0) return false;
  turkey.lives = Math.max(0, turkey.lives - 1);
  turkey.invulnTimer = TURKEY_CONFIG.invulnSeconds;
  turkey.hurtFlash = 0.45;
  turkey.hidden = false;

  // Knockback away from the hazard so the player can recover fairly.
  const knock = normalize(turkey.x - sourceX, turkey.y - sourceY);
  if (knock.len > 0.01) {
    turkey.x += knock.x * 28;
    turkey.y += knock.y * 28;
  }

  emitEvent('hit', {
    x: turkey.x,
    y: turkey.y,
    reason,
    livesLeft: turkey.lives,
  });
  return true;
}

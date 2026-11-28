// Player turkey entity: movement, sprinting, flap-dash vaulting, hiding, and damage knockback.

import { TURKEY_CONFIG } from '../config.js';
import { normalize, rotateToward } from '../util/vec.js';
import { createStaminaState, tryStartDash, updateStamina } from '../systems/stamina.js';
import { isInMud, resolveObstacleCollisions } from '../systems/collision.js';
import { findHidingSpot } from '../systems/stealth.js';

// Creates a fresh player turkey entity at a spawn coordinate.
export function createTurkey(x, y, lives = TURKEY_CONFIG.maxLives, lures = TURKEY_CONFIG.startingLures) {
  return {
    x, y, vx: 0, vy: 0, radius: TURKEY_CONFIG.radius, facing: 0, dashDirX: 1, dashDirY: 0,
    lives, maxLives: TURKEY_CONFIG.maxLives, lures, stamina: createStaminaState(),
    mercyTimer: TURKEY_CONFIG.spawnMercySeconds, invulnTimer: 0, hurtFlash: 0,
    hidden: false, hidingSpot: null, inMud: false, sprinting: false, dashing: false,
    bobPhase: 0, flapPhase: 0, noiseRadius: 0, noiseX: x, noiseY: y, expression: 'calm',
  };
}

// Advances turkey movement, dash vaulting, stealth hiding, noise emission, and animations.
export function updateTurkey(t, input, stage, dt, emit) {
  if (t.mercyTimer > 0) t.mercyTimer = Math.max(0, t.mercyTimer - dt);
  if (t.invulnTimer > 0) t.invulnTimer = Math.max(0, t.invulnTimer - dt);
  if (t.hurtFlash > 0) t.hurtFlash = Math.max(0, t.hurtFlash - dt);

  const dir = normalize(input.moveX, input.moveY);
  const moving = dir.len > 0.05;
  if (input.dashPressed && tryStartDash(t.stamina)) {
    t.dashDirX = moving ? dir.x : Math.cos(t.facing);
    t.dashDirY = moving ? dir.y : Math.sin(t.facing);
    t.facing = Math.atan2(t.dashDirY, t.dashDirX);
    emit('dash', { x: t.x, y: t.y });
  }

  t.dashing = t.stamina.dashTimer > 0;
  t.sprinting = updateStamina(t.stamina, dt, input.sprint, moving);
  t.inMud = !t.dashing && isInMud(t.x, t.y, stage.puddles);

  let speed = TURKEY_CONFIG.walkSpeed;
  if (t.dashing) {
    t.vx = t.dashDirX * TURKEY_CONFIG.dashSpeed; t.vy = t.dashDirY * TURKEY_CONFIG.dashSpeed;
  } else if (moving) {
    if (t.sprinting) speed = TURKEY_CONFIG.sprintSpeed;
    if (t.inMud) speed *= TURKEY_CONFIG.mudFactor;
    t.vx = dir.x * speed; t.vy = dir.y * speed;
    t.facing = rotateToward(t.facing, Math.atan2(dir.y, dir.x), 14 * dt);
  } else { t.vx = 0; t.vy = 0; }

  t.x += t.vx * dt; t.y += t.vy * dt;
  resolveObstacleCollisions(t, stage.obstacles, stage.width, stage.height, t.dashing);

  const spot = findHidingSpot(t.x, t.y, stage.hidingSpots);
  const wasHidden = t.hidden;
  t.hidingSpot = spot;
  t.hidden = Boolean(spot && !moving && !t.dashing);
  if (t.hidden && !wasHidden) emit('hide', { x: t.x, y: t.y, kind: spot.kind });

  t.noiseRadius = t.dashing ? TURKEY_CONFIG.dashNoiseRadius : (t.sprinting && moving ? TURKEY_CONFIG.sprintNoiseRadius : 0);
  if (t.noiseRadius > 0) { t.noiseX = t.x; t.noiseY = t.y; }

  t.bobPhase += (t.dashing ? 26 : t.sprinting ? 17 : moving ? 11 : 3) * dt;
  t.flapPhase += (t.dashing ? 34 : t.sprinting ? 16 : 6) * dt;
}

// Applies a hit with brief invulnerability and fair knockback away from the danger source.
export function damageTurkey(t, sx, sy, reason, emit) {
  if (t.invulnTimer > 0 || t.mercyTimer > 0) return false;
  t.lives = Math.max(0, t.lives - 1);
  t.invulnTimer = TURKEY_CONFIG.invulnSeconds;
  t.hurtFlash = 0.45;
  t.hidden = false;
  const k = normalize(t.x - sx, t.y - sy);
  if (k.len > 0.01) { t.x += k.x * 28; t.y += k.y * 28; }
  emit('hit', { x: t.x, y: t.y, reason, livesLeft: t.lives });
  return true;
}

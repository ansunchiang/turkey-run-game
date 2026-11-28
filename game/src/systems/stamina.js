// Manages turkey sprint stamina drain, regeneration, exhaustion lock, and dash cooldown.

import { TURKEY_CONFIG } from '../config.js';
import { clamp } from '../util/vec.js';

export function createStaminaState() {
  return {
    current: TURKEY_CONFIG.maxStamina,
    max: TURKEY_CONFIG.maxStamina,
    exhausted: false,
    dashCooldown: 0,
    dashTimer: 0,
  };
}

export function updateStamina(stamina, dt, wantsSprint, isMoving) {
  if (stamina.dashCooldown > 0) {
    stamina.dashCooldown = Math.max(0, stamina.dashCooldown - dt);
  }
  if (stamina.dashTimer > 0) {
    stamina.dashTimer = Math.max(0, stamina.dashTimer - dt);
  }

  const canSprint = wantsSprint && isMoving && !stamina.exhausted && stamina.current > 0 && stamina.dashTimer <= 0;
  if (canSprint) {
    stamina.current = clamp(
      stamina.current - TURKEY_CONFIG.staminaDrainPerSec * dt,
      0,
      stamina.max
    );
    if (stamina.current <= 0.5) {
      stamina.current = 0;
      stamina.exhausted = true;
    }
    return true;
  }

  const regenRate =
    TURKEY_CONFIG.staminaRegenPerSec + (isMoving ? 0 : TURKEY_CONFIG.staminaRegenStillBonus);
  stamina.current = clamp(stamina.current + regenRate * dt, 0, stamina.max);
  if (stamina.exhausted && stamina.current >= stamina.max * 0.3) {
    stamina.exhausted = false;
  }
  return false;
}

export function tryStartDash(stamina) {
  if (stamina.dashCooldown > 0 || stamina.dashTimer > 0) return false;
  stamina.dashTimer = TURKEY_CONFIG.dashDuration;
  stamina.dashCooldown = TURKEY_CONFIG.dashCooldown;
  return true;
}

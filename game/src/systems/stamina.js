// Manages turkey sprint stamina drain, regeneration, exhaustion lock, and dash cooldown.

import { TURKEY_CONFIG } from '../config.js';
import { clamp } from '../util/vec.js';

// Creates initial full stamina and dash cooldown state.
export function createStaminaState() {
  return { current: TURKEY_CONFIG.maxStamina, max: TURKEY_CONFIG.maxStamina, exhausted: false, dashCooldown: 0, dashTimer: 0 };
}

// Updates sprint stamina drain/regeneration and returns true if actively sprinting.
export function updateStamina(s, dt, wantsSprint, moving) {
  if (s.dashCooldown > 0) s.dashCooldown = Math.max(0, s.dashCooldown - dt);
  if (s.dashTimer > 0) s.dashTimer = Math.max(0, s.dashTimer - dt);
  if (wantsSprint && moving && !s.exhausted && s.current > 0 && s.dashTimer <= 0) {
    s.current = clamp(s.current - TURKEY_CONFIG.staminaDrainPerSec * dt, 0, s.max);
    if (s.current <= 0.5) { s.current = 0; s.exhausted = true; }
    return true;
  }
  const regen = TURKEY_CONFIG.staminaRegenPerSec + (moving ? 0 : TURKEY_CONFIG.staminaRegenStillBonus);
  s.current = clamp(s.current + regen * dt, 0, s.max);
  if (s.exhausted && s.current >= s.max * 0.3) s.exhausted = false;
  return false;
}

// Triggers a Flap Dash burst if off cooldown.
export function tryStartDash(s) {
  if (s.dashCooldown > 0 || s.dashTimer > 0) return false;
  s.dashTimer = TURKEY_CONFIG.dashDuration;
  s.dashCooldown = TURKEY_CONFIG.dashCooldown;
  return true;
}

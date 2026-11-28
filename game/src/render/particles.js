// Particle effects and floating comic callouts (feathers, flames, dust, sound rings, score popups).

import { PALETTE } from '../config.js';
import { circ, ellip, textOut } from './shapes.js';

const FEATHERS = [PALETTE.burntOrange, PALETTE.mustard, PALETTE.barnRed, PALETTE.cream, PALETTE.brownMid];

// Creates an empty particle/popup container.
export function createParticleSystem() {
  return { particles: [], popups: [], rings: [] };
}

// Clears all active particles, popups, and rings.
export function clearParticles(sys) {
  sys.particles.length = 0; sys.popups.length = 0; sys.rings.length = 0;
}

// Emits a burst of autumn turkey feathers.
export function spawnFeatherBurst(sys, x, y, count = 14, rng) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (rng ? rng.range(-0.3, 0.3) : 0);
    const spd = rng ? rng.range(70, 210) : 130;
    sys.particles.push({
      kind: 'feather', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35,
      rot: a, vrot: rng ? rng.range(-8, 8) : 4, size: rng ? rng.range(8, 14) : 11,
      color: FEATHERS[i % 5], life: rng ? rng.range(0.55, 1.05) : 0.8, maxLife: 1.05,
    });
  }
}

// Emits flame sparks from an oven's open firing mouth.
export function spawnFlameSparks(sys, oven, count = 3, rng) {
  const base = oven.dir === 'down' ? Math.PI * 0.5 : oven.dir === 'up' ? -Math.PI * 0.5 : oven.dir === 'right' ? 0 : Math.PI;
  const sx = oven.dir === 'right' ? oven.x + oven.w : oven.dir === 'left' ? oven.x : oven.x + oven.w * 0.5;
  const sy = oven.dir === 'down' ? oven.y + oven.h + 10 : oven.dir === 'up' ? oven.y - 10 : oven.y + oven.h * 0.5;
  for (let i = 0; i < count; i++) {
    const a = base + (rng ? rng.range(-0.42, 0.42) : 0);
    const spd = rng ? rng.range(100, 230) : 160;
    sys.particles.push({
      kind: 'spark', x: sx + (rng ? rng.range(-18, 18) : 0), y: sy + (rng ? rng.range(-6, 6) : 0),
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rot: 0, vrot: 0, size: rng ? rng.range(4, 8) : 6,
      color: i % 2 === 0 ? PALETTE.flameGold : PALETTE.flameOrange, life: rng ? rng.range(0.25, 0.5) : 0.38, maxLife: 0.5,
    });
  }
}

// Emits small dust or mud puffs.
export function spawnDust(sys, x, y, color = '#d6b687', count = 5, rng) {
  for (let i = 0; i < count; i++) {
    const a = rng ? rng.range(0, Math.PI * 2) : i;
    const spd = rng ? rng.range(25, 85) : 50;
    sys.particles.push({
      kind: 'dust', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rot: 0, vrot: 0,
      size: rng ? rng.range(5, 11) : 8, color, life: rng ? rng.range(0.25, 0.5) : 0.35, maxLife: 0.5,
    });
  }
}

// Spawns an expanding ground ring (sound or dash wave).
export function spawnRing(sys, x, y, maxRadius, color = PALETTE.cream) {
  sys.rings.push({ x, y, radius: 14, maxRadius, color, life: 0.55, maxLife: 0.55 });
}

// Spawns floating comic callout text staggered to avoid overlaps.
export function spawnPopup(sys, x, y, text, color = PALETTE.flameGold, scale = 1) {
  let py = y;
  for (const other of sys.popups) {
    if (Math.abs(other.x - x) < 120 && Math.abs(other.y - py) < 30) py -= 32;
  }
  sys.popups.push({ x, y: py, vy: -48, text, color, scale, life: 1.15, maxLife: 1.15 });
}

// Advances all active particles, rings, and floating popups.
export function updateParticles(sys, dt) {
  for (let i = sys.particles.length - 1; i >= 0; i--) {
    const p = sys.particles[i]; p.life -= dt;
    if (p.life <= 0) { sys.particles.splice(i, 1); continue; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= 0.94; p.vy *= 0.94;
    if (p.kind === 'feather') { p.vy += 26 * dt; p.rot += p.vrot * dt; }
  }
  for (let i = sys.rings.length - 1; i >= 0; i--) {
    const r = sys.rings[i]; r.life -= dt;
    if (r.life <= 0) { sys.rings.splice(i, 1); continue; }
    r.radius = 14 + (r.maxRadius - 14) * (1 - r.life / r.maxLife);
  }
  for (let i = sys.popups.length - 1; i >= 0; i--) {
    const pop = sys.popups[i]; pop.life -= dt;
    if (pop.life <= 0) { sys.popups.splice(i, 1); continue; }
    pop.y += pop.vy * dt; pop.vy *= 0.93;
  }
}

// Draws rings, particles, and floating score popups.
export function drawParticles(ctx, sys) {
  for (const r of sys.rings) {
    ctx.save(); ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.7;
    circ(ctx, r.x, r.y, r.radius, null, r.color, 3);
    ctx.restore();
  }
  for (const p of sys.particles) {
    const a = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save(); ctx.globalAlpha = a;
    if (p.kind === 'feather') ellip(ctx, p.x, p.y, p.size, p.size * 0.42, p.rot, p.color, PALETTE.ink, 1.6);
    else circ(ctx, p.x, p.y, p.size * (0.45 + a * 0.55), p.color, null);
    ctx.restore();
  }
  for (const pop of sys.popups) {
    ctx.save(); ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.5);
    textOut(ctx, pop.text, pop.x, pop.y, Math.round(22 * pop.scale), pop.color, 5);
    ctx.restore();
  }
}

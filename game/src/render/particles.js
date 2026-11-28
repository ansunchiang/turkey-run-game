// Particle effects and floating comic callouts (feathers, flames, dust, sound rings, score popups).

import { PALETTE } from '../config.js';

const FEATHER_COLORS = [PALETTE.burntOrange, PALETTE.mustard, PALETTE.barnRed, PALETTE.cream, PALETTE.brownMid];

export function createParticleSystem() {
  return { particles: [], popups: [], rings: [] };
}

export function clearParticles(sys) {
  sys.particles.length = 0;
  sys.popups.length = 0;
  sys.rings.length = 0;
}

export function spawnFeatherBurst(sys, x, y, count = 14, rng) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + (rng ? rng.range(-0.3, 0.3) : 0);
    const spd = rng ? rng.range(70, 210) : 130;
    sys.particles.push({
      kind: 'feather', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd - 35,
      rot: a, vrot: rng ? rng.range(-8, 8) : 4, size: rng ? rng.range(8, 14) : 11,
      color: FEATHER_COLORS[i % 5], life: rng ? rng.range(0.55, 1.05) : 0.8, maxLife: 1.05,
    });
  }
}

export function spawnFlameSparks(sys, oven, count = 3, rng) {
  const baseAngle =
    oven.dir === 'down' ? Math.PI * 0.5 : oven.dir === 'up' ? -Math.PI * 0.5 : oven.dir === 'right' ? 0 : Math.PI;
  // Spawn from the open oven door mouth rather than the oven badge center.
  const sx = oven.dir === 'right' ? oven.x + oven.w : oven.dir === 'left' ? oven.x : oven.x + oven.w * 0.5;
  const sy = oven.dir === 'down' ? oven.y + oven.h + 10 : oven.dir === 'up' ? oven.y - 10 : oven.y + oven.h * 0.5;
  for (let i = 0; i < count; i++) {
    const a = baseAngle + (rng ? rng.range(-0.42, 0.42) : 0);
    const spd = rng ? rng.range(100, 230) : 160;
    sys.particles.push({
      kind: 'spark',
      x: sx + (rng ? rng.range(-18, 18) : 0),
      y: sy + (rng ? rng.range(-6, 6) : 0),
      vx: Math.cos(a) * spd, vy: Math.sin(a) * spd, rot: 0, vrot: 0,
      size: rng ? rng.range(4, 8) : 6,
      color: i % 2 === 0 ? PALETTE.flameGold : PALETTE.flameOrange,
      life: rng ? rng.range(0.25, 0.5) : 0.38, maxLife: 0.5,
    });
  }
}

export function spawnDust(sys, x, y, color = '#d6b687', count = 5, rng) {
  for (let i = 0; i < count; i++) {
    const a = rng ? rng.range(0, Math.PI * 2) : i;
    const spd = rng ? rng.range(25, 85) : 50;
    sys.particles.push({
      kind: 'dust', x, y, vx: Math.cos(a) * spd, vy: Math.sin(a) * spd,
      rot: 0, vrot: 0, size: rng ? rng.range(5, 11) : 8, color,
      life: rng ? rng.range(0.25, 0.5) : 0.35, maxLife: 0.5,
    });
  }
}

export function spawnRing(sys, x, y, maxRadius, color = PALETTE.cream) {
  sys.rings.push({ x, y, radius: 14, maxRadius, color, life: 0.55, maxLife: 0.55 });
}

export function spawnPopup(sys, x, y, text, color = PALETTE.flameGold, scale = 1) {
  // Stagger vertically if another floating callout is nearby so text never overlaps.
  let py = y;
  for (let i = 0; i < sys.popups.length; i++) {
    const other = sys.popups[i];
    if (Math.abs(other.x - x) < 120 && Math.abs(other.y - py) < 30) {
      py -= 32;
    }
  }
  sys.popups.push({ x, y: py, vy: -48, text, color, scale, life: 1.15, maxLife: 1.15 });
}

export function updateParticles(sys, dt) {
  for (let i = sys.particles.length - 1; i >= 0; i--) {
    const p = sys.particles[i];
    p.life -= dt;
    if (p.life <= 0) { sys.particles.splice(i, 1); continue; }
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 0.94;
    p.vy *= 0.94;
    if (p.kind === 'feather') { p.vy += 26 * dt; p.rot += p.vrot * dt; }
  }
  for (let i = sys.rings.length - 1; i >= 0; i--) {
    const r = sys.rings[i];
    r.life -= dt;
    if (r.life <= 0) { sys.rings.splice(i, 1); continue; }
    r.radius = 14 + (r.maxRadius - 14) * (1 - r.life / r.maxLife);
  }
  for (let i = sys.popups.length - 1; i >= 0; i--) {
    const pop = sys.popups[i];
    pop.life -= dt;
    if (pop.life <= 0) { sys.popups.splice(i, 1); continue; }
    pop.y += pop.vy * dt;
    pop.vy *= 0.93;
  }
}

export function drawParticles(ctx, sys) {
  for (let i = 0; i < sys.rings.length; i++) {
    const r = sys.rings[i];
    ctx.save();
    ctx.globalAlpha = Math.max(0, r.life / r.maxLife) * 0.7;
    ctx.strokeStyle = r.color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(r.x, r.y, r.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }
  for (let i = 0; i < sys.particles.length; i++) {
    const p = sys.particles[i];
    const alpha = Math.max(0, Math.min(1, p.life / p.maxLife));
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(p.x, p.y);
    ctx.rotate(p.rot);
    ctx.fillStyle = p.color;
    if (p.kind === 'feather') {
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.ellipse(0, 0, p.size, p.size * 0.42, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(0, 0, p.size * (0.45 + alpha * 0.55), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
  for (let i = 0; i < sys.popups.length; i++) {
    const pop = sys.popups[i];
    ctx.save();
    ctx.globalAlpha = Math.min(1, (pop.life / pop.maxLife) * 1.5);
    ctx.font = `900 ${Math.round(22 * pop.scale)}px "Trebuchet MS", sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = 5;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText(pop.text, pop.x, pop.y);
    ctx.fillStyle = pop.color;
    ctx.fillText(pop.text, pop.x, pop.y);
    ctx.restore();
  }
}

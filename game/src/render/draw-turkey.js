// Draws the original player turkey with autumn tail fan, flapping wings, wattle, and comic expressions.

import { PALETTE } from '../config.js';
import { circ, ellip, textOut } from './shapes.js';

const TAIL = [
  [-1.15, PALETTE.barnRed], [-0.78, PALETTE.burntOrange], [-0.39, PALETTE.mustard],
  [0, PALETTE.burntOrange], [0.39, PALETTE.mustard], [0.78, PALETTE.burntOrange], [1.15, PALETTE.barnRed],
];

// Draws Gobbler with animated hop, tail fan spread, wings, wattle, and expressive face.
export function drawTurkey(ctx, turkey, time) {
  const blinkOff = turkey.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0;
  const moving = Boolean(turkey.vx || turkey.vy);
  const hop = turkey.dashing ? 16 : Math.abs(Math.sin(turkey.bobPhase)) * (moving ? 5 : 1.5);
  const flip = Math.cos(turkey.facing) < -0.15;

  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  ctx.scale(1.12, 1.12);
  ellip(ctx, 0, 15, turkey.dashing ? 17 : 23, turkey.dashing ? 8 : 11, 0, 'rgba(28,14,6,0.34)', null);

  if (turkey.mercyTimer > 0) {
    ctx.setLineDash([6, 5]);
    ctx.strokeStyle = PALETTE.tealBright; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(0, 0, 32, time * 3, time * 3 + Math.PI * 2); ctx.stroke();
    ctx.setLineDash([]);
  }
  if (turkey.dashing) {
    ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-turkey.dashDirX * 20 + i * 7, -turkey.dashDirY * 20 + i * 7);
      ctx.lineTo(-turkey.dashDirX * 48 + i * 7, -turkey.dashDirY * 48 + i * 7);
      ctx.stroke();
    }
  }

  if (blinkOff) ctx.globalAlpha = 0.45;
  else if (turkey.hidden) ctx.globalAlpha = 0.62;

  ctx.translate(0, -hop);
  const tilt = turkey.dashing ? 0.14 : Math.sin(turkey.bobPhase) * 0.06;
  ctx.rotate(flip ? -tilt : tilt);
  if (flip) ctx.scale(-1, 1);

  // Feet
  const stride = Math.sin(turkey.bobPhase * 1.4) * (moving ? 6 : 0);
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-5, 11); ctx.lineTo(-7 + stride, 21);
  ctx.moveTo(6, 11); ctx.lineTo(8 - stride, 21);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3.2; ctx.stroke();
  ctx.strokeStyle = PALETTE.flameOrange; ctx.lineWidth = 2.2; ctx.stroke();

  // Autumn tail fan
  const spread = turkey.expression === 'scared' || turkey.dashing ? 1.16 : 1.0;
  ctx.save();
  ctx.translate(-12, -2);
  for (const [ang, col] of TAIL) {
    ctx.save();
    ctx.rotate(Math.PI + ang * 0.72 * spread);
    ellip(ctx, 15, 0, 15, 6.2, 0, col, PALETTE.ink, 2.4);
    ellip(ctx, 25, 0, 4.5, 4.2, 0, PALETTE.cream, null);
    ctx.restore();
  }
  ctx.restore();

  // Body & belly
  const grad = ctx.createRadialGradient(4, -5, 4, 0, 2, 23);
  grad.addColorStop(0, '#9e5d31'); grad.addColorStop(1, PALETTE.brownDark);
  ellip(ctx, 0, 1, 21, 17, 0, turkey.hurtFlash > 0 ? '#ff6a4d' : grad, PALETTE.ink, 3);
  ellip(ctx, 6, 4, 11, 9, -0.15, '#c4844e', null);

  // Flapping wing
  const flap = turkey.dashing ? Math.sin(turkey.flapPhase) * 0.95 - 0.55
    : turkey.sprinting ? Math.sin(turkey.flapPhase) * 0.45 - 0.2 : Math.sin(turkey.flapPhase) * 0.12;
  ctx.save();
  ctx.translate(-3, -1); ctx.rotate(flap);
  ellip(ctx, -4, 4, 12, 7.5, -0.3, PALETTE.brownMid, PALETTE.ink, 2.6);
  ctx.restore();

  // Head, red snood & wattle
  circ(ctx, 14, -12, 11.5, '#8b4e27', PALETTE.ink, 2.8);
  ellip(ctx, 21, -3, 4.2, 6.2, 0.2, PALETTE.crimson, PALETTE.ink, 2);
  ellip(ctx, 22, -16, 4.5, 2.8, 0.35, PALETTE.crimson, PALETTE.ink, 2);

  // Beak
  ctx.fillStyle = PALETTE.mustard; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.2;
  const openBeak = turkey.expression === 'scared' || turkey.expression === 'hurt';
  const beaks = openBeak ? [[-14, -17], [-9, -6]] : [[-14, -11]];
  for (const [y1, y2] of beaks) {
    ctx.beginPath(); ctx.moveTo(22, y1); ctx.lineTo(33, y2); ctx.lineTo(openBeak ? 24 : 22, openBeak ? -10 : -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  // Expressive eye + sweat drop
  const eyeR = turkey.expression === 'scared' ? 5.8 : 4.6;
  circ(ctx, 17, -15, eyeR, '#ffffff', PALETTE.ink, 2);
  if (turkey.expression === 'hurt') {
    ctx.beginPath(); ctx.moveTo(14.5, -17.5); ctx.lineTo(19.5, -12.5); ctx.moveTo(19.5, -17.5); ctx.lineTo(14.5, -12.5); ctx.stroke();
  } else {
    circ(ctx, 18.5, -15, turkey.expression === 'scared' ? 1.8 : 2.3, PALETTE.ink, null);
    if (turkey.expression === 'sneaky' || turkey.expression === 'panting') {
      ctx.fillStyle = '#8b4e27'; ctx.fillRect(12, -21, 11, 5.5);
      ctx.beginPath(); ctx.moveTo(12, -15.5); ctx.lineTo(22, -15.5); ctx.stroke();
    }
  }
  if (turkey.expression === 'scared' || turkey.expression === 'panting') {
    ctx.fillStyle = '#6fe2ff'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(6, -24); ctx.quadraticCurveTo(10, -18, 6, -15); ctx.quadraticCurveTo(2, -18, 6, -24); ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  if (turkey.hidden) textOut(ctx, 'HIDDEN', turkey.x, turkey.y - 40, 13, PALETTE.tealBright, 4);
}

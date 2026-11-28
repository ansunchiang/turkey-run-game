// Draws the original player turkey with autumn tail fan, flapping wings, wattle, and comic expressions.

import { PALETTE } from '../config.js';

const TAIL_FEATHERS = [
  [-1.15, PALETTE.barnRed],
  [-0.78, PALETTE.burntOrange],
  [-0.39, PALETTE.mustard],
  [0, PALETTE.burntOrange],
  [0.39, PALETTE.mustard],
  [0.78, PALETTE.burntOrange],
  [1.15, PALETTE.barnRed],
];

export function drawTurkey(ctx, turkey, time) {
  const blinkOff = turkey.invulnTimer > 0 && Math.floor(time * 16) % 2 === 0;
  const moving = Boolean(turkey.vx || turkey.vy);
  const hopHeight = turkey.dashing ? 16 : Math.abs(Math.sin(turkey.bobPhase)) * (moving ? 5 : 1.5);
  const facingLeft = Math.cos(turkey.facing) < -0.15;

  ctx.save();
  ctx.translate(turkey.x, turkey.y);
  ctx.scale(1.12, 1.12);

  // Ground shadow shrinks during Flap Dash hop.
  ctx.fillStyle = 'rgba(28,14,6,0.34)';
  ctx.beginPath();
  ctx.ellipse(0, 15, turkey.dashing ? 17 : 23, turkey.dashing ? 8 : 11, 0, 0, Math.PI * 2);
  ctx.fill();

  if (turkey.mercyTimer > 0) {
    ctx.strokeStyle = PALETTE.tealBright;
    ctx.lineWidth = 3;
    ctx.setLineDash([6, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, 32, time * 3, time * 3 + Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }

  if (turkey.dashing) {
    ctx.strokeStyle = PALETTE.cream;
    ctx.lineWidth = 3;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-turkey.dashDirX * 20 + i * 7, -turkey.dashDirY * 20 + i * 7);
      ctx.lineTo(-turkey.dashDirX * 48 + i * 7, -turkey.dashDirY * 48 + i * 7);
      ctx.stroke();
    }
  }

  if (blinkOff) ctx.globalAlpha = 0.45;
  else if (turkey.hidden) ctx.globalAlpha = 0.62;

  ctx.translate(0, -hopHeight);
  const tilt = turkey.dashing ? 0.14 : Math.sin(turkey.bobPhase) * 0.06;
  ctx.rotate(facingLeft ? -tilt : tilt);
  if (facingLeft) ctx.scale(-1, 1);

  // Feet.
  const stride = Math.sin(turkey.bobPhase * 1.4) * (moving ? 6 : 0);
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.2;
  ctx.beginPath();
  ctx.moveTo(-5, 11);
  ctx.lineTo(-7 + stride, 21);
  ctx.moveTo(6, 11);
  ctx.lineTo(8 - stride, 21);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.flameOrange;
  ctx.lineWidth = 2.2;
  ctx.stroke();

  // Autumn tail fan.
  const fanSpread = turkey.expression === 'scared' || turkey.dashing ? 1.16 : 1.0;
  ctx.save();
  ctx.translate(-12, -2);
  for (let i = 0; i < TAIL_FEATHERS.length; i++) {
    const [ang, color] = TAIL_FEATHERS[i];
    ctx.save();
    ctx.rotate(Math.PI + ang * 0.72 * fanSpread);
    ctx.fillStyle = color;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.ellipse(15, 0, 15, 6.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.cream;
    ctx.beginPath();
    ctx.ellipse(25, 0, 4.5, 4.2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();

  // Plump body & highlight belly.
  const bodyGrad = ctx.createRadialGradient(4, -5, 4, 0, 2, 23);
  bodyGrad.addColorStop(0, '#9e5d31');
  bodyGrad.addColorStop(1, PALETTE.brownDark);
  ctx.fillStyle = turkey.hurtFlash > 0 ? '#ff6a4d' : bodyGrad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, 1, 21, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#c4844e';
  ctx.beginPath();
  ctx.ellipse(6, 4, 11, 9, -0.15, 0, Math.PI * 2);
  ctx.fill();

  // Flapping wing.
  const wingFlap = turkey.dashing
    ? Math.sin(turkey.flapPhase) * 0.95 - 0.55
    : turkey.sprinting
    ? Math.sin(turkey.flapPhase) * 0.45 - 0.2
    : Math.sin(turkey.flapPhase) * 0.12;
  ctx.save();
  ctx.translate(-3, -1);
  ctx.rotate(wingFlap);
  ctx.fillStyle = PALETTE.brownMid;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.ellipse(-4, 4, 12, 7.5, -0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();

  // Head, red snood & dangling wattle.
  ctx.fillStyle = '#8b4e27';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.arc(14, -12, 11.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = PALETTE.crimson;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(21, -3, 4.2, 6.2, 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(22, -16, 4.5, 2.8, 0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Golden beak (open when scared/hurt).
  ctx.fillStyle = PALETTE.mustard;
  ctx.lineWidth = 2.2;
  if (turkey.expression === 'scared' || turkey.expression === 'hurt') {
    for (const [y1, y2] of [[-14, -17], [-9, -6]]) {
      ctx.beginPath();
      ctx.moveTo(22, y1);
      ctx.lineTo(33, y2);
      ctx.lineTo(24, -10);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
  } else {
    ctx.beginPath();
    ctx.moveTo(22, -14);
    ctx.lineTo(33, -11);
    ctx.lineTo(22, -8);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  }

  // Comic eyes & expression.
  const eyeR = turkey.expression === 'scared' ? 5.6 : 4.6;
  ctx.fillStyle = '#ffffff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(17, -15, eyeR, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  if (turkey.expression === 'hurt') {
    ctx.beginPath();
    ctx.moveTo(14.5, -17.5);
    ctx.lineTo(19.5, -12.5);
    ctx.moveTo(19.5, -17.5);
    ctx.lineTo(14.5, -12.5);
    ctx.stroke();
  } else {
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(18.5, -15, turkey.expression === 'scared' ? 1.8 : 2.3, 0, Math.PI * 2);
    ctx.fill();
    if (turkey.expression === 'sneaky' || turkey.expression === 'panting') {
      ctx.fillStyle = '#8b4e27';
      ctx.fillRect(12, -21, 11, 5.5);
      ctx.beginPath();
      ctx.moveTo(12, -15.5);
      ctx.lineTo(22, -15.5);
      ctx.stroke();
    }
  }

  if (turkey.expression === 'scared' || turkey.expression === 'panting') {
    ctx.fillStyle = '#6fe2ff';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(6, -24);
    ctx.quadraticCurveTo(10, -18, 6, -15);
    ctx.quadraticCurveTo(2, -18, 6, -24);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  if (turkey.hidden) {
    ctx.save();
    ctx.font = '900 13px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = PALETTE.ink;
    ctx.strokeText('HIDDEN', turkey.x, turkey.y - 40);
    ctx.fillStyle = PALETTE.tealBright;
    ctx.fillText('HIDDEN', turkey.x, turkey.y - 40);
    ctx.restore();
  }
}

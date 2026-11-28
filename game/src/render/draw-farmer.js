// Draws the comic farmer (straw hat, overalls, pitchfork, angry red face, vision cone, and alert bubble).

import { PALETTE } from '../config.js';

export function drawFarmerVisionCone(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  const isAlert = farmer.state === 'chase' || farmer.state === 'notice';
  const isSearch = farmer.state === 'search';
  const pulse = 0.5 + 0.5 * Math.sin(time * (isAlert ? 12 : 4));

  const grad = ctx.createRadialGradient(0, 0, 18, 0, 0, farmer.visionRange);
  if (isAlert) {
    grad.addColorStop(0, `rgba(225,42,34,${0.34 + pulse * 0.1})`);
    grad.addColorStop(1, 'rgba(225,42,34,0.04)');
  } else if (isSearch) {
    grad.addColorStop(0, `rgba(235,165,38,${0.3 + pulse * 0.08})`);
    grad.addColorStop(1, 'rgba(235,165,38,0.04)');
  } else {
    grad.addColorStop(0, 'rgba(255,224,130,0.24)');
    grad.addColorStop(1, 'rgba(255,224,130,0.03)');
  }

  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, farmer.visionRange, farmer.facing - farmer.visionHalfAngle, farmer.facing + farmer.visionHalfAngle);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = isAlert ? 'rgba(235,50,40,0.68)' : isSearch ? 'rgba(235,165,38,0.55)' : 'rgba(255,228,150,0.42)';
  ctx.lineWidth = 2.4;
  ctx.setLineDash([8, 6]);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.restore();
}

export function drawFarmer(ctx, farmer, time) {
  const stepBob = Math.abs(Math.sin(farmer.walkPhase)) * 4;
  const lookOffset = Math.cos(farmer.facing) < 0 ? -3 : 3;

  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.scale(1.1, 1.1);

  ctx.fillStyle = 'rgba(22,10,4,0.38)';
  ctx.beginPath();
  ctx.ellipse(0, 20, 26, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(0, -stepBob);

  // Pitchfork pointing along facing angle.
  ctx.save();
  ctx.rotate(farmer.facing);
  const thrust = farmer.state === 'chase' ? Math.sin(time * 14) * 5 + 6 : 0;
  ctx.lineCap = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-10, 16);
  ctx.lineTo(36 + thrust, 16);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brownLight;
  ctx.lineWidth = 4;
  ctx.stroke();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(36 + thrust, 8);
  ctx.lineTo(36 + thrust, 24);
  for (const [py, len] of [[8, 50], [16, 52], [24, 50]]) {
    ctx.moveTo(36 + thrust, py);
    ctx.lineTo(len + thrust, py);
  }
  ctx.stroke();
  ctx.strokeStyle = PALETTE.steel;
  ctx.lineWidth = 2.4;
  ctx.stroke();
  if (farmer.windupTimer > 0.02) {
    ctx.fillStyle = PALETTE.flameGold;
    ctx.beginPath();
    ctx.arc(24, -14, 9 + Math.sin(time * 30) * 3, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Boots & overalls body.
  const stride = Math.sin(farmer.walkPhase) * 6;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.fillStyle = PALETTE.brownDark;
  for (const [bx] of [[-9 + stride], [9 - stride]]) {
    ctx.beginPath();
    ctx.ellipse(bx, 16, 8, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  ctx.fillStyle = PALETTE.barnRed;
  ctx.beginPath();
  ctx.roundRect(-20, -10, 40, 26, 10);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2d5c88';
  ctx.beginPath();
  ctx.roundRect(-14, -4, 28, 20, 6);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.mustard;
  ctx.beginPath();
  ctx.arc(-8, 1, 2.5, 0, Math.PI * 2);
  ctx.arc(8, 1, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Head (flushes red when chasing).
  ctx.fillStyle = farmer.angryLevel > 0.45 ? '#e4624c' : '#f4c599';
  ctx.beginPath();
  ctx.arc(0, -17, 14, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  for (const ex of [-4.5, 4.5]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(ex + lookOffset, -17, 3.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.arc(ex + lookOffset * 1.2, -17, 1.8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Brows & mustache.
  ctx.strokeStyle = PALETTE.brownDark;
  ctx.lineWidth = 3;
  ctx.beginPath();
  const browTilt = farmer.angryLevel > 0.35 ? 3.5 : 0;
  ctx.moveTo(-9 + lookOffset, -23);
  ctx.lineTo(-2 + lookOffset, -23 + browTilt);
  ctx.moveTo(9 + lookOffset, -23);
  ctx.lineTo(2 + lookOffset, -23 + browTilt);
  ctx.stroke();

  ctx.fillStyle = PALETTE.brownDark;
  ctx.beginPath();
  ctx.ellipse(-4 + lookOffset, -11, 5.5, 2.7, -0.15, 0, Math.PI * 2);
  ctx.ellipse(4 + lookOffset, -11, 5.5, 2.7, 0.15, 0, Math.PI * 2);
  ctx.fill();

  // Wide straw hat & crimson ribbon.
  ctx.strokeStyle = PALETTE.ink;
  ctx.fillStyle = '#e7bd57';
  ctx.beginPath();
  ctx.ellipse(0, -27, 25, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#d9a73b';
  ctx.beginPath();
  ctx.ellipse(0, -33, 14, 9, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(14, -27);
  ctx.ellipse(0, -27, 14, 4, 0, 0, Math.PI);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = PALETTE.barnRed;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-13, -29);
  ctx.lineTo(13, -29);
  ctx.stroke();

  if (farmer.bubble) {
    const isBang = farmer.bubble === '!';
    ctx.save();
    ctx.translate(0, -64 + Math.sin(time * 12) * 3);
    ctx.fillStyle = isBang ? PALETTE.crimson : PALETTE.mustard;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3.2;
    ctx.beginPath();
    ctx.arc(0, 0, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(-6, 14);
    ctx.lineTo(0, 23);
    ctx.lineTo(6, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.font = '900 24px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = isBang ? '#ffffff' : PALETTE.ink;
    ctx.fillText(farmer.bubble, 0, 1);
    ctx.restore();
  }
  ctx.restore();
}

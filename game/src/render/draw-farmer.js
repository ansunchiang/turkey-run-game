// Draws the comic farmer, his ground vision cone, alert bubbles, and the Stage 2/3 farm hound.

import { PALETTE } from '../config.js';
import { circ, ellip, rrect, textOut } from './shapes.js';

// Draws the farmer's ground vision cone colored by alert state.
export function drawFarmerVisionCone(ctx, farmer, time) {
  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  const alert = farmer.state === 'chase' || farmer.state === 'notice';
  const search = farmer.state === 'search';
  const pulse = 0.5 + 0.5 * Math.sin(time * (alert ? 12 : 4));
  const grad = ctx.createRadialGradient(0, 0, 18, 0, 0, farmer.visionRange);
  if (alert) {
    grad.addColorStop(0, `rgba(225,42,34,${0.34 + pulse * 0.1})`);
    grad.addColorStop(1, 'rgba(225,42,34,0.04)');
  } else if (search) {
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
  ctx.strokeStyle = alert ? 'rgba(235,50,40,0.68)' : search ? 'rgba(235,165,38,0.55)' : 'rgba(255,228,150,0.42)';
  ctx.lineWidth = 2.4; ctx.setLineDash([8, 6]); ctx.stroke(); ctx.setLineDash([]);
  ctx.restore();
}

// Draws the farmer with straw hat, overalls, pitchfork, angry red face, and comic bubble.
export function drawFarmer(ctx, farmer, time) {
  const bob = Math.abs(Math.sin(farmer.walkPhase)) * 4;
  const look = Math.cos(farmer.facing) < 0 ? -3 : 3;

  ctx.save();
  ctx.translate(farmer.x, farmer.y);
  ctx.scale(1.1, 1.1);
  ellip(ctx, 0, 20, 26, 12, 0, 'rgba(22,10,4,0.38)', null);
  ctx.translate(0, -bob);

  // Pitchfork & knife-throw windup flash.
  ctx.save();
  ctx.rotate(farmer.facing);
  const thrust = farmer.state === 'chase' ? Math.sin(time * 14) * 5 + 6 : 0;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-10, 16); ctx.lineTo(36 + thrust, 16);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 8; ctx.stroke();
  ctx.strokeStyle = PALETTE.brownLight; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(36 + thrust, 8); ctx.lineTo(36 + thrust, 24);
  for (const [py, len] of [[8, 50], [16, 52], [24, 50]]) { ctx.moveTo(36 + thrust, py); ctx.lineTo(len + thrust, py); }
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5; ctx.stroke();
  ctx.strokeStyle = PALETTE.steel; ctx.lineWidth = 2.4; ctx.stroke();
  if (farmer.windupTimer > 0.02) circ(ctx, 24, -14, 9 + Math.sin(time * 30) * 3, PALETTE.flameGold, null);
  ctx.restore();

  const stride = Math.sin(farmer.walkPhase) * 6;
  ellip(ctx, -9 + stride, 16, 8, 5, 0, PALETTE.brownDark);
  ellip(ctx, 9 - stride, 16, 8, 5, 0, PALETTE.brownDark);
  rrect(ctx, -20, -10, 40, 26, 10, PALETTE.barnRed);
  rrect(ctx, -14, -4, 28, 20, 6, '#2d5c88');
  circ(ctx, -8, 1, 2.5, PALETTE.mustard, null);
  circ(ctx, 8, 1, 2.5, PALETTE.mustard, null);

  circ(ctx, 0, -17, 14, farmer.angryLevel > 0.45 ? '#e4624c' : '#f4c599', PALETTE.ink, 3);
  for (const ex of [-4.5, 4.5]) {
    circ(ctx, ex + look, -17, 3.3, '#ffffff', null);
    circ(ctx, ex + look * 1.2, -17, 1.8, PALETTE.ink, null);
  }
  const tilt = farmer.angryLevel > 0.35 ? 3.5 : 0;
  ctx.strokeStyle = PALETTE.brownDark; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-9 + look, -23); ctx.lineTo(-2 + look, -23 + tilt);
  ctx.moveTo(9 + look, -23); ctx.lineTo(2 + look, -23 + tilt);
  ctx.stroke();
  ellip(ctx, -4 + look, -11, 5.5, 2.7, -0.15, PALETTE.brownDark, null);
  ellip(ctx, 4 + look, -11, 5.5, 2.7, 0.15, PALETTE.brownDark, null);

  // Straw hat + crimson band
  ellip(ctx, 0, -27, 25, 9, 0, '#e7bd57', PALETTE.ink, 3);
  ctx.fillStyle = '#d9a73b'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(0, -33, 14, 9, 0, Math.PI, Math.PI * 2);
  ctx.lineTo(14, -27); ctx.ellipse(0, -27, 14, 4, 0, 0, Math.PI);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = PALETTE.barnRed; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-13, -29); ctx.lineTo(13, -29); ctx.stroke();

  if (farmer.bubble) {
    const bang = farmer.bubble === '!';
    ctx.save();
    ctx.translate(0, -64 + Math.sin(time * 12) * 3);
    circ(ctx, 0, 0, 17, bang ? PALETTE.crimson : PALETTE.mustard, PALETTE.ink, 3.2);
    ctx.fillStyle = bang ? PALETTE.crimson : PALETTE.mustard;
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-6, 14); ctx.lineTo(0, 23); ctx.lineTo(6, 14); ctx.closePath(); ctx.fill(); ctx.stroke();
    textOut(ctx, farmer.bubble, 0, 1, 24, bang ? '#ffffff' : PALETTE.ink, 0);
    ctx.restore();
  }
  ctx.restore();
}

// Draws the sniffing farm hound that detects hidden turkeys in Stage 2 and Stage 3.
export function drawFarmDog(ctx, dog, time) {
  if (!dog) return;
  const flip = Math.cos(dog.facing) < 0;
  const bob = Math.abs(Math.sin(dog.walkPhase)) * 3.5;

  ctx.save();
  ctx.translate(dog.x, dog.y);
  // Subtle sniff detection aura
  ctx.setLineDash([6, 6]);
  circ(ctx, 0, 0, dog.sniffRadius, dog.alertTimer > 0 ? 'rgba(255,123,36,0.16)' : 'rgba(255,211,78,0.1)',
    dog.alertTimer > 0 ? PALETTE.flameOrange : 'rgba(255,211,78,0.45)', 2);
  ctx.setLineDash([]);

  ellip(ctx, 0, 14, 23, 10, 0, 'rgba(22,10,4,0.34)', null);
  ctx.translate(0, -bob);
  ctx.scale(flip ? -1.16 : 1.16, 1.16);

  // Wagging tail
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  const wag = Math.sin(time * 16) * 6;
  ctx.beginPath(); ctx.moveTo(-16, -2); ctx.lineTo(-27, -10 + wag); ctx.stroke();
  ctx.strokeStyle = '#c48342'; ctx.lineWidth = 2.6; ctx.stroke();

  // Body & floppy ears
  ellip(ctx, -2, 2, 18, 12, 0, '#c48342', PALETTE.ink, 2.8);
  ellip(ctx, 14, -5, 11, 9.5, 0, '#d69755', PALETTE.ink, 2.8);
  ellip(ctx, 8, -2, 5, 9, 0.3, PALETTE.brownDark, PALETTE.ink, 2.2);
  // Red collar + gold tag
  ctx.strokeStyle = PALETTE.barnRed; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(6, -9); ctx.lineTo(8, 5); ctx.stroke();
  circ(ctx, 9, 6, 3, PALETTE.flameGold, PALETTE.ink, 1.5);
  // Nose & expressive eye
  circ(ctx, 24, -6, 3.4, PALETTE.ink, null);
  circ(ctx, 16, -9, 3.5, '#ffffff', PALETTE.ink, 1.6);
  circ(ctx, 17, -9, 1.8, PALETTE.ink, null);
  ctx.restore();

  if (dog.bubble) {
    textOut(ctx, dog.bubble, dog.x, dog.y - 36 + Math.sin(time * 14) * 3, 15,
      dog.bubble === 'WOOF!' ? PALETTE.flameOrange : PALETTE.flameGold, 4);
  }
}

// Draws ovens, gleaming carving knives, rolling barn barrels, and corn lures.

import { PALETTE } from '../config.js';
import { getOvenFlameRect } from '../hazards/oven.js';
import { circ, ellip, rrect } from './shapes.js';

// Draws an oven (brick or cast-iron) with telegraph zone, snapping door, and flame plume.
export function drawOven(ctx, oven, time) {
  ctx.save();
  if (oven.phase === 'warn' || oven.phase === 'fire') {
    const rect = getOvenFlameRect({ ...oven, flamePower: 1 });
    const pulse = 0.5 + 0.5 * Math.sin(time * 18);
    ctx.fillStyle = oven.phase === 'fire' ? 'rgba(255,92,24,0.24)' : `rgba(255,184,48,${0.22 + pulse * 0.16})`;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = oven.phase === 'fire' ? PALETTE.flameOrange : PALETTE.flameGold;
    ctx.lineWidth = 2.5; ctx.setLineDash([8, 6]);
    ctx.strokeRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
    ctx.setLineDash([]);
  }

  rrect(ctx, oven.x + 6, oven.y + 8, oven.w, oven.h, 8, 'rgba(20,8,4,0.35)', null);
  if (oven.style === 'brick') {
    rrect(ctx, oven.x, oven.y, oven.w, oven.h, 10, '#a3462c', PALETTE.ink, 3.5);
    ctx.strokeStyle = '#6b2919'; ctx.lineWidth = 2;
    for (let ry = oven.y + 18; ry < oven.y + oven.h - 10; ry += 18) {
      ctx.beginPath(); ctx.moveTo(oven.x + 4, ry); ctx.lineTo(oven.x + oven.w - 4, ry); ctx.stroke();
    }
  } else {
    rrect(ctx, oven.x, oven.y, oven.w, oven.h, 8, '#363b42', PALETTE.ink, 3.5);
    for (const bx of [oven.x + 24, oven.x + oven.w - 24]) {
      for (const by of [oven.y + 20, oven.y + oven.h - 20]) {
        circ(ctx, bx, by, 11, '#1d2024', null);
        circ(ctx, bx, by, 6.5, null, oven.phase !== 'idle' ? PALETTE.flameOrange : '#67707a', 2.4);
      }
    }
  }

  const glow = oven.phase === 'fire' ? '#ffea61' : oven.phase === 'warn' ? `rgba(255,130,36,${0.7 + 0.3 * Math.sin(time * 20)})` : '#5e2916';
  rrect(ctx, oven.x + 18, oven.y + oven.h * 0.28, oven.w - 36, oven.h * 0.44, 6, glow, PALETTE.ink, 2.6);
  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = oven.phase === 'fire' ? PALETTE.ink : PALETTE.cream;
  ctx.fillText('OVEN', oven.x + oven.w * 0.5, oven.y + oven.h * 0.51);

  const doorThick = 8 + oven.doorOpen * 10;
  if (oven.dir === 'down') rrect(ctx, oven.x + 14, oven.y + oven.h - 2, oven.w - 28, doorThick, 2, '#5c646d', PALETTE.ink, 2.5);
  else if (oven.dir === 'up') rrect(ctx, oven.x + 14, oven.y - doorThick + 2, oven.w - 28, doorThick, 2, '#5c646d', PALETTE.ink, 2.5);

  if (oven.phase === 'fire' && oven.flamePower > 0.1) {
    const r = getOvenFlameRect(oven);
    const fl = Math.sin(time * 36) * 8;
    const cx = r.x + r.w * 0.5;
    const cy = r.y + r.h * 0.5;
    if (oven.dir === 'down' || oven.dir === 'up') {
      drawFlamePlume(ctx, cx, oven.dir === 'down' ? r.y : r.y + r.h, cx, oven.dir === 'down' ? r.y + r.h + fl : r.y - fl, r.w * 0.54, time);
    } else {
      drawFlamePlume(ctx, oven.dir === 'right' ? r.x : r.x + r.w, cy, oven.dir === 'right' ? r.x + r.w + fl : r.x - fl, cy, r.h * 0.54, time);
    }
  }
  ctx.restore();
}

function drawFlamePlume(ctx, sx, sy, ex, ey, halfW, time) {
  const len = Math.hypot(ex - sx, ey - sy);
  ctx.save();
  ctx.translate(sx, sy);
  ctx.rotate(Math.atan2(ey - sy, ex - sx));
  const layers = [
    [1.05, 1.0, '#e63317', 0.92], [0.74, 0.86, PALETTE.flameOrange, 0.96],
    [0.44, 0.65, PALETTE.flameGold, 0.98], [0.22, 0.42, '#fffbe0', 0.95],
  ];
  for (let i = 0; i < layers.length; i++) {
    const [sw, sl, color, alpha] = layers[i];
    const w = halfW * sw; const l = len * sl;
    const wave = Math.sin(time * 28 + i * 1.7) * 7;
    ctx.globalAlpha = alpha; ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.65);
    ctx.quadraticCurveTo(l * 0.45, -w - wave * 0.4, l, wave * 0.5);
    ctx.quadraticCurveTo(l * 0.45, w - wave * 0.4, 0, w * 0.65);
    ctx.closePath(); ctx.fill();
  }
  ctx.restore();
}

// Draws thrown, sliding, and swinging carving knives with metallic gleam and motion trails.
export function drawCarvingKnife(ctx, knife) {
  ctx.save();
  if (knife.kind === 'slider') {
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(knife.ax, knife.ay); ctx.lineTo(knife.bx, knife.by);
    ctx.strokeStyle = 'rgba(36,20,11,0.45)'; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)'; ctx.lineWidth = 2; ctx.stroke();
  } else if (knife.kind === 'swing') {
    ctx.beginPath(); ctx.moveTo(knife.pivotX, knife.pivotY); ctx.lineTo(knife.x, knife.y);
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 7; ctx.stroke();
    ctx.strokeStyle = PALETTE.steelShade; ctx.lineWidth = 3; ctx.stroke();
    circ(ctx, knife.pivotX, knife.pivotY, 9, PALETTE.mustard);
  }

  for (let i = 1; i < knife.trail.length; i++) {
    const a = knife.trail[i - 1]; const b = knife.trail[i];
    ctx.strokeStyle = `rgba(255,250,235,${(i / knife.trail.length) * 0.55})`;
    ctx.lineWidth = 7 * (i / knife.trail.length);
    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
  }

  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.angle);
  ctx.scale(1.16, 1.16);
  ellip(ctx, 2, 12, 26, 6, 0, 'rgba(20,10,4,0.28)', null);

  ctx.fillStyle = PALETTE.steel; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-4, -7.5); ctx.lineTo(27, -5);
  ctx.quadraticCurveTo(36, -1, 38, 2.5);
  ctx.quadraticCurveTo(22, 8.5, -4, 7.5);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.moveTo(-1, -4.5); ctx.lineTo(26, -3); ctx.lineTo(20, -0.5); ctx.lineTo(-1, -1.5); ctx.closePath(); ctx.fill();

  rrect(ctx, -7, -7, 5, 14, 1, PALETTE.mustard, PALETTE.ink, 2.4);
  rrect(ctx, -27, -5.5, 21, 11, 4, PALETTE.brownDark, PALETTE.ink, 2.6);
  circ(ctx, -13, 0, 1.8, PALETTE.mustard, null);
  circ(ctx, -21, 0, 1.8, PALETTE.mustard, null);
  ctx.restore();
}

// Draws a rolling wooden barn barrel with iron hoops.
export function drawBarrel(ctx, b) {
  ctx.save();
  ctx.translate(b.x, b.y);
  ellip(ctx, 3, 12, b.radius, b.radius * 0.55, 0, 'rgba(22,10,4,0.35)', null);
  ctx.rotate(b.rollAngle);
  circ(ctx, 0, 0, b.radius, '#995c2d', PALETTE.ink, 3);
  circ(ctx, 0, 0, b.radius - 5, null, '#3b3e42', 3.5);
  ctx.strokeStyle = PALETTE.brownDark; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-b.radius + 4, -7); ctx.lineTo(b.radius - 4, -7);
  ctx.moveTo(-b.radius + 4, 7); ctx.lineTo(b.radius - 4, 7);
  ctx.stroke();
  ctx.restore();
}

// Draws a thrown corn lure projectile and its ground distraction sound ripples.
export function drawLure(ctx, lure) {
  ctx.save();
  if (lure.landed) {
    for (let i = 0; i < 2; i++) {
      const p = (lure.ripplePhase + i * 0.5) % 1;
      circ(ctx, lure.x, lure.y, 14 + p * 66, null, `rgba(255,221,100,${(1 - p) * 0.8})`, 3);
    }
  }
  const arcH = lure.landed ? 0 : Math.sin(lure.progress * Math.PI) * 58;
  ellip(ctx, lure.x, lure.y + 8, 9, 4.5, 0, 'rgba(20,10,4,0.3)', null);
  ctx.translate(lure.x, lure.y - arcH);
  ellip(ctx, 0, 0, 10, 7, -0.35, PALETTE.flameGold, PALETTE.ink, 2.4);
  ellip(ctx, -7, 3, 5, 3, -0.7, PALETTE.bushHighlight, PALETTE.ink, 2);
  ctx.restore();
}

// Draws ovens (brick & cast-iron with snapping doors and flames), carving knives, barrels, and lures.

import { PALETTE } from '../config.js';
import { getOvenFlameRect } from '../hazards/oven.js';

export function drawOven(ctx, oven, time) {
  ctx.save();

  if (oven.phase === 'warn' || oven.phase === 'fire') {
    const rect = getOvenFlameRect({ ...oven, flamePower: 1 });
    const pulse = 0.5 + 0.5 * Math.sin(time * 18);
    ctx.fillStyle = oven.phase === 'fire' ? 'rgba(255,92,24,0.24)' : `rgba(255,184,48,${0.22 + pulse * 0.16})`;
    ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
    ctx.strokeStyle = oven.phase === 'fire' ? PALETTE.flameOrange : PALETTE.flameGold;
    ctx.lineWidth = 2.5;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(rect.x + 2, rect.y + 2, rect.w - 4, rect.h - 4);
    ctx.setLineDash([]);
  }

  ctx.fillStyle = 'rgba(20,8,4,0.35)';
  ctx.beginPath();
  ctx.roundRect(oven.x + 6, oven.y + 8, oven.w, oven.h, 8);
  ctx.fill();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3.5;
  if (oven.style === 'brick') {
    ctx.fillStyle = '#a3462c';
    ctx.beginPath();
    ctx.roundRect(oven.x, oven.y, oven.w, oven.h, 10);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = '#6b2919';
    ctx.lineWidth = 2;
    for (let ry = oven.y + 18; ry < oven.y + oven.h - 10; ry += 18) {
      ctx.beginPath();
      ctx.moveTo(oven.x + 4, ry);
      ctx.lineTo(oven.x + oven.w - 4, ry);
      ctx.stroke();
    }
  } else {
    ctx.fillStyle = '#363b42';
    ctx.beginPath();
    ctx.roundRect(oven.x, oven.y, oven.w, oven.h, 8);
    ctx.fill();
    ctx.stroke();
    for (const bx of [oven.x + 24, oven.x + oven.w - 24]) {
      for (const by of [oven.y + 20, oven.y + oven.h - 20]) {
        ctx.fillStyle = '#1d2024';
        ctx.beginPath();
        ctx.arc(bx, by, 11, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = oven.phase !== 'idle' ? PALETTE.flameOrange : '#67707a';
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(bx, by, 6.5, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  }

  // Glowing furnace window & bold OVEN nameplate.
  ctx.fillStyle =
    oven.phase === 'fire'
      ? '#ffea61'
      : oven.phase === 'warn'
      ? `rgba(255,130,36,${0.7 + 0.3 * Math.sin(time * 20)})`
      : '#5e2916';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.6;
  ctx.beginPath();
  ctx.roundRect(oven.x + 18, oven.y + oven.h * 0.28, oven.w - 36, oven.h * 0.44, 6);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 15px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = oven.phase === 'fire' ? PALETTE.ink : PALETTE.cream;
  ctx.fillText('OVEN', oven.x + oven.w * 0.5, oven.y + oven.h * 0.51);

  // Snapping hinged oven door on firing side.
  const doorThick = 8 + oven.doorOpen * 10;
  ctx.fillStyle = '#5c646d';
  ctx.lineWidth = 2.5;
  if (oven.dir === 'down') {
    ctx.fillRect(oven.x + 14, oven.y + oven.h - 2, oven.w - 28, doorThick);
    ctx.strokeRect(oven.x + 14, oven.y + oven.h - 2, oven.w - 28, doorThick);
  } else if (oven.dir === 'up') {
    ctx.fillRect(oven.x + 14, oven.y - doorThick + 2, oven.w - 28, doorThick);
    ctx.strokeRect(oven.x + 14, oven.y - doorThick + 2, oven.w - 28, doorThick);
  }

  if (oven.phase === 'fire' && oven.flamePower > 0.1) {
    const rect = getOvenFlameRect(oven);
    const flicker = Math.sin(time * 36) * 8;
    const cx = rect.x + rect.w * 0.5;
    const cy = rect.y + rect.h * 0.5;
    if (oven.dir === 'down' || oven.dir === 'up') {
      const sy = oven.dir === 'down' ? rect.y : rect.y + rect.h;
      const ey = oven.dir === 'down' ? rect.y + rect.h + flicker : rect.y - flicker;
      drawFlamePlume(ctx, cx, sy, cx, ey, rect.w * 0.54, time);
    } else {
      const sx = oven.dir === 'right' ? rect.x : rect.x + rect.w;
      const ex = oven.dir === 'right' ? rect.x + rect.w + flicker : rect.x - flicker;
      drawFlamePlume(ctx, sx, cy, ex, cy, rect.h * 0.54, time);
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
    [1.05, 1.0, '#e63317', 0.92],
    [0.74, 0.86, PALETTE.flameOrange, 0.96],
    [0.44, 0.65, PALETTE.flameGold, 0.98],
    [0.22, 0.42, '#fffbe0', 0.95],
  ];
  for (let i = 0; i < layers.length; i++) {
    const [sw, sl, color, alpha] = layers[i];
    const w = halfW * sw;
    const l = len * sl;
    const wave = Math.sin(time * 28 + i * 1.7) * 7;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -w * 0.65);
    ctx.quadraticCurveTo(l * 0.45, -w - wave * 0.4, l, wave * 0.5);
    ctx.quadraticCurveTo(l * 0.45, w - wave * 0.4, 0, w * 0.65);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
}

export function drawCarvingKnife(ctx, knife) {
  ctx.save();
  if (knife.kind === 'slider') {
    ctx.lineCap = 'round';
    ctx.strokeStyle = 'rgba(36,20,11,0.45)';
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(knife.ax, knife.ay);
    ctx.lineTo(knife.bx, knife.by);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,210,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (knife.kind === 'swing') {
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 7;
    ctx.beginPath();
    ctx.moveTo(knife.pivotX, knife.pivotY);
    ctx.lineTo(knife.x, knife.y);
    ctx.stroke();
    ctx.strokeStyle = PALETTE.steelShade;
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = PALETTE.mustard;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(knife.pivotX, knife.pivotY, 9, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }

  for (let i = 1; i < knife.trail.length; i++) {
    const a = knife.trail[i - 1];
    const b = knife.trail[i];
    ctx.strokeStyle = `rgba(255,250,235,${(i / knife.trail.length) * 0.55})`;
    ctx.lineWidth = 7 * (i / knife.trail.length);
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }

  ctx.translate(knife.x, knife.y);
  ctx.rotate(knife.angle);
  ctx.scale(1.16, 1.16);

  ctx.fillStyle = 'rgba(20,10,4,0.28)';
  ctx.beginPath();
  ctx.ellipse(2, 12, 26, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Gleaming curved steel carving blade.
  ctx.fillStyle = PALETTE.steel;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(-4, -7.5);
  ctx.lineTo(27, -5);
  ctx.quadraticCurveTo(36, -1, 38, 2.5);
  ctx.quadraticCurveTo(22, 8.5, -4, 7.5);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.moveTo(-1, -4.5);
  ctx.lineTo(26, -3);
  ctx.lineTo(20, -0.5);
  ctx.lineTo(-1, -1.5);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = PALETTE.mustard;
  ctx.fillRect(-7, -7, 5, 14);
  ctx.strokeRect(-7, -7, 5, 14);

  ctx.fillStyle = PALETTE.brownDark;
  ctx.beginPath();
  ctx.roundRect(-27, -5.5, 21, 11, 4);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.mustard;
  ctx.beginPath();
  ctx.arc(-13, 0, 1.8, 0, Math.PI * 2);
  ctx.arc(-21, 0, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

export function drawBarrel(ctx, barrel) {
  ctx.save();
  ctx.translate(barrel.x, barrel.y);
  ctx.fillStyle = 'rgba(22,10,4,0.35)';
  ctx.beginPath();
  ctx.ellipse(3, 12, barrel.radius, barrel.radius * 0.55, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(barrel.rollAngle);
  ctx.fillStyle = '#995c2d';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, barrel.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.strokeStyle = '#3b3e42';
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.arc(0, 0, barrel.radius - 5, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = PALETTE.brownDark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-barrel.radius + 4, -7);
  ctx.lineTo(barrel.radius - 4, -7);
  ctx.moveTo(-barrel.radius + 4, 7);
  ctx.lineTo(barrel.radius - 4, 7);
  ctx.stroke();
  ctx.restore();
}

export function drawLure(ctx, lure) {
  ctx.save();
  if (lure.landed) {
    for (let i = 0; i < 2; i++) {
      const p = (lure.ripplePhase + i * 0.5) % 1;
      ctx.strokeStyle = `rgba(255,221,100,${(1 - p) * 0.8})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(lure.x, lure.y, 14 + p * 66, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
  const arcH = lure.landed ? 0 : Math.sin(lure.progress * Math.PI) * 58;
  ctx.fillStyle = 'rgba(20,10,4,0.3)';
  ctx.beginPath();
  ctx.ellipse(lure.x, lure.y + 8, 9, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.translate(lure.x, lure.y - arcH);
  ctx.fillStyle = PALETTE.flameGold;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.ellipse(0, 0, 10, 7, -0.35, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.bushHighlight;
  ctx.beginPath();
  ctx.ellipse(-7, 3, 5, 3, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

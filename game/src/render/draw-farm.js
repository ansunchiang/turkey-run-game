// Draws Stage 1 (Farmyard) and Stage 2 (Barn) floors, obstacles, cover, pickups, checkpoints, and exits.

import { PALETTE } from '../config.js';
import { circ, ellip, rrect, textOut } from './shapes.js';

// Draws the themed ground and perimeter boundary for farmyard or barn stages.
export function drawFarmOrBarnFloor(ctx, stage) {
  if (stage.theme === 'barn') {
    ctx.fillStyle = '#7b4f2b';
    ctx.fillRect(0, 0, stage.width, stage.height);
    ctx.strokeStyle = 'rgba(42,22,10,0.45)';
    ctx.lineWidth = 2;
    for (let y = 0; y < stage.height; y += 44) {
      ctx.fillStyle = y % 88 === 0 ? 'rgba(255,220,165,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, stage.width, 44);
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(stage.width, y); ctx.stroke();
    }
    for (let x = 0; x < stage.width; x += 220) {
      ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, stage.height); ctx.stroke();
    }
    drawPerimeterWalls(ctx, stage.width, stage.height, '#4e2715', '#8f3123');
    return;
  }

  ctx.fillStyle = PALETTE.grassLight;
  ctx.fillRect(0, 0, stage.width, stage.height);
  for (let x = 0; x < stage.width; x += 120) {
    ctx.fillStyle = (x / 120) % 2 === 0 ? 'rgba(110,128,42,0.34)' : 'rgba(225,198,92,0.14)';
    ctx.fillRect(x, 0, 120, stage.height);
  }

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(100, stage.height * 0.5);
  ctx.bezierCurveTo(stage.width * 0.3, stage.height * 0.42, stage.width * 0.65, stage.height * 0.58, stage.width - 80, stage.height * 0.5);
  ctx.strokeStyle = '#c89b62'; ctx.lineWidth = 108; ctx.stroke();
  ctx.strokeStyle = '#d9b17b'; ctx.lineWidth = 74; ctx.stroke();
  ctx.restore();

  const leaves = [PALETTE.burntOrange, PALETTE.mustard, PALETTE.barnRed];
  for (let i = 0; i < 64; i++) {
    const lx = ((i * 227 + 63) % (stage.width - 120)) + 60;
    const ly = ((i * 151 + 87) % (stage.height - 120)) + 60;
    ellip(ctx, lx, ly, 7, 4, (i * 0.7) % Math.PI, leaves[i % 3], null);
  }
  drawPerimeterWalls(ctx, stage.width, stage.height, '#5c361a', '#8c572b');
}

// Draws outer border timber walls around any stage.
export function drawPerimeterWalls(ctx, w, h, outer, inner) {
  ctx.fillStyle = outer;
  ctx.fillRect(0, 0, w, 16); ctx.fillRect(0, h - 16, w, 16);
  ctx.fillRect(0, 0, 16, h); ctx.fillRect(w - 16, 0, 16, h);
  ctx.strokeStyle = inner; ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, w - 32, h - 32);
}

// Draws mud puddles or kitchen gravy spills.
export function drawPuddles(ctx, puddles) {
  for (const p of puddles) {
    ctx.save();
    ctx.translate(p.x, p.y);
    ellip(ctx, 0, 0, p.rx, p.ry, 0, p.kind === 'gravy' ? '#7a451d' : PALETTE.mud);
    ellip(ctx, -p.rx * 0.25, -p.ry * 0.22, p.rx * 0.42, p.ry * 0.26, -0.15,
      p.kind === 'gravy' ? 'rgba(255,224,168,0.3)' : 'rgba(205,175,130,0.25)', null);
    ctx.restore();
  }
}

// Draws fences, hay bales, wagons, coops, stalls, and troughs.
export function drawFarmObstacles(ctx, obstacles) {
  for (const o of obstacles) {
    if (o.kind === 'oven') continue;
    ctx.save();
    rrect(ctx, o.x + 6, o.y + 7, o.w, o.h, 6, 'rgba(20,10,4,0.3)', null);
    if (o.kind === 'fence') {
      rrect(ctx, o.x, o.y, o.w, o.h, 5, '#a86f3c');
      const horiz = o.w >= o.h;
      const steps = Math.max(2, Math.floor((horiz ? o.w : o.h) / 55));
      for (let s = 0; s <= steps; s++) {
        const px = horiz ? o.x + (o.w - 14) * (s / steps) : o.x + 4;
        const py = horiz ? o.y + 4 : o.y + (o.h - 14) * (s / steps);
        rrect(ctx, px, py, 14, 14, 2, '#6f421d', PALETTE.ink, 2.2);
      }
    } else if (o.kind === 'haybale') {
      rrect(ctx, o.x, o.y, o.w, o.h, 8, PALETTE.mustard);
      ctx.strokeStyle = PALETTE.brownDark; ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.28, o.y + 2); ctx.lineTo(o.x + o.w * 0.28, o.y + o.h - 2);
      ctx.moveTo(o.x + o.w * 0.72, o.y + 2); ctx.lineTo(o.x + o.w * 0.72, o.y + o.h - 2);
      ctx.stroke();
    } else if (o.kind === 'wagon' || o.kind === 'coop') {
      rrect(ctx, o.x, o.y, o.w, o.h, 8, o.kind === 'wagon' ? PALETTE.barnRed : '#b93b2a');
      if (o.kind === 'wagon') rrect(ctx, o.x + 12, o.y + 12, o.w - 24, o.h - 24, 3, '#e0ad3b');
      else {
        ctx.strokeStyle = PALETTE.cream; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.moveTo(o.x + 8, o.y + o.h * 0.5); ctx.lineTo(o.x + o.w - 8, o.y + o.h * 0.5); ctx.stroke();
      }
    } else {
      rrect(ctx, o.x, o.y, o.w, o.h, 6, o.kind === 'stall' ? '#5c341a' : '#8b5d33');
      ctx.fillStyle = o.kind === 'stall' ? '#8b552b' : '#d4b26a';
      ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, o.h - 12);
    }
    ctx.restore();
  }
}

// Draws stealth cover spots (berry bushes, hay piles, barrels, crates).
export function drawHidingSpots(ctx, spots) {
  for (const s of spots) {
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.setLineDash([5, 5]);
    circ(ctx, 0, 0, s.radius, null, 'rgba(54,181,174,0.55)', 2.2);
    ctx.setLineDash([]);
    if (s.kind === 'bush') {
      for (const [px, py, pr] of [[-14, -8, 22], [14, -8, 22], [0, -16, 23], [-14, 10, 21], [14, 10, 21], [0, 4, 24]]) {
        circ(ctx, px, py, pr, PALETTE.bushGreen);
      }
      circ(ctx, -6, -9, 10, PALETTE.bushHighlight, null);
      for (const [bx, by] of [[-11, -9], [12, -4], [2, 11]]) circ(ctx, bx, by, 4.2, PALETTE.burntOrange, PALETTE.ink, 2);
    } else if (s.kind === 'haypile') {
      circ(ctx, 0, 0, s.radius * 0.85, '#d99e26', PALETTE.ink, 2.8);
      ctx.strokeStyle = '#f8d268'; ctx.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath(); ctx.moveTo(-22, k * 8); ctx.lineTo(22, k * 8 + 4); ctx.stroke();
      }
    } else {
      if (s.kind === 'crate') rrect(ctx, -28, -28, 56, 56, 6, '#a6723c');
      else circ(ctx, 0, 0, 30, '#854e27', PALETTE.ink, 3);
      circ(ctx, 0, 0, 17, '#3a2212', null);
    }
    ctx.restore();
  }
}

// Draws golden corn cobs and autumn pumpkins.
export function drawPickups(ctx, pickups, time) {
  for (let i = 0; i < pickups.length; i++) {
    const p = pickups[i];
    if (p.collected) continue;
    ctx.save();
    ctx.translate(p.x, p.y + Math.sin(time * 4.5 + i) * 3.5);
    if (p.kind === 'pumpkin') {
      for (const ox of [-7, 7, 0]) ellip(ctx, ox, 2, 11, ox === 0 ? 14 : 13, 0, PALETTE.burntOrange);
      rrect(ctx, -3, -16, 6, 8, 2, PALETTE.bushGreen, PALETTE.ink, 2.2);
    } else {
      ctx.rotate(-0.35);
      ellip(ctx, 0, 0, 13, 7.5, 0, PALETTE.flameGold, PALETTE.ink, 2.4);
      for (const s of [-1, 1]) ellip(ctx, -9, s * 3, 6, 3.5, -s * 0.5, PALETTE.bushHighlight, PALETTE.ink, 2.2);
    }
    ctx.restore();
  }
}

// Draws a mid-stage checkpoint lantern post.
export function drawCheckpoint(ctx, cp, time) {
  if (!cp) return;
  ctx.save();
  ctx.translate(cp.x, cp.y);
  const glow = cp.reached ? PALETTE.tealBright : PALETTE.flameGold;
  const pulse = 0.5 + 0.5 * Math.sin(time * 5);
  circ(ctx, 0, 0, 36 + pulse * 6, cp.reached ? 'rgba(54,181,174,0.22)' : 'rgba(255,211,78,0.2)', glow, 2.5);
  rrect(ctx, -5, -28, 10, 44, 3, PALETTE.brownDark);
  // Pennant flag
  ctx.fillStyle = glow; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 2.6;
  ctx.beginPath(); ctx.moveTo(4, -26); ctx.lineTo(36, -16); ctx.lineTo(4, -6); ctx.closePath(); ctx.fill(); ctx.stroke();
  textOut(ctx, cp.reached ? 'SAVED!' : 'CHECKPOINT', 0, -40, 12, glow, 3.5);
  ctx.restore();
}

// Draws the pulsing teal escape exit beacon.
export function drawExitZone(ctx, exit, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 6);
  ctx.save();
  rrect(ctx, exit.x, exit.y, exit.w, exit.h, 12, `rgba(54,181,174,${0.28 + pulse * 0.22})`, PALETTE.tealBright, 4);
  const cx = exit.x + exit.w * 0.5;
  const cy = exit.y + exit.h * 0.5;
  rrect(ctx, cx - 46, cy - 22, 92, 44, 8, PALETTE.cream);
  textOut(ctx, 'ESCAPE!', cx, cy - 7, 13, PALETTE.teal, 0);
  textOut(ctx, exit.label || 'EXIT', cx, cy + 9, 11, PALETTE.ink, 0);
  ctx.restore();
}

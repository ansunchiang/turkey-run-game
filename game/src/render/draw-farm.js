// Draws Stage 1 (The Farmyard) and Stage 2 (The Barn) backgrounds, cover, props, pickups, and exits.

import { PALETTE } from '../config.js';

export function drawFarmOrBarnFloor(ctx, stage) {
  if (stage.theme === 'barn') {
    ctx.fillStyle = '#7b4f2b';
    ctx.fillRect(0, 0, stage.width, stage.height);
    ctx.strokeStyle = 'rgba(42, 22, 10, 0.45)';
    ctx.lineWidth = 2;
    for (let y = 0; y < stage.height; y += 44) {
      ctx.fillStyle = y % 88 === 0 ? 'rgba(255,220,165,0.05)' : 'rgba(0,0,0,0.05)';
      ctx.fillRect(0, y, stage.width, 44);
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(stage.width, y);
      ctx.stroke();
    }
    for (let x = 0; x < stage.width; x += 220) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, stage.height);
      ctx.stroke();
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

  // Winding packed-dirt farm lane toward the road gate.
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.beginPath();
  ctx.moveTo(110, 520);
  ctx.quadraticCurveTo(560, 470, 860, 505);
  ctx.quadraticCurveTo(1180, 540, 1560, 515);
  ctx.strokeStyle = '#c89b62';
  ctx.lineWidth = 104;
  ctx.stroke();
  ctx.strokeStyle = '#d9b17b';
  ctx.lineWidth = 72;
  ctx.stroke();
  ctx.restore();

  const leafColors = [PALETTE.burntOrange, PALETTE.mustard, PALETTE.barnRed];
  for (let i = 0; i < 42; i++) {
    const lx = ((i * 197 + 63) % (stage.width - 120)) + 60;
    const ly = ((i * 131 + 87) % (stage.height - 120)) + 60;
    ctx.fillStyle = leafColors[i % 3];
    ctx.beginPath();
    ctx.ellipse(lx, ly, 7, 4, (i * 0.7) % Math.PI, 0, Math.PI * 2);
    ctx.fill();
  }
  drawPerimeterWalls(ctx, stage.width, stage.height, '#5c361a', '#8c572b');
}

export function drawPerimeterWalls(ctx, w, h, outerColor, innerColor) {
  ctx.fillStyle = outerColor;
  ctx.fillRect(0, 0, w, 16);
  ctx.fillRect(0, h - 16, w, 16);
  ctx.fillRect(0, 0, 16, h);
  ctx.fillRect(w - 16, 0, 16, h);
  ctx.strokeStyle = innerColor;
  ctx.lineWidth = 4;
  ctx.strokeRect(16, 16, w - 32, h - 32);
}

export function drawPuddles(ctx, puddles) {
  for (let i = 0; i < puddles.length; i++) {
    const p = puddles[i];
    ctx.save();
    ctx.translate(p.x, p.y);
    ctx.fillStyle = p.kind === 'gravy' ? '#7a451d' : PALETTE.mud;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.ellipse(0, 0, p.rx, p.ry, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = p.kind === 'gravy' ? 'rgba(255,224,168,0.3)' : 'rgba(205,175,130,0.25)';
    ctx.beginPath();
    ctx.ellipse(-p.rx * 0.25, -p.ry * 0.22, p.rx * 0.42, p.ry * 0.26, -0.15, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function drawFarmObstacles(ctx, obstacles) {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (o.kind === 'oven') continue;
    ctx.save();
    ctx.fillStyle = 'rgba(20,10,4,0.3)';
    ctx.beginPath();
    ctx.roundRect(o.x + 6, o.y + 7, o.w, o.h, 6);
    ctx.fill();
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;

    if (o.kind === 'fence') {
      ctx.fillStyle = '#a86f3c';
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 5);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#6f421d';
      const horiz = o.w >= o.h;
      const steps = Math.max(2, Math.floor((horiz ? o.w : o.h) / 55));
      for (let s = 0; s <= steps; s++) {
        const px = horiz ? o.x + (o.w - 14) * (s / steps) : o.x + 4;
        const py = horiz ? o.y + 4 : o.y + (o.h - 14) * (s / steps);
        ctx.fillRect(px, py, 14, 14);
        ctx.strokeRect(px, py, 14, 14);
      }
    } else if (o.kind === 'haybale') {
      ctx.fillStyle = PALETTE.mustard;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = PALETTE.brownDark;
      ctx.lineWidth = 3.5;
      ctx.beginPath();
      ctx.moveTo(o.x + o.w * 0.28, o.y + 2);
      ctx.lineTo(o.x + o.w * 0.28, o.y + o.h - 2);
      ctx.moveTo(o.x + o.w * 0.72, o.y + 2);
      ctx.lineTo(o.x + o.w * 0.72, o.y + o.h - 2);
      ctx.stroke();
    } else if (o.kind === 'wagon' || o.kind === 'coop') {
      ctx.fillStyle = o.kind === 'wagon' ? PALETTE.barnRed : '#b93b2a';
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();
      if (o.kind === 'wagon') {
        ctx.fillStyle = '#e0ad3b';
        ctx.fillRect(o.x + 12, o.y + 12, o.w - 24, o.h - 24);
        ctx.strokeRect(o.x + 12, o.y + 12, o.w - 24, o.h - 24);
      } else {
        ctx.strokeStyle = PALETTE.cream;
        ctx.beginPath();
        ctx.moveTo(o.x + 8, o.y + o.h * 0.5);
        ctx.lineTo(o.x + o.w - 8, o.y + o.h * 0.5);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = o.kind === 'stall' ? '#5c341a' : '#8b5d33';
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 6);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = o.kind === 'stall' ? '#8b552b' : '#d4b26a';
      ctx.fillRect(o.x + 6, o.y + 6, o.w - 12, o.h - 12);
    }
    ctx.restore();
  }
}

export function drawHidingSpots(ctx, spots) {
  for (let i = 0; i < spots.length; i++) {
    const s = spots[i];
    ctx.save();
    ctx.translate(s.x, s.y);
    ctx.strokeStyle = 'rgba(54,181,174,0.55)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([5, 5]);
    ctx.beginPath();
    ctx.arc(0, 0, s.radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.6;
    if (s.kind === 'bush') {
      const puffs = [[-14, -8, 22], [14, -8, 22], [0, -16, 23], [-14, 10, 21], [14, 10, 21], [0, 4, 24]];
      ctx.fillStyle = PALETTE.bushGreen;
      for (let p = 0; p < puffs.length; p++) {
        ctx.beginPath();
        ctx.arc(puffs[p][0], puffs[p][1], puffs[p][2], 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      // Subtle top foliage highlight and individual autumn berries.
      ctx.fillStyle = PALETTE.bushHighlight;
      ctx.beginPath();
      ctx.arc(-6, -9, 10, 0, Math.PI * 2);
      ctx.fill();
      const berries = [[-11, -9], [12, -4], [2, 11]];
      ctx.fillStyle = PALETTE.burntOrange;
      for (let b = 0; b < berries.length; b++) {
        ctx.beginPath();
        ctx.arc(berries[b][0], berries[b][1], 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    } else if (s.kind === 'haypile') {
      ctx.fillStyle = '#d99e26';
      ctx.beginPath();
      ctx.arc(0, 0, s.radius * 0.85, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = '#f8d268';
      ctx.lineWidth = 2.5;
      for (let k = -2; k <= 2; k++) {
        ctx.beginPath();
        ctx.moveTo(-22, k * 8);
        ctx.lineTo(22, k * 8 + 4);
        ctx.stroke();
      }
    } else {
      ctx.fillStyle = s.kind === 'crate' ? '#a6723c' : '#854e27';
      ctx.beginPath();
      if (s.kind === 'crate') ctx.roundRect(-28, -28, 56, 56, 6);
      else ctx.arc(0, 0, 30, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#3a2212';
      ctx.beginPath();
      ctx.arc(0, 0, 17, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }
}

export function drawPickups(ctx, pickups, time) {
  for (let i = 0; i < pickups.length; i++) {
    const p = pickups[i];
    if (p.collected) continue;
    ctx.save();
    ctx.translate(p.x, p.y + Math.sin(time * 4.5 + i) * 3.5);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 2.5;

    if (p.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.burntOrange;
      for (const ox of [-7, 7, 0]) {
        ctx.beginPath();
        ctx.ellipse(ox, 2, 11, ox === 0 ? 14 : 13, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.fillStyle = PALETTE.bushGreen;
      ctx.beginPath();
      ctx.roundRect(-3, -16, 6, 8, 2);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.rotate(-0.35);
      ctx.fillStyle = PALETTE.flameGold;
      ctx.beginPath();
      ctx.ellipse(0, 0, 13, 7.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.bushHighlight;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(-9, s * 3, 6, 3.5, -s * 0.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

export function drawExitZone(ctx, exit, time) {
  const pulse = 0.5 + 0.5 * Math.sin(time * 6);
  ctx.save();
  ctx.fillStyle = `rgba(54,181,174,${0.28 + pulse * 0.22})`;
  ctx.strokeStyle = PALETTE.tealBright;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(exit.x, exit.y, exit.w, exit.h, 12);
  ctx.fill();
  ctx.stroke();

  const cx = exit.x + exit.w * 0.5;
  const cy = exit.y + exit.h * 0.5;
  ctx.fillStyle = PALETTE.cream;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(cx - 46, cy - 22, 92, 44, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.teal;
  ctx.fillText('ESCAPE!', cx, cy - 7);
  ctx.font = '900 11px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(exit.label || 'EXIT', cx, cy + 9);
  ctx.restore();
}

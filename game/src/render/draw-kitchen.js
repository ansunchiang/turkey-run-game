// Draws Stage 3 (The Farmhouse Kitchen) checkered tile floor, butcher-block counters, carts, and pantries.

import { PALETTE } from '../config.js';
import { drawPerimeterWalls } from './draw-farm.js';

export function drawKitchenFloor(ctx, stage) {
  const tileSize = 64;
  for (let y = 0; y < stage.height; y += tileSize) {
    for (let x = 0; x < stage.width; x += tileSize) {
      const alt = ((x / tileSize) + (y / tileSize)) % 2 === 0;
      ctx.fillStyle = alt ? PALETTE.kitchenLight : PALETTE.kitchenTile;
      ctx.fillRect(x, y, tileSize, tileSize);
    }
  }

  // Subtle tile grout lines.
  ctx.strokeStyle = 'rgba(74, 43, 24, 0.16)';
  ctx.lineWidth = 1.5;
  for (let x = 0; x <= stage.width; x += tileSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, stage.height);
    ctx.stroke();
  }
  for (let y = 0; y <= stage.height; y += tileSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(stage.width, y);
    ctx.stroke();
  }

  drawPerimeterWalls(ctx, stage.width, stage.height, '#4a2614', '#a85d32');
}

export function drawKitchenObstacles(ctx, obstacles) {
  for (let i = 0; i < obstacles.length; i++) {
    const o = obstacles[i];
    if (o.kind === 'oven') continue;

    ctx.save();
    ctx.fillStyle = 'rgba(28, 14, 6, 0.28)';
    ctx.beginPath();
    ctx.roundRect(o.x + 6, o.y + 8, o.w, o.h, 8);
    ctx.fill();

    if (o.kind === 'counter') {
      // Warm oak butcher-block counter with cutting board and copper pot.
      ctx.fillStyle = '#c4864b';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();

      // Butcher block strip lines
      ctx.strokeStyle = 'rgba(74, 43, 24, 0.35)';
      ctx.lineWidth = 1.6;
      for (let sy = o.y + 16; sy < o.y + o.h - 10; sy += 16) {
        ctx.beginPath();
        ctx.moveTo(o.x + 8, sy);
        ctx.lineTo(o.x + o.w - 8, sy);
        ctx.stroke();
      }

      // Cutting board detail
      ctx.fillStyle = '#e7c18a';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2;
      ctx.fillRect(o.x + 18, o.y + 14, 48, o.h - 28);
      ctx.strokeRect(o.x + 18, o.y + 14, 48, o.h - 28);

      // Copper pot detail with simmering highlight
      ctx.fillStyle = PALETTE.burntOrange;
      ctx.beginPath();
      ctx.arc(o.x + o.w - 38, o.y + o.h * 0.5, 18, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.flameGold;
      ctx.beginPath();
      ctx.arc(o.x + o.w - 38, o.y + o.h * 0.5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(255, 250, 235, 0.55)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(o.x + o.w - 38, o.y + o.h * 0.5, 12, -0.8, 1.1);
      ctx.stroke();
    } else if (o.kind === 'cart') {
      // Low serving cart (can Flap-Dash over!).
      ctx.fillStyle = '#e6d6bc';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 2.8;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 7);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = PALETTE.teal;
      ctx.fillRect(o.x + 10, o.y + 8, o.w - 20, o.h - 16);
    } else if (o.kind === 'pantry') {
      ctx.fillStyle = '#6c3e20';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 3.2;
      ctx.beginPath();
      ctx.roundRect(o.x, o.y, o.w, o.h, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#9e6234';
      ctx.fillRect(o.x + 10, o.y + 10, o.w - 20, o.h - 20);
      ctx.strokeRect(o.x + 10, o.y + 10, o.w - 20, o.h - 20);
    }

    ctx.restore();
  }
}

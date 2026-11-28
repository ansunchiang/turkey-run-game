// Draws Stage 3 (The Farmhouse Kitchen) checkered floor, butcher-block counters, carts, and pantries.

import { PALETTE } from '../config.js';
import { drawPerimeterWalls } from './draw-farm.js';
import { circ, rrect } from './shapes.js';

// Draws the terracotta and cream tiled kitchen floor.
export function drawKitchenFloor(ctx, stage) {
  const tile = 64;
  for (let y = 0; y < stage.height; y += tile) {
    for (let x = 0; x < stage.width; x += tile) {
      ctx.fillStyle = ((x / tile + y / tile) % 2 === 0) ? PALETTE.kitchenLight : PALETTE.kitchenTile;
      ctx.fillRect(x, y, tile, tile);
    }
  }
  ctx.strokeStyle = 'rgba(74,43,24,0.16)'; ctx.lineWidth = 1.5;
  for (let x = 0; x <= stage.width; x += tile) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, stage.height); ctx.stroke(); }
  for (let y = 0; y <= stage.height; y += tile) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(stage.width, y); ctx.stroke(); }
  drawPerimeterWalls(ctx, stage.width, stage.height, '#4a2614', '#a85d32');
}

// Draws butcher-block counters with copper pots, low serving carts, and pantry cabinets.
export function drawKitchenObstacles(ctx, obstacles) {
  for (const o of obstacles) {
    if (o.kind === 'oven') continue;
    ctx.save();
    rrect(ctx, o.x + 6, o.y + 8, o.w, o.h, 8, 'rgba(28,14,6,0.28)', null);
    if (o.kind === 'counter') {
      rrect(ctx, o.x, o.y, o.w, o.h, 8, '#c4864b', PALETTE.ink, 3.2);
      ctx.strokeStyle = 'rgba(74,43,24,0.35)'; ctx.lineWidth = 1.6;
      for (let sy = o.y + 16; sy < o.y + o.h - 10; sy += 16) {
        ctx.beginPath(); ctx.moveTo(o.x + 8, sy); ctx.lineTo(o.x + o.w - 8, sy); ctx.stroke();
      }
      rrect(ctx, o.x + 18, o.y + 14, 48, o.h - 28, 3, '#e7c18a', PALETTE.ink, 2);
      circ(ctx, o.x + o.w - 38, o.y + o.h * 0.5, 18, PALETTE.burntOrange, PALETTE.ink, 2.4);
      circ(ctx, o.x + o.w - 38, o.y + o.h * 0.5, 7, PALETTE.flameGold, null);
      ctx.strokeStyle = 'rgba(255,250,235,0.55)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(o.x + o.w - 38, o.y + o.h * 0.5, 12, -0.8, 1.1); ctx.stroke();
    } else if (o.kind === 'cart') {
      rrect(ctx, o.x, o.y, o.w, o.h, 7, '#e6d6bc', PALETTE.ink, 2.8);
      ctx.fillStyle = PALETTE.teal; ctx.fillRect(o.x + 10, o.y + 8, o.w - 20, o.h - 16);
    } else if (o.kind === 'pantry') {
      rrect(ctx, o.x, o.y, o.w, o.h, 8, '#6c3e20', PALETTE.ink, 3.2);
      rrect(ctx, o.x + 10, o.y + 10, o.w - 20, o.h - 20, 4, '#9e6234', PALETTE.ink, 2.4);
    }
    ctx.restore();
  }
}

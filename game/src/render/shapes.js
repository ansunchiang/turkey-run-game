// Shared 2D canvas drawing primitives with consistent autumn ink outlines.

import { PALETTE } from '../config.js';

// Draws a rounded rectangle with optional fill and outline.
export function rrect(ctx, x, y, w, h, r, fill, stroke = PALETTE.ink, lw = 3) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Draws a circle with optional fill and outline.
export function circ(ctx, x, y, r, fill, stroke = PALETTE.ink, lw = 2.6) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Draws an ellipse with optional fill and outline.
export function ellip(ctx, x, y, rx, ry, rot, fill, stroke = PALETTE.ink, lw = 2.6) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
}

// Draws bold centered or aligned text with a crisp dark outline.
export function textOut(ctx, str, x, y, size, fill, lw = 5, align = 'center') {
  ctx.font = `900 ${size}px "Trebuchet MS", sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  if (lw > 0) { ctx.lineWidth = lw; ctx.strokeStyle = PALETTE.ink; ctx.strokeText(str, x, y); }
  ctx.fillStyle = fill;
  ctx.fillText(str, x, y);
}

// Draws a five-pointed star icon.
export function drawStar(ctx, cx, cy, r, filled) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const a = -Math.PI * 0.5 + (i * Math.PI) / 5;
    if (i === 0) ctx.moveTo(Math.cos(a) * rad, Math.sin(a) * rad);
    else ctx.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.flameGold : '#543c2c';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

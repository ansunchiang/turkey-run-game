// Comic Caught end screen when lives run out, showing score, best score, cause, and restart button.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawTurkey } from '../render/draw-turkey.js';
import { ellip, rrect, textOut } from '../render/shapes.js';

export const RESTART_BTN = { x: 380, y: 634, w: 520, h: 76 };

// Renders the caught-for-dinner defeat overlay with stats and restart CTA.
export function drawCaughtScreen(ctx, state) {
  const meta = STAGES[state.stageIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(28,10,6,0.82)'; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const x = (VIEW_WIDTH - 820) * 0.5; const y = 68;
  rrect(ctx, x, y, 820, 550, 24, '#381b11', PALETTE.crimson, 6);
  textOut(ctx, 'CAUGHT FOR DINNER!', VIEW_WIDTH * 0.5, y + 70, 58, '#ff6b4a', 9);
  textOut(ctx, state.caughtReason || 'The Farmer caught Gobbler!', VIEW_WIDTH * 0.5, y + 122, 24, PALETTE.flameGold, 0);

  ctx.save();
  ctx.translate(VIEW_WIDTH * 0.5, y + 240);
  ellip(ctx, 0, 32, 122, 30, 0, PALETTE.steelShade, PALETTE.ink, 4);
  ellip(ctx, 0, 26, 96, 21, 0, PALETTE.steel, PALETTE.ink, 4);
  ctx.scale(1.42, 1.42);
  drawTurkey(ctx, {
    x: 0, y: 0, vx: 0, vy: 0, facing: 0, dashDirX: 1, dashDirY: 0, mercyTimer: 0, invulnTimer: 0,
    hurtFlash: 0, hidden: false, sprinting: false, dashing: false, bobPhase: state.time * 4, flapPhase: state.time * 4, expression: 'hurt',
  }, state.time);
  ctx.restore();

  rrect(ctx, x + 64, y + 328, 692, 165, 16, 'rgba(20,10,5,0.65)', PALETTE.mustard, 3);
  textOut(ctx, `FINAL SCORE: ${Math.round(state.score).toLocaleString('en-US')}`, VIEW_WIDTH * 0.5, y + 372, 32, PALETTE.cream, 0);
  textOut(ctx, `BEST SCORE: ${state.save.bestScore.toLocaleString('en-US')}   |   REACHED: ${meta.title}`, VIEW_WIDTH * 0.5, y + 420, 21, PALETTE.flameGold, 0);
  textOut(ctx, `Corn: ${state.stats.corn}  •  Pumpkins: ${state.stats.pumpkins}  •  Narrow Escapes: ${state.stats.narrowEscapes}`, VIEW_WIDTH * 0.5, y + 462, 18, PALETTE.parchment, 0);

  drawRestartButton(ctx, 'PRESS R OR CLICK TO RUN AGAIN');
  ctx.restore();
}

// Draws the shared end-screen teal restart button.
export function drawRestartButton(ctx, label) {
  const grad = ctx.createLinearGradient(0, RESTART_BTN.y, 0, RESTART_BTN.y + RESTART_BTN.h);
  grad.addColorStop(0, PALETTE.tealBright); grad.addColorStop(1, PALETTE.teal);
  rrect(ctx, RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 18, grad, PALETTE.ink, 5);
  textOut(ctx, label, RESTART_BTN.x + RESTART_BTN.w * 0.5, RESTART_BTN.y + RESTART_BTN.h * 0.5 + 1, 25, PALETTE.cream, 5);
}

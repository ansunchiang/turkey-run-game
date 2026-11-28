// Comic Caught end screen when lives run out, showing score, best score, cause, and restart button.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawTurkey } from '../render/draw-turkey.js';

export const RESTART_BTN = { x: 380, y: 634, w: 520, h: 76 };

export function drawCaughtScreen(ctx, state) {
  const meta = STAGES[state.stageIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(28,10,6,0.82)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const cardW = 820;
  const x = (VIEW_WIDTH - cardW) * 0.5;
  const y = 68;

  ctx.fillStyle = '#381b11';
  ctx.strokeStyle = PALETTE.crimson;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, cardW, 550, 24);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 58px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText('CAUGHT FOR DINNER!', VIEW_WIDTH * 0.5, y + 70);
  ctx.fillStyle = '#ff6b4a';
  ctx.fillText('CAUGHT FOR DINNER!', VIEW_WIDTH * 0.5, y + 70);

  ctx.font = '800 24px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText(state.caughtReason || 'The Farmer caught Gobbler!', VIEW_WIDTH * 0.5, y + 122);

  // Silver serving platter with dizzy turkey.
  ctx.save();
  ctx.translate(VIEW_WIDTH * 0.5, y + 240);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.fillStyle = PALETTE.steelShade;
  ctx.beginPath();
  ctx.ellipse(0, 32, 122, 30, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = PALETTE.steel;
  ctx.beginPath();
  ctx.ellipse(0, 26, 96, 21, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.scale(1.42, 1.42);
  drawTurkey(ctx, {
    x: 0, y: 0, vx: 0, vy: 0, facing: 0, dashDirX: 1, dashDirY: 0,
    mercyTimer: 0, invulnTimer: 0, hurtFlash: 0, hidden: false,
    sprinting: false, dashing: false, bobPhase: state.time * 4, flapPhase: state.time * 4,
    expression: 'hurt',
  }, state.time);
  ctx.restore();

  ctx.fillStyle = 'rgba(20,10,5,0.65)';
  ctx.strokeStyle = PALETTE.mustard;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 64, y + 328, cardW - 128, 165, 16);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 32px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(`FINAL SCORE: ${Math.round(state.score).toLocaleString('en-US')}`, VIEW_WIDTH * 0.5, y + 372);
  ctx.font = '800 21px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText(`BEST SCORE: ${state.save.bestScore.toLocaleString('en-US')}   |   REACHED: ${meta.title}`, VIEW_WIDTH * 0.5, y + 420);
  ctx.font = '700 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(
    `Corn: ${state.stats.corn}  •  Pumpkins: ${state.stats.pumpkins}  •  Narrow Escapes: ${state.stats.narrowEscapes}`,
    VIEW_WIDTH * 0.5, y + 462
  );

  drawRestartButton(ctx, 'PRESS R OR CLICK TO RUN AGAIN');
  ctx.restore();
}

export function drawRestartButton(ctx, label) {
  const grad = ctx.createLinearGradient(0, RESTART_BTN.y, 0, RESTART_BTN.y + RESTART_BTN.h);
  grad.addColorStop(0, PALETTE.tealBright);
  grad.addColorStop(1, PALETTE.teal);
  ctx.fillStyle = grad;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(RESTART_BTN.x, RESTART_BTN.y, RESTART_BTN.w, RESTART_BTN.h, 18);
  ctx.fill();
  ctx.stroke();

  ctx.font = '900 25px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(label, RESTART_BTN.x + RESTART_BTN.w * 0.5, RESTART_BTN.y + RESTART_BTN.h * 0.5 + 1);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(label, RESTART_BTN.x + RESTART_BTN.w * 0.5, RESTART_BTN.y + RESTART_BTN.h * 0.5 + 1);
}

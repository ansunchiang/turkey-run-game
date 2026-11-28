// Stage intro banner overlay announcing each level's name, objective, and par time.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';

export function drawStageIntro(ctx, state) {
  const meta = STAGES[state.stageIndex];
  ctx.save();

  ctx.fillStyle = 'rgba(24, 12, 6, 0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const cardW = 760;
  const cardH = 220;
  const x = (VIEW_WIDTH - cardW) * 0.5;
  const y = (VIEW_HEIGHT - cardH) * 0.5;

  ctx.fillStyle = '#331c10';
  ctx.strokeStyle = PALETTE.mustard;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, cardW, cardH, 22);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 18px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.tealBright;
  ctx.fillText(`GET READY — STAGE ${state.stageIndex + 1} OF ${STAGES.length}`, VIEW_WIDTH * 0.5, y + 42);

  ctx.font = '900 44px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(meta.title.toUpperCase(), VIEW_WIDTH * 0.5, y + 96);
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText(meta.title.toUpperCase(), VIEW_WIDTH * 0.5, y + 96);

  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(meta.subtitle, VIEW_WIDTH * 0.5, y + 148);

  ctx.font = '800 16px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(
    `Par Time: ${meta.parTime}s   |   Press Space or Enter to dash right in!`,
    VIEW_WIDTH * 0.5,
    y + 188
  );

  ctx.restore();
}

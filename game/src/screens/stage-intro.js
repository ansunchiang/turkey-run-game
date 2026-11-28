// Stage intro banner overlay announcing each level's name, objective, and par time.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { rrect, textOut } from '../render/shapes.js';

// Draws the pre-stage intro card over the live stage preview.
export function drawStageIntro(ctx, state) {
  const meta = STAGES[state.stageIndex];
  ctx.save();
  ctx.fillStyle = 'rgba(24,12,6,0.55)'; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const x = (VIEW_WIDTH - 760) * 0.5; const y = (VIEW_HEIGHT - 220) * 0.5;
  rrect(ctx, x, y, 760, 220, 22, '#331c10', PALETTE.mustard, 5);
  textOut(ctx, `GET READY — STAGE ${state.stageIndex + 1} OF ${STAGES.length}`, VIEW_WIDTH * 0.5, y + 42, 18, PALETTE.tealBright, 0);
  textOut(ctx, meta.title.toUpperCase(), VIEW_WIDTH * 0.5, y + 96, 44, PALETTE.flameGold, 6);
  textOut(ctx, meta.subtitle, VIEW_WIDTH * 0.5, y + 148, 20, PALETTE.cream, 0);
  textOut(ctx, `Par Time: ${meta.parTime}s   |   Press Space or Enter to dash right in!`, VIEW_WIDTH * 0.5, y + 188, 16, PALETTE.parchment, 0);
  ctx.restore();
}

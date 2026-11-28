// Pause overlay with quick resume, restart, and audio mute controls.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { rrect, textOut } from '../render/shapes.js';

// Draws the pause dialog over the frozen gameplay scene.
export function drawPauseScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20,10,5,0.7)'; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  const x = (VIEW_WIDTH - 500) * 0.5; const y = (VIEW_HEIGHT - 310) * 0.5;
  rrect(ctx, x, y, 500, 310, 20, '#331c10', PALETTE.mustard, 5);
  textOut(ctx, 'PAUSED', VIEW_WIDTH * 0.5, y + 66, 48, PALETTE.flameGold, 6);
  textOut(ctx, 'Press P or Esc to Resume', VIEW_WIDTH * 0.5, y + 142, 21, PALETTE.cream, 0);
  textOut(ctx, 'Press R to Restart Run', VIEW_WIDTH * 0.5, y + 184, 21, PALETTE.cream, 0);
  textOut(ctx, `Press M to ${state.save.muted ? 'Unmute' : 'Mute'} Sound`, VIEW_WIDTH * 0.5, y + 226, 21, PALETTE.cream, 0);
  textOut(ctx, 'Tip: Stand still in cover to hide — watch out for the Barn Hound!', VIEW_WIDTH * 0.5, y + 272, 15, PALETTE.parchment, 0);
  ctx.restore();
}

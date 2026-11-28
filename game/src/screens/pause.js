// Pause overlay with quick resume, restart, and audio mute controls.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';

export function drawPauseScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(20, 10, 5, 0.7)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const cardW = 500;
  const cardH = 310;
  const x = (VIEW_WIDTH - cardW) * 0.5;
  const y = (VIEW_HEIGHT - cardH) * 0.5;

  ctx.fillStyle = '#331c10';
  ctx.strokeStyle = PALETTE.mustard;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(x, y, cardW, cardH, 20);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.font = '900 48px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 6;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText('PAUSED', VIEW_WIDTH * 0.5, y + 66);
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText('PAUSED', VIEW_WIDTH * 0.5, y + 66);

  ctx.font = '800 21px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText('Press P or Esc to Resume', VIEW_WIDTH * 0.5, y + 142);
  ctx.fillText('Press R to Restart Run', VIEW_WIDTH * 0.5, y + 184);
  ctx.fillText(
    `Press M to ${state.save.muted ? 'Unmute' : 'Mute'} Sound`,
    VIEW_WIDTH * 0.5,
    y + 226
  );

  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText('Tip: Stand still in bushes, hay, or barrels to stay hidden!', VIEW_WIDTH * 0.5, y + 272);

  ctx.restore();
}

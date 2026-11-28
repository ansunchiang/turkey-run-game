// Celebratory Escaped end screen with golden medal, stage star ratings, stats, and restart button.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawTurkey } from '../render/draw-turkey.js';
import { circ, drawStar, ellip, rrect, textOut } from '../render/shapes.js';
import { drawRestartButton } from './end-caught.js';

// Renders the victory screen when Gobbler escapes all three stages.
export function drawEscapedScreen(ctx, state) {
  const medal = state.medal || { name: 'AUTUMN SURVIVOR', tier: 'bronze' };
  const t = state.time;
  ctx.save();

  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  bg.addColorStop(0, '#184b4d'); bg.addColorStop(0.55, '#2b6e5e'); bg.addColorStop(1, '#5a3216');
  ctx.fillStyle = bg; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const confetti = [PALETTE.flameGold, PALETTE.burntOrange, PALETTE.tealBright, PALETTE.cream];
  for (let i = 0; i < 24; i++) {
    const cx = ((i * 157 + t * 28) % (VIEW_WIDTH + 60)) - 30;
    const cy = ((i * 89 + t * (40 + (i % 3) * 18)) % (VIEW_HEIGHT + 40)) - 20;
    ellip(ctx, cx, cy, 10, 5, t * 2 + i, confetti[i % 4], null);
  }

  const x = (VIEW_WIDTH - 880) * 0.5; const y = 64;
  rrect(ctx, x, y, 880, 560, 26, 'rgba(36,20,11,0.92)', PALETTE.flameGold, 6);
  textOut(ctx, 'GOBBLER ESCAPED!', VIEW_WIDTH * 0.5, y + 66, 58, PALETTE.flameGold, 9);
  textOut(ctx, 'Safe from the Thanksgiving table — freedom tastes delicious!', VIEW_WIDTH * 0.5, y + 112, 22, PALETTE.tealBright, 0);

  // Joyful turkey portrait & medal ribbon.
  ctx.save();
  ctx.translate(x + 210, y + 260);
  circ(ctx, 0, 0, 96, 'rgba(255,211,78,0.16)', null);
  ctx.scale(1.65, 1.65);
  drawTurkey(ctx, {
    x: 0, y: 8, vx: 140, vy: 0, facing: 0, dashDirX: 1, dashDirY: 0, mercyTimer: 0, invulnTimer: 0,
    hurtFlash: 0, hidden: false, sprinting: false, dashing: false, bobPhase: t * 10, flapPhase: t * 12, expression: 'calm',
  }, t);
  ctx.restore();

  const medalCol = medal.tier === 'gold' ? PALETTE.flameGold : medal.tier === 'silver' ? PALETTE.steel : '#d68948';
  rrect(ctx, x + 52, y + 365, 316, 54, 14, medalCol, PALETTE.ink, 4);
  drawStar(ctx, x + 78, y + 392, 12, true);
  textOut(ctx, `MEDAL: ${medal.name}`, x + 224, y + 393, 19, PALETTE.ink, 0);

  // Stage stars & score breakdown card.
  rrect(ctx, x + 390, y + 150, 440, 355, 18, 'rgba(255,244,223,0.08)', PALETTE.mustard, 3);
  const names = ['Stage 1: Farmyard', 'Stage 2: Barn', 'Stage 3: Kitchen'];
  for (let s = 0; s < 3; s++) {
    const sy = y + 195 + s * 52;
    textOut(ctx, names[s], x + 416, sy, 19, PALETTE.cream, 0, 'left');
    for (let k = 0; k < 3; k++) drawStar(ctx, x + 700 + k * 42, sy, 16, k < (state.stageStars[s] || 0));
  }

  textOut(ctx, `SCORE: ${Math.round(state.score).toLocaleString('en-US')}`, x + 610, y + 368, 34, PALETTE.flameGold, 0);
  textOut(ctx, `BEST SCORE: ${state.save.bestScore.toLocaleString('en-US')}`, x + 610, y + 412, 20, PALETTE.tealBright, 0);
  textOut(ctx, `Corn: ${state.stats.corn}  •  Pumpkins: ${state.stats.pumpkins}  •  Narrow Escapes: ${state.stats.narrowEscapes}`, x + 610, y + 452, 17, PALETTE.parchment, 0);
  textOut(ctx, `Time: ${state.stats.totalTime.toFixed(1)}s  •  Total Escapes: ${state.save.escapes}`, x + 610, y + 480, 17, PALETTE.parchment, 0);

  drawRestartButton(ctx, 'PRESS R OR CLICK TO RUN AGAIN');
  ctx.restore();
}

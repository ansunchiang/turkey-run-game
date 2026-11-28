// Celebratory Escaped end screen with golden medal, stage star ratings, stats, and restart button.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawTurkey } from '../render/draw-turkey.js';
import { drawRestartButton } from './end-caught.js';

function drawStar(ctx, cx, cy, r, filled) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const rad = i % 2 === 0 ? r : r * 0.46;
    const angle = -Math.PI * 0.5 + (i * Math.PI) / 5;
    const px = Math.cos(angle) * rad;
    const py = Math.sin(angle) * rad;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = filled ? PALETTE.flameGold : '#543c2c';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.4;
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

export function drawEscapedScreen(ctx, state) {
  const medal = state.medal || { name: 'AUTUMN SURVIVOR', tier: 'bronze' };
  const t = state.time;

  ctx.save();

  // Golden autumn freedom backdrop.
  const bg = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  bg.addColorStop(0, '#184b4d');
  bg.addColorStop(0.55, '#2b6e5e');
  bg.addColorStop(1, '#5a3216');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Celebratory confetti feathers.
  const confetti = [PALETTE.flameGold, PALETTE.burntOrange, PALETTE.tealBright, PALETTE.cream];
  for (let i = 0; i < 26; i++) {
    const cx = ((i * 157 + t * 28) % (VIEW_WIDTH + 60)) - 30;
    const cy = ((i * 89 + t * (40 + (i % 3) * 18)) % (VIEW_HEIGHT + 40)) - 20;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(t * 2 + i);
    ctx.fillStyle = confetti[i % confetti.length];
    ctx.beginPath();
    ctx.ellipse(0, 0, 10, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  const cardW = 880;
  const cardH = 560;
  const x = (VIEW_WIDTH - cardW) * 0.5;
  const y = 64;

  ctx.fillStyle = 'rgba(36, 20, 11, 0.92)';
  ctx.strokeStyle = PALETTE.flameGold;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.roundRect(x, y, cardW, cardH, 26);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Victory banner
  ctx.font = '900 58px "Trebuchet MS", sans-serif';
  ctx.lineWidth = 9;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText('GOBBLER ESCAPED!', VIEW_WIDTH * 0.5, y + 66);
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText('GOBBLER ESCAPED!', VIEW_WIDTH * 0.5, y + 66);

  ctx.font = '800 22px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.tealBright;
  ctx.fillText('Safe from the Thanksgiving table — freedom tastes delicious!', VIEW_WIDTH * 0.5, y + 112);

  // Left showcase: joyful turkey + medal badge.
  ctx.save();
  ctx.translate(x + 210, y + 260);
  ctx.fillStyle = 'rgba(255, 211, 78, 0.16)';
  ctx.beginPath();
  ctx.arc(0, 0, 96, 0, Math.PI * 2);
  ctx.fill();
  ctx.scale(1.8, 1.8);
  drawTurkey(
    ctx,
    {
      x: 0,
      y: 8,
      vx: 140,
      vy: 0,
      facing: 0,
      dashDirX: 1,
      dashDirY: 0,
      mercyTimer: 0,
      invulnTimer: 0,
      hurtFlash: 0,
      hidden: false,
      sprinting: false,
      dashing: false,
      bobPhase: t * 10,
      flapPhase: t * 12,
      expression: 'calm',
    },
    t
  );
  ctx.restore();

  // Medal ribbon with golden crest star.
  const medalColor =
    medal.tier === 'gold' ? PALETTE.flameGold : medal.tier === 'silver' ? PALETTE.steel : '#d68948';
  ctx.fillStyle = medalColor;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(x + 52, y + 365, 316, 54, 14);
  ctx.fill();
  ctx.stroke();
  drawStar(ctx, x + 78, y + 392, 12, true);
  ctx.font = '900 19px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.ink;
  ctx.fillText(`MEDAL: ${medal.name}`, x + 224, y + 393);

  // Right showcase: stage stars and score breakdown.
  ctx.fillStyle = 'rgba(255, 244, 223, 0.08)';
  ctx.strokeStyle = PALETTE.mustard;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x + 390, y + 150, 440, 355, 18);
  ctx.fill();
  ctx.stroke();

  const stageNames = ['Stage 1: Farmyard', 'Stage 2: Barn', 'Stage 3: Kitchen'];
  ctx.font = '800 19px "Trebuchet MS", sans-serif';
  for (let s = 0; s < 3; s++) {
    const sy = y + 195 + s * 52;
    ctx.textAlign = 'left';
    ctx.fillStyle = PALETTE.cream;
    ctx.fillText(stageNames[s], x + 416, sy);
    const earned = state.stageStars[s] || 0;
    for (let k = 0; k < 3; k++) {
      drawStar(ctx, x + 700 + k * 42, sy, 16, k < earned);
    }
  }

  ctx.textAlign = 'center';
  ctx.font = '900 34px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText(`SCORE: ${Math.round(state.score).toLocaleString('en-US')}`, x + 610, y + 368);

  ctx.font = '800 20px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.tealBright;
  ctx.fillText(`BEST SCORE: ${state.save.bestScore.toLocaleString('en-US')}`, x + 610, y + 412);

  ctx.font = '700 17px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(
    `Corn: ${state.stats.corn}  •  Pumpkins: ${state.stats.pumpkins}  •  Narrow Escapes: ${state.stats.narrowEscapes}`,
    x + 610,
    y + 452
  );
  ctx.fillText(
    `Time: ${state.stats.totalTime.toFixed(1)}s  •  Total Escapes: ${state.save.escapes}`,
    x + 610,
    y + 480
  );

  // Restart CTA button.
  drawRestartButton(ctx, 'PRESS R OR CLICK TO RUN AGAIN');

  ctx.restore();
}

// High-contrast HUD overlay: drumstick lives, score, distance/progress bar, stamina, dash, lures, vignette.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { getExitProgress } from '../core/state.js';

function drawDrumstickIcon(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-0.55);
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2.2;
  ctx.fillStyle = filled ? PALETTE.cream : '#77685c';
  ctx.beginPath();
  ctx.roundRect(-17, -3.5, 16, 7, 3);
  ctx.fill();
  ctx.stroke();
  for (const by of [-3.5, 3.5]) {
    ctx.beginPath();
    ctx.arc(-17, by, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.fillStyle = filled ? '#cf6a26' : '#52443a';
  ctx.beginPath();
  ctx.ellipse(5, 0, 13, 9.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  if (filled) {
    ctx.fillStyle = 'rgba(255,226,165,0.55)';
    ctx.beginPath();
    ctx.ellipse(7, -3.5, 6, 3, -0.2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawHud(ctx, state) {
  const { turkey, stage, save } = state;
  const meta = STAGES[state.stageIndex];
  const progress = getExitProgress(state);

  // Pulsing red danger vignette as farmer closes in.
  if (state.dangerLevel > 0.06) {
    const pulse = 0.72 + 0.28 * Math.sin(state.time * 11);
    const alpha = Math.min(0.55, state.dangerLevel * 0.52 * pulse);
    const grad = ctx.createRadialGradient(
      VIEW_WIDTH * 0.5, VIEW_HEIGHT * 0.5, VIEW_HEIGHT * 0.34,
      VIEW_WIDTH * 0.5, VIEW_HEIGHT * 0.5, VIEW_WIDTH * 0.64
    );
    grad.addColorStop(0, 'rgba(210,20,20,0)');
    grad.addColorStop(1, `rgba(210,24,24,${alpha})`);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  ctx.save();
  ctx.textBaseline = 'middle';

  // Top-left card: Drumstick Lives + Score + Lures.
  drawPill(ctx, 18, 16, 336, 76, 'rgba(36,20,11,0.9)', PALETTE.mustard);
  for (let i = 0; i < turkey.maxLives; i++) {
    drawDrumstickIcon(ctx, 56 + i * 44, 43, i < turkey.lives);
  }
  ctx.font = '900 22px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.flameGold;
  ctx.fillText(`SCORE ${Math.round(state.score).toLocaleString('en-US')}`, 340, 39);
  ctx.font = '800 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(`LURES [CLICK/E]: ${turkey.lures}`, 34, 73);
  ctx.textAlign = 'right';
  ctx.fillStyle = '#d4c1a5';
  ctx.fillText(`BEST ${Math.max(save.bestScore, Math.round(state.score)).toLocaleString('en-US')}`, 340, 73);

  // Top-center card: Stage Banner + Exit Distance Progress Bar.
  drawPill(ctx, 386, 16, 508, 76, 'rgba(36,20,11,0.9)', PALETTE.burntOrange);
  ctx.font = '900 21px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(meta.title.toUpperCase(), 640, 38);

  const barX = 416;
  const barY = 58;
  const barW = 342;
  ctx.fillStyle = '#472c1a';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, 18, 9);
  ctx.fill();
  ctx.stroke();

  const progGrad = ctx.createLinearGradient(barX, 0, barX + barW, 0);
  progGrad.addColorStop(0, PALETTE.burntOrange);
  progGrad.addColorStop(1, PALETTE.tealBright);
  ctx.fillStyle = progGrad;
  ctx.beginPath();
  ctx.roundRect(barX + 2, barY + 2, Math.max(14, barW * progress.ratio) - 4, 14, 7);
  ctx.fill();

  ctx.font = '900 14px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = PALETTE.tealBright;
  ctx.fillText(`${stage.exit.label} ${progress.distanceMeters}m`, barX + barW + 10, barY + 9);

  // Top-right card: Stamina + Flap Dash + Sound/Pause.
  drawPill(ctx, 926, 16, 336, 76, 'rgba(36,20,11,0.9)', PALETTE.tealBright);
  ctx.font = '900 13px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = turkey.stamina.exhausted ? PALETTE.crimson : PALETTE.cream;
  ctx.fillText(turkey.stamina.exhausted ? 'WINDED! (SHIFT)' : 'STAMINA [SHIFT]', 942, 33);

  const stamRatio = turkey.stamina.current / turkey.stamina.max;
  ctx.fillStyle = '#3c2517';
  ctx.beginPath();
  ctx.roundRect(942, 43, 194, 16, 8);
  ctx.fill();
  ctx.fillStyle = turkey.stamina.exhausted
    ? PALETTE.crimson
    : stamRatio < 0.3
    ? PALETTE.flameOrange
    : PALETTE.tealBright;
  ctx.beginPath();
  ctx.roundRect(944, 45, Math.max(8, 190 * stamRatio), 12, 6);
  ctx.fill();

  const dashReady = turkey.stamina.dashCooldown <= 0;
  const dashFill = dashReady ? 1 : 1 - turkey.stamina.dashCooldown / 1.5;
  ctx.fillStyle = '#3c2517';
  ctx.beginPath();
  ctx.roundRect(942, 65, 194, 18, 8);
  ctx.fill();
  ctx.fillStyle = dashReady ? PALETTE.flameGold : '#c98830';
  ctx.beginPath();
  ctx.roundRect(944, 67, Math.max(8, 190 * dashFill), 14, 6);
  ctx.fill();

  // High-contrast outlined dash label readable at every recharge state.
  ctx.font = '900 12px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  const dashText = dashReady ? 'FLAP DASH READY [SPACE]' : 'DASH RECHARGING...';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = PALETTE.ink;
  ctx.strokeText(dashText, 1039, 75);
  ctx.fillStyle = PALETTE.cream;
  ctx.fillText(dashText, 1039, 75);

  ctx.textAlign = 'right';
  ctx.font = '800 13px "Trebuchet MS", sans-serif';
  ctx.fillStyle = PALETTE.parchment;
  ctx.fillText(save.muted ? '[M] MUTED' : '[M] SOUND', 1248, 42);
  ctx.fillStyle = '#d4c1a5';
  ctx.fillText('[P] PAUSE', 1248, 66);

  // Off-screen exit directional arrow.
  const ex = stage.exit.x + stage.exit.w * 0.5 - state.camera.x + VIEW_WIDTH * 0.5;
  const ey = stage.exit.y + stage.exit.h * 0.5 - state.camera.y + VIEW_HEIGHT * 0.5;
  if (ex < 40 || ex > VIEW_WIDTH - 40 || ey < 110 || ey > VIEW_HEIGHT - 40) {
    const angle = Math.atan2(ey - VIEW_HEIGHT * 0.5, ex - VIEW_WIDTH * 0.5);
    const ix = Math.max(70, Math.min(VIEW_WIDTH - 70, VIEW_WIDTH * 0.5 + Math.cos(angle) * 540));
    const iy = Math.max(125, Math.min(VIEW_HEIGHT - 55, VIEW_HEIGHT * 0.5 + Math.sin(angle) * 320));
    ctx.save();
    ctx.translate(ix, iy);
    ctx.fillStyle = PALETTE.teal;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.rotate(angle);
    ctx.fillStyle = PALETTE.flameGold;
    ctx.beginPath();
    ctx.moveTo(12, 0);
    ctx.lineTo(-7, -9);
    ctx.lineTo(-4, 0);
    ctx.lineTo(-7, 9);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  // Contextual status pill at bottom-center when hiding or in spawn mercy.
  if (turkey.hidden || turkey.mercyTimer > 0) {
    const label = turkey.hidden ? 'HIDDEN IN COVER — STAY STILL' : 'SAFE START — PLAN YOUR ESCAPE!';
    const border = turkey.hidden ? PALETTE.tealBright : PALETTE.flameGold;
    drawPill(ctx, 450, VIEW_HEIGHT - 54, 380, 36, 'rgba(36,20,11,0.88)', border);
    ctx.font = '900 15px "Trebuchet MS", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = border;
    ctx.fillText(label, 640, VIEW_HEIGHT - 36);
  }
  ctx.restore();
}

export function drawPill(ctx, x, y, w, h, fill, border) {
  ctx.save();
  ctx.fillStyle = fill;
  ctx.strokeStyle = border;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 14);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

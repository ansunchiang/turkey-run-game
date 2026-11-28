// High-contrast HUD overlay: drumstick lives, score, distance/progress bar, stamina, dash, lures, vignette.

import { PALETTE, STAGES, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { getExitProgress } from '../core/state.js';
import { circ, ellip, rrect, textOut } from './shapes.js';

function drawDrumstick(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(-0.55);
  rrect(ctx, -17, -3.5, 16, 7, 3, filled ? PALETTE.cream : '#77685c', PALETTE.ink, 2.2);
  circ(ctx, -17, -3.5, 4, filled ? PALETTE.cream : '#77685c', PALETTE.ink, 2.2);
  circ(ctx, -17, 3.5, 4, filled ? PALETTE.cream : '#77685c', PALETTE.ink, 2.2);
  ellip(ctx, 5, 0, 13, 9.5, 0, filled ? '#cf6a26' : '#52443a', PALETTE.ink, 2.2);
  if (filled) ellip(ctx, 7, -3.5, 6, 3, -0.2, 'rgba(255,226,165,0.55)', null);
  ctx.restore();
}

// Draws the live gameplay HUD and danger proximity vignette.
export function drawHud(ctx, state) {
  const { turkey, stage, save } = state;
  const meta = STAGES[state.stageIndex];
  const prog = getExitProgress(state);

  if (state.dangerLevel > 0.06) {
    const a = Math.min(0.55, state.dangerLevel * 0.52 * (0.72 + 0.28 * Math.sin(state.time * 11)));
    const g = ctx.createRadialGradient(VIEW_WIDTH * 0.5, VIEW_HEIGHT * 0.5, VIEW_HEIGHT * 0.34, VIEW_WIDTH * 0.5, VIEW_HEIGHT * 0.5, VIEW_WIDTH * 0.64);
    g.addColorStop(0, 'rgba(210,20,20,0)'); g.addColorStop(1, `rgba(210,24,24,${a})`);
    ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  }

  ctx.save();
  // Top-left: Drumstick Lives, Score, Best, Lures.
  rrect(ctx, 18, 16, 336, 76, 14, 'rgba(36,20,11,0.9)', PALETTE.mustard, 3);
  for (let i = 0; i < turkey.maxLives; i++) drawDrumstick(ctx, 56 + i * 44, 43, i < turkey.lives);
  textOut(ctx, `SCORE ${Math.round(state.score).toLocaleString('en-US')}`, 340, 39, 22, PALETTE.flameGold, 0, 'right');
  textOut(ctx, `LURES [CLICK/E]: ${turkey.lures}`, 34, 73, 14, PALETTE.parchment, 0, 'left');
  textOut(ctx, `BEST ${Math.max(save.bestScore, Math.round(state.score)).toLocaleString('en-US')}`, 340, 73, 14, '#d4c1a5', 0, 'right');

  // Top-center: Stage Banner + Exit Progress Bar.
  rrect(ctx, 386, 16, 508, 76, 14, 'rgba(36,20,11,0.9)', PALETTE.burntOrange, 3);
  textOut(ctx, meta.title.toUpperCase(), 640, 38, 21, PALETTE.cream, 0, 'center');
  rrect(ctx, 416, 58, 342, 18, 9, '#472c1a', PALETTE.ink, 2);
  const pg = ctx.createLinearGradient(416, 0, 758, 0);
  pg.addColorStop(0, PALETTE.burntOrange); pg.addColorStop(1, PALETTE.tealBright);
  rrect(ctx, 418, 60, Math.max(14, 342 * prog.ratio) - 4, 14, 7, pg, null);
  textOut(ctx, `${stage.exit.label} ${prog.distanceMeters}m`, 768, 67, 14, PALETTE.tealBright, 0, 'left');

  // Top-right: Stamina, Flap Dash, Mute & Pause.
  rrect(ctx, 926, 16, 336, 76, 14, 'rgba(36,20,11,0.9)', PALETTE.tealBright, 3);
  textOut(ctx, turkey.stamina.exhausted ? 'WINDED! (SHIFT)' : 'STAMINA [SHIFT]', 942, 33, 13, turkey.stamina.exhausted ? PALETTE.crimson : PALETTE.cream, 0, 'left');
  const sr = turkey.stamina.current / turkey.stamina.max;
  rrect(ctx, 942, 43, 194, 16, 8, '#3c2517', null);
  rrect(ctx, 944, 45, Math.max(8, 190 * sr), 12, 6, turkey.stamina.exhausted ? PALETTE.crimson : sr < 0.3 ? PALETTE.flameOrange : PALETTE.tealBright, null);

  const ready = turkey.stamina.dashCooldown <= 0;
  const df = ready ? 1 : 1 - turkey.stamina.dashCooldown / 1.5;
  rrect(ctx, 942, 65, 194, 18, 8, '#3c2517', null);
  rrect(ctx, 944, 67, Math.max(8, 190 * df), 14, 6, ready ? PALETTE.flameGold : '#c98830', null);
  textOut(ctx, ready ? 'FLAP DASH READY [SPACE]' : 'DASH RECHARGING...', 1039, 75, 12, PALETTE.cream, 3.5);
  textOut(ctx, save.muted ? '[M] MUTED' : '[M] SOUND', 1248, 42, 13, PALETTE.parchment, 0, 'right');
  textOut(ctx, '[P] PAUSE', 1248, 66, 13, '#d4c1a5', 0, 'right');

  // Off-screen exit directional beacon.
  const ex = stage.exit.x + stage.exit.w * 0.5 - state.camera.x + VIEW_WIDTH * 0.5;
  const ey = stage.exit.y + stage.exit.h * 0.5 - state.camera.y + VIEW_HEIGHT * 0.5;
  if (ex < 40 || ex > VIEW_WIDTH - 40 || ey < 110 || ey > VIEW_HEIGHT - 40) {
    const ang = Math.atan2(ey - VIEW_HEIGHT * 0.5, ex - VIEW_WIDTH * 0.5);
    const ix = Math.max(70, Math.min(VIEW_WIDTH - 70, VIEW_WIDTH * 0.5 + Math.cos(ang) * 540));
    const iy = Math.max(125, Math.min(VIEW_HEIGHT - 55, VIEW_HEIGHT * 0.5 + Math.sin(ang) * 320));
    ctx.save(); ctx.translate(ix, iy);
    circ(ctx, 0, 0, 22, PALETTE.teal, PALETTE.ink, 3);
    ctx.rotate(ang); ctx.fillStyle = PALETTE.flameGold;
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-7, -9); ctx.lineTo(-4, 0); ctx.lineTo(-7, 9); ctx.closePath(); ctx.fill();
    ctx.restore();
  }

  // Contextual bottom status pill.
  if (turkey.hidden || turkey.mercyTimer > 0) {
    const label = turkey.hidden ? 'HIDDEN IN COVER — STAY STILL' : 'SAFE START — PLAN YOUR ESCAPE!';
    const border = turkey.hidden ? PALETTE.tealBright : PALETTE.flameGold;
    rrect(ctx, 450, VIEW_HEIGHT - 54, 380, 36, 14, 'rgba(36,20,11,0.88)', border, 3);
    textOut(ctx, label, 640, VIEW_HEIGHT - 36, 15, border, 0);
  }
  ctx.restore();
}

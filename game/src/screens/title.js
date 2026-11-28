// Illustrated title screen with autumn landscape, animated chase vignette, logo, controls card, and CTA.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { drawTurkey } from '../render/draw-turkey.js';
import { drawFarmer } from '../render/draw-farmer.js';
import { drawCarvingKnife } from '../render/draw-hazards.js';
import { ellip, rrect, textOut } from '../render/shapes.js';

export const TITLE_START_BTN = { x: 370, y: 650, w: 540, h: 76 };

// Renders the animated Thanksgiving title screen and controls reference card.
export function drawTitleScreen(ctx, state) {
  const t = state.time;
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW_HEIGHT);
  sky.addColorStop(0, '#5a1e16'); sky.addColorStop(0.45, '#c94f24');
  sky.addColorStop(0.76, '#f0a63a'); sky.addColorStop(1, '#7c451d');
  ctx.fillStyle = sky; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  const sun = ctx.createRadialGradient(540, 390, 20, 540, 390, 310);
  sun.addColorStop(0, 'rgba(255,244,194,0.85)'); sun.addColorStop(0.55, 'rgba(255,184,70,0.35)'); sun.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = sun; ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);

  // Rolling hills & distant barn silhouette.
  ctx.fillStyle = '#6c3419';
  ctx.beginPath(); ctx.moveTo(0, 510);
  ctx.quadraticCurveTo(320, 415, 680, 485); ctx.quadraticCurveTo(1020, 545, VIEW_WIDTH, 445);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT); ctx.lineTo(0, VIEW_HEIGHT); ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#4e1d14';
  ctx.beginPath();
  ctx.moveTo(85, 488); ctx.lineTo(85, 418); ctx.lineTo(120, 382); ctx.lineTo(185, 366);
  ctx.lineTo(250, 382); ctx.lineTo(285, 418); ctx.lineTo(285, 488); ctx.closePath(); ctx.fill();
  ctx.fillStyle = PALETTE.flameGold; ctx.fillRect(170, 412, 30, 28);

  const grass = ctx.createLinearGradient(0, 505, 0, VIEW_HEIGHT);
  grass.addColorStop(0, '#859134'); grass.addColorStop(1, '#4b571d');
  ctx.fillStyle = grass;
  ctx.beginPath(); ctx.moveTo(0, 540); ctx.quadraticCurveTo(640, 490, VIEW_WIDTH, 540);
  ctx.lineTo(VIEW_WIDTH, VIEW_HEIGHT); ctx.lineTo(0, VIEW_HEIGHT); ctx.closePath(); ctx.fill();

  const leaves = [PALETTE.burntOrange, PALETTE.flameGold, PALETTE.barnRed];
  for (let i = 0; i < 16; i++) {
    const lx = ((i * 173 + t * (45 + (i % 4) * 14)) % (VIEW_WIDTH + 80)) - 40;
    const ly = ((i * 97 + t * (32 + (i % 3) * 12)) % (VIEW_HEIGHT + 40)) - 20;
    ellip(ctx, lx, ly, 10, 5.5, t * 1.4 + i, leaves[i % 3], PALETTE.ink, 1.5);
  }

  // Animated foreground chase vignette.
  ctx.save(); ctx.scale(1.38, 1.38);
  drawFarmer(ctx, { x: (225 + Math.sin(t * 2.2) * 14) / 1.38, y: 495 / 1.38, facing: 0.05, state: 'chase', walkPhase: t * 10, angryLevel: 1, windupTimer: 0, bubble: '!' }, t);
  ctx.restore();

  const kx = 395 + Math.sin(t * 4) * 16; const ky = 456 + Math.cos(t * 4) * 7;
  ctx.save(); ctx.scale(1.25, 1.25);
  drawCarvingKnife(ctx, {
    kind: 'thrown', x: kx / 1.25, y: ky / 1.25, angle: 0.18 + Math.sin(t * 5) * 0.2,
    trail: [{ x: (kx - 46) / 1.25, y: (ky + 4) / 1.25 }, { x: (kx - 22) / 1.25, y: (ky + 2) / 1.25 }, { x: kx / 1.25, y: ky / 1.25 }],
  });
  ctx.restore();

  ctx.save(); ctx.scale(1.48, 1.48);
  drawTurkey(ctx, {
    x: (555 + Math.sin(t * 3) * 12) / 1.48, y: 495 / 1.48, vx: 260, vy: 0, facing: 0,
    dashDirX: 1, dashDirY: 0, mercyTimer: 0, invulnTimer: 0, hurtFlash: 0, hidden: false,
    sprinting: true, dashing: false, bobPhase: t * 14, flapPhase: t * 18, expression: 'scared',
  }, t);
  ctx.restore();

  // Logo banner.
  rrect(ctx, 440, 44, 400, 40, 12, PALETTE.barnRed, PALETTE.ink, 4);
  textOut(ctx, 'THANKSGIVING STEALTH-ACTION ESCAPE', 640, 65, 18, PALETTE.cream, 0);
  const titleGrad = ctx.createLinearGradient(0, 100, 0, 260);
  titleGrad.addColorStop(0, '#fff7cc'); titleGrad.addColorStop(0.45, PALETTE.flameGold); titleGrad.addColorStop(1, PALETTE.burntOrange);
  textOut(ctx, "GOBBLER'S", 640, 148, 76, titleGrad, 14);
  textOut(ctx, 'GREAT ESCAPE', 640, 226, 76, titleGrad, 14);

  // Controls card.
  rrect(ctx, 745, 305, 490, 290, 18, 'rgba(36,20,11,0.9)', PALETTE.mustard, 4);
  textOut(ctx, 'HOW TO ESCAPE THE TABLE', 775, 344, 24, PALETTE.flameGold, 0, 'left');
  const lines = [
    ['WASD / ARROWS', 'Move (or hold Mouse button)'],
    ['SHIFT', 'Sprint (uses stamina, makes noise)'],
    ['SPACE', 'Flap Dash (hop fences & puddles!)'],
    ['CLICK or E', 'Toss Corn Lure to distract Farmer'],
    ['STAND IN COVER', 'Hide in bushes, hay & barrels'],
    ['3 STAGES', 'Farmyard -> Barn -> Kitchen'],
  ];
  for (let i = 0; i < lines.length; i++) {
    textOut(ctx, lines[i][0], 775, 385 + i * 33, 17, PALETTE.tealBright, 0, 'left');
    textOut(ctx, lines[i][1], 946, 385 + i * 33, 17, PALETTE.cream, 0, 'left');
  }

  // Best score card.
  rrect(ctx, 40, 658, 296, 62, 14, 'rgba(36,20,11,0.88)', PALETTE.burntOrange, 3);
  textOut(ctx, `BEST SCORE: ${state.save.bestScore.toLocaleString('en-US')}`, 188, 682, 20, PALETTE.flameGold, 0);
  textOut(ctx, `ESCAPES: ${state.save.escapes}  |  [M] ${state.save.muted ? 'MUTED' : 'SOUND'}`, 188, 706, 14, PALETTE.parchment, 0);

  // Pulsing Start CTA button.
  const pulse = 1 + Math.sin(t * 5) * 0.022;
  ctx.save();
  ctx.translate(TITLE_START_BTN.x + TITLE_START_BTN.w * 0.5, TITLE_START_BTN.y + TITLE_START_BTN.h * 0.5);
  ctx.scale(pulse, pulse);
  const bg = ctx.createLinearGradient(0, -38, 0, 38);
  bg.addColorStop(0, PALETTE.tealBright); bg.addColorStop(1, PALETTE.teal);
  rrect(ctx, -TITLE_START_BTN.w * 0.5, -TITLE_START_BTN.h * 0.5, TITLE_START_BTN.w, TITLE_START_BTN.h, 18, bg, PALETTE.ink, 5);
  textOut(ctx, 'PRESS ENTER OR CLICK TO START', 0, 1, 26, PALETTE.cream, 5);
  ctx.restore();
}

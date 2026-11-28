// Main canvas renderer: responsive DPR scaling, camera tracking with shake, and scene layer ordering.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { clamp } from '../util/vec.js';
import {
  drawExitZone,
  drawFarmObstacles,
  drawFarmOrBarnFloor,
  drawHidingSpots,
  drawPickups,
  drawPuddles,
} from './draw-farm.js';
import { drawKitchenFloor, drawKitchenObstacles } from './draw-kitchen.js';
import { drawBarrel, drawCarvingKnife, drawLure, drawOven } from './draw-hazards.js';
import { drawFarmer, drawFarmerVisionCone } from './draw-farmer.js';
import { drawTurkey } from './draw-turkey.js';
import { drawParticles } from './particles.js';
import { drawHud } from './hud.js';

export function fitCanvasToViewport(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const scale = Math.min(vw / VIEW_WIDTH, vh / VIEW_HEIGHT);
  const cssW = Math.max(320, Math.floor(VIEW_WIDTH * scale));
  const cssH = Math.max(200, Math.floor(VIEW_HEIGHT * scale));
  canvas.style.width = `${cssW}px`;
  canvas.style.height = `${cssH}px`;
  const targetW = Math.round(VIEW_WIDTH * dpr);
  const targetH = Math.round(VIEW_HEIGHT * dpr);
  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  return dpr;
}

export function updateCamera(state, dt) {
  if (!state.stage || !state.turkey) return;
  const halfW = VIEW_WIDTH * 0.5;
  const halfH = VIEW_HEIGHT * 0.5;
  const targetX = clamp(state.turkey.x, halfW, Math.max(halfW, state.stage.width - halfW));
  const targetY = clamp(state.turkey.y, halfH, Math.max(halfH, state.stage.height - halfH));
  const smooth = Math.min(1, dt * 8.5);
  state.camera.x += (targetX - state.camera.x) * smooth;
  state.camera.y += (targetY - state.camera.y) * smooth;
}

export function snapCamera(state, cx, cy) {
  const halfW = VIEW_WIDTH * 0.5;
  const halfH = VIEW_HEIGHT * 0.5;
  state.camera.x = clamp(cx, halfW, Math.max(halfW, state.stage.width - halfW));
  state.camera.y = clamp(cy, halfH, Math.max(halfH, state.stage.height - halfH));
}

export function renderWorldScene(ctx, state, particles) {
  const { stage, turkey, farmer, ovens, knives, barrels, lures } = state;

  let shakeX = 0;
  let shakeY = 0;
  if (state.shakeTimer > 0) {
    const mag = state.shakeIntensity * (state.shakeTimer / 0.32);
    shakeX = Math.sin(state.time * 75) * mag;
    shakeY = Math.cos(state.time * 63) * mag;
  }

  ctx.save();
  ctx.translate(
    Math.round(VIEW_WIDTH * 0.5 - state.camera.x + shakeX),
    Math.round(VIEW_HEIGHT * 0.5 - state.camera.y + shakeY)
  );

  // Floor & theme background.
  if (stage.theme === 'kitchen') {
    drawKitchenFloor(ctx, stage);
  } else {
    drawFarmOrBarnFloor(ctx, stage);
  }

  drawPuddles(ctx, stage.puddles);
  drawExitZone(ctx, stage.exit, state.time);
  drawFarmerVisionCone(ctx, farmer, state.time);

  // Obstacles & ovens.
  if (stage.theme === 'kitchen') {
    drawKitchenObstacles(ctx, stage.obstacles);
  } else {
    drawFarmObstacles(ctx, stage.obstacles);
  }
  for (let i = 0; i < ovens.length; i++) {
    drawOven(ctx, ovens[i], state.time);
  }

  drawPickups(ctx, stage.pickups, state.time);

  // Hiding spots drawn beneath turkey unless turkey is hidden inside, giving neat peek-in feel.
  if (!turkey.hidden) {
    drawHidingSpots(ctx, stage.hidingSpots);
  }

  for (let i = 0; i < lures.length; i++) {
    drawLure(ctx, lures[i]);
  }
  for (let i = 0; i < barrels.length; i++) {
    drawBarrel(ctx, barrels[i]);
  }

  // Depth-sort turkey and farmer by Y so overlaps look 3/4 natural.
  if (turkey.y <= farmer.y) {
    drawTurkey(ctx, turkey, state.time);
    drawFarmer(ctx, farmer, state.time);
  } else {
    drawFarmer(ctx, farmer, state.time);
    drawTurkey(ctx, turkey, state.time);
  }

  if (turkey.hidden) {
    drawHidingSpots(ctx, stage.hidingSpots);
  }

  // Carving knives drawn above actors so blades pop crisply!
  for (let i = 0; i < knives.length; i++) {
    drawCarvingKnife(ctx, knives[i]);
  }

  drawParticles(ctx, particles);

  ctx.restore();

  if (state.mode === 'play' || state.mode === 'pause' || state.mode === 'stage-intro') {
    drawHud(ctx, state);
  }
}

// Main canvas renderer: responsive DPR scaling, camera follow with shake, and layer ordering.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';
import { clamp } from '../util/vec.js';
import {
  drawCheckpoint,
  drawExitZone,
  drawFarmObstacles,
  drawFarmOrBarnFloor,
  drawHidingSpots,
  drawPickups,
  drawPuddles,
} from './draw-farm.js';
import { drawKitchenFloor, drawKitchenObstacles } from './draw-kitchen.js';
import { drawBarrel, drawCarvingKnife, drawLure, drawOven } from './draw-hazards.js';
import { drawFarmDog, drawFarmer, drawFarmerVisionCone } from './draw-farmer.js';
import { drawTurkey } from './draw-turkey.js';
import { drawParticles } from './particles.js';
import { drawHud } from './hud.js';

// Fits the logical 1280x800 canvas cleanly to the browser window with crisp DPR scaling.
export function fitCanvasToViewport(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
  canvas.style.width = `${Math.max(320, Math.floor(VIEW_WIDTH * scale))}px`;
  canvas.style.height = `${Math.max(200, Math.floor(VIEW_HEIGHT * scale))}px`;
  const tw = Math.round(VIEW_WIDTH * dpr);
  const th = Math.round(VIEW_HEIGHT * dpr);
  if (canvas.width !== tw || canvas.height !== th) { canvas.width = tw; canvas.height = th; }
  return dpr;
}

// Smoothly tracks Gobbler inside stage bounds.
export function updateCamera(state, dt) {
  if (!state.stage || !state.turkey) return;
  const hw = VIEW_WIDTH * 0.5; const hh = VIEW_HEIGHT * 0.5;
  const tx = clamp(state.turkey.x, hw, Math.max(hw, state.stage.width - hw));
  const ty = clamp(state.turkey.y, hh, Math.max(hh, state.stage.height - hh));
  const s = Math.min(1, dt * 8.5);
  state.camera.x += (tx - state.camera.x) * s;
  state.camera.y += (ty - state.camera.y) * s;
}

// Snaps camera directly to a world coordinate clamped to stage bounds.
export function snapCamera(state, cx, cy) {
  const hw = VIEW_WIDTH * 0.5; const hh = VIEW_HEIGHT * 0.5;
  state.camera.x = clamp(cx, hw, Math.max(hw, state.stage.width - hw));
  state.camera.y = clamp(cy, hh, Math.max(hh, state.stage.height - hh));
}

// Composes the full live world scene and HUD overlay.
export function renderWorldScene(ctx, state, particles) {
  const { stage, turkey, farmer, dog, ovens, knives, barrels, lures } = state;
  let sx = 0; let sy = 0;
  if (state.shakeTimer > 0) {
    const mag = state.shakeIntensity * (state.shakeTimer / 0.32);
    sx = Math.sin(state.time * 75) * mag; sy = Math.cos(state.time * 63) * mag;
  }

  ctx.save();
  ctx.translate(Math.round(VIEW_WIDTH * 0.5 - state.camera.x + sx), Math.round(VIEW_HEIGHT * 0.5 - state.camera.y + sy));

  if (stage.theme === 'kitchen') drawKitchenFloor(ctx, stage);
  else drawFarmOrBarnFloor(ctx, stage);

  drawPuddles(ctx, stage.puddles);
  drawCheckpoint(ctx, stage.checkpoint, state.time);
  drawExitZone(ctx, stage.exit, state.time);
  drawFarmerVisionCone(ctx, farmer, state.time);

  if (stage.theme === 'kitchen') drawKitchenObstacles(ctx, stage.obstacles);
  else drawFarmObstacles(ctx, stage.obstacles);

  for (const oven of ovens) drawOven(ctx, oven, state.time);
  drawPickups(ctx, stage.pickups, state.time);
  if (!turkey.hidden) drawHidingSpots(ctx, stage.hidingSpots);
  for (const lure of lures) drawLure(ctx, lure);
  for (const barrel of barrels) drawBarrel(ctx, barrel);

  // Depth-sort actors by Y coordinate.
  const actors = [
    { y: turkey.y, draw: () => drawTurkey(ctx, turkey, state.time) },
    { y: farmer.y, draw: () => drawFarmer(ctx, farmer, state.time) },
  ];
  if (dog) actors.push({ y: dog.y, draw: () => drawFarmDog(ctx, dog, state.time) });
  actors.sort((a, b) => a.y - b.y);
  for (const a of actors) a.draw();

  if (turkey.hidden) drawHidingSpots(ctx, stage.hidingSpots);
  for (const knife of knives) drawCarvingKnife(ctx, knife);
  drawParticles(ctx, particles);
  ctx.restore();

  if (state.mode === 'play' || state.mode === 'pause' || state.mode === 'stage-intro') drawHud(ctx, state);
}

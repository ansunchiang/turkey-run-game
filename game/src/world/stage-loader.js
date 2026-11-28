// Instantiates live stage geometry, hazards, collectibles, and farmer for a given stage index.

import { STAGES } from '../config.js';
import { buildFarmyardStage } from './stage-farmyard.js';
import { buildBarnStage } from './stage-barn.js';
import { buildKitchenStage } from './stage-kitchen.js';
import { createOven } from '../hazards/oven.js';
import { createSliderKnife, createSwingingKnife } from '../hazards/carving-knife.js';
import { createRollingBarrel } from '../hazards/barrel.js';
import { createFarmer } from '../entities/farmer-ai.js';

const BUILDERS = [buildFarmyardStage, buildBarnStage, buildKitchenStage];

export function loadStage(stageIndex) {
  const idx = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  const meta = STAGES[idx];
  const raw = BUILDERS[idx]();

  const ovens = raw.ovens.map(createOven);
  const knives = [
    ...raw.sliderKnives.map(createSliderKnife),
    ...raw.swingKnives.map(createSwingingKnife),
  ];
  const barrels = raw.barrels.map(createRollingBarrel);
  const pickups = raw.pickups.map((p) => ({
    ...p,
    radius: p.kind === 'pumpkin' ? 19 : 14,
    collected: false,
  }));

  // Ovens also act as solid obstacles so neither turkey nor farmer walks through them.
  const ovenObstacles = ovens.map((o) => ({
    x: o.x,
    y: o.y,
    w: o.w,
    h: o.h,
    kind: 'oven',
    low: false,
  }));

  const stage = {
    ...raw,
    meta,
    obstacles: [...raw.obstacles, ...ovenObstacles],
    pickups,
  };

  const farmer = createFarmer(raw, meta);

  return { stage, farmer, ovens, knives, barrels };
}

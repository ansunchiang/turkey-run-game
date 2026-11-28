// Instantiates live stage geometry, hazards, collectibles, checkpoint, farmer, and farm dog.

import { STAGES } from '../config.js';
import { buildFarmyardStage } from './stage-farmyard.js';
import { buildBarnStage } from './stage-barn.js';
import { buildKitchenStage } from './stage-kitchen.js';
import { createOven } from '../hazards/oven.js';
import { createSliderKnife, createSwingingKnife } from '../hazards/carving-knife.js';
import { createRollingBarrel } from '../hazards/barrel.js';
import { createFarmer } from '../entities/farmer-ai.js';
import { createFarmDog } from '../entities/farm-dog.js';

const BUILDERS = [buildFarmyardStage, buildBarnStage, buildKitchenStage];
const toPts = (arr) => arr.map(([x, y]) => ({ x, y }));

// Builds all live runtime entities and geometry for the given stage index.
export function loadStage(stageIndex) {
  const idx = Math.max(0, Math.min(STAGES.length - 1, stageIndex));
  const meta = STAGES[idx];
  const raw = BUILDERS[idx]();

  const obstacles = raw.obstacles.map(([x, y, w, h, kind, low]) => ({ x, y, w, h, kind, low: Boolean(low) }));
  const hidingSpots = raw.hidingSpots.map(([x, y, kind, radius = 46]) => ({ x, y, radius, kind }));
  const puddles = raw.puddles.map(([x, y, rx, ry, kind = 'mud']) => ({ x, y, rx, ry, kind }));
  const ovens = raw.ovens.map(([x, y, dir, style, flameLength, idleTime, warnTime, fireTime, initialOffset]) =>
    createOven({ x, y, w: style === 'iron' ? 124 : 116, h: style === 'iron' ? 82 : 78, dir, style, flameLength, flameWidth: 74, idleTime, warnTime, fireTime, initialOffset })
  );
  const knives = [
    ...raw.sliderKnives.map(([ax, ay, bx, by, speed, phase]) => createSliderKnife({ ax, ay, bx, by, speed, phase })),
    ...raw.swingKnives.map(([pivotX, pivotY, armLength, baseAngle, sweep, speed, phase]) => createSwingingKnife({ pivotX, pivotY, armLength, baseAngle, sweep, speed, phase })),
  ];
  const barrels = raw.barrels.map(([ax, ay, bx, by, speed]) => createRollingBarrel({ ax, ay, bx, by, speed, radius: 24 }));
  const pickups = raw.pickups.map(([x, y, kind, grantsLure]) => ({ x, y, kind, grantsLure: Boolean(grantsLure), radius: kind === 'pumpkin' ? 19 : 14, collected: false }));
  const checkpoint = raw.checkpoint ? { x: raw.checkpoint[0], y: raw.checkpoint[1], reached: false } : null;
  const ovenWalls = ovens.map((o) => ({ x: o.x, y: o.y, w: o.w, h: o.h, kind: 'oven', low: false }));

  const stage = {
    id: raw.id, theme: raw.theme, width: raw.width, height: raw.height,
    spawn: { x: raw.spawn[0], y: raw.spawn[1] },
    exit: { x: raw.exit[0], y: raw.exit[1], w: raw.exit[2], h: raw.exit[3], label: raw.exit[4] },
    farmerStartFacing: raw.farmerStartFacing,
    farmerZones: raw.farmerZones.map(toPts),
    meta, checkpoint, obstacles: [...obstacles, ...ovenWalls], hidingSpots, puddles, pickups,
  };
  const farmer = createFarmer(stage, meta);
  const dog = raw.dog ? createFarmDog({ speed: raw.dog.speed, sniffRadius: raw.dog.sniffRadius, waypoints: toPts(raw.dog.waypoints) }) : null;
  return { stage, farmer, dog, ovens, knives, barrels };
}

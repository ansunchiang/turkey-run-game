// Pure simulation state container, stage transitions, checkpoints, scoring, and deterministic tick.

import { STAGES, TURKEY_CONFIG } from '../config.js';
import { createRng } from '../util/rng.js';
import { distance } from '../util/vec.js';
import { loadSave, recordRunResult } from '../state/save.js';
import { loadStage } from '../world/stage-loader.js';
import { createTurkey, damageTurkey, updateTurkey } from '../entities/turkey.js';
import { updateFarmer } from '../entities/farmer-ai.js';
import { updateFarmDog } from '../entities/farm-dog.js';
import { spawnLure, updateLures } from '../entities/lure.js';
import { updateKnives } from '../hazards/carving-knife.js';
import { updateOvens } from '../hazards/oven.js';
import { updateBarrels } from '../hazards/barrel.js';
import { isInExit } from '../systems/collision.js';
import { awardNarrowEscape, collectPickups, computeRunMedal, computeStageClearBonus, computeStageStars } from '../systems/scoring.js';

// Creates the initial game state loaded at the title screen.
export function createGameState(seed = 1) {
  const state = {
    mode: 'title', seed, rng: createRng(seed), save: loadSave(),
    time: 0, stageIndex: 0, stageTime: 0, introTimer: 0, score: 0,
    stageStars: [0, 0, 0], stageHits: 0, narrowCombo: 0, narrowComboTimer: 0, narrowCooldown: 0,
    dangerLevel: 0, shakeTimer: 0, shakeIntensity: 0, caughtReason: '', medal: null,
    stats: { corn: 0, pumpkins: 0, narrowEscapes: 0, stagesCleared: 0, totalTime: 0 },
    stage: null, turkey: null, farmer: null, dog: null,
    ovens: [], knives: [], barrels: [], lures: [], events: [], camera: { x: 0, y: 0 },
  };
  loadStageIntoState(state, 0, true);
  return state;
}

// Loads a stage index and resets per-stage actors and hazards.
export function loadStageIntoState(state, stageIndex, resetLives = false) {
  const loaded = loadStage(stageIndex);
  state.stageIndex = stageIndex;
  state.stage = loaded.stage;
  state.farmer = loaded.farmer;
  state.dog = loaded.dog;
  state.ovens = loaded.ovens;
  state.knives = loaded.knives;
  state.barrels = loaded.barrels;
  state.lures = [];
  state.stageTime = 0; state.stageHits = 0; state.narrowCombo = 0;
  state.narrowComboTimer = 0; state.narrowCooldown = 0; state.dangerLevel = 0;

  const lives = resetLives || !state.turkey ? TURKEY_CONFIG.maxLives : Math.max(1, state.turkey.lives);
  const lures = resetLives || !state.turkey ? TURKEY_CONFIG.startingLures : Math.max(TURKEY_CONFIG.startingLures, state.turkey.lures);
  state.turkey = createTurkey(loaded.stage.spawn.x, loaded.stage.spawn.y, lives, lures);
  state.camera.x = state.turkey.x; state.camera.y = state.turkey.y;
}

// Starts or restarts a full run from Stage 1 with clean reset state.
export function startNewRun(state, seed = state.seed, skipIntro = false) {
  state.seed = seed; state.rng = createRng(seed); state.score = 0;
  state.stageStars = [0, 0, 0]; state.caughtReason = ''; state.medal = null;
  state.stats = { corn: 0, pumpkins: 0, narrowEscapes: 0, stagesCleared: 0, totalTime: 0 };
  loadStageIntoState(state, 0, true);
  state.mode = skipIntro ? 'play' : 'stage-intro';
  state.introTimer = skipIntro ? 0 : 2.0;
  state.events.push({ type: 'runStart', stageIndex: 0 });
}

// Emits a gameplay event and triggers camera shake on damage or spotting.
export function emitGameEvent(state, type, data = {}) {
  state.events.push({ type, ...data });
  if (type === 'hit') { state.shakeTimer = 0.32; state.shakeIntensity = 13; state.stageHits += 1; }
  else if (type === 'spotted') { state.shakeTimer = Math.max(state.shakeTimer, 0.14); state.shakeIntensity = Math.max(state.shakeIntensity, 5); }
}

// Advances one fixed-timestep simulation tick.
export function stepGameState(state, input, dt) {
  state.time += dt;
  if (state.shakeTimer > 0) state.shakeTimer = Math.max(0, state.shakeTimer - dt);

  if (state.mode === 'stage-intro') {
    state.introTimer -= dt;
    if (state.introTimer <= 0 || input.confirmPressed || input.dashPressed) { state.mode = 'play'; state.introTimer = 0; }
    return;
  }
  if (state.mode !== 'play') return;

  state.stageTime += dt; state.stats.totalTime += dt;
  if (state.narrowCooldown > 0) state.narrowCooldown = Math.max(0, state.narrowCooldown - dt);
  if (state.narrowComboTimer > 0) {
    state.narrowComboTimer = Math.max(0, state.narrowComboTimer - dt);
    if (state.narrowComboTimer === 0) state.narrowCombo = 0;
  }

  const emit = (type, data) => emitGameEvent(state, type, data);
  if (input.lurePressed && state.turkey.lures > 0) {
    const lure = spawnLure(state.turkey, input.lureTargetX, input.lureTargetY, state.stage);
    if (lure) { state.lures.push(lure); emit('lureThrow', { x: state.turkey.x, y: state.turkey.y }); }
  }

  updateTurkey(state.turkey, input, state.stage, dt, emit);
  updateLures(state.lures, dt, emit);

  const onHazardHit = (sx, sy, reason) => {
    const hit = damageTurkey(state.turkey, sx, sy, reason, emit);
    if (hit && state.turkey.lives <= 0) triggerCaught(state, reason);
    return hit;
  };

  updateFarmer(state.farmer, state.turkey, state.stage, state.lures, state.knives, dt, emit, (farmer) => {
    if (damageTurkey(state.turkey, farmer.x, farmer.y, 'Caught by the Farmer!', emit)) {
      if (state.turkey.lives <= 0) triggerCaught(state, 'Caught by the Farmer!');
      else { farmer.noticeTimer = 0.5; farmer.state = 'notice'; }
    }
  });
  if (state.mode !== 'play') return;

  updateFarmDog(state.dog, state.turkey, state.farmer, state.stage, state.lures, dt, emit);

  updateKnives(state.knives, state.stage, state.turkey, dt,
    (k) => onHazardHit(k.x, k.y, 'Sliced by a Carving Knife!'),
    () => awardNarrowEscape(state, state.turkey.x, state.turkey.y - 26, 'CLOSE SHAVE!', emit)
  );
  if (state.mode !== 'play') return;

  updateOvens(state.ovens, state.turkey, dt, emit,
    (o) => onHazardHit(o.x + o.w * 0.5, o.y + o.h * 0.5, 'Roasted by the Oven!'),
    () => awardNarrowEscape(state, state.turkey.x, state.turkey.y - 26, 'TOO HOT!', emit)
  );
  if (state.mode !== 'play') return;

  updateBarrels(state.barrels, state.turkey, dt,
    (b) => onHazardHit(b.x, b.y, 'Flattened by a Barn Barrel!'),
    () => awardNarrowEscape(state, state.turkey.x, state.turkey.y - 26, 'NARROW ESCAPE!', emit)
  );
  if (state.mode !== 'play') return;

  collectPickups(state, emit);

  // Mid-stage checkpoint awards bonus score and restores 1 drumstick if injured.
  const cp = state.stage.checkpoint;
  if (cp && !cp.reached && distance(state.turkey.x, state.turkey.y, cp.x, cp.y) <= 52) {
    cp.reached = true;
    state.score += 250;
    if (state.turkey.lives < state.turkey.maxLives) state.turkey.lives += 1;
    state.turkey.lures = Math.min(5, state.turkey.lures + 1);
    emit('checkpoint', { x: cp.x, y: cp.y });
  }

  // Danger proximity vignette, dash narrow-escape bonus, and turkey facial expression.
  const fDist = distance(state.farmer.x, state.farmer.y, state.turkey.x, state.turkey.y);
  const chasing = state.farmer.state === 'chase' || state.farmer.state === 'notice';
  if (chasing && state.turkey.dashing && fDist > 48 && fDist < 95 && state.turkey.invulnTimer <= 0) {
    awardNarrowEscape(state, state.turkey.x, state.turkey.y - 30, 'SLIPPED AWAY!', emit);
  }
  const rawDanger = chasing ? Math.max(0, 1 - fDist / 460) : Math.max(0, (1 - fDist / 230) * 0.5);
  state.dangerLevel += (rawDanger - state.dangerLevel) * Math.min(1, dt * 8);

  if (state.turkey.hurtFlash > 0) state.turkey.expression = 'hurt';
  else if (state.turkey.hidden) state.turkey.expression = 'sneaky';
  else if (state.dangerLevel > 0.42 || state.turkey.dashing) state.turkey.expression = 'scared';
  else if (state.turkey.stamina.exhausted || state.turkey.stamina.current < 30) state.turkey.expression = 'panting';
  else state.turkey.expression = 'calm';

  if (isInExit(state.turkey, state.stage.exit)) completeCurrentStage(state);
}

// Computes remaining distance (in meters) and completion ratio to the stage exit.
export function getExitProgress(state) {
  if (!state.stage || !state.turkey) return { distanceMeters: 0, ratio: 0 };
  const ex = state.stage.exit.x + state.stage.exit.w * 0.5;
  const ey = state.stage.exit.y + state.stage.exit.h * 0.5;
  const total = Math.max(1, distance(state.stage.spawn.x, state.stage.spawn.y, ex, ey));
  const cur = distance(state.turkey.x, state.turkey.y, ex, ey);
  return { distanceMeters: Math.max(0, Math.round(cur / 22)), ratio: Math.max(0, Math.min(1, 1 - cur / total)) };
}

function completeCurrentStage(state) {
  const meta = STAGES[state.stageIndex];
  const stars = computeStageStars(meta, state.stageTime, state.turkey.lives, state.stageHits);
  const bonus = computeStageClearBonus(meta, state.stageTime, state.turkey.lives);
  state.stageStars[state.stageIndex] = stars; state.score += bonus;
  state.stats.stagesCleared = state.stageIndex + 1;
  state.events.push({ type: 'stageClear', stageIndex: state.stageIndex, stars, bonus });

  if (state.stageIndex + 1 < STAGES.length) {
    loadStageIntoState(state, state.stageIndex + 1, false);
    state.mode = 'stage-intro'; state.introTimer = 2.2;
  } else {
    state.medal = computeRunMedal(state.stageStars.reduce((a, b) => a + b, 0), state.score);
    recordRunResult(state.save, state.score, state.stageStars, true);
    state.mode = 'escaped';
    state.events.push({ type: 'escaped', score: state.score, medal: state.medal });
  }
}

function triggerCaught(state, reason) {
  state.caughtReason = reason; state.mode = 'caught';
  recordRunResult(state.save, state.score, state.stageStars, false);
  state.events.push({ type: 'caught', reason, score: state.score });
}

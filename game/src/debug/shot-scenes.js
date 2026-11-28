// Deterministic ?shot= URL scene runner using real game simulation and autopilot for clean captures.

import { FIXED_DT } from '../config.js';
import { createThrownKnife } from '../hazards/carving-knife.js';
import { loadStageIntoState, startNewRun, stepGameState } from '../core/state.js';
import {
  clearParticles,
  spawnFeatherBurst,
  spawnFlameSparks,
  spawnPopup,
  spawnRing,
  updateParticles,
} from '../render/particles.js';
import { snapCamera } from '../render/renderer.js';

function emptyInput() {
  return {
    moveX: 0, moveY: 0, sprint: false, dashPressed: false,
    confirmPressed: false, lurePressed: false, lureTargetX: 0, lureTargetY: 0,
  };
}

function stepWithEvents(state, particles, input, steps) {
  for (let i = 0; i < steps; i++) {
    stepGameState(state, input, FIXED_DT);
    while (state.events.length > 0) {
      const ev = state.events.shift();
      if (ev.type === 'dash') {
        spawnFeatherBurst(particles, ev.x, ev.y, 9, state.rng);
        spawnRing(particles, ev.x, ev.y, 78, '#fff4df');
      } else if (ev.type === 'hit') {
        spawnFeatherBurst(particles, ev.x, ev.y, 18, state.rng);
      }
    }
    for (let o = 0; o < state.ovens.length; o++) {
      if (state.ovens[o].phase === 'fire' && state.rng.next() < 0.45) {
        spawnFlameSparks(particles, state.ovens[o], 2, state.rng);
      }
    }
    updateParticles(particles, FIXED_DT);
  }
}

export function setupShotScene(state, particles, shotName, seed = 1) {
  const key = String(shotName).toLowerCase();
  clearParticles(particles);

  if (key === 'title' || key === 'start') {
    state.mode = 'title';
    state.time = 1.65;
    state.save.bestScore = Math.max(state.save.bestScore, 2850);
    state.save.escapes = Math.max(state.save.escapes, 2);
    return;
  }

  if (key === 'play' || key === 'farmyard') {
    startNewRun(state, seed, true);
    state.save.bestScore = Math.max(state.save.bestScore, 2850);
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: -0.22, sprint: false }, 85);

    // Frame the iconic chase right below the roaring brick roasting oven.
    state.turkey.mercyTimer = 0;
    state.turkey.x = 910;
    state.turkey.y = 445;
    state.turkey.facing = 0.06;
    state.turkey.lives = 2;
    state.turkey.stamina.current = 72;
    state.turkey.stamina.exhausted = false;
    state.score = 850;

    state.farmer.x = 615;
    state.farmer.y = 438;
    state.farmer.facing = 0.03;
    state.farmer.state = 'chase';
    state.farmer.angryLevel = 1;
    state.farmer.bubble = '!';
    state.farmer.chaseTime = 2.4;

    if (state.ovens[0]) {
      state.ovens[0].timer = state.ovens[0].idleTime + state.ovens[0].warnTime + 0.65;
      state.ovens[0].nearMissed = true;
    }
    if (state.ovens[1]) {
      state.ovens[1].timer = 0.2; // Keep bottom off-edge oven idle so no stray dashed box clips at bottom.
    }

    // Gleaming carving knife flying cleanly horizontally between the farmer and Gobbler.
    const thrown = createThrownKnife(665, 442, 950, 446, 420);
    thrown.x = 768;
    thrown.y = 444;
    thrown.angle = 0.04;
    thrown.spin = 0.6;
    thrown.trail = [
      { x: 695, y: 443, angle: 0.04 },
      { x: 720, y: 443, angle: 0.04 },
      { x: 745, y: 444, angle: 0.04 },
    ];
    state.knives.push(thrown);

    // Trigger Flap Dash burst + crisp non-overlapping callout.
    clearParticles(particles);
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: 0.06, dashPressed: true }, 1);
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: 0.06, sprint: false }, 6);
    state.turkey.stamina.current = 68;
    state.turkey.stamina.dashCooldown = 0.55;
    spawnPopup(particles, state.turkey.x, state.turkey.y - 52, 'NARROW ESCAPE! +50', '#36b5ae', 1.22);

    snapCamera(state, 835, 425);
    return;
  }

  if (key === 'kitchen') {
    startNewRun(state, seed + 2, true);
    loadStageIntoState(state, 2, false);
    state.mode = 'play';
    state.score = 1950;
    state.save.bestScore = Math.max(state.save.bestScore, 2850);
    state.turkey.mercyTimer = 0;
    state.turkey.lives = 2;
    state.turkey.lures = 2;
    state.turkey.stamina.current = 82;
    state.turkey.x = 975;
    state.turkey.y = 605;
    state.turkey.facing = 0.04;

    state.farmer.x = 675;
    state.farmer.y = 618;
    state.farmer.facing = -0.04;
    state.farmer.state = 'chase';
    state.farmer.angryLevel = 1;
    state.farmer.bubble = '!';
    state.farmer.chaseTime = 3.0;

    if (state.ovens[0]) state.ovens[0].timer = state.ovens[0].idleTime + state.ovens[0].warnTime + 0.7;
    if (state.ovens[1]) state.ovens[1].timer = state.ovens[1].idleTime + state.ovens[1].warnTime + 0.55;
    if (state.ovens[2]) state.ovens[2].timer = state.ovens[2].idleTime + state.ovens[2].warnTime + 0.8;

    const flyingKnife = createThrownKnife(725, 614, 1020, 602, 420);
    flyingKnife.x = 838;
    flyingKnife.y = 608;
    flyingKnife.angle = -0.04;
    flyingKnife.spin = 0.4;
    flyingKnife.trail = [
      { x: 765, y: 612, angle: -0.04 },
      { x: 790, y: 610, angle: -0.04 },
      { x: 814, y: 609, angle: -0.04 },
    ];
    state.knives.push(flyingKnife);

    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: -0.05, sprint: true }, 10);
    clearParticles(particles);
    spawnFeatherBurst(particles, state.turkey.x - 24, state.turkey.y + 8, 8, state.rng);
    spawnPopup(particles, state.turkey.x, state.turkey.y - 50, 'CLOSE SHAVE! +100', '#36b5ae', 1.18);

    snapCamera(state, 920, 495);
    return;
  }

  if (key === 'caught') {
    startNewRun(state, seed, true);
    loadStageIntoState(state, 2, false);
    state.mode = 'caught';
    state.score = 1620;
    state.save.bestScore = Math.max(state.save.bestScore, 2850);
    state.caughtReason = 'Caught by the Farmer in the Kitchen!';
    state.stats.corn = 9;
    state.stats.pumpkins = 3;
    state.stats.narrowEscapes = 5;
    state.time = 2.4;
    snapCamera(state, 900, 515);
    return;
  }

  startNewRun(state, seed, true);
  state.mode = 'escaped';
  state.score = 3420;
  state.stageStars = [3, 2, 3];
  state.medal = { name: 'GOLDEN FEATHER', tier: 'gold' };
  state.stats = { corn: 14, pumpkins: 6, narrowEscapes: 7, stagesCleared: 3, totalTime: 96.4 };
  state.save.bestScore = Math.max(state.save.bestScore, 3420);
  state.save.escapes = Math.max(state.save.escapes, 1);
  state.time = 2.1;
}

// Deterministic ?shot= URL scene runner using real game simulation with fixed localStorage-independent stats.

import { FIXED_DT } from '../config.js';
import { createThrownKnife } from '../hazards/carving-knife.js';
import { loadStageIntoState, startNewRun, stepGameState } from '../core/state.js';
import {
  clearParticles, spawnFeatherBurst, spawnFlameSparks, spawnPopup, spawnRing, updateParticles,
} from '../render/particles.js';
import { snapCamera } from '../render/renderer.js';

function emptyInput() {
  return { moveX: 0, moveY: 0, sprint: false, dashPressed: false, confirmPressed: false, lurePressed: false, lureTargetX: 0, lureTargetY: 0 };
}

function stepWithEvents(state, particles, input, steps) {
  for (let i = 0; i < steps; i++) {
    stepGameState(state, input, FIXED_DT);
    while (state.events.length > 0) {
      const ev = state.events.shift();
      if (ev.type === 'dash') { spawnFeatherBurst(particles, ev.x, ev.y, 9, state.rng); spawnRing(particles, ev.x, ev.y, 78, '#fff4df'); }
      else if (ev.type === 'hit') spawnFeatherBurst(particles, ev.x, ev.y, 18, state.rng);
    }
    for (const oven of state.ovens) {
      if (oven.phase === 'fire' && state.rng.next() < 0.45) spawnFlameSparks(particles, oven, 2, state.rng);
    }
    updateParticles(particles, FIXED_DT);
  }
}

// Sets up deterministic render-ready scenes for ?shot=play|title|barn|kitchen|caught|escaped.
export function setupShotScene(state, particles, shotName, seed = 1) {
  const key = String(shotName).toLowerCase();
  clearParticles(particles);

  const setSave = (bestScore = 2850, escapes = 2) => { state.save = { bestScore, bestStars: [3, 2, 3], escapes, muted: false }; };
  setSave();

  if (key === 'title' || key === 'start') { state.mode = 'title'; state.time = 1.65; return; }

  if (key === 'play' || key === 'farmyard') {
    startNewRun(state, seed, true); setSave();
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: -0.18, sprint: false }, 75);

    state.turkey.mercyTimer = 0; state.turkey.x = 910; state.turkey.y = 470; state.turkey.facing = 0.05;
    state.turkey.lives = 2; state.turkey.stamina.current = 72; state.turkey.stamina.exhausted = false;
    state.score = 1050;

    state.farmer.x = 615; state.farmer.y = 466; state.farmer.facing = 0.03;
    state.farmer.state = 'chase'; state.farmer.angryLevel = 1; state.farmer.bubble = '!'; state.farmer.chaseTime = 2.4;

    if (state.ovens[0]) { state.ovens[0].timer = state.ovens[0].idleTime + state.ovens[0].warnTime + 0.65; state.ovens[0].nearMissed = true; }

    const thrown = createThrownKnife(665, 468, 950, 472, 420);
    thrown.x = 768; thrown.y = 470; thrown.angle = 0.04; thrown.spin = 0.6;
    thrown.trail = [{ x: 695, y: 469, angle: 0.04 }, { x: 720, y: 469, angle: 0.04 }, { x: 745, y: 470, angle: 0.04 }];
    state.knives.push(thrown);

    clearParticles(particles);
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: 0.05, dashPressed: true }, 1);
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: 0.05, sprint: false }, 6);
    state.turkey.stamina.current = 68; state.turkey.stamina.dashCooldown = 0.55;
    spawnPopup(particles, state.turkey.x, state.turkey.y - 52, 'NARROW ESCAPE! +50', '#36b5ae', 1.22);
    snapCamera(state, 835, 455);
    return;
  }

  if (key === 'barn') {
    startNewRun(state, seed + 1, true);
    loadStageIntoState(state, 1, false);
    state.save = { bestScore: 2850, bestStars: [3, 2, 3], escapes: 2, muted: false };
    state.mode = 'play'; state.score = 1480;
    state.turkey.mercyTimer = 0; state.turkey.lives = 3; state.turkey.lures = 2; state.turkey.stamina.current = 76;
    state.turkey.x = 1860; state.turkey.y = 640; state.turkey.facing = 0.08;
    state.farmer.x = 1640; state.farmer.y = 660; state.farmer.facing = -0.08;
    state.farmer.state = 'chase'; state.farmer.angryLevel = 1; state.farmer.bubble = '!';
    if (state.dog) { state.dog.x = 1975; state.dog.y = 530; state.dog.facing = 2.4; state.dog.bubble = 'SNIFF?'; state.dog.alertTimer = 0.5; }
    if (state.ovens[1]) state.ovens[1].timer = state.ovens[1].idleTime + state.ovens[1].warnTime + 0.65;
    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: 0.1, sprint: true }, 8);
    spawnFeatherBurst(particles, state.turkey.x - 20, state.turkey.y + 6, 7, state.rng);
    snapCamera(state, 1940, 540);
    return;
  }

  if (key === 'kitchen') {
    startNewRun(state, seed + 2, true);
    loadStageIntoState(state, 2, false);
    state.save = { bestScore: 2850, bestStars: [3, 2, 3], escapes: 2, muted: false };
    state.mode = 'play'; state.score = 1950;
    state.turkey.mercyTimer = 0; state.turkey.lives = 2; state.turkey.lures = 2; state.turkey.stamina.current = 82;
    state.turkey.x = 975; state.turkey.y = 620; state.turkey.facing = 0.04;
    state.farmer.x = 675; state.farmer.y = 632; state.farmer.facing = -0.04;
    state.farmer.state = 'chase'; state.farmer.angryLevel = 1; state.farmer.bubble = '!'; state.farmer.chaseTime = 3.0;

    if (state.ovens[0]) state.ovens[0].timer = state.ovens[0].idleTime + state.ovens[0].warnTime + 0.7;
    if (state.ovens[1]) state.ovens[1].timer = state.ovens[1].idleTime + state.ovens[1].warnTime + 0.55;
    if (state.ovens[2]) state.ovens[2].timer = state.ovens[2].idleTime + state.ovens[2].warnTime + 0.8;

    const k = createThrownKnife(725, 628, 1020, 616, 420);
    k.x = 838; k.y = 622; k.angle = -0.04; k.spin = 0.4;
    k.trail = [{ x: 765, y: 626, angle: -0.04 }, { x: 790, y: 624, angle: -0.04 }, { x: 814, y: 623, angle: -0.04 }];
    state.knives.push(k);

    stepWithEvents(state, particles, { ...emptyInput(), moveX: 1, moveY: -0.05, sprint: true }, 10);
    clearParticles(particles);
    spawnFeatherBurst(particles, state.turkey.x - 24, state.turkey.y + 8, 8, state.rng);
    spawnPopup(particles, state.turkey.x, state.turkey.y - 50, 'CLOSE SHAVE! +100', '#36b5ae', 1.18);
    snapCamera(state, 920, 505);
    return;
  }

  if (key === 'caught') {
    startNewRun(state, seed, true);
    loadStageIntoState(state, 2, false);
    state.save = { bestScore: 2850, bestStars: [3, 2, 3], escapes: 2, muted: false };
    state.mode = 'caught'; state.score = 1620;
    state.caughtReason = 'Caught by the Farmer in the Kitchen!';
    state.stats = { corn: 9, pumpkins: 3, narrowEscapes: 5, stagesCleared: 2, totalTime: 82.5 };
    state.time = 2.4;
    snapCamera(state, 900, 505);
    return;
  }

  startNewRun(state, seed, true);
  state.mode = 'escaped'; state.score = 3420; state.stageStars = [3, 2, 3];
  state.medal = { name: 'GOLDEN FEATHER', tier: 'gold' };
  state.stats = { corn: 14, pumpkins: 6, narrowEscapes: 7, stagesCleared: 3, totalTime: 138.4 };
  state.save = { bestScore: 3420, bestStars: [3, 2, 3], escapes: 1, muted: false };
  state.time = 2.1;
}

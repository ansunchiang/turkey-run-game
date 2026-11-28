// Main browser bootstrap wiring canvas, input, audio unlock, fixed-timestep loop, screens, and shot mode.

import { VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { pointInRect } from './util/vec.js';
import { persistSave } from './state/save.js';
import { createGameState, startNewRun, stepGameState } from './core/state.js';
import { createGameLoop } from './core/loop.js';
import { createKeyboardInput } from './input/keyboard.js';
import { createMouseInput } from './input/mouse.js';
import { createSfxEngine } from './audio/sfx.js';
import { createMusicEngine } from './audio/music.js';
import {
  clearParticles, createParticleSystem, spawnDust, spawnFeatherBurst,
  spawnFlameSparks, spawnPopup, spawnRing, updateParticles,
} from './render/particles.js';
import { fitCanvasToViewport, renderWorldScene, updateCamera } from './render/renderer.js';
import { drawTitleScreen, TITLE_START_BTN } from './screens/title.js';
import { drawStageIntro } from './screens/stage-intro.js';
import { drawPauseScreen } from './screens/pause.js';
import { drawCaughtScreen, RESTART_BTN } from './screens/end-caught.js';
import { drawEscapedScreen } from './screens/end-escaped.js';
import { setupShotScene } from './debug/shot-scenes.js';

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(window.location.search);
const shotName = params.get('shot');
const seedParam = Number(params.get('seed')) || 1;

const state = createGameState(seedParam);
const particles = createParticleSystem();
const keyboard = createKeyboardInput(window);
const mouse = createMouseInput(canvas);
const sfx = createSfxEngine(state.save.muted);
const music = createMusicEngine(sfx);

let dpr = fitCanvasToViewport(canvas);
window.addEventListener('resize', () => { dpr = fitCanvasToViewport(canvas); });

let audioUnlocked = false;
function unlockAudio() {
  if (audioUnlocked) return;
  audioUnlocked = true; sfx.unlock(); music.start();
}
window.addEventListener('keydown', unlockAudio, { once: true });
canvas.addEventListener('mousedown', unlockAudio, { once: true });

function handleEvents() {
  while (state.events.length > 0) {
    const ev = state.events.shift();
    switch (ev.type) {
      case 'runStart': clearParticles(particles); sfx.gobble(); break;
      case 'dash': spawnFeatherBurst(particles, ev.x, ev.y, 7, state.rng); spawnRing(particles, ev.x, ev.y, 85); sfx.dash(); break;
      case 'hide': spawnDust(particles, ev.x, ev.y, '#6da859', 6, state.rng); break;
      case 'spotted': spawnPopup(particles, ev.x, ev.y - 54, 'SPOTTED!', '#ff5638', 1.15); sfx.spotted(); break;
      case 'dogBark': spawnPopup(particles, ev.x, ev.y - 46, 'WOOF! FLUSHED!', '#ff7b24', 1.1); spawnRing(particles, ev.x, ev.y, 140, '#ff7b24'); sfx.bark(); break;
      case 'suspicious': sfx.suspicious(); break;
      case 'farmerDistracted': spawnPopup(particles, ev.x, ev.y - 52, 'HUH?!', '#ffd34e', 1.0); sfx.suspicious(); break;
      case 'checkpoint': spawnPopup(particles, ev.x, ev.y - 44, 'CHECKPOINT! +250', '#36b5ae', 1.25); spawnRing(particles, ev.x, ev.y, 110, '#36b5ae'); sfx.checkpoint(); break;
      case 'knifeThrow': sfx.knifeWhoosh(); break;
      case 'ovenFire': sfx.ovenFwoomp(); break;
      case 'lureThrow': sfx.lureThrow(); break;
      case 'lureLand': spawnRing(particles, ev.x, ev.y, 120, '#ffd34e'); sfx.lureLand(); break;
      case 'pickup': spawnPopup(particles, ev.x, ev.y - 16, ev.grantsLure ? `+${ev.points} +LURE` : `+${ev.points}`, '#ffd34e', ev.kind === 'pumpkin' ? 1.15 : 0.95); sfx.pickup(ev.kind === 'pumpkin'); break;
      case 'narrow': spawnPopup(particles, ev.x, ev.y, `${ev.label} +${ev.points}`, '#36b5ae', 1.15); sfx.narrow(); break;
      case 'hit': spawnFeatherBurst(particles, ev.x, ev.y, 20, state.rng); spawnPopup(particles, ev.x, ev.y - 34, 'OUCH!', '#ff5238', 1.25); sfx.hit(); break;
      case 'stageClear': spawnPopup(particles, state.turkey.x, state.turkey.y - 30, `STAGE CLEAR! +${ev.bonus}`, '#ffd34e', 1.3); sfx.stageClear(); break;
      case 'caught': sfx.caught(); break;
      case 'escaped': sfx.escaped(); break;
    }
  }
}

function buildInputFrame() {
  const kb = keyboard.getMoveVector();
  let moveX = kb.x; let moveY = kb.y;
  const ptr = mouse.getPointer();
  const wx = ptr.x - VIEW_WIDTH * 0.5 + state.camera.x;
  const wy = ptr.y - VIEW_HEIGHT * 0.5 + state.camera.y;
  if (moveX === 0 && moveY === 0 && mouse.isSteeringHeld() && state.mode === 'play') {
    const dx = wx - state.turkey.x; const dy = wy - state.turkey.y;
    if (Math.hypot(dx, dy) > 16) { moveX = dx; moveY = dy; }
  }
  let lurePressed = keyboard.consumePress('KeyE');
  let lureTargetX = state.turkey.x + Math.cos(state.turkey.facing) * 210;
  let lureTargetY = state.turkey.y + Math.sin(state.turkey.facing) * 210;
  const click = mouse.consumeLureClick();
  if (click && state.mode === 'play') {
    lurePressed = true;
    lureTargetX = click.x - VIEW_WIDTH * 0.5 + state.camera.x;
    lureTargetY = click.y - VIEW_HEIGHT * 0.5 + state.camera.y;
  }
  return { moveX, moveY, sprint: keyboard.isSprintHeld(), dashPressed: keyboard.consumePress('Space'), confirmPressed: keyboard.consumePress('Enter'), lurePressed, lureTargetX, lureTargetY };
}

function stepFrame(dt) {
  if (keyboard.consumePress('KeyM')) { state.save.muted = !state.save.muted; sfx.setMuted(state.save.muted); persistSave(state.save); }
  const uiClick = mouse.consumeUiClick();

  if (state.mode === 'title') {
    state.time += dt;
    if (keyboard.consumeAny(['Enter', 'Space']) || (uiClick && pointInRect(uiClick.x, uiClick.y, TITLE_START_BTN))) {
      unlockAudio(); startNewRun(state, Date.now() & 0xffff, false); handleEvents();
    }
    keyboard.clearPressed(); return;
  }
  if (state.mode === 'pause') {
    if (keyboard.consumeAny(['KeyP', 'Escape'])) state.mode = 'play';
    else if (keyboard.consumePress('KeyR')) { startNewRun(state, Date.now() & 0xffff, false); handleEvents(); }
    keyboard.clearPressed(); return;
  }
  if (state.mode === 'caught' || state.mode === 'escaped') {
    state.time += dt;
    if (keyboard.consumeAny(['KeyR', 'Enter', 'Space']) || (uiClick && pointInRect(uiClick.x, uiClick.y, RESTART_BTN))) {
      unlockAudio(); startNewRun(state, Date.now() & 0xffff, false); handleEvents();
    }
    keyboard.clearPressed(); return;
  }
  if (keyboard.consumeAny(['KeyP', 'Escape']) && state.mode === 'play') { state.mode = 'pause'; keyboard.clearPressed(); return; }

  stepGameState(state, buildInputFrame(), dt);
  handleEvents();
  updateCamera(state, dt);

  if (state.mode === 'play') {
    if (state.turkey.sprinting && Math.hypot(state.turkey.vx, state.turkey.vy) > 50 && state.rng.next() < 0.35) {
      spawnDust(particles, state.turkey.x, state.turkey.y + 12, state.turkey.inMud ? '#5e432c' : '#d6b687', 1, state.rng);
    }
    for (const oven of state.ovens) {
      if (oven.phase === 'fire' && state.rng.next() < 0.65) spawnFlameSparks(particles, oven, 2, state.rng);
    }
  }
  updateParticles(particles, dt);
  music.update(dt, state.mode, state.dangerLevel, state.stageIndex);
  keyboard.clearPressed();
}

function renderFrame() {
  ctx.save();
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  if (state.mode === 'title') drawTitleScreen(ctx, state);
  else {
    renderWorldScene(ctx, state, particles);
    if (state.mode === 'stage-intro') drawStageIntro(ctx, state);
    else if (state.mode === 'pause') drawPauseScreen(ctx, state);
    else if (state.mode === 'caught') drawCaughtScreen(ctx, state);
    else if (state.mode === 'escaped') drawEscapedScreen(ctx, state);
  }
  ctx.restore();
}

if (shotName) { setupShotScene(state, particles, shotName, seedParam); renderFrame(); }
else createGameLoop(stepFrame, renderFrame).start();

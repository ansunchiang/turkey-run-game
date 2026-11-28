// Fixed-timestep 60fps simulation loop decoupled from browser render frames.

import { FIXED_DT, MAX_FRAME_DT } from '../config.js';

// Creates a start/stop requestAnimationFrame loop stepping fixed simulation ticks.
export function createGameLoop(onStep, onRender) {
  let rafId = null; let running = false; let last = 0; let acc = 0;
  function tick(now) {
    if (!running) return;
    if (last === 0) last = now;
    acc += Math.min(MAX_FRAME_DT, Math.max(0, (now - last) / 1000));
    last = now;
    while (acc >= FIXED_DT) { onStep(FIXED_DT); acc -= FIXED_DT; }
    onRender(acc / FIXED_DT);
    rafId = requestAnimationFrame(tick);
  }
  return {
    start() { if (!running) { running = true; last = 0; acc = 0; rafId = requestAnimationFrame(tick); } },
    stop() { running = false; if (rafId !== null) { cancelAnimationFrame(rafId); rafId = null; } },
  };
}

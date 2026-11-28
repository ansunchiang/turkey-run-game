// Fixed-timestep 60fps simulation loop decoupled from browser render frames.

import { FIXED_DT, MAX_FRAME_DT } from '../config.js';

export function createGameLoop(onStep, onRender) {
  let rafId = null;
  let running = false;
  let lastTimestamp = 0;
  let accumulator = 0;

  function tick(now) {
    if (!running) return;
    if (lastTimestamp === 0) lastTimestamp = now;
    const frameDt = Math.min(MAX_FRAME_DT, Math.max(0, (now - lastTimestamp) / 1000));
    lastTimestamp = now;
    accumulator += frameDt;

    while (accumulator >= FIXED_DT) {
      onStep(FIXED_DT);
      accumulator -= FIXED_DT;
    }

    onRender(accumulator / FIXED_DT);
    rafId = requestAnimationFrame(tick);
  }

  return {
    start() {
      if (running) return;
      running = true;
      lastTimestamp = 0;
      accumulator = 0;
      rafId = requestAnimationFrame(tick);
    },
    stop() {
      running = false;
      if (rafId !== null) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
    },
  };
}

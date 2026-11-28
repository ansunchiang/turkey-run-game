// Mouse input: hold left button to steer toward cursor, quick click or right-click to toss corn lure.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';

// Creates a mouse steering and click-to-lure controller bound to the game canvas.
export function createMouseInput(canvas) {
  const s = { x: VIEW_WIDTH * 0.5, y: VIEW_HEIGHT * 0.5, leftDown: false, downTime: 0, downX: 0, downY: 0, uiClick: null, lureClick: null };

  function toLogical(cx, cy) {
    const r = canvas.getBoundingClientRect();
    return { x: (cx - r.left) * (r.width > 0 ? VIEW_WIDTH / r.width : 1), y: (cy - r.top) * (r.height > 0 ? VIEW_HEIGHT / r.height : 1) };
  }

  const onMove = (e) => { const p = toLogical(e.clientX, e.clientY); s.x = p.x; s.y = p.y; };
  const onDown = (e) => {
    const p = toLogical(e.clientX, e.clientY); s.x = p.x; s.y = p.y;
    if (e.button === 2) { s.lureClick = p; return; }
    if (e.button === 0) { s.leftDown = true; s.downTime = performance.now(); s.downX = p.x; s.downY = p.y; s.uiClick = p; }
  };
  const onUp = (e) => {
    if (e.button !== 0) return;
    const p = toLogical(e.clientX, e.clientY); s.x = p.x; s.y = p.y;
    if (s.leftDown && performance.now() - s.downTime < 230 && Math.hypot(p.x - s.downX, p.y - s.downY) < 26) s.lureClick = p;
    s.leftDown = false;
  };
  const onCtx = (e) => e.preventDefault();
  const onLeave = () => { s.leftDown = false; };

  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);
  window.addEventListener('mouseup', onUp);
  canvas.addEventListener('contextmenu', onCtx);
  canvas.addEventListener('mouseleave', onLeave);

  return {
    getPointer: () => ({ x: s.x, y: s.y, leftDown: s.leftDown }),
    isSteeringHeld: () => s.leftDown && performance.now() - s.downTime >= 110,
    consumeUiClick: () => { const c = s.uiClick; s.uiClick = null; return c; },
    consumeLureClick: () => { const c = s.lureClick; s.lureClick = null; return c; },
    clearPending: () => { s.uiClick = null; s.lureClick = null; },
    destroy: () => {
      canvas.removeEventListener('mousemove', onMove);
      canvas.removeEventListener('mousedown', onDown);
      window.removeEventListener('mouseup', onUp);
      canvas.removeEventListener('contextmenu', onCtx);
      canvas.removeEventListener('mouseleave', onLeave);
    },
  };
}

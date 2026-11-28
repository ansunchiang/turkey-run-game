// Mouse input handler: hold left button to steer toward cursor, quick click or right-click to toss corn lure.

import { VIEW_HEIGHT, VIEW_WIDTH } from '../config.js';

export function createMouseInput(canvas) {
  const state = {
    x: VIEW_WIDTH * 0.5,
    y: VIEW_HEIGHT * 0.5,
    leftDown: false,
    downTime: 0,
    downX: 0,
    downY: 0,
    uiClick: null,
    lureClick: null,
  };

  function toLogicalCoords(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = rect.width > 0 ? VIEW_WIDTH / rect.width : 1;
    const scaleY = rect.height > 0 ? VIEW_HEIGHT / rect.height : 1;
    return {
      x: (clientX - rect.left) * scaleX,
      y: (clientY - rect.top) * scaleY,
    };
  }

  function onMouseMove(e) {
    const pt = toLogicalCoords(e.clientX, e.clientY);
    state.x = pt.x;
    state.y = pt.y;
  }

  function onMouseDown(e) {
    const pt = toLogicalCoords(e.clientX, e.clientY);
    state.x = pt.x;
    state.y = pt.y;
    if (e.button === 2) {
      state.lureClick = { x: pt.x, y: pt.y };
      return;
    }
    if (e.button === 0) {
      state.leftDown = true;
      state.downTime = performance.now();
      state.downX = pt.x;
      state.downY = pt.y;
      state.uiClick = { x: pt.x, y: pt.y };
    }
  }

  function onMouseUp(e) {
    if (e.button !== 0) return;
    const pt = toLogicalCoords(e.clientX, e.clientY);
    state.x = pt.x;
    state.y = pt.y;
    const heldMs = performance.now() - state.downTime;
    const moved = Math.hypot(pt.x - state.downX, pt.y - state.downY);
    if (state.leftDown && heldMs < 230 && moved < 26) {
      state.lureClick = { x: pt.x, y: pt.y };
    }
    state.leftDown = false;
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function onLeave() {
    state.leftDown = false;
  }

  canvas.addEventListener('mousemove', onMouseMove);
  canvas.addEventListener('mousedown', onMouseDown);
  window.addEventListener('mouseup', onMouseUp);
  canvas.addEventListener('contextmenu', onContextMenu);
  canvas.addEventListener('mouseleave', onLeave);

  return {
    getPointer() {
      return { x: state.x, y: state.y, leftDown: state.leftDown };
    },
    isSteeringHeld() {
      return state.leftDown && performance.now() - state.downTime >= 110;
    },
    consumeUiClick() {
      const click = state.uiClick;
      state.uiClick = null;
      return click;
    },
    consumeLureClick() {
      const click = state.lureClick;
      state.lureClick = null;
      return click;
    },
    clearPending() {
      state.uiClick = null;
      state.lureClick = null;
    },
    destroy() {
      canvas.removeEventListener('mousemove', onMouseMove);
      canvas.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('mouseup', onMouseUp);
      canvas.removeEventListener('contextmenu', onContextMenu);
      canvas.removeEventListener('mouseleave', onLeave);
    },
  };
}

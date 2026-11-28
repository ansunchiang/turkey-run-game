// Keyboard input handler for WASD/Arrows movement, sprint, flap-dash, lure, pause, mute, and restart.

const PREVENT_KEYS = new Set([
  'ArrowUp',
  'ArrowDown',
  'ArrowLeft',
  'ArrowRight',
  'Space',
]);

export function createKeyboardInput(target = window) {
  const held = new Set();
  const pressed = new Set();

  function onKeyDown(e) {
    if (PREVENT_KEYS.has(e.code)) {
      e.preventDefault();
    }
    if (!held.has(e.code)) {
      pressed.add(e.code);
    }
    held.add(e.code);
  }

  function onKeyUp(e) {
    held.delete(e.code);
  }

  function onBlur() {
    held.clear();
    pressed.clear();
  }

  target.addEventListener('keydown', onKeyDown);
  target.addEventListener('keyup', onKeyUp);
  target.addEventListener('blur', onBlur);

  return {
    getMoveVector() {
      let x = 0;
      let y = 0;
      if (held.has('KeyA') || held.has('ArrowLeft')) x -= 1;
      if (held.has('KeyD') || held.has('ArrowRight')) x += 1;
      if (held.has('KeyW') || held.has('ArrowUp')) y -= 1;
      if (held.has('KeyS') || held.has('ArrowDown')) y += 1;
      return { x, y };
    },
    isSprintHeld() {
      return held.has('ShiftLeft') || held.has('ShiftRight');
    },
    consumePress(code) {
      if (pressed.has(code)) {
        pressed.delete(code);
        return true;
      }
      return false;
    },
    consumeAny(codes) {
      for (let i = 0; i < codes.length; i++) {
        if (pressed.has(codes[i])) {
          pressed.delete(codes[i]);
          return true;
        }
      }
      return false;
    },
    clearPressed() {
      pressed.clear();
    },
    destroy() {
      target.removeEventListener('keydown', onKeyDown);
      target.removeEventListener('keyup', onKeyUp);
      target.removeEventListener('blur', onBlur);
    },
  };
}

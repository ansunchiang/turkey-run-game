// Keyboard input handler for WASD/Arrows movement, sprint, flap-dash, lure, pause, mute, and restart.

const PREVENT = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);

// Creates a keyboard state tracker for movement and one-shot actions.
export function createKeyboardInput(target = window) {
  const held = new Set();
  const pressed = new Set();
  const onDown = (e) => { if (PREVENT.has(e.code)) e.preventDefault(); if (!held.has(e.code)) pressed.add(e.code); held.add(e.code); };
  const onUp = (e) => held.delete(e.code);
  const onBlur = () => { held.clear(); pressed.clear(); };
  target.addEventListener('keydown', onDown);
  target.addEventListener('keyup', onUp);
  target.addEventListener('blur', onBlur);

  return {
    getMoveVector: () => ({
      x: (held.has('KeyD') || held.has('ArrowRight') ? 1 : 0) - (held.has('KeyA') || held.has('ArrowLeft') ? 1 : 0),
      y: (held.has('KeyS') || held.has('ArrowDown') ? 1 : 0) - (held.has('KeyW') || held.has('ArrowUp') ? 1 : 0),
    }),
    isSprintHeld: () => held.has('ShiftLeft') || held.has('ShiftRight'),
    consumePress: (code) => pressed.delete(code),
    consumeAny: (codes) => codes.some((c) => pressed.delete(c)),
    clearPressed: () => pressed.clear(),
    destroy: () => { target.removeEventListener('keydown', onDown); target.removeEventListener('keyup', onUp); target.removeEventListener('blur', onBlur); },
  };
}

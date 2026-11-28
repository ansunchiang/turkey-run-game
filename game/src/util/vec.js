// Lightweight 2D vector, scalar, and angle math helpers.

export const clamp = (v, min, max) => (v < min ? min : v > max ? max : v);
export const lerp = (a, b, t) => a + (b - a) * t;
export const distance = (ax, ay, bx, by) => Math.hypot(bx - ax, by - ay);
export const normalize = (x, y) => { const len = Math.hypot(x, y); return len < 1e-6 ? { x: 0, y: 0, len: 0 } : { x: x / len, y: y / len, len }; };
export const wrapAngle = (a) => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
export const angleDiff = (from, to) => wrapAngle(to - from);
export const rotateToward = (cur, target, maxStep) => { const d = angleDiff(cur, target); return Math.abs(d) <= maxStep ? target : wrapAngle(cur + Math.sign(d) * maxStep); };
export const pointInRect = (px, py, r) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;

// Stage 3: The Farmhouse Kitchen — counters, roaring cast-iron ovens, sliding/swinging knives, back door.

export function buildKitchenStage() {
  return {
    id: 'kitchen',
    theme: 'kitchen',
    width: 1700,
    height: 1060,
    spawn: { x: 145, y: 530 },
    exit: { x: 1585, y: 450, w: 95, h: 155, label: 'BACK DOOR' },
    farmerStartFacing: Math.PI,
    farmerPatrol: [
      { x: 640, y: 520 },
      { x: 420, y: 310 },
      { x: 960, y: 320 },
      { x: 1340, y: 520 },
      { x: 1040, y: 740 },
      { x: 470, y: 760 },
    ],
    obstacles: [
      { x: 350, y: 390, w: 180, h: 72, kind: 'counter', low: false },
      { x: 350, y: 620, w: 160, h: 42, kind: 'cart', low: true },
      { x: 700, y: 470, w: 220, h: 76, kind: 'counter', low: false },
      { x: 740, y: 240, w: 150, h: 42, kind: 'cart', low: true },
      { x: 1090, y: 380, w: 190, h: 72, kind: 'counter', low: false },
      { x: 1090, y: 670, w: 190, h: 72, kind: 'counter', low: false },
      { x: 1390, y: 240, w: 110, h: 120, kind: 'pantry', low: false },
      { x: 1390, y: 710, w: 110, h: 120, kind: 'pantry', low: false },
    ],
    hidingSpots: [
      { x: 270, y: 270, radius: 46, kind: 'barrel' },
      { x: 270, y: 800, radius: 46, kind: 'barrel' },
      { x: 635, y: 760, radius: 46, kind: 'crate' },
      { x: 985, y: 235, radius: 46, kind: 'barrel' },
      { x: 1320, y: 855, radius: 46, kind: 'crate' },
    ],
    puddles: [
      { x: 590, y: 365, rx: 60, ry: 34, kind: 'gravy' },
      { x: 955, y: 695, rx: 64, ry: 36, kind: 'gravy' },
      { x: 1345, y: 540, rx: 56, ry: 34, kind: 'gravy' },
    ],
    ovens: [
      {
        x: 525, y: 195, w: 124, h: 82, dir: 'down', style: 'iron',
        flameLength: 165, flameWidth: 76, idleTime: 1.5, warnTime: 0.75, fireTime: 1.65, initialOffset: 1.4,
      },
      {
        x: 795, y: 785, w: 124, h: 82, dir: 'up', style: 'iron',
        flameLength: 170, flameWidth: 76, idleTime: 1.5, warnTime: 0.75, fireTime: 1.65, initialOffset: 0.3,
      },
      {
        x: 1135, y: 195, w: 124, h: 82, dir: 'down', style: 'iron',
        flameLength: 165, flameWidth: 76, idleTime: 1.4, warnTime: 0.75, fireTime: 1.6, initialOffset: 2.3,
      },
    ],
    sliderKnives: [
      { ax: 360, ay: 520, bx: 650, by: 520, speed: 1.85, phase: 0.4 },
      { ax: 1030, ay: 550, bx: 1330, by: 550, speed: 2.0, phase: 1.8 },
    ],
    swingKnives: [
      { pivotX: 810, pivotY: 470, armLength: 106, baseAngle: -Math.PI * 0.5, sweep: 1.05, speed: 2.2, phase: 0 },
      { pivotX: 1455, pivotY: 360, armLength: 102, baseAngle: Math.PI * 0.5, sweep: 0.95, speed: 2.35, phase: 1.2 },
    ],
    barrels: [],
    pickups: [
      { x: 280, y: 525, kind: 'corn', grantsLure: true },
      { x: 465, y: 285, kind: 'corn', grantsLure: false },
      { x: 635, y: 635, kind: 'pumpkin' },
      { x: 815, y: 365, kind: 'corn', grantsLure: true },
      { x: 985, y: 500, kind: 'pumpkin' },
      { x: 1185, y: 290, kind: 'corn', grantsLure: false },
      { x: 1200, y: 815, kind: 'corn', grantsLure: true },
      { x: 1475, y: 530, kind: 'pumpkin' },
    ],
  };
}

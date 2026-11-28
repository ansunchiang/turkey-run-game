// Stage 2: The Barn — wooden stalls, hay lofts, rolling barrels, mud troughs, and hidden trapdoor.

export function buildBarnStage() {
  return {
    id: 'barn',
    theme: 'barn',
    width: 1680,
    height: 1040,
    spawn: { x: 145, y: 820 },
    exit: { x: 1495, y: 120, w: 120, h: 120, label: 'TRAPDOOR' },
    farmerStartFacing: Math.PI * 0.75,
    farmerPatrol: [
      { x: 650, y: 640 },
      { x: 380, y: 740 },
      { x: 440, y: 310 },
      { x: 980, y: 280 },
      { x: 1340, y: 420 },
      { x: 1180, y: 790 },
    ],
    obstacles: [
      // Stall walls (tall solid timber)
      { x: 310, y: 450, w: 230, h: 36, kind: 'stall', low: false },
      { x: 310, y: 150, w: 36, h: 210, kind: 'stall', low: false },
      { x: 690, y: 170, w: 36, h: 260, kind: 'stall', low: false },
      { x: 690, y: 540, w: 220, h: 36, kind: 'stall', low: false },
      { x: 1030, y: 360, w: 240, h: 36, kind: 'stall', low: false },
      { x: 1030, y: 640, w: 36, h: 240, kind: 'stall', low: false },
      // Low feeding troughs (turkey can Flap-Dash over them)
      { x: 450, y: 780, w: 140, h: 30, kind: 'trough', low: true },
      { x: 860, y: 250, w: 120, h: 30, kind: 'trough', low: true },
      { x: 1280, y: 560, w: 150, h: 30, kind: 'trough', low: true },
      // Hay lofts / stacked crates
      { x: 170, y: 150, w: 100, h: 90, kind: 'haybale', low: false },
      { x: 1380, y: 780, w: 130, h: 92, kind: 'haybale', low: false },
    ],
    hidingSpots: [
      { x: 255, y: 635, radius: 46, kind: 'haypile' },
      { x: 560, y: 310, radius: 46, kind: 'barrel' },
      { x: 785, y: 740, radius: 48, kind: 'haypile' },
      { x: 950, y: 480, radius: 46, kind: 'barrel' },
      { x: 1230, y: 230, radius: 48, kind: 'haypile' },
      { x: 1445, y: 455, radius: 46, kind: 'barrel' },
    ],
    puddles: [
      { x: 500, y: 615, rx: 64, ry: 38, kind: 'mud' },
      { x: 910, y: 690, rx: 68, ry: 40, kind: 'mud' },
      { x: 1170, y: 500, rx: 60, ry: 36, kind: 'mud' },
    ],
    ovens: [
      {
        x: 820,
        y: 860,
        w: 112,
        h: 74,
        dir: 'up',
        style: 'iron',
        flameLength: 165,
        flameWidth: 68,
        idleTime: 1.8,
        warnTime: 0.8,
        fireTime: 1.5,
        initialOffset: 0.6,
      },
    ],
    sliderKnives: [
      { ax: 750, ay: 455, bx: 990, by: 455, speed: 1.5, phase: 0.3 },
    ],
    swingKnives: [],
    barrels: [
      { ax: 590, ay: 140, bx: 590, by: 890, speed: 205, radius: 24 },
      { ax: 1120, ay: 145, bx: 1120, by: 595, speed: 220, radius: 24 },
      { ax: 1350, ay: 680, bx: 1580, by: 680, speed: 195, radius: 24 },
    ],
    pickups: [
      { x: 290, y: 760, kind: 'corn', grantsLure: true },
      { x: 430, y: 360, kind: 'pumpkin' },
      { x: 590, y: 500, kind: 'corn', grantsLure: false },
      { x: 810, y: 360, kind: 'corn', grantsLure: true },
      { x: 960, y: 800, kind: 'pumpkin' },
      { x: 1140, y: 290, kind: 'corn', grantsLure: false },
      { x: 1320, y: 450, kind: 'corn', grantsLure: true },
      { x: 1480, y: 340, kind: 'pumpkin' },
    ],
  };
}

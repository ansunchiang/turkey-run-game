// Central game configuration, autumn palette, physics tuning, and 3-stage metadata.

export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;
export const FIXED_DT = 1 / 60;
export const MAX_FRAME_DT = 0.05;

export const PALETTE = {
  ink: '#24140b', cream: '#fff4df', parchment: '#f6e1b9',
  burntOrange: '#d95b26', flameOrange: '#ff7b24', flameGold: '#ffd34e',
  mustard: '#e0a526', barnRed: '#a82c22', crimson: '#d92b2b',
  brownDark: '#4a2b18', brownMid: '#7d4a27', brownLight: '#b37a45',
  teal: '#1e7f7c', tealBright: '#36b5ae', grassLight: '#9ca844', grassDark: '#7a8a31',
  bushGreen: '#3b6e35', bushHighlight: '#5f9948', mud: '#5e432c',
  steel: '#dde5eb', steelShade: '#9aa8b5', kitchenLight: '#f5e6cc', kitchenTile: '#d99b66',
};

export const TURKEY_CONFIG = {
  radius: 22, walkSpeed: 192, sprintSpeed: 292, mudFactor: 0.56,
  dashSpeed: 495, dashDuration: 0.24, dashCooldown: 1.65,
  maxLives: 3, spawnMercySeconds: 2.0, invulnSeconds: 1.45,
  maxStamina: 100, staminaDrainPerSec: 38, staminaRegenPerSec: 25, staminaRegenStillBonus: 14,
  sprintNoiseRadius: 340, dashNoiseRadius: 270, startingLures: 2,
};

export const FARMER_CONFIG = {
  radius: 26, patrolSpeed: 124, searchSpeed: 158,
  chaseBaseSpeed: 214, chaseMaxSpeed: 262, chaseAccelPerSec: 4.2,
  visionRange: 340, visionHalfAngle: 0.62, closeRevealDist: 78,
  noticeDuration: 0.42, searchDuration: 3.4, grabDistance: 44, knifeCooldownBase: 3.8,
};

export const SCORE_VALUES = {
  corn: 50, pumpkin: 150, narrowEscape: 50, stageClearBase: 400, lifeBonus: 200, timeBonusPerSec: 8,
};

export const STAGES = [
  {
    id: 'farmyard', index: 0, title: 'Stage 1: The Farmyard',
    subtitle: 'Sneak across three farmyard zones, dodge brick ovens, and reach the road gate!',
    exitLabel: 'ROAD GATE', width: 3900, height: 1120, parTime: 56,
    farmerKnifeEnabled: true, farmerKnifeCooldown: 4.5,
  },
  {
    id: 'barn', index: 1, title: 'Stage 2: The Barn',
    subtitle: 'Outsmart the sniffing barn hound, dodge rolling barrels, and drop down the trapdoor!',
    exitLabel: 'TRAPDOOR', width: 4000, height: 1140, parTime: 60,
    farmerKnifeEnabled: true, farmerKnifeCooldown: 3.9,
  },
  {
    id: 'kitchen', index: 2, title: 'Stage 3: The Farmhouse Kitchen',
    subtitle: 'Time roaring cast-iron oven waves and flying carving knives to reach the back door!',
    exitLabel: 'BACK DOOR', width: 4100, height: 1160, parTime: 64,
    farmerKnifeEnabled: true, farmerKnifeCooldown: 3.2,
  },
];

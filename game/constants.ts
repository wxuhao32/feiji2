
export const CANVAS_WIDTH = 540;
export const CANVAS_HEIGHT = 960;

// 调整后的物理参数：更强调操控的细腻感
export const PLAYER_ACCEL = 0.8; 
export const PLAYER_FRICTION = 0.88;
export const PLAYER_MAX_VEL = 6; // 降低最大速度，防止失控

export const PLAYER_MAX_HEALTH = 4;
export const PLAYER_START_POS = { x: CANVAS_WIDTH / 2, y: CANVAS_HEIGHT - 120 };

export const ENEMY_SPAWN_INTERVAL = 1500;
export const BOSS_SPAWN_SCORE = 20000;

export const COLORS = {
  PLAYER_GLOW: '#00F0FF',
  BULLET_CYAN: '#00FFFF',
  BULLET_RED: '#FF4444',
  EXPLOSION: ['#FFFFFF', '#FFDD00', '#FF4400'],
  ENEMY_BASIC: '#94A3B8', // 冷色调工业感
  // Fix: Added missing enemy variant colors
  ENEMY_ELITE: '#6366F1',
  ENEMY_BOSS: '#BE123C',
  ENEMY_CORE: '#EF4444',
  CLOUD: 'rgba(255, 255, 255, 0.7)'
};

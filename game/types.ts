
export enum GameState {
  MENU,
  PLAYING,
  GAME_OVER,
  PAUSED
}

export enum WeaponType {
  STANDARD = 'STANDARD',
  SPREAD = 'SPREAD',
  LASER = 'LASER',
  MISSILE = 'MISSILE'
}

export enum EnemyType {
  BASIC = 'BASIC',
  ELITE = 'ELITE',
  BOSS = 'BOSS'
}

export interface Vector2D {
  x: number;
  y: number;
}

export interface GameEntity {
  id: string;
  pos: Vector2D;
  vel: Vector2D;
  width: number;
  height: number;
  hp: number;
  maxHp: number;
  active: boolean;
}

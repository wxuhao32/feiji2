
import { Vector2D, WeaponType, EnemyType } from './types';
import { CANVAS_WIDTH, CANVAS_HEIGHT, COLORS } from './constants';

export class Projectile {
  pos: Vector2D = { x: 0, y: 0 };
  vel: Vector2D = { x: 0, y: 0 };
  active: boolean = false;
  isPlayer: boolean = false;
  width: number = 4;
  height: number = 12;
  // Fix: Use BULLET_CYAN instead of PLAYER_BULLET as it matches constants.ts
  color: string = COLORS.BULLET_CYAN;

  init(pos: Vector2D, vel: Vector2D, isPlayer: boolean, color: string) {
    this.pos = { ...pos };
    this.vel = { ...vel };
    this.isPlayer = isPlayer;
    this.color = color;
    this.active = true;
  }

  update() {
    if (!this.active) return;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    if (this.pos.y < -50 || this.pos.y > CANVAS_HEIGHT + 50 || this.pos.x < -50 || this.pos.x > CANVAS_WIDTH + 50) {
      this.active = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.active) return;
    ctx.shadowBlur = 10;
    ctx.shadowColor = this.color;
    ctx.fillStyle = this.color;
    ctx.fillRect(this.pos.x - this.width / 2, this.pos.y - this.height / 2, this.width, this.height);
    ctx.shadowBlur = 0;
  }
}

export class Enemy {
  pos: Vector2D = { x: 0, y: 0 };
  vel: Vector2D = { x: 0, y: 0 };
  active: boolean = false;
  hp: number = 1;
  maxHp: number = 1;
  width: number = 40;
  height: number = 40;
  type: EnemyType = EnemyType.BASIC;
  // This color is now defined in constants.ts
  color: string = COLORS.ENEMY_BASIC;
  scoreValue: number = 100;
  lastShootTime: number = 0;
  shootCooldown: number = 2000;

  init(x: number, y: number, type: EnemyType) {
    this.pos = { x, y };
    this.type = type;
    this.active = true;
    this.lastShootTime = Date.now() + Math.random() * 2000;

    switch (type) {
      case EnemyType.BASIC:
        this.maxHp = 1;
        this.vel = { x: (Math.random() - 0.5) * 2, y: 2 };
        this.color = COLORS.ENEMY_BASIC;
        this.scoreValue = 100;
        this.width = 40;
        this.height = 30;
        break;
      case EnemyType.ELITE:
        this.maxHp = 5;
        this.vel = { x: (Math.random() - 0.5) * 4, y: 1.5 };
        this.color = COLORS.ENEMY_ELITE;
        this.scoreValue = 500;
        this.width = 50;
        this.height = 40;
        break;
      case EnemyType.BOSS:
        this.maxHp = 50;
        this.vel = { x: 1, y: 0.5 };
        this.color = COLORS.ENEMY_BOSS;
        this.scoreValue = 5000;
        this.width = 120;
        this.height = 80;
        this.pos.x = CANVAS_WIDTH / 2;
        this.pos.y = -100;
        break;
    }
    this.hp = this.maxHp;
  }

  update() {
    if (!this.active) return;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;

    if (this.type === EnemyType.BOSS) {
      if (this.pos.y < 150) this.pos.y += 1;
      if (this.pos.x < 100 || this.pos.x > CANVAS_WIDTH - 100) this.vel.x *= -1;
    } else {
      if (this.pos.x < 0 || this.pos.x > CANVAS_WIDTH) this.vel.x *= -1;
      if (this.pos.y > CANVAS_HEIGHT + 100) this.active = false;
    }
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.active) return;
    ctx.save();
    ctx.translate(this.pos.x, this.pos.y);
    
    // Draw body
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.moveTo(0, this.height / 2);
    ctx.lineTo(-this.width / 2, -this.height / 2);
    ctx.lineTo(this.width / 2, -this.height / 2);
    ctx.closePath();
    ctx.fill();

    // Health bar for Boss/Elite
    if (this.maxHp > 1) {
      const barWidth = this.width;
      const hpWidth = (this.hp / this.maxHp) * barWidth;
      ctx.fillStyle = 'rgba(0,0,0,0.5)';
      ctx.fillRect(-barWidth / 2, -this.height / 2 - 10, barWidth, 4);
      ctx.fillStyle = '#FF0000';
      ctx.fillRect(-barWidth / 2, -this.height / 2 - 10, hpWidth, 4);
    }
    
    ctx.restore();
  }
}

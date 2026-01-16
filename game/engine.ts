
import { 
  CANVAS_WIDTH, 
  CANVAS_HEIGHT, 
  PLAYER_MAX_HEALTH, 
  PLAYER_START_POS, 
  PLAYER_ACCEL, 
  PLAYER_FRICTION, 
  PLAYER_MAX_VEL,
  COLORS,
  BOSS_SPAWN_SCORE
} from './constants';
import { Projectile, Enemy } from './entities';
import { ParticleSystem } from './particles';
import { WeaponType, EnemyType, Vector2D } from './types';
import { audioManager } from './audio';

export class GameEngine {
  ctx: CanvasRenderingContext2D;
  playerPos: Vector2D = { ...PLAYER_START_POS };
  playerVel: Vector2D = { x: 0, y: 0 };
  playerHp: number = PLAYER_MAX_HEALTH;
  score: number = 0;
  weaponLevel: number = 1;
  
  projectiles: Projectile[] = Array.from({ length: 200 }, () => new Projectile());
  enemies: Enemy[] = Array.from({ length: 30 }, () => new Enemy());
  particles: ParticleSystem = new ParticleSystem(800);

  keys: Set<string> = new Set();
  isFiring: boolean = false;
  lastShootTime: number = 0;
  lastSpawnTime: number = 0;
  isInvulnerable: boolean = false;
  invulnTimer: number = 0;

  // 触控相关
  lastTouchPos: Vector2D | null = null;

  // 视觉元素：动态白云
  clouds: { x: number, y: number, r: number, speed: number, alpha: number }[] = [];

  onScoreUpdate: (s: number) => void;
  onHealthUpdate: (h: number) => void;
  onWeaponUpdate: (w: number) => void;
  onGameOver: (s: number) => void;
  onHit: () => void;

  private boundKeyDown: (e: KeyboardEvent) => void;
  private boundKeyUp: (e: KeyboardEvent) => void;
  private boundMouseDown: (e: MouseEvent) => void;
  private boundMouseUp: (e: MouseEvent) => void;

  constructor(
    ctx: CanvasRenderingContext2D,
    callbacks: {
      onScoreUpdate: (s: number) => void;
      onHealthUpdate: (h: number) => void;
      onWeaponUpdate: (w: number) => void;
      onGameOver: (s: number) => void;
      onHit: () => void;
    }
  ) {
    this.ctx = ctx;
    this.onScoreUpdate = callbacks.onScoreUpdate;
    this.onHealthUpdate = callbacks.onHealthUpdate;
    this.onWeaponUpdate = callbacks.onWeaponUpdate;
    this.onGameOver = callbacks.onGameOver;
    this.onHit = callbacks.onHit;

    this.initClouds();

    // 绑定事件以便后续移除
    this.boundKeyDown = (e) => this.keys.add(e.key.toLowerCase());
    this.boundKeyUp = (e) => this.keys.delete(e.key.toLowerCase());
    this.boundMouseDown = (e) => { if(e.button === 0) this.isFiring = true; };
    this.boundMouseUp = (e) => { if(e.button === 0) this.isFiring = false; };

    this.setupInput();
  }

  private initClouds() {
    for (let i = 0; i < 15; i++) {
      this.clouds.push({
        x: Math.random() * CANVAS_WIDTH,
        y: Math.random() * CANVAS_HEIGHT,
        r: 40 + Math.random() * 100,
        speed: 0.5 + Math.random() * 2,
        alpha: 0.2 + Math.random() * 0.5
      });
    }
  }

  private setupInput() {
    window.addEventListener('keydown', this.boundKeyDown);
    window.addEventListener('keyup', this.boundKeyUp);
    window.addEventListener('mousedown', this.boundMouseDown);
    window.addEventListener('mouseup', this.boundMouseUp);

    const canvas = this.ctx.canvas;
    canvas.addEventListener('touchstart', this.handleTouchStart, { passive: false });
    canvas.addEventListener('touchmove', this.handleTouchMove, { passive: false });
    canvas.addEventListener('touchend', this.handleTouchEnd, { passive: false });
  }

  public destroy() {
    window.removeEventListener('keydown', this.boundKeyDown);
    window.removeEventListener('keyup', this.boundKeyUp);
    window.removeEventListener('mousedown', this.boundMouseDown);
    window.removeEventListener('mouseup', this.boundMouseUp);
    
    const canvas = this.ctx.canvas;
    canvas.removeEventListener('touchstart', this.handleTouchStart);
    canvas.removeEventListener('touchmove', this.handleTouchMove);
    canvas.removeEventListener('touchend', this.handleTouchEnd);
  }

  private handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    const rect = this.ctx.canvas.getBoundingClientRect();
    this.lastTouchPos = {
      x: (touch.clientX - rect.left) * (CANVAS_WIDTH / rect.width),
      y: (touch.clientY - rect.top) * (CANVAS_HEIGHT / rect.height)
    };
  };

  private handleTouchMove = (e: TouchEvent) => {
    e.preventDefault();
    if (!this.lastTouchPos) return;
    const touch = e.touches[0];
    const rect = this.ctx.canvas.getBoundingClientRect();
    const currentX = (touch.clientX - rect.left) * (CANVAS_WIDTH / rect.width);
    const currentY = (touch.clientY - rect.top) * (CANVAS_HEIGHT / rect.height);
    
    const dx = currentX - this.lastTouchPos.x;
    const dy = currentY - this.lastTouchPos.y;

    this.playerPos.x += dx;
    this.playerPos.y += dy;

    this.lastTouchPos = { x: currentX, y: currentY };
  };

  private handleTouchEnd = () => {
    this.lastTouchPos = null;
  };

  public setFiring(firing: boolean) {
    this.isFiring = firing;
  }

  public update(dt: number) {
    // 物理驱动移动 (键盘)
    let ax = 0, ay = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) ax -= PLAYER_ACCEL;
    if (this.keys.has('arrowright') || this.keys.has('d')) ax += PLAYER_ACCEL;
    if (this.keys.has('arrowup') || this.keys.has('w')) ay -= PLAYER_ACCEL;
    if (this.keys.has('arrowdown') || this.keys.has('s')) ay += PLAYER_ACCEL;

    this.playerVel.x += ax;
    this.playerVel.y += ay;
    this.playerVel.x *= PLAYER_FRICTION;
    this.playerVel.y *= PLAYER_FRICTION;

    this.playerPos.x += this.playerVel.x;
    this.playerPos.y += this.playerVel.y;

    this.playerPos.x = Math.max(30, Math.min(CANVAS_WIDTH - 30, this.playerPos.x));
    this.playerPos.y = Math.max(30, Math.min(CANVAS_HEIGHT - 30, this.playerPos.y));

    if (this.isFiring) {
      this.shoot();
    }
    
    this.spawnEnemy();
    this.projectiles.forEach(p => p.update());
    this.enemies.forEach(e => e.update());
    this.particles.update();
    this.checkCollisions();

    this.clouds.forEach(c => {
      c.y += c.speed;
      if (c.y > CANVAS_HEIGHT + 150) {
        c.y = -200;
        c.x = Math.random() * CANVAS_WIDTH;
      }
    });

    if (this.isInvulnerable) {
      this.invulnTimer -= dt;
      if (this.invulnTimer <= 0) this.isInvulnerable = false;
    }
  }

  private spawnEnemy() {
    const now = Date.now();
    const spawnRate = Math.max(500, 1800 - (this.score / 60));
    if (now - this.lastSpawnTime > spawnRate) {
      const e = this.enemies.find(en => !en.active);
      if (e) {
        let type = EnemyType.BASIC;
        if (this.score > 4000 && Math.random() > 0.7) type = EnemyType.ELITE;
        if (this.score > BOSS_SPAWN_SCORE && !this.enemies.some(en => en.type === EnemyType.BOSS && en.active)) {
           type = EnemyType.BOSS;
        }
        e.init(Math.random() * (CANVAS_WIDTH - 80) + 40, -100, type);
      }
      this.lastSpawnTime = now;
    }
  }

  private shoot() {
    const now = Date.now();
    const cooldown = 140;
    if (now - this.lastShootTime > cooldown) {
      audioManager.playShoot();
      const fire = (vx: number, vy: number, ox: number = 0) => {
        const p = this.projectiles.find(pr => !pr.active);
        if (p) p.init({ x: this.playerPos.x + ox, y: this.playerPos.y - 40 }, { x: vx, y: vy }, true, COLORS.BULLET_CYAN);
      };

      if (this.weaponLevel === 1) {
        fire(0, -18);
      } else if (this.weaponLevel === 2) {
        fire(-2, -17, -15);
        fire(2, -17, 15);
      } else {
        fire(0, -18, 0);
        fire(-4, -16, -20);
        fire(4, -16, 20);
        fire(-8, -14, -25);
        fire(8, -14, 25);
      }
      this.lastShootTime = now;
    }
  }

  private checkCollisions() {
    this.projectiles.forEach(p => {
      if (!p.active) return;
      if (p.isPlayer) {
        this.enemies.forEach(e => {
          if (!e.active) return;
          const dx = p.pos.x - e.pos.x;
          const dy = p.pos.y - e.pos.y;
          if (Math.hypot(dx, dy) < (e.width / 2 + 15)) {
            p.active = false;
            e.hp--;
            this.particles.emit(p.pos, '#FFF', 3, 3, 1);
            if (e.hp <= 0) {
              e.active = false;
              this.score += e.scoreValue;
              this.onScoreUpdate(this.score);
              this.particles.emit(e.pos, '#FFDD00', 25, 8, 4);
              audioManager.playExplosion();
              if (this.score > 0 && this.score % 5000 === 0) {
                this.weaponLevel = Math.min(3, this.weaponLevel + 1);
                this.onWeaponUpdate(this.weaponLevel);
              }
            }
          }
        });
      } else {
        const dx = p.pos.x - this.playerPos.x;
        const dy = p.pos.y - this.playerPos.y;
        if (Math.hypot(dx, dy) < 20 && !this.isInvulnerable) {
          p.active = false;
          this.takeDamage();
        }
      }
    });

    this.enemies.forEach(e => {
      if (!e.active) return;
      if (Math.hypot(this.playerPos.x - e.pos.x, this.playerPos.y - e.pos.y) < 45 && !this.isInvulnerable) {
        this.takeDamage();
        e.hp -= 10;
        if (e.hp <= 0) e.active = false;
      }
    });
  }

  private takeDamage() {
    this.playerHp--;
    this.onHealthUpdate(this.playerHp);
    this.onHit();
    this.isInvulnerable = true;
    this.invulnTimer = 2000;
    audioManager.playExplosion();
    this.particles.emit(this.playerPos, '#FF2222', 40, 10, 3);
    if (this.playerHp <= 0) this.onGameOver(this.score);
  }

  public draw() {
    if (!this.ctx) return;
    
    // 背景
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    skyGrad.addColorStop(0, '#0C4A6E');
    skyGrad.addColorStop(1, '#075985');
    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    
    // 云层
    this.clouds.forEach(c => {
      this.drawCloud(c.x, c.y, c.r, c.alpha);
    });

    // 实体
    this.projectiles.forEach(p => p.draw(this.ctx));
    this.enemies.forEach(e => this.drawEnemy(e));
    this.particles.draw(this.ctx);

    // 玩家
    if (!this.isInvulnerable || Math.floor(Date.now() / 100) % 2 === 0) {
      this.drawPlayer();
    }
  }

  private drawCloud(x: number, y: number, r: number, alpha: number) {
    this.ctx.save();
    this.ctx.globalAlpha = alpha;
    const grad = this.ctx.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, '#FFFFFF');
    grad.addColorStop(0.6, '#F8FAFC');
    grad.addColorStop(1, 'transparent');
    this.ctx.fillStyle = grad;
    this.ctx.beginPath();
    this.ctx.arc(x, y, r, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.restore();
  }

  private drawEnemy(e: Enemy) {
    if (!e.active) return;
    this.ctx.save();
    this.ctx.translate(e.pos.x, e.pos.y);
    
    this.ctx.fillStyle = e.color;
    this.ctx.beginPath();
    this.ctx.moveTo(0, e.height / 2);
    this.ctx.lineTo(-e.width / 2, -e.height / 2);
    this.ctx.lineTo(-e.width / 4, -e.height / 3);
    this.ctx.lineTo(e.width / 4, -e.height / 3);
    this.ctx.lineTo(e.width / 2, -e.height / 2);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = COLORS.ENEMY_CORE;
    this.ctx.shadowBlur = 10;
    this.ctx.shadowColor = COLORS.ENEMY_CORE;
    this.ctx.beginPath();
    this.ctx.arc(0, 0, 4, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }

  private drawPlayer() {
    this.ctx.save();
    this.ctx.translate(this.playerPos.x, this.playerPos.y);
    this.ctx.rotate(this.playerVel.x * 0.04);

    const fireH = 20 + Math.random() * 20;
    const fireGrad = this.ctx.createLinearGradient(0, 15, 0, 15 + fireH);
    fireGrad.addColorStop(0, '#00F0FF');
    fireGrad.addColorStop(1, 'transparent');
    this.ctx.fillStyle = fireGrad;
    this.ctx.beginPath();
    this.ctx.moveTo(-10, 15);
    this.ctx.lineTo(0, 15 + fireH);
    this.ctx.lineTo(10, 15);
    this.ctx.fill();

    this.ctx.shadowBlur = 15;
    this.ctx.shadowColor = COLORS.PLAYER_GLOW;
    this.ctx.fillStyle = '#FFFFFF';
    this.ctx.beginPath();
    this.ctx.moveTo(0, -40);
    this.ctx.lineTo(-25, 10);
    this.ctx.lineTo(-10, 5);
    this.ctx.lineTo(10, 5);
    this.ctx.lineTo(25, 10);
    this.ctx.closePath();
    this.ctx.fill();

    this.ctx.fillStyle = '#0EA5E9';
    this.ctx.beginPath();
    this.ctx.ellipse(0, -15, 6, 15, 0, 0, Math.PI * 2);
    this.ctx.fill();

    this.ctx.restore();
  }
}

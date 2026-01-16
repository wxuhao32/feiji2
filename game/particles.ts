
import { Vector2D } from './types';

export class Particle {
  pos: Vector2D;
  vel: Vector2D;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  active: boolean = false;

  constructor() {
    this.pos = { x: 0, y: 0 };
    this.vel = { x: 0, y: 0 };
    this.life = 0;
    this.maxLife = 0;
    this.color = '#FFF';
    this.size = 2;
  }

  init(pos: Vector2D, vel: Vector2D, color: string, life: number, size: number) {
    this.pos = { ...pos };
    this.vel = { ...vel };
    this.color = color;
    this.maxLife = life;
    this.life = life;
    this.size = size;
    this.active = true;
  }

  update() {
    if (!this.active) return;
    this.pos.x += this.vel.x;
    this.pos.y += this.vel.y;
    this.life--;
    if (this.life <= 0) this.active = false;
  }

  draw(ctx: CanvasRenderingContext2D) {
    if (!this.active) return;
    const alpha = this.life / this.maxLife;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.fillStyle = this.color;
    ctx.beginPath();
    ctx.arc(this.pos.x, this.pos.y, this.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export class ParticleSystem {
  particles: Particle[];
  
  constructor(maxCount: number) {
    this.particles = Array.from({ length: maxCount }, () => new Particle());
  }

  emit(pos: Vector2D, color: string, count: number = 5, speed: number = 2, size: number = 2) {
    let emitted = 0;
    for (const p of this.particles) {
      if (!p.active) {
        const angle = Math.random() * Math.PI * 2;
        const s = Math.random() * speed + 1;
        p.init(
          pos,
          { x: Math.cos(angle) * s, y: Math.sin(angle) * s },
          color,
          Math.random() * 20 + 20,
          size
        );
        emitted++;
        if (emitted >= count) break;
      }
    }
  }

  update() {
    for (const p of this.particles) p.update();
  }

  draw(ctx: CanvasRenderingContext2D) {
    for (const p of this.particles) p.draw(ctx);
  }
}

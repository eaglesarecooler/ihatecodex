import { GRAVITY } from '../utils/constants.js';

export class Player {
  constructor() { this.reset(); }

  reset() {
    this.x = 120;
    this.y = 320;
    this.w = 34;
    this.h = 34;
    this.vx = 470;
    this.vy = 0;
    this.gravity = 1;
    this.rotation = 0;
    this.onGround = false;
    this.mode = 'cube';
    this.size = 1;
    this.dead = false;
    this.dual = false;
    this.mirror = false;
    this.trail = [];
  }

  setMode(mode) { this.mode = mode; }

  jump(strength = 760) {
    if (this.mode === 'ship') {
      this.vy -= 260 * this.gravity;
      return;
    }
    if (this.mode === 'wave') return;
    this.vy = -strength * this.gravity;
    this.onGround = false;
  }

  applyGravity(dt, holding) {
    const g = GRAVITY * this.gravity;
    switch (this.mode) {
      case 'ship':
        this.vy += (holding ? -g * 0.42 : g * 0.26) * dt;
        break;
      case 'ufo':
        this.vy += g * dt;
        break;
      case 'wave':
        this.vy = (holding ? -560 : 560) * this.gravity;
        break;
      case 'robot':
      case 'cube':
      case 'ball':
      case 'spider':
      default:
        this.vy += g * dt;
    }
  }

  update(dt) {
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    this.rotation += dt * (this.mode === 'wave' ? 0 : this.vx * 0.05);
    this.trail.push({ x: this.x + this.w * 0.5, y: this.y + this.h * 0.5, t: 1 });
    if (this.trail.length > 36) this.trail.shift();
    for (const p of this.trail) p.t -= dt * 2.8;
    this.trail = this.trail.filter((p) => p.t > 0);
  }

  getRect() { return { x: this.x, y: this.y, w: this.w * this.size, h: this.h * this.size }; }
}

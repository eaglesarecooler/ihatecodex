export class ParticleSystem {
  constructor() { this.items = []; }

  burst(x, y, color = '#ffffff', count = 20) {
    for (let i = 0; i < count; i++) {
      this.items.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 460,
        vy: (Math.random() - 0.5) * 460,
        t: 1,
        color,
        size: 2 + Math.random() * 4,
      });
    }
  }

  update(dt) {
    for (const p of this.items) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 900 * dt;
      p.t -= dt * 2;
    }
    this.items = this.items.filter((p) => p.t > 0);
  }
}

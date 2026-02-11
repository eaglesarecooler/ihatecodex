import { lerp } from '../utils/math.js';

export class CameraSystem {
  constructor() {
    this.x = 0;
    this.y = 0;
    this.shakePower = 0;
    this.followStrength = 0.12;
  }

  shake(amount) {
    this.shakePower = Math.max(this.shakePower, amount);
  }

  update(target, dt) {
    const tx = target.x - 220;
    const ty = target.y - 190;
    this.x = lerp(this.x, tx, this.followStrength);
    this.y = lerp(this.y, ty, this.followStrength);
    this.shakePower = Math.max(0, this.shakePower - dt * 8);
  }

  applied() {
    return {
      x: this.x + (Math.random() - 0.5) * this.shakePower,
      y: this.y + (Math.random() - 0.5) * this.shakePower,
    };
  }
}

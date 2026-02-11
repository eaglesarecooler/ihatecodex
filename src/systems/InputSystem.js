export class InputSystem {
  constructor() {
    this.down = new Set();
    this.pressed = new Set();
    this.mouse = { x: 0, y: 0, down: false, pressed: false, wheel: 0 };
    window.addEventListener('keydown', (e) => {
      if (!this.down.has(e.code)) this.pressed.add(e.code);
      this.down.add(e.code);
    });
    window.addEventListener('keyup', (e) => {
      this.down.delete(e.code);
    });
    window.addEventListener('mousedown', () => {
      if (!this.mouse.down) this.mouse.pressed = true;
      this.mouse.down = true;
    });
    window.addEventListener('mouseup', () => {
      this.mouse.down = false;
    });
    window.addEventListener('mousemove', (e) => {
      this.mouse.x = e.clientX;
      this.mouse.y = e.clientY;
    });
    window.addEventListener('wheel', (e) => {
      this.mouse.wheel += Math.sign(e.deltaY);
    });
  }
  isDown(code) { return this.down.has(code); }
  wasPressed(code) { return this.pressed.has(code); }
  anyJumpDown() {
    return this.isDown('Space') || this.isDown('ArrowUp') || this.isDown('KeyW') || this.mouse.down;
  }
  anyJumpPressed() {
    return this.wasPressed('Space') || this.wasPressed('ArrowUp') || this.wasPressed('KeyW') || this.mouse.pressed;
  }
  endFrame() {
    this.pressed.clear();
    this.mouse.pressed = false;
    this.mouse.wheel = 0;
  }
}

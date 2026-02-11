export class GameObject {
  constructor(type, x, y, props = {}) {
    this.type = type;
    this.x = x;
    this.y = y;
    this.w = props.w ?? 40;
    this.h = props.h ?? 40;
    this.rotation = props.rotation ?? 0;
    this.scale = props.scale ?? 1;
    this.group = props.group ?? 0;
    this.layer = props.layer ?? 0;
    this.z = props.z ?? 0;
    this.color = props.color ?? null;
    this.id = props.id ?? crypto.randomUUID();
    this.enabled = props.enabled ?? true;
    this.data = props.data ?? {};
  }

  rect() {
    return {
      x: this.x,
      y: this.y,
      w: this.w * this.scale,
      h: this.h * this.scale,
    };
  }
}

export class TriggerSystem {
  constructor(world) {
    this.world = world;
    this.activeTweens = [];
    this.fired = new Set();
  }

  reset() {
    this.activeTweens = [];
    this.fired.clear();
  }

  update(dt) {
    const level = this.world.currentLevel;
    const px = this.world.player.x;
    for (const trigger of level.triggers) {
      const key = `${trigger.type}:${trigger.x}:${trigger.targetGroup}`;
      if (this.fired.has(key) || px < trigger.x) continue;
      this.fired.add(key);
      this.fire(trigger);
    }

    this.activeTweens = this.activeTweens.filter((tween) => {
      tween.elapsed += dt;
      const t = Math.min(1, tween.elapsed / tween.duration);
      tween.apply(t);
      return t < 1;
    });
  }

  fire(trigger) {
    const targets = this.world.currentLevel.objects.filter((o) => o.group === trigger.targetGroup);
    const duration = trigger.duration || 0.5;
    switch (trigger.type) {
      case 'move':
        for (const obj of targets) {
          const sx = obj.x;
          const sy = obj.y;
          const dx = trigger.amount;
          this.activeTweens.push({ elapsed: 0, duration, apply: (t) => { obj.x = sx + dx * t; obj.y = sy - dx * 0.2 * t; } });
        }
        break;
      case 'rotate':
        for (const obj of targets) {
          const s = obj.rotation;
          this.activeTweens.push({ elapsed: 0, duration, apply: (t) => { obj.rotation = s + trigger.amount * t; } });
        }
        break;
      case 'scale':
        for (const obj of targets) {
          const s = obj.scale;
          this.activeTweens.push({ elapsed: 0, duration, apply: (t) => { obj.scale = s + (trigger.amount / 100) * t; } });
        }
        break;
      case 'alpha':
        for (const obj of targets) {
          obj.data.alpha = Math.max(0, Math.min(1, (trigger.amount % 100) / 100));
        }
        break;
      case 'color':
        for (const obj of targets) obj.color = trigger.color;
        break;
      case 'pulse':
        this.world.camera.shake(4);
        break;
      case 'toggle':
        for (const obj of targets) obj.enabled = !obj.enabled;
        break;
      case 'spawn':
        if (targets.length) {
          const clone = structuredClone(targets[0]);
          clone.id = crypto.randomUUID();
          clone.x += 120;
          this.world.currentLevel.objects.push(clone);
        }
        break;
      case 'follow':
        this.world.camera.followStrength = 0.05 + (trigger.amount / 600);
        break;
      default:
        break;
    }
    this.world.audio.playHit();
  }
}

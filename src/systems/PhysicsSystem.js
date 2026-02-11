import { aabb, slopeHeightAt } from '../utils/math.js';

export class PhysicsSystem {
  constructor(world) {
    this.world = world;
  }

  step(player, dt, inputHeld) {
    player.onGround = false;
    player.applyGravity(dt, inputHeld);

    const previousX = player.x;
    const previousY = player.y;
    player.update(dt);

    const objects = this.world.currentLevel.objects.filter((o) => o.enabled);

    for (const obj of objects) {
      const rect = obj.rect();
      if (!aabb(player.getRect(), rect)) continue;

      if (obj.type === 'block' || obj.type === 'platform') {
        this.resolveBlock(player, rect, previousY);
      } else if (obj.type === 'slope') {
        this.resolveSlope(player, obj);
      } else if (obj.type === 'spike' || obj.type === 'saw') {
        player.dead = true;
      } else if (obj.type === 'orb') {
        this.world.state.nearOrb = obj;
      } else if (obj.type === 'pad') {
        this.applyPad(player, obj);
      } else if (obj.type === 'portal') {
        this.applyPortal(player, obj);
      }
    }

    if (player.y > 900 || player.y < -500) player.dead = true;
    if (player.x > this.world.currentLevel.length) this.world.finishLevel();

    this.world.state.progress = Math.max(0, Math.min(1, player.x / this.world.currentLevel.length));
    this.world.state.percent = Math.floor(this.world.state.progress * 100);

    if (Math.abs(player.y - previousY) > 800 || Math.abs(player.x - previousX) > 1000) {
      player.dead = true;
    }
  }

  resolveBlock(player, rect, prevY) {
    const pr = player.getRect();
    const fallingDown = player.vy * player.gravity > 0;
    if (fallingDown && prevY + pr.h <= rect.y + 8) {
      player.y = rect.y - pr.h;
      player.vy = 0;
      player.onGround = true;
      if (player.mode === 'ball' && this.world.input.anyJumpPressed()) {
        player.gravity *= -1;
      }
      return;
    }
    if (!fallingDown && prevY >= rect.y + rect.h - 8) {
      player.y = rect.y + rect.h;
      player.vy = 0;
      player.onGround = true;
      return;
    }
    if (player.mode !== 'ship' && player.mode !== 'wave') player.dead = true;
  }

  resolveSlope(player, slopeObj) {
    const slope = { ...slopeObj.rect(), dir: slopeObj.data.dir || 'up' };
    const footX = player.x + player.w * 0.5;
    if (footX < slope.x || footX > slope.x + slope.w) return;
    const height = slopeHeightAt(footX, slope);
    if (player.gravity > 0) {
      const foot = player.y + player.h;
      if (foot > height - 2 && foot < height + 32) {
        player.y = height - player.h;
        player.vy = 0;
        player.onGround = true;
      }
    } else {
      const head = player.y;
      if (head < height + 2 && head > height - 32) {
        player.y = height;
        player.vy = 0;
        player.onGround = true;
      }
    }
  }

  applyPad(player, pad) {
    const map = { yellow: 820, pink: 620, red: 960 };
    player.jump(map[pad.data.pad] ?? 800);
    this.world.audio.playJump();
  }

  applyPortal(player, portal) {
    const k = portal.data.kind;
    const v = portal.data.value;
    if (portal.data._usedAt === this.world.state.tick) return;
    portal.data._usedAt = this.world.state.tick;
    if (k === 'mode') player.setMode(v);
    else if (k === 'gravity') player.gravity = v;
    else if (k === 'speed') player.vx = 470 * v;
    else if (k === 'size') player.size = v;
    else if (k === 'dual') player.dual = !!v;
    else if (k === 'mirror') player.mirror = !!v;
    this.world.camera.shake(2);
    this.world.audio.playHit();
  }
}

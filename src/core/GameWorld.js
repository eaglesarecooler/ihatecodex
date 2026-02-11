import { Player } from '../entities/Player.js';
import { PhysicsSystem } from '../systems/PhysicsSystem.js';
import { TriggerSystem } from '../systems/TriggerSystem.js';
import { CameraSystem } from '../systems/CameraSystem.js';
import { ParticleSystem } from '../systems/ParticleSystem.js';
import { EditorSystem } from '../editor/EditorSystem.js';

export class GameWorld {
  constructor({ levels, audio, settings, input }) {
    this.levels = levels;
    this.audio = audio;
    this.settings = settings;
    this.input = input;
    this.mode = 'play';
    this.paused = false;

    this.player = new Player();
    this.currentLevel = structuredClone(levels[0]);
    this.physics = new PhysicsSystem(this);
    this.triggers = new TriggerSystem(this);
    this.camera = new CameraSystem();
    this.particles = new ParticleSystem();
    this.editor = new EditorSystem(this);

    this.state = {
      progress: 0,
      percent: 0,
      tick: 0,
      nearOrb: null,
      practice: false,
      checkpoints: [],
    };
  }

  loadLevel(index) {
    this.currentLevel = structuredClone(this.levels[index]);
    this.restart();
    this.audio.startMusic(this.currentLevel.songBpm);
  }

  restart() {
    this.player.reset();
    this.state.progress = 0;
    this.state.percent = 0;
    this.state.tick = 0;
    this.state.nearOrb = null;
    this.triggers.reset();
    this.camera.x = 0;
    this.camera.y = 0;
  }

  finishLevel() {
    this.paused = true;
    this.audio.playHit();
  }

  toggleEditor() {
    this.mode = this.mode === 'editor' ? 'play' : 'editor';
    if (this.mode === 'editor') this.editor.enter();
  }

  saveCheckpoint() {
    this.state.checkpoints.push({
      x: this.player.x,
      y: this.player.y,
      vx: this.player.vx,
      vy: this.player.vy,
      gravity: this.player.gravity,
      mode: this.player.mode,
      progress: this.state.progress,
    });
    if (this.state.checkpoints.length > 10) this.state.checkpoints.shift();
  }

  loadCheckpoint() {
    const cp = this.state.checkpoints[this.state.checkpoints.length - 1];
    if (!cp) return this.restart();
    Object.assign(this.player, cp);
    this.player.dead = false;
    this.state.progress = cp.progress;
  }

  update(dt) {
    if (this.paused) return;
    this.state.tick++;
    this.state.nearOrb = null;

    if (this.mode === 'editor') {
      this.editor.update(this.input, this.camera.applied());
      this.camera.update(this.player, dt);
      return;
    }

    if (this.input.anyJumpPressed()) {
      if (this.state.nearOrb) {
        const type = this.state.nearOrb.data.orb;
        const power = { yellow: 840, blue: 600, pink: 500, green: 940, black: 360, red: 1080 }[type] ?? 800;
        if (type === 'blue') this.player.gravity *= -1;
        if (type === 'black') this.player.vy *= -1;
        this.player.jump(power);
        this.audio.playOrb();
      } else if (this.player.onGround || this.player.mode === 'ufo' || this.player.mode === 'robot') {
        this.player.jump(this.player.mode === 'robot' ? 880 : 760);
        this.audio.playJump();
      } else if (this.player.mode === 'spider') {
        this.player.gravity *= -1;
        this.player.y += this.player.gravity > 0 ? -10 : 10;
      }
    }

    this.physics.step(this.player, dt, this.input.anyJumpDown());
    this.triggers.update(dt);
    this.particles.update(dt);
    this.camera.update(this.player, dt);

    if (this.player.dead) {
      this.audio.playDeath();
      this.particles.burst(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, '#ff8a8a', 32);
      if (this.state.practice) this.loadCheckpoint();
      else this.restart();
    }
  }
}

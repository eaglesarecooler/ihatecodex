export class AudioSystem {
  constructor(settings) {
    this.settings = settings;
    this.ctx = null;
    this.musicGain = null;
    this.sfxGain = null;
    this.songNode = null;
  }

  ensureContext() {
    if (this.ctx) return;
    this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    this.musicGain = this.ctx.createGain();
    this.sfxGain = this.ctx.createGain();
    this.musicGain.connect(this.ctx.destination);
    this.sfxGain.connect(this.ctx.destination);
    this.updateVolumes();
  }

  updateVolumes() {
    if (!this.musicGain) return;
    this.musicGain.gain.value = this.settings.musicVolume;
    this.sfxGain.gain.value = this.settings.sfxVolume;
  }

  startMusic(bpm = 140) {
    this.ensureContext();
    this.stopMusic();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    gain.gain.value = 0.025;
    osc.frequency.value = bpm;
    osc.type = 'triangle';
    osc.connect(gain);
    gain.connect(this.musicGain);
    osc.start();
    this.songNode = { osc, gain };
  }

  stopMusic() {
    if (!this.songNode) return;
    this.songNode.osc.stop();
    this.songNode = null;
  }

  beep(type = 'sine', frequency = 500, duration = 0.08) {
    this.ensureContext();
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.value = frequency;
    gain.gain.value = 0.15;
    osc.connect(gain);
    gain.connect(this.sfxGain);
    const now = this.ctx.currentTime;
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.start(now);
    osc.stop(now + duration);
  }

  playHit() { this.beep('square', 620, 0.03); }
  playJump() { this.beep('triangle', 780, 0.04); }
  playOrb() { this.beep('sine', 910, 0.05); }
  playDeath() { this.beep('sawtooth', 190, 0.2); }
}

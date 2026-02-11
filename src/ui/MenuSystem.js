import { loadProgress, saveProgress, saveSettings } from '../utils/storage.js';

export class MenuSystem {
  constructor(world) {
    this.world = world;
    this.progress = loadProgress();
    this.state = 'main';
    this.levelIndex = 0;
  }

  complete(levelId, percent) {
    this.progress.completed[levelId] = true;
    this.progress.best[levelId] = Math.max(percent, this.progress.best[levelId] || 0);
    saveProgress(this.progress);
  }

  handleInput(input) {
    if (input.wasPressed('Escape')) {
      this.world.paused = !this.world.paused;
    }
    if (input.wasPressed('F1')) this.state = 'main';
    if (input.wasPressed('F2')) this.state = 'levels';
    if (input.wasPressed('F3')) this.state = 'settings';
    if (input.wasPressed('F4')) this.state = 'icons';

    if (this.state === 'levels') {
      if (input.wasPressed('ArrowUp')) this.levelIndex = Math.max(0, this.levelIndex - 1);
      if (input.wasPressed('ArrowDown')) this.levelIndex = Math.min(this.world.levels.length - 1, this.levelIndex + 1);
      if (input.wasPressed('Enter')) this.world.loadLevel(this.levelIndex);
    }
    if (this.state === 'settings') {
      if (input.wasPressed('KeyM')) this.world.settings.musicVolume = Math.max(0, this.world.settings.musicVolume - 0.05);
      if (input.wasPressed('KeyN')) this.world.settings.musicVolume = Math.min(1, this.world.settings.musicVolume + 0.05);
      if (input.wasPressed('KeyJ')) this.world.settings.sfxVolume = Math.max(0, this.world.settings.sfxVolume - 0.05);
      if (input.wasPressed('KeyK')) this.world.settings.sfxVolume = Math.min(1, this.world.settings.sfxVolume + 0.05);
      if (input.wasPressed('KeyF')) this.world.settings.fullscreen = !this.world.settings.fullscreen;
      if (input.wasPressed('KeyP')) this.world.settings.fpsCap = this.world.settings.fpsCap === 240 ? 120 : this.world.settings.fpsCap === 120 ? 60 : 240;
      saveSettings(this.world.settings);
      this.world.audio.updateVolumes();
    }
    if (this.state === 'icons') {
      if (input.wasPressed('ArrowLeft')) this.world.settings.icon = (this.world.settings.icon + 3) % 4;
      if (input.wasPressed('ArrowRight')) this.world.settings.icon = (this.world.settings.icon + 1) % 4;
      saveSettings(this.world.settings);
    }
  }

  drawOverlay(el) {
    const w = this.world;
    const lines = [
      'F1 Main | F2 Levels | F3 Settings | F4 Icons | Tab Editor | P Practice Checkpoint | R Restart',
    ];
    if (this.state === 'main') lines.push('Main Menu: Press Enter to Play Current Level');
    if (this.state === 'levels') {
      lines.push('Level Select: Up/Down + Enter');
      w.levels.forEach((l, i) => {
        const marker = i === this.levelIndex ? '>' : ' ';
        const best = this.progress.best[l.id] || 0;
        const done = this.progress.completed[l.id] ? '✓' : ' ';
        lines.push(`${marker} [${done}] ${l.name} (${best}%)`);
      });
    }
    if (this.state === 'settings') lines.push(`Settings: music ${w.settings.musicVolume.toFixed(2)} (M/N), sfx ${w.settings.sfxVolume.toFixed(2)} (J/K), fullscreen ${w.settings.fullscreen} (F), fpsCap ${w.settings.fpsCap} (P)`);
    if (this.state === 'icons') lines.push(`Icon customizer: current icon ${w.settings.icon} (left/right)`);
    if (w.mode === 'editor') lines.push(w.editor.hudText());

    el.textContent = lines.join('\n');
  }
}

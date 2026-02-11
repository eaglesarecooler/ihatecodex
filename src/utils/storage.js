import { SETTINGS_DEFAULTS } from './constants.js';

const KEY_PROGRESS = 'dashforge_progress';
const KEY_SETTINGS = 'dashforge_settings';
const KEY_EDITOR = 'dashforge_editor_level';

export function loadSettings() {
  const parsed = JSON.parse(localStorage.getItem(KEY_SETTINGS) || '{}');
  return { ...SETTINGS_DEFAULTS, ...parsed };
}

export function saveSettings(settings) {
  localStorage.setItem(KEY_SETTINGS, JSON.stringify(settings));
}

export function loadProgress() {
  return JSON.parse(localStorage.getItem(KEY_PROGRESS) || '{"completed":{},"best":{}}');
}

export function saveProgress(progress) {
  localStorage.setItem(KEY_PROGRESS, JSON.stringify(progress));
}

export function saveEditorLevel(level) {
  localStorage.setItem(KEY_EDITOR, JSON.stringify(level));
}

export function loadEditorLevel() {
  return JSON.parse(localStorage.getItem(KEY_EDITOR) || 'null');
}

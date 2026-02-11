export const TILE = 40;
export const GROUND_Y = 460;
export const FIXED_DT = 1 / 240;
export const GRAVITY = 2200;
export const COLORS = {
  bgA: '#141a2d',
  bgB: '#101522',
  block: '#53bcf2',
  spike: '#ff6a66',
  orbYellow: '#ffd24d',
  orbBlue: '#65a6ff',
  orbPink: '#ff87da',
  orbGreen: '#6ef799',
  ringBlack: '#262626',
  ringRed: '#f64b4b',
};

export const GAME_MODES = ['cube', 'ship', 'ball', 'ufo', 'wave', 'robot', 'spider'];

export const PORTAL_TYPES = ['size', 'speed', 'gravity', 'dual', 'mirror', 'mode'];

export const ORB_TYPES = ['yellow', 'blue', 'pink', 'green', 'black', 'red'];

export const SETTINGS_DEFAULTS = {
  musicVolume: 0.5,
  sfxVolume: 0.75,
  fullscreen: false,
  fpsCap: 240,
  icon: 0,
};

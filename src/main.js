import { FIXED_DT } from './utils/constants.js';
import { MAIN_LEVELS } from './data/levels.js';
import { InputSystem } from './systems/InputSystem.js';
import { RenderSystem } from './systems/RenderSystem.js';
import { AudioSystem } from './audio/AudioSystem.js';
import { MenuSystem } from './ui/MenuSystem.js';
import { GameWorld } from './core/GameWorld.js';
import { loadEditorLevel, loadSettings } from './utils/storage.js';

const root = document.querySelector('#app');
const canvas = document.createElement('canvas');
const hud = document.createElement('pre');
hud.className = 'help';
root.append(canvas, hud);

const settings = loadSettings();
const input = new InputSystem();
const audio = new AudioSystem(settings);
const levels = [...MAIN_LEVELS];
const custom = loadEditorLevel();
if (custom) levels.push(custom);

const world = new GameWorld({ levels, audio, settings, input });
const renderer = new RenderSystem(canvas, world);
const menu = new MenuSystem(world);

world.loadLevel(0);

let acc = 0;
let last = performance.now();
let running = true;

function frame(now) {
  if (!running) return;
  const fpsCap = world.settings.fpsCap || 240;
  const maxFrame = 1 / fpsCap;
  let dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  dt = Math.min(dt, maxFrame * 2);
  acc += dt;

  if (input.wasPressed('Enter') && menu.state === 'main') world.paused = false;
  if (input.wasPressed('Tab')) { world.toggleEditor(); menu.state = 'main'; }
  if (input.wasPressed('KeyR')) world.restart();
  if (input.wasPressed('KeyP')) {
    world.state.practice = !world.state.practice;
    if (world.state.practice) world.saveCheckpoint();
  }
  if (input.wasPressed('KeyC') && world.state.practice) world.saveCheckpoint();

  menu.handleInput(input);

  while (acc >= FIXED_DT) {
    world.update(FIXED_DT);
    acc -= FIXED_DT;
  }

  renderer.draw();
  menu.drawOverlay(hud);

  input.endFrame();
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

window.addEventListener('beforeunload', () => {
  running = false;
});

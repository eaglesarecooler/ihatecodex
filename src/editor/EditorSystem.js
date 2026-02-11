import { GameObject } from '../entities/GameObject.js';
import { saveEditorLevel } from '../utils/storage.js';

const palette = ['block', 'spike', 'saw', 'slope', 'platform', 'orb', 'pad', 'portal'];

export class EditorSystem {
  constructor(world) {
    this.world = world;
    this.selection = null;
    this.paletteIndex = 0;
    this.history = [];
    this.redoStack = [];
    this.copyBuffer = null;
    this.grid = 40;
    this.currentGroup = 1;
    this.layer = 0;
  }

  enter() { this.snapshot(); }

  snapshot() {
    this.history.push(JSON.stringify(this.world.currentLevel));
    if (this.history.length > 50) this.history.shift();
    this.redoStack = [];
  }

  undo() {
    if (this.history.length <= 1) return;
    this.redoStack.push(this.history.pop());
    this.world.currentLevel = JSON.parse(this.history[this.history.length - 1]);
  }

  redo() {
    if (!this.redoStack.length) return;
    const next = this.redoStack.pop();
    this.history.push(next);
    this.world.currentLevel = JSON.parse(next);
  }

  update(input, cam) {
    if (input.wasPressed('BracketRight')) this.paletteIndex = (this.paletteIndex + 1) % palette.length;
    if (input.wasPressed('BracketLeft')) this.paletteIndex = (this.paletteIndex - 1 + palette.length) % palette.length;
    if (input.wasPressed('KeyZ') && input.isDown('ControlLeft')) this.undo();
    if (input.wasPressed('KeyY') && input.isDown('ControlLeft')) this.redo();

    const worldX = input.mouse.x + cam.x;
    const worldY = input.mouse.y + cam.y;
    const gx = Math.floor(worldX / this.grid) * this.grid;
    const gy = Math.floor(worldY / this.grid) * this.grid;

    if (input.mouse.pressed) {
      const clicked = this.world.currentLevel.objects.find((o) => worldX >= o.x && worldX <= o.x + o.w && worldY >= o.y && worldY <= o.y + o.h);
      if (clicked) {
        this.selection = clicked;
      } else {
        const type = palette[this.paletteIndex];
        const obj = new GameObject(type, gx, gy, { group: this.currentGroup, layer: this.layer, data: {} });
        if (type === 'orb') obj.data.orb = 'yellow';
        if (type === 'pad') obj.data.pad = 'yellow';
        if (type === 'portal') { obj.data.kind = 'mode'; obj.data.value = 'ship'; }
        if (type === 'slope') obj.data.dir = 'up';
        this.world.currentLevel.objects.push(obj);
        this.selection = obj;
        this.snapshot();
      }
    }

    if (this.selection) {
      if (input.wasPressed('Delete')) {
        this.world.currentLevel.objects = this.world.currentLevel.objects.filter((o) => o.id !== this.selection.id);
        this.selection = null;
        this.snapshot();
      }
      if (input.wasPressed('KeyC') && input.isDown('ControlLeft')) this.copyBuffer = structuredClone(this.selection);
      if (input.wasPressed('KeyV') && input.isDown('ControlLeft') && this.copyBuffer) {
        const clone = structuredClone(this.copyBuffer);
        clone.id = crypto.randomUUID();
        clone.x += this.grid;
        clone.y += this.grid;
        this.world.currentLevel.objects.push(clone);
        this.selection = clone;
        this.snapshot();
      }
      if (input.wasPressed('KeyR')) this.selection.rotation += 15;
      if (input.wasPressed('Equal')) this.selection.scale += 0.1;
      if (input.wasPressed('Minus')) this.selection.scale = Math.max(0.2, this.selection.scale - 0.1);
      if (input.wasPressed('PageUp')) this.selection.z += 1;
      if (input.wasPressed('PageDown')) this.selection.z -= 1;
      if (input.wasPressed('KeyG')) this.selection.group = this.currentGroup;
      if (input.wasPressed('ArrowLeft')) this.selection.x -= this.grid;
      if (input.wasPressed('ArrowRight')) this.selection.x += this.grid;
      if (input.wasPressed('ArrowUp')) this.selection.y -= this.grid;
      if (input.wasPressed('ArrowDown')) this.selection.y += this.grid;
    }

    if (input.wasPressed('Digit1')) this.currentGroup = 1;
    if (input.wasPressed('Digit2')) this.currentGroup = 2;
    if (input.wasPressed('Digit3')) this.currentGroup = 3;
    if (input.wasPressed('Digit4')) this.currentGroup = 4;
    if (input.wasPressed('Digit5')) this.currentGroup = 5;

    if (input.wasPressed('KeyK')) {
      saveEditorLevel(this.world.currentLevel);
    }
  }

  hudText() {
    return `Editor [${palette[this.paletteIndex]}] Group:${this.currentGroup} Layer:${this.layer} Obj:${this.selection?.type ?? 'none'} | [ / ] palette | Mouse place/select | Del remove | R rotate | +/- scale | Ctrl+C/V copy/paste | Ctrl+Z/Y undo redo | K save`;
  }
}

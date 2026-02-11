import { GameObject } from '../entities/GameObject.js';

function makeBaseLevel(index) {
  const objects = [];
  for (let i = 0; i < 220; i++) {
    objects.push(new GameObject('block', i * 80, 500, { w: 80, h: 80, layer: 0 }));
    if (i % 4 === 2) objects.push(new GameObject('spike', i * 80 + 36, 460, { w: 40, h: 40 }));
    if (i % 9 === 3) objects.push(new GameObject('orb', i * 80 + 20, 360 - (i % 3) * 35, { data: { orb: ['yellow', 'blue', 'pink', 'green', 'black', 'red'][i % 6] } }));
    if (i % 11 === 7) objects.push(new GameObject('pad', i * 80 + 10, 470, { data: { pad: ['yellow', 'pink', 'red'][i % 3] } }));
    if (i % 13 === 2) objects.push(new GameObject('saw', i * 80 + 20, 420, { w: 52, h: 52 }));
    if (i % 17 === 4) objects.push(new GameObject('slope', i * 80, 460, { w: 80, h: 40, data: { dir: i % 2 ? 'up' : 'down' } }));
    if (i % 19 === 6) objects.push(new GameObject('platform', i * 80 + 20, 360, { w: 100, h: 24, data: { moveY: 80, speed: 1 + (index % 3) } }));
  }
  const portals = [
    { x: 1400, mode: 'ship' },
    { x: 2400, mode: 'ball' },
    { x: 3400, mode: 'ufo' },
    { x: 4400, mode: 'wave' },
    { x: 5400, mode: 'robot' },
    { x: 6400, mode: 'spider' },
    { x: 7400, mode: 'cube' },
  ];
  portals.forEach((p, i) => {
    objects.push(new GameObject('portal', p.x + index * 120, 350 + (i % 2) * 70, { data: { kind: 'mode', value: p.mode } }));
  });
  objects.push(new GameObject('portal', 8600 + index * 180, 320, { data: { kind: 'gravity', value: -1 } }));
  objects.push(new GameObject('portal', 9300 + index * 180, 320, { data: { kind: 'gravity', value: 1 } }));
  objects.push(new GameObject('portal', 9800 + index * 180, 320, { data: { kind: 'speed', value: 1.2 + index * 0.02 } }));
  objects.push(new GameObject('portal', 10400 + index * 180, 320, { data: { kind: 'size', value: index % 2 ? 0.75 : 1.2 } }));
  objects.push(new GameObject('portal', 11200 + index * 180, 320, { data: { kind: 'dual', value: true } }));
  objects.push(new GameObject('portal', 12000 + index * 180, 320, { data: { kind: 'mirror', value: true } }));

  const triggers = [];
  for (let i = 0; i < 30; i++) {
    triggers.push({
      type: ['move', 'rotate', 'scale', 'alpha', 'color', 'pulse', 'toggle', 'spawn', 'follow'][i % 9],
      x: 1000 + i * 380,
      targetGroup: (i % 5) + 1,
      amount: ((i % 7) + 1) * 10,
      duration: 0.8 + (i % 3) * 0.4,
      color: ['#ff5f5f', '#59c5ff', '#72f7af', '#f6db4f'][i % 4],
    });
  }

  return {
    id: `main-${index + 1}`,
    name: `Main Level ${index + 1}`,
    songBpm: 128 + index * 2,
    length: 14000 + index * 220,
    background: [
      ['#1a2140', '#12182e'],
      ['#2c193d', '#18132f'],
      ['#132844', '#0e1d34'],
      ['#123a31', '#102620'],
    ][index % 4],
    objects,
    triggers,
  };
}

export const MAIN_LEVELS = Array.from({ length: 15 }, (_, i) => makeBaseLevel(i));

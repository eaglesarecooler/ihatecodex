export const clamp = (v, min, max) => Math.max(min, Math.min(max, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const sign = (v) => (v < 0 ? -1 : 1);

export function aabb(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

export function pointInRect(px, py, r) {
  return px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
}

export function sweepAABB(entity, obstacle, dt) {
  const invEntry = { x: 0, y: 0 };
  const invExit = { x: 0, y: 0 };
  if (entity.vx > 0) {
    invEntry.x = obstacle.x - (entity.x + entity.w);
    invExit.x = obstacle.x + obstacle.w - entity.x;
  } else {
    invEntry.x = obstacle.x + obstacle.w - entity.x;
    invExit.x = obstacle.x - (entity.x + entity.w);
  }
  if (entity.vy > 0) {
    invEntry.y = obstacle.y - (entity.y + entity.h);
    invExit.y = obstacle.y + obstacle.h - entity.y;
  } else {
    invEntry.y = obstacle.y + obstacle.h - entity.y;
    invExit.y = obstacle.y - (entity.y + entity.h);
  }
  const entry = {
    x: entity.vx === 0 ? -Infinity : invEntry.x / (entity.vx * dt),
    y: entity.vy === 0 ? -Infinity : invEntry.y / (entity.vy * dt),
  };
  const exit = {
    x: entity.vx === 0 ? Infinity : invExit.x / (entity.vx * dt),
    y: entity.vy === 0 ? Infinity : invExit.y / (entity.vy * dt),
  };
  const entryTime = Math.max(entry.x, entry.y);
  const exitTime = Math.min(exit.x, exit.y);
  if (entryTime > exitTime || entry.x < 0 && entry.y < 0 || entry.x > 1 || entry.y > 1) {
    return { hit: false, nx: 0, ny: 0, t: 1 };
  }
  let nx = 0;
  let ny = 0;
  if (entry.x > entry.y) nx = invEntry.x < 0 ? 1 : -1;
  else ny = invEntry.y < 0 ? 1 : -1;
  return { hit: true, nx, ny, t: clamp(entryTime, 0, 1) };
}

export function slopeHeightAt(x, slope) {
  const relX = clamp((x - slope.x) / slope.w, 0, 1);
  if (slope.dir === 'up') return slope.y + slope.h * (1 - relX);
  return slope.y + slope.h * relX;
}

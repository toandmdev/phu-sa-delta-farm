// The farmer's body: walking with collision, wading slowly through floods, walking to a clicked tile,
// and choosing which tile a swing lands on.
import { TS, MAP_X, MAP_Y, COLS, ROWS, tileAt, walkable } from '../world/farmMap.js';

const SPEED = 170;

export function playerTile(s) {
  return { x: Math.floor((s.player.x - MAP_X) / TS), y: Math.floor((s.player.y - 6 - MAP_Y) / TS) };
}

function free(s, x, y) {
  for (const [dx, dy] of [[-10, -4], [10, -4], [-10, 4], [10, 4]]) {
    const t = tileAt(s.tiles, Math.floor((x + dx - MAP_X) / TS), Math.floor((y + dy - MAP_Y) / TS));
    if (!walkable(t)) return false;
  }
  return true;
}

export function facingTile(s) {
  const p = playerTile(s);
  const d = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[s.player.dir];
  return { x: p.x + d[0], y: p.y + d[1] };
}

export function inReach(s, tx, ty) {
  const p = playerTile(s);
  return Math.abs(p.x - tx) <= 1 && Math.abs(p.y - ty) <= 1;
}

export function faceToward(s, tx, ty) {
  const p = playerTile(s);
  const dx = tx - p.x, dy = ty - p.y;
  if (dx === 0 && dy === 0) return;
  s.player.dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up');
}

// Moves the farmer from held keys, or toward a clicked goal tile. Returns true when the goal is reached.
export function updatePlayer(s, dt, keys) {
  const p = s.player;
  let vx = 0, vy = 0;
  if (keys.has('KeyA') || keys.has('ArrowLeft')) vx -= 1;
  if (keys.has('KeyD') || keys.has('ArrowRight')) vx += 1;
  if (keys.has('KeyW') || keys.has('ArrowUp')) vy -= 1;
  if (keys.has('KeyS') || keys.has('ArrowDown')) vy += 1;
  let arrived = false;
  if (vx || vy) p.goal = null;
  else if (p.goal) {
    if (inReach(s, p.goal.x, p.goal.y)) { arrived = true; }
    else {
      const gx = MAP_X + p.goal.x * TS + TS / 2, gy = MAP_Y + p.goal.y * TS + TS / 2 + 6;
      const dx = gx - p.x, dy = gy - p.y, d = Math.hypot(dx, dy);
      vx = dx / d; vy = dy / d;
      p.goalTime = (p.goalTime || 0) + dt;
      if (p.goalTime > 4) p.goal = null;
    }
  }
  p.moving = !!(vx || vy) && !arrived;
  if (p.moving) {
    const len = Math.hypot(vx, vy);
    const here = tileAt(s.tiles, playerTile(s).x, playerTile(s).y);
    const sp = SPEED * (here && here.flooded ? 0.55 : 1);
    const nx = p.x + (vx / len) * sp * dt, ny = p.y + (vy / len) * sp * dt;
    if (free(s, nx, p.y)) p.x = nx;
    if (free(s, p.x, ny)) p.y = ny;
    p.x = Math.max(MAP_X + 10, Math.min(MAP_X + COLS * TS - 10, p.x));
    p.y = Math.max(MAP_Y + 12, Math.min(MAP_Y + ROWS * TS - 4, p.y));
    if (Math.abs(vx) > Math.abs(vy)) p.dir = vx > 0 ? 'right' : 'left'; else p.dir = vy > 0 ? 'down' : 'up';
    p.walk += dt;
  }
  if (p.swing > 0) p.swing = Math.max(0, p.swing - dt * 4);
  return arrived;
}

export function screenToTile(mx, my) {
  return { x: Math.floor((mx - MAP_X) / TS), y: Math.floor((my - MAP_Y) / TS) };
}

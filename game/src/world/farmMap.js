// The islet farm: a 26 x 14 tile map laid out from rectangles, so the layout reads like a plan.
// High fields (A, B, C) never flood. Low fields (D, E) sit beside the river and flood each Flood Season.

export const TS = 48;
export const COLS = 26;
export const ROWS = 14;
export const MAP_X = 16;
export const MAP_Y = 52;

export const FIELDS = {
  A: { name: 'Home Garden', vi: 'Vườn Nhà', x: 11, y: 1, w: 6, h: 3, low: false },
  B: { name: 'Middle Paddy', vi: 'Ruộng Giữa', x: 11, y: 5, w: 8, h: 3, low: false },
  C: { name: 'Coconut Field', vi: 'Vườn Dừa', x: 1, y: 5, w: 8, h: 3, low: false },
  D: { name: 'Low Paddy', vi: 'Ruộng Trũng', x: 11, y: 9, w: 8, h: 2, low: true },
  E: { name: 'Silt Bank', vi: 'Bãi Bồi', x: 20, y: 6, w: 5, h: 5, low: true },
};

export const BUILDINGS = {
  house: { x: 1, y: 0, w: 4, h: 3 },
  coop: { x: 6, y: 0, w: 2, h: 1 },
  well: { x: 5, y: 3, w: 1, h: 1 },
  boat: { x: 12, y: 12, w: 4, h: 2 },
  wheel: { x: 19, y: 7, w: 1, h: 1 },
};

export const YARDS = {
  hens: { x: 6, y: 1, w: 4, h: 3 },
  pasture: { x: 1, y: 9, w: 8, h: 3 },
};

const PALMS = [[0, 1], [5, 1], [17, 1], [18, 3], [20, 2], [25, 1], [25, 5], [25, 9], [0, 7], [9, 6], [9, 10], [0, 11]];
const BAMBOO = [[17, 0], [19, 0], [20, 0], [0, 3], [25, 11]];

function rect(t, r, fn) {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) fn(t[y * COLS + x], x, y);
}

// Builds the static tile grid. Each tile: { x, y, kind, field, low, tilled, watered, crop, silt, fert, flooded }.
export function buildTiles() {
  const t = [];
  for (let y = 0; y < ROWS; y++) for (let x = 0; x < COLS; x++) t.push({ x, y, kind: 'grass', field: null, low: false, tilled: false, watered: false, crop: null, silt: 0, fert: false, flooded: false, decor: null });
  for (let x = 0; x < COLS; x++) { t[12 * COLS + x].kind = 'river'; t[13 * COLS + x].kind = 'river'; }
  for (let y = 5; y <= 11; y++) t[y * COLS + 19].kind = 'canal';
  for (let x = 0; x < COLS; x++) t[4 * COLS + x].kind = x === 19 ? 'bridge' : 'path';
  for (let y = 0; y <= 11; y++) t[y * COLS + 10].kind = 'path';
  for (let x = 11; x <= 18; x++) t[8 * COLS + x].kind = 'path';
  for (let x = 9; x <= 11; x++) t[12 * COLS + x].kind = 'dock';
  t[11 * COLS + 10].kind = 'path';
  rect(t, { x: 21, y: 0, w: 4, h: 3 }, (c) => { c.kind = 'pond'; });
  for (const [id, f] of Object.entries(FIELDS)) rect(t, f, (c) => { c.kind = 'field'; c.field = id; c.low = f.low; });
  rect(t, BUILDINGS.house, (c) => { c.kind = 'block'; c.decor = 'house'; });
  rect(t, BUILDINGS.coop, (c) => { c.kind = 'block'; c.decor = 'coop'; });
  rect(t, BUILDINGS.well, (c) => { c.kind = 'block'; c.decor = 'well'; });
  for (const [x, y] of PALMS) { const c = t[y * COLS + x]; if (c.kind === 'grass') { c.kind = 'block'; c.decor = 'palm'; } }
  for (const [x, y] of BAMBOO) { const c = t[y * COLS + x]; if (c.kind === 'grass') { c.kind = 'block'; c.decor = 'bamboo'; } }
  return t;
}

export function tileAt(tiles, x, y) {
  if (x < 0 || y < 0 || x >= COLS || y >= ROWS) return null;
  return tiles[y * COLS + x];
}

export function isWaterKind(kind) {
  return kind === 'river' || kind === 'canal' || kind === 'pond';
}

// Can the farmer stand here? Flooded fields are wadeable; open water and buildings are not.
export function walkable(tile) {
  if (!tile) return false;
  if (tile.kind === 'block' || isWaterKind(tile.kind)) return false;
  return true;
}

export function fieldTiles(tiles, id) {
  return tiles.filter((c) => c.field === id);
}

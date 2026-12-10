// What each tool does to the tile it lands on. Tools that were refitted reach a row of 3 or a 3x3 patch.
import { CROP_BY_ID, cropStage, inSeason } from '../data/crops.js';
import { seasonOf, SEASONS } from '../data/calendar.js';
import { tileAt, isWaterKind, TS, MAP_X, MAP_Y } from '../world/farmMap.js';

export const TOOLS = [
  { id: 'hoe', name: 'Hoe', key: '1', cost: 2 },
  { id: 'can', name: 'Watering Can', key: '2', cost: 1 },
  { id: 'seed', name: 'Seed Bag', key: '3', cost: 0.5 },
  { id: 'sickle', name: 'Sickle', key: '4', cost: 1 },
  { id: 'hand', name: 'Hand', key: '5', cost: 0.5 },
];

const DIRS = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] };

export function canCapacity(s) {
  return s.upgrades.can3 ? 60 : s.upgrades.can2 ? 40 : 20;
}

export function toolReach(s, tool) {
  if (tool === 'hoe') return s.upgrades.hoe3 ? 'patch' : s.upgrades.hoe2 ? 'row' : 'one';
  if (tool === 'can') return s.upgrades.can3 ? 'patch' : s.upgrades.can2 ? 'row' : 'one';
  if (tool === 'sickle') return s.upgrades.sickle2 ? 'patch' : 'one';
  return 'one';
}

// The tiles a swing covers, from the aimed tile outward in the farmer's facing direction.
export function areaTiles(s, tx, ty, tool) {
  const reach = toolReach(s, tool);
  const out = [];
  const [dx, dy] = DIRS[s.player.dir];
  if (reach === 'one') out.push([tx, ty]);
  else if (reach === 'row') for (let i = 0; i < 3; i++) out.push([tx + dx * i, ty + dy * i]);
  else for (let y = -1; y <= 1; y++) for (let x = -1; x <= 1; x++) out.push([tx + x, ty + y]);
  return out.map(([x, y]) => tileAt(s.tiles, x, y)).filter(Boolean);
}

export function tileCenter(tile) {
  return { x: MAP_X + tile.x * TS + TS / 2, y: MAP_Y + tile.y * TS + TS / 2 };
}

function owned(s, tile) {
  return tile.kind === 'field' && s.fields.includes(tile.field);
}

// Applies the current tool to the aimed tile (and its area). Returns true when the swing did something.
export function useTool(s, tx, ty, fx) {
  const tool = s.tool;
  const def = TOOLS.find((t) => t.id === tool);
  const aimed = tileAt(s.tiles, tx, ty);
  if (!aimed) return false;
  if (s.energy < def.cost) { fx.toast('Too tired. Sleep with N.', '#ffb08a'); fx.sound('deny'); return false; }

  if (tool === 'can' && (isWaterKind(aimed.kind) || aimed.decor === 'well' || aimed.flooded)) {
    s.water = canCapacity(s);
    const c = tileCenter(aimed);
    fx.burst('splash', c.x, c.y, 14); fx.sound('refill'); fx.toast('Can filled', '#9fd7ff', c.x, c.y - 20);
    return true;
  }

  let did = 0;
  const season = seasonOf(s.day);
  for (const tile of areaTiles(s, tx, ty, tool)) {
    const c = tileCenter(tile);
    if (tool === 'hoe') {
      if (!owned(s, tile)) { if (tile === aimed) hintLocked(s, tile, fx); continue; }
      if (tile.flooded || tile.crop || tile.tilled) continue;
      tile.tilled = true; s.stats.tilled++; did++;
      fx.burst('dirt', c.x, c.y, 8);
    } else if (tool === 'can') {
      if (!tile.tilled || tile.watered || tile.flooded) continue;
      if (s.water <= 0) { fx.toast('The can is empty. Fill it at the river or well.', '#9fd7ff'); fx.sound('deny'); break; }
      tile.watered = true; s.water--; s.stats.watered++; did++;
      fx.burst('drops', c.x, c.y, 7);
    } else if (tool === 'seed') {
      const crop = CROP_BY_ID[s.seedSel];
      if (!owned(s, tile) || tile.crop) continue;
      if (!tile.tilled && !tile.flooded) { if (tile === aimed) fx.toast('Till the soil first (Hoe, key 1).', '#ffe08a'); continue; }
      if (tile.flooded && !crop.floodOK) { if (tile === aimed) fx.toast(`${crop.en} would drown here.`, '#9fd7ff'); continue; }
      if (crop.lowOnly && !tile.low) { if (tile === aimed) fx.toast(`${crop.en} grows only in the low fields (D, E).`, '#f7a8c8'); continue; }
      if (!inSeason(crop, season)) { if (tile === aimed) fx.toast(`${crop.en} will not grow in ${SEASONS[season].en}.`, '#ffb08a'); continue; }
      if ((s.inv.seeds[crop.id] || 0) <= 0) { if (tile === aimed) fx.toast(`No ${crop.en} seeds. Buy some at the boat (B).`, '#ffe08a'); break; }
      s.inv.seeds[crop.id]--;
      tile.crop = { id: crop.id, age: 0, flood: false };
      s.stats.planted++; did++;
      fx.burst('seed', c.x, c.y, 6);
    } else if (tool === 'sickle' || tool === 'hand') {
      if (!tile.crop) continue;
      const crop = CROP_BY_ID[tile.crop.id];
      if (cropStage(crop, tile.crop.age) < 4) { if (tile === aimed && tool === 'hand') fx.toast(`${crop.en}: ${crop.days - tile.crop.age} more watered days.`, '#d8f0a0'); continue; }
      harvestTile(s, tile, crop, fx);
      did++;
    }
  }
  if (did > 0) {
    s.energy = Math.max(0, s.energy - def.cost * Math.min(did, 3));
    fx.sound(tool === 'hoe' ? 'hoe' : tool === 'can' ? 'water' : tool === 'seed' ? 'seed' : 'harvest');
    if (tool === 'hoe') fx.shake(2.5);
  }
  return did > 0;
}

function harvestTile(s, tile, crop, fx) {
  const n = crop.yield + (tile.silt > 0 ? 1 : 0);
  s.inv.crops[crop.id] = (s.inv.crops[crop.id] || 0) + n;
  s.stats.harvested += n;
  s.stats.byCrop[crop.id] = (s.stats.byCrop[crop.id] || 0) + n;
  s.today.harvested[crop.id] = (s.today.harvested[crop.id] || 0) + n;
  if (crop.id === 'rice' && tile.crop.flood) s.stats.floodRice++;
  const c = tileCenter(tile);
  fx.burst('leaf', c.x, c.y, 10, crop.fruit);
  fx.pickup(crop.id, c.x, c.y);
  fx.toast(`+${n} ${crop.en}`, '#fff3b0', c.x, c.y - 18);
  if (crop.regrow > 0) tile.crop.age = crop.days - crop.regrow;
  else tile.crop = null;
}

function hintLocked(s, tile, fx) {
  if (tile.kind === 'field') fx.toast(`This field is for sale: buy the deed at the boat (B).`, '#ffe08a');
}

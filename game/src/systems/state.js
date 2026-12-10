// The save: one plain object, created here, stored in localStorage at every dawn.
import { buildTiles, TS, MAP_X, MAP_Y } from '../world/farmMap.js';
import { CROPS } from '../data/crops.js';
import { VILLAGERS } from '../data/villagers.js';
import { makeRng } from '../world/rng.js';

const SAVE_KEY = 'phusa-save-v1';
export const DAY_START = 6 * 60;

export function newGame(mode = 'year', seed = 20261210) {
  const seeds = Object.fromEntries(CROPS.map((c) => [c.id, 0]));
  seeds.spinach = 12; seeds.chili = 6; seeds.bean = 6;
  const s = {
    version: 1, mode, seed, day: 1, minutes: DAY_START,
    coins: 300, energy: 100, maxEnergy: 100, water: 20,
    fields: ['A'], upgrades: {}, discounts: {},
    tiles: buildTiles(),
    inv: { seeds, crops: Object.fromEntries(CROPS.map((c) => [c.id, 0])), goods: { egg: 0, duckegg: 0, fish: 0, manure: 0 } },
    tool: 'hoe', seedSel: 'spinach',
    player: { x: MAP_X + 13 * TS + TS / 2, y: MAP_Y + 4 * TS + TS / 2, dir: 'up', swing: 0, swingTool: 'hoe', walk: 0, moving: false },
    animals: [],
    villagers: Object.fromEntries(VILLAGERS.map((v) => [v.id, { beat: 0, hearts: 0, doneDay: 0, choices: [] }])),
    feats: {},
    stats: { tilled: 0, planted: 0, watered: 0, harvested: 0, earned: 0, byCrop: {}, bestFair: 0, bestDay: 0, floodRice: 0, floodLost: 0, floodPassed: false, siltGrown: 0, storiesDone: 0, tetDone: false, daysPlayed: 0 },
    today: { earned: 0, harvested: {}, lost: 0, goods: {} },
    tutorial: 0,
    log: [],
  };
  addAnimals(s, 'chicken', 2);
  return s;
}

export function addAnimals(s, kind, n) {
  const rng = makeRng(s.seed + s.animals.length * 31 + kind.length);
  const homes = { chicken: [6.5, 1.5, 3, 2], duck: [1.5, 9.5, 6, 2], fish: [21.5, 0.5, 3, 2], buffalo: [2, 9.6, 4, 1.4] };
  const [hx, hy, hw, hh] = homes[kind];
  for (let i = 0; i < n; i++) {
    s.animals.push({ kind, x: MAP_X + (hx + rng.next() * hw) * TS, y: MAP_Y + (hy + rng.next() * hh) * TS, tx: 0, ty: 0, wait: rng.next() * 2, tended: false, ready: kind === 'fish' ? 0 : 1, phase: rng.next() * 6, face: rng.next() < 0.5 ? -1 : 1 });
  }
}

export function saveGame(s) {
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch { /* storage full or blocked: play on */ }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    return s && s.version === 1 ? s : null;
  } catch { return null; }
}

export function hasSave() {
  try { return !!localStorage.getItem(SAVE_KEY); } catch { return false; }
}

export function dayEndMinutes(s) {
  return s.upgrades.lantern ? 26 * 60 : 24 * 60;
}

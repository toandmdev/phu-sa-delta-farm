// Deterministic scenes for the screenshots (?shot=farm|flood|calendar|market) and the title backdrop.
// Each builds a real save with the game's own rules, then the normal renderer draws it.
import { newGame, addAnimals } from './systems/state.js';
import { CROP_BY_ID } from './data/crops.js';
import { weatherOf } from './data/calendar.js';
import { TS, MAP_X, MAP_Y, FIELDS, tileAt } from './world/farmMap.js';

function ageFor(id, stage) {
  const c = CROP_BY_ID[id];
  return stage >= 4 ? c.days : Math.ceil((stage * c.days) / 4);
}

// rows: one string per field row, each char a code from key; '.' cleared, '-' tilled dry, '~' tilled wet.
function plantField(s, fieldId, rows, key) {
  const f = FIELDS[fieldId];
  rows.forEach((row, dy) => [...row].forEach((ch, dx) => {
    const t = tileAt(s.tiles, f.x + dx, f.y + dy);
    if (!t || ch === '.') return;
    t.tilled = true;
    if (ch === '-') return;
    if (ch === '~') { t.watered = true; return; }
    const [id, stage, wet] = key[ch];
    t.crop = { id, age: ageFor(id, stage), flood: false };
    t.watered = !!wet;
  }));
}

function findSeed(want) {
  for (let seed = 1; seed < 5000; seed++) if (want.every(([day, w]) => weatherOf(seed, day) === w)) return seed;
  return 1;
}

function basics(s) {
  s.tutorial = 99;
  s.inv.seeds = { ...s.inv.seeds, spinach: 8, chili: 4, corn: 6, rice: 10, bean: 5, potato: 3, lotus: 2 };
  for (const id of ['first_till', 'first_harvest', 'harvest50', 'earn1k', 'wheel', 'neighbour']) s.feats[id] = 3;
}

function place(s, kind, pts) {
  const list = s.animals.filter((a) => a.kind === kind);
  pts.forEach(([x, y, face], i) => { if (list[i]) { list[i].x = MAP_X + x * TS; list[i].y = MAP_Y + y * TS; list[i].face = face || 1; } });
}

export function showcaseState() {
  const seed = findSeed([[8, 'sun'], [25, 'cloud'], [18, 'sun']]);
  const s = newGame('year', seed);
  s.day = 8; s.minutes = 10 * 60 + 20; s.coins = 1840; s.energy = 72; s.water = 14;
  s.fields = ['A', 'B', 'C', 'D'];
  Object.assign(s.upgrades, { deedB: true, deedC: true, deedD: true, wheel1: true, ducks: true, buffalo: true, pond: true });
  addAnimals(s, 'duck', 4); addAnimals(s, 'buffalo', 1); addAnimals(s, 'fish', 3); addAnimals(s, 'chicken', 2);
  basics(s);
  const key = {
    c: ['chili', 4], h: ['chili', 3], l: ['lemongrass', 4], s: ['spinach', 4], p: ['spinach', 2, 1], d: ['dragonfruit', 4], D: ['dragonfruit', 3],
    b: ['bean', 1, 1], B: ['bean', 4], k: ['corn', 4], K: ['corn', 3], q: ['corn', 2, 1], m: ['sugarcane', 3], o: ['potato', 4], O: ['potato', 2, 1],
    y: ['chili', 2, 1], z: ['spinach', 1, 1], e: ['bean', 0, 1], g: ['lemongrass', 2],
  };
  plantField(s, 'A', ['ccchhh', 'llppss', 'ddDDbb'], key);
  plantField(s, 'B', ['kkkkKKKK', 'mmmmoooo', '~~~--qqq'], key);
  plantField(s, 'C', ['BBBBOOOO', 'yyyyzzzz', 'eeee~~..'], key);
  plantField(s, 'D', ['ssssssgg', 'zzzzgggg'], key);
  s.inv.crops = { ...s.inv.crops, chili: 9, corn: 4, spinach: 6, lemongrass: 4 };
  s.inv.goods = { egg: 3, duckegg: 2, fish: 1, manure: 2 };
  s.stats.earned = 2650; s.stats.harvested = 64; s.stats.tilled = 80;
  s.player.x = MAP_X + 7.5 * TS; s.player.y = MAP_Y + 6.9 * TS; s.player.dir = 'down'; s.player.tool = 'hoe'; s.tool = 'hoe';
  place(s, 'chicken', [[6.8, 2.4, 1], [8.2, 1.9, -1], [7.4, 3.3, 1], [9.1, 2.9, -1]]);
  place(s, 'duck', [[2.2, 10.2, 1], [3.1, 10.6, -1], [4.3, 10.1, 1], [5.6, 10.7, 1]]);
  place(s, 'buffalo', [[6.6, 10.9, -1]]);
  place(s, 'fish', [[21.9, 1.0, 1], [23.4, 1.8, -1], [22.6, 0.7, 1]]);
  for (const a of s.animals) a.tended = a.kind === 'fish';
  s.animals.filter((a) => a.kind === 'chicken')[0].tended = false;
  return s;
}

function floodState() {
  const base = showcaseState();
  const s = newGame('year', base.seed);
  s.day = 25; s.minutes = 15 * 60 + 40; s.coins = 3260; s.energy = 55; s.water = 30;
  s.fields = ['A', 'B', 'C', 'D', 'E'];
  Object.assign(s.upgrades, { deedB: true, deedC: true, deedD: true, deedE: true, wheel1: true, ducks: true, buffalo: true, pond: true, can2: true, hoe2: true });
  addAnimals(s, 'duck', 4); addAnimals(s, 'buffalo', 1); addAnimals(s, 'fish', 3);
  basics(s);
  const key = {
    r: ['rice', 4], R: ['rice', 3], w: ['rice', 2], L: ['lotus', 4], l: ['lotus', 3], t: ['taro', 3], T: ['taro', 4], P: ['pumpkin', 4], p: ['pumpkin', 3, 1],
    s: ['spinach', 4], g: ['lemongrass', 4], q: ['pumpkin', 2, 1], u: ['taro', 2, 1], v: ['rice', 1],
  };
  plantField(s, 'A', ['TTTttt', 'gggsss', 'uuuuuu'], key);
  plantField(s, 'B', ['PPPPpppp', 'qqqqpppp', 'RRRRwwww'], key);
  plantField(s, 'C', ['rrrrRRRR', 'wwwwvvvv', 'ssss~~~~'], key);
  plantField(s, 'D', ['rrrrrRRR', 'RRwwwwvv'], key);
  plantField(s, 'E', ['LLlll', 'LlLll', 'ttTtt', 'lllLL', 'wwwww'], key);
  for (const t of s.tiles) if (t.low) { t.flooded = true; t.watered = false; if (t.crop) t.crop.flood = true; }
  s.inv.crops = { ...s.inv.crops, rice: 14, lotus: 3, pumpkin: 5, taro: 4 };
  s.inv.goods = { egg: 2, duckegg: 6, fish: 3, manure: 4 };
  s.stats.earned = 5400; s.stats.harvested = 168;
  s.player.x = MAP_X + 15.5 * TS; s.player.y = MAP_Y + 10.7 * TS; s.player.dir = 'left'; s.tool = 'sickle'; s.player.tool = 'sickle';
  place(s, 'duck', [[12.3, 10.3, 1], [13.6, 9.6, -1], [17.4, 10.2, 1], [18.2, 9.5, -1]]);
  place(s, 'chicken', [[7, 2.2, 1], [8.6, 2.8, -1]]);
  place(s, 'buffalo', [[4.4, 10.4, 1]]);
  place(s, 'fish', [[21.9, 1.0, 1], [23.4, 1.8, -1], [22.6, 0.7, 1]]);
  return s;
}

function midState() {
  const s = floodState();
  s.day = 18; s.minutes = 11 * 60;
  for (const t of s.tiles) t.flooded = false;
  s.coins = 2480;
  return s;
}

export function buildShot(name, fx) {
  if (name === 'title') return { game: { scene: 'title', demo: showcaseState() }, time: 2.4 };
  if (name === 'flood') {
    const s = floodState();
    s.player.swing = 0.45; s.player.swingTool = 'sickle';
    const cx = MAP_X + 14.5 * TS, cy = MAP_Y + 10.5 * TS;
    fx.burst('leaf', cx, cy, 10, '#e9c24a');
    fx.toast('+1 Rice', '#fff3b0', cx, cy - 26);
    fx.toast('+2 Duck egg', '#fff3b0', MAP_X + 12.3 * TS, MAP_Y + 9.6 * TS);
    fx.toast('Mùa Nước Nổi: the river covers D and E. Rice and lotus love it.', '#bfe6ff');
    return { game: { scene: 'play', s }, time: 5.1 };
  }
  if (name === 'calendar') return { game: { scene: 'play', s: midState(), panel: 'calendar' }, time: 1 };
  if (name === 'market') return { game: { scene: 'play', s: midState(), panel: 'shop', shopTab: 'refits' }, time: 1 };
  const s = showcaseState();
  s.player.swing = 0.4; s.player.swingTool = 'hoe';
  const tx = MAP_X + 7.5 * TS, ty = MAP_Y + 7.5 * TS;
  fx.burst('dirt', tx, ty, 12);
  fx.toast('+3 Chili', '#fff3b0', MAP_X + 12.5 * TS, MAP_Y + 1.2 * TS);
  fx.toast('+1 Hen egg', '#fff3b0', MAP_X + 7.2 * TS, MAP_Y + 1.6 * TS);
  return { game: { scene: 'play', s }, time: 3.2 };
}

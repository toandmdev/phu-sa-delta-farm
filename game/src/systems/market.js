// Út Hoa's market boat: buys the harvest at today's price, sells seeds and refits.
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { GOODS, GOOD_BY_ID } from '../data/animals.js';
import { UPGRADE_BY_ID } from '../data/upgrades.js';
import { isMarketDay, seasonOf, YEAR_DAYS } from '../data/calendar.js';
import { addAnimals } from './state.js';

export function priceMultiplier(s, id) {
  let m = isMarketDay(s.day) ? 1.3 : 1;
  const crop = CROP_BY_ID[id];
  const d = ((s.day - 1) % YEAR_DAYS) + 1;
  if (crop && crop.tet && d >= 35) m *= 2;
  if (crop && !crop.seasons.includes(seasonOf(s.day))) m *= 1.25;
  return m;
}

export function sellPrice(s, id) {
  const base = CROP_BY_ID[id]?.sell ?? GOOD_BY_ID[id]?.sell ?? 0;
  return Math.round(base * priceMultiplier(s, id));
}

export function sellAll(s) {
  let total = 0;
  const sold = {};
  for (const c of CROPS) {
    const n = s.inv.crops[c.id] || 0;
    if (n <= 0) continue;
    total += n * sellPrice(s, c.id); sold[c.id] = n; s.inv.crops[c.id] = 0;
  }
  for (const g of GOODS) {
    const n = s.inv.goods[g.id] || 0;
    if (n <= 0 || g.sell <= 0) continue;
    total += n * sellPrice(s, g.id); sold[g.id] = n; s.inv.goods[g.id] = 0;
  }
  s.coins += total;
  s.stats.earned += total;
  s.today.earned += total;
  if (isMarketDay(s.day)) s.stats.bestFair = Math.max(s.stats.bestFair, s.today.earned);
  return { total, sold };
}

export function buySeeds(s, id, n) {
  const c = CROP_BY_ID[id];
  const cost = c.cost * n;
  if (s.coins < cost) return false;
  s.coins -= cost;
  s.inv.seeds[id] = (s.inv.seeds[id] || 0) + n;
  return true;
}

export function upgradeCost(s, id) {
  const u = UPGRADE_BY_ID[id];
  return s.discounts[id] ? Math.round(u.cost / 2) : u.cost;
}

export function canBuyUpgrade(s, id) {
  const u = UPGRADE_BY_ID[id];
  if (s.upgrades[id]) return 'owned';
  if (u.needs && !s.upgrades[u.needs]) return 'locked';
  if (u.id.startsWith('dike') && !s.fields.includes(u.field)) return 'locked';
  if (s.coins < upgradeCost(s, id)) return 'poor';
  return 'ok';
}

export function buyUpgrade(s, id) {
  if (canBuyUpgrade(s, id) !== 'ok') return false;
  const u = UPGRADE_BY_ID[id];
  s.coins -= upgradeCost(s, id);
  s.upgrades[id] = true;
  if (u.group === 'Land' && u.field) s.fields.push(u.field);
  if (u.animal === 'duck') addAnimals(s, 'duck', 4);
  if (u.animal === 'fish') addAnimals(s, 'fish', 3);
  if (u.animal === 'buffalo') addAnimals(s, 'buffalo', 1);
  if (u.animal === 'chicken') addAnimals(s, 'chicken', 3);
  if (id === 'can2' || id === 'can3') s.water = id === 'can3' ? 60 : 40;
  return true;
}

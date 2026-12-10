// Night: crops grow on what they drank, the river rises or falls, and a new day starts.
import { CROP_BY_ID } from '../data/crops.js';
import { isFloodDay, weatherOf, isTet, YEAR_DAYS } from '../data/calendar.js';
import { UPGRADES } from '../data/upgrades.js';
import { DAY_START } from './state.js';

function wheelFields(s) {
  const out = new Set();
  for (const u of UPGRADES) if (u.fields && s.upgrades[u.id]) u.fields.forEach((f) => out.add(f));
  return out;
}

function diked(s, field) {
  return (field === 'D' && s.upgrades.dikeD) || (field === 'E' && s.upgrades.dikeE);
}

// Grows every crop by one night and returns how many grew.
export function growCrops(s) {
  const rainedToday = weatherOf(s.seed, s.day) === 'rain';
  const wheels = wheelFields(s);
  let grew = 0;
  for (const t of s.tiles) {
    if (!t.crop) continue;
    const crop = CROP_BY_ID[t.crop.id];
    const drank = t.watered || rainedToday || (t.flooded && crop.floodOK) || wheels.has(t.field);
    if (!drank) continue;
    let step = 1;
    if (t.silt > 0) { step++; t.silt--; s.stats.siltGrown++; }
    if (t.fert) { step++; t.fert = false; }
    t.crop.age = Math.min(crop.days, t.crop.age + step);
    if (t.flooded) t.crop.flood = true;
    grew++;
  }
  return grew;
}

// The river: low fields without a dike go under on flood days; when it falls back it leaves silt.
export function applyRiver(s) {
  const flood = isFloodDay(s.day);
  let lost = 0;
  for (const t of s.tiles) {
    if (!t.low || diked(s, t.field)) { t.flooded = false; continue; }
    if (flood && !t.flooded) {
      t.flooded = true;
      if (t.crop && !CROP_BY_ID[t.crop.id].floodOK) { t.crop = null; lost++; }
    } else if (!flood && t.flooded) {
      t.flooded = false;
      t.silt = 3;
      t.tilled = true;
    }
  }
  if (flood) s.stats.floodLost += lost;
  if (!flood && isFloodDay(s.day - 1)) s.stats.floodPassed = true;
  return lost;
}

export function morningWater(s) {
  const rain = weatherOf(s.seed, s.day) === 'rain';
  const wheels = wheelFields(s);
  for (const t of s.tiles) t.watered = t.tilled && !t.flooded && (rain || wheels.has(t.field));
}

// Ends the day: growth, then the next morning. Returns the day report the ledger screen shows.
export function endDay(s, passedOut) {
  const report = { day: s.day, earned: s.today.earned, harvested: { ...s.today.harvested }, goods: { ...s.today.goods }, grew: 0, lost: 0, passedOut, flooding: false, receding: false, ducks: 0 };
  report.grew = growCrops(s);
  s.stats.bestDay = Math.max(s.stats.bestDay, s.today.earned);
  s.stats.daysPlayed++;
  const tet = isTet(s.day);
  s.day++;
  report.lost = applyRiver(s);
  report.flooding = isFloodDay(s.day) && !isFloodDay(s.day - 1);
  report.receding = !isFloodDay(s.day) && isFloodDay(s.day - 1);
  morningWater(s);
  for (const a of s.animals) {
    if (a.kind === 'duck' && isFloodDay(s.day)) { s.inv.goods.duckegg++; report.ducks++; }
    a.tended = false;
    if (a.kind === 'fish') a.ready = Math.min(3, a.ready + 1);
  }
  s.energy = passedOut ? Math.round(s.maxEnergy * 0.6) : s.maxEnergy;
  s.minutes = DAY_START;
  s.today = { earned: 0, harvested: {}, lost: 0, goods: {} };
  report.weather = weatherOf(s.seed, s.day);
  report.tet = tet;
  report.yearDone = tet && s.mode === 'year' && s.day > YEAR_DAYS;
  return report;
}

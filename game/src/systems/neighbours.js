// Villager requests: each neighbour asks for one thing at a time; delivering moves their story on.
import { VILLAGERS, VILLAGER_BY_ID } from '../data/villagers.js';
import { CROP_BY_ID } from '../data/crops.js';
import { GOOD_BY_ID } from '../data/animals.js';
import { addAnimals } from './state.js';

export function itemName(id) {
  return CROP_BY_ID[id]?.en ?? GOOD_BY_ID[id]?.name ?? id;
}

export function itemCount(s, id) {
  return CROP_BY_ID[id] ? s.inv.crops[id] || 0 : s.inv.goods[id] || 0;
}

export function activeRequests(s) {
  const out = [];
  for (const v of VILLAGERS) {
    const st = s.villagers[v.id];
    const beat = v.beats[st.beat];
    if (!beat) continue;
    if (beat.day > s.day || st.doneDay === s.day) continue;
    out.push({ villager: v, beat, index: st.beat, have: itemCount(s, beat.item) });
  }
  return out;
}

// Gives the asked items. choice is 'a' or 'b' when the beat branches. Returns the line the villager answers with.
export function deliver(s, vid, choice) {
  const v = VILLAGER_BY_ID[vid];
  const st = s.villagers[vid];
  const beat = v.beats[st.beat];
  if (!beat || itemCount(s, beat.item) < beat.qty) return null;
  if (CROP_BY_ID[beat.item]) s.inv.crops[beat.item] -= beat.qty; else s.inv.goods[beat.item] -= beat.qty;
  s.coins += beat.reward; s.stats.earned += beat.reward; s.today.earned += beat.reward;
  let line = beat.thanks;
  if (beat.choice) {
    const pick = beat.choice[choice === 'b' ? 'b' : 'a'];
    st.choices.push(choice === 'b' ? 'b' : 'a');
    if (pick.coins) { s.coins += pick.coins; s.stats.earned += pick.coins; }
    if (pick.seeds) for (const [id, n] of Object.entries(pick.seeds)) s.inv.seeds[id] = (s.inv.seeds[id] || 0) + n;
    if (pick.animal) addAnimals(s, pick.animal, 2);
    if (pick.discount) s.discounts[pick.discount] = true;
    line = pick.line;
  }
  st.beat++; st.hearts++; st.doneDay = s.day;
  if (st.beat >= v.beats.length) s.stats.storiesDone++;
  return line;
}

export function newRequestsToday(s) {
  return activeRequests(s).filter((r) => r.beat.day === s.day);
}

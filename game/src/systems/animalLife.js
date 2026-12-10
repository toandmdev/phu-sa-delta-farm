// Animals wander inside their yards; the hand tool tends them for the day's eggs, fish or manure.
import { ANIMALS, GOOD_BY_ID } from '../data/animals.js';
import { TS, MAP_X, MAP_Y } from '../world/farmMap.js';
import { isFloodDay } from '../data/calendar.js';

const YARD = {
  chicken: [6.2, 1.2, 3.6, 2.6],
  duck: [1.2, 9.2, 7.4, 2.6],
  fish: [21.2, 0.2, 3.6, 2.6],
  buffalo: [1.4, 9.4, 6.2, 2],
};

export function updateAnimals(s, dt, rng) {
  for (const a of s.animals) {
    a.phase += dt * (a.kind === 'fish' ? 2 : 6);
    let [x0, y0, w, h] = YARD[a.kind];
    if (a.kind === 'duck' && isFloodDay(s.day)) { x0 = 11.2; y0 = 9.2; w = 7.6; h = 1.6; }
    if (a.wait > 0) { a.wait -= dt; continue; }
    if (!a.tx) { a.tx = MAP_X + (x0 + rng.next() * w) * TS; a.ty = MAP_Y + (y0 + rng.next() * h) * TS; }
    const dx = a.tx - a.x, dy = a.ty - a.y;
    const d = Math.hypot(dx, dy);
    const sp = a.kind === 'buffalo' ? 14 : a.kind === 'fish' ? 22 : 32;
    if (d < 2) { a.tx = 0; a.wait = 0.6 + rng.next() * 2.5; continue; }
    a.x += (dx / d) * sp * dt; a.y += (dy / d) * sp * dt;
    if (Math.abs(dx) > 1) a.face = dx > 0 ? 1 : -1;
  }
}

export function animalNear(s, px, py, r = 40) {
  let best = null, bd = r;
  for (const a of s.animals) {
    const d = Math.hypot(a.x - px, a.y - py);
    if (d < bd) { bd = d; best = a; }
  }
  return best;
}

// Tending: once a day per animal. Fish give a catch every third day.
export function tend(s, a, fx) {
  const def = ANIMALS[a.kind];
  if (a.tended) { fx.toast(`${def.name} is happy for today.`, '#ffe6c0', a.x, a.y - 24); return false; }
  a.tended = true;
  fx.burst('heart', a.x, a.y - 18, 4);
  if (a.kind === 'fish') {
    if (a.ready < 3) { fx.toast(`Fed. Net in ${3 - a.ready} days.`, '#bfe3ff', a.x, a.y - 24); fx.sound('seed'); return true; }
    a.ready = 0;
  }
  const n = a.kind === 'buffalo' ? 2 : 1;
  s.inv.goods[def.good] = (s.inv.goods[def.good] || 0) + n;
  s.today.goods[def.good] = (s.today.goods[def.good] || 0) + n;
  fx.toast(`+${n} ${GOOD_BY_ID[def.good].name}`, '#fff3b0', a.x, a.y - 24);
  fx.pickup(def.good, a.x, a.y);
  fx.sound('harvest');
  return true;
}

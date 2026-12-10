// Checks the feats after each action and announces the ones just earned.
import { FEATS } from '../data/feats.js';

export function checkFeats(s, fx) {
  for (const f of FEATS) {
    if (s.feats[f.id]) continue;
    let ok = false;
    try { ok = !!f.test(s); } catch { ok = false; }
    if (ok) {
      s.feats[f.id] = s.day;
      fx.banner(`Feat: ${f.name}`, f.text);
      fx.sound('feat');
    }
  }
}

export function featCount(s) {
  return Object.keys(s.feats).length;
}

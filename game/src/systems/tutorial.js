// Onboarding: six short steps shown as a ribbon until each is done.

export const TUTORIAL = [
  { text: 'Press 1 for the Hoe and click plots in the Home Garden (A) to till them.', done: (s) => s.stats.tilled >= 3 },
  { text: 'Press 3 for the Seed Bag and plant water spinach in the tilled soil.', done: (s) => s.stats.planted >= 3 },
  { text: 'Press 2 for the Can and water the seeds. Refill at the river, pond or well.', done: (s) => s.stats.watered >= 3 },
  { text: 'Press 5 for your Hand and tend the hens in their yard for eggs.', done: (s) => (s.inv.goods.egg || 0) > 0 || s.stats.daysPlayed > 0 },
  { text: 'Press N to sleep. Watered crops grow one stage each night.', done: (s) => s.stats.daysPlayed >= 1 },
  { text: 'Sell at the boat (B) and buy a field deed. The calendar (C) shows the flood.', done: (s) => s.fields.length > 1 || s.stats.earned > 0 },
];

export function tutorialHint(s) {
  while (s.tutorial < TUTORIAL.length && TUTORIAL[s.tutorial].done(s)) s.tutorial++;
  if (s.tutorial >= TUTORIAL.length) return null;
  return { text: TUTORIAL[s.tutorial].text, step: s.tutorial + 1, total: TUTORIAL.length };
}

// Animals: tend them with the hand tool once a day and they give goods.
// Goods sell at the boat like crops; manure becomes fertiliser.

export const ANIMALS = {
  chicken: { name: 'Hen', vi: 'Gà', good: 'egg', every: 1, home: { x: 6, y: 1, w: 4, h: 3 } },
  duck: { name: 'Duck', vi: 'Vịt', good: 'duckegg', every: 1, home: { x: 1, y: 9, w: 7, h: 3 } },
  fish: { name: 'Catfish', vi: 'Cá tra', good: 'fish', every: 3, home: { x: 21, y: 0, w: 4, h: 3 } },
  buffalo: { name: 'Buffalo', vi: 'Trâu', good: 'manure', every: 1, home: { x: 1, y: 9, w: 7, h: 3 } },
};

export const GOODS = [
  { id: 'egg', name: 'Hen egg', vi: 'Trứng gà', sell: 20, color: '#f3e6c8' },
  { id: 'duckegg', name: 'Duck egg', vi: 'Trứng vịt', sell: 32, color: '#dfe9e4' },
  { id: 'fish', name: 'Catfish', vi: 'Cá tra', sell: 90, color: '#8aa1ad' },
  { id: 'manure', name: 'Fertiliser', vi: 'Phân', sell: 0, color: '#7a5a34' },
];

export const GOOD_BY_ID = Object.fromEntries(GOODS.map((g) => [g.id, g]));

// Crop table for Phù Sa. Every crop trades days in the ground against coins at the boat.
// form picks the drawing in render/cropArt.js; seasons are indexes into data/calendar.js SEASONS.
// floodOK crops survive (and even grow) when the river covers their field; lowOnly crops need a low field.

export const CROPS = [
  { id: 'spinach', name: 'Rau muống', en: 'Water spinach', form: 'leafy', cost: 10, sell: 22, yield: 1, days: 3, regrow: 2, seasons: [0, 1, 2, 3], floodOK: true, leaf: '#4f9a3a', fruit: '#7cc35a' },
  { id: 'bean', name: 'Đậu xanh', en: 'Mung bean', form: 'bean', cost: 12, sell: 30, yield: 1, days: 4, regrow: 0, seasons: [0, 1, 3], floodOK: false, leaf: '#5d9b3c', fruit: '#9acd4e' },
  { id: 'lemongrass', name: 'Sả', en: 'Lemongrass', form: 'grass', cost: 18, sell: 20, yield: 2, days: 4, regrow: 3, seasons: [0, 1, 2, 3], floodOK: false, leaf: '#8bbf4a', fruit: '#d9e27a' },
  { id: 'potato', name: 'Khoai lang', en: 'Sweet potato', form: 'vine', cost: 15, sell: 45, yield: 1, days: 5, regrow: 0, seasons: [0, 3], floodOK: false, leaf: '#3f8a46', fruit: '#b0466a' },
  { id: 'chili', name: 'Ớt', en: 'Chili', form: 'bush', cost: 25, sell: 18, yield: 3, days: 5, regrow: 2, seasons: [0, 1, 3], floodOK: false, leaf: '#3d7f35', fruit: '#e0301e' },
  { id: 'corn', name: 'Bắp', en: 'Corn', form: 'stalk', cost: 30, sell: 85, yield: 1, days: 7, regrow: 0, seasons: [0, 1], floodOK: false, leaf: '#6aa83e', fruit: '#f4c534' },
  { id: 'rice', name: 'Lúa', en: 'Rice', form: 'grain', cost: 20, sell: 60, yield: 1, days: 7, regrow: 0, seasons: [1, 2], floodOK: true, leaf: '#79b545', fruit: '#e9c24a' },
  { id: 'marigold', name: 'Vạn thọ', en: 'Marigold', form: 'flower', cost: 30, sell: 140, yield: 1, days: 6, regrow: 0, seasons: [3], floodOK: false, leaf: '#4d8a39', fruit: '#f59a12', tet: true },
  { id: 'taro', name: 'Khoai môn', en: 'Taro', form: 'taro', cost: 35, sell: 120, yield: 1, days: 9, regrow: 0, seasons: [1, 2], floodOK: true, leaf: '#3c7d52', fruit: '#8a6fa8' },
  { id: 'pumpkin', name: 'Bí đỏ', en: 'Pumpkin', form: 'pumpkin', cost: 40, sell: 150, yield: 1, days: 9, regrow: 0, seasons: [2, 3], floodOK: false, leaf: '#4a8c3a', fruit: '#e8782a' },
  { id: 'lotus', name: 'Sen', en: 'Lotus', form: 'lotus', cost: 60, sell: 160, yield: 1, days: 8, regrow: 0, seasons: [1, 2], floodOK: true, lowOnly: true, leaf: '#3f9468', fruit: '#f27aa8' },
  { id: 'dragonfruit', name: 'Thanh long', en: 'Dragon fruit', form: 'cactus', cost: 120, sell: 70, yield: 2, days: 10, regrow: 3, seasons: [0, 1, 3], floodOK: false, leaf: '#4c9a4a', fruit: '#e8327a' },
  { id: 'sugarcane', name: 'Mía', en: 'Sugarcane', form: 'cane', cost: 50, sell: 210, yield: 1, days: 12, regrow: 0, seasons: [0, 1, 2, 3], floodOK: false, leaf: '#7aa84a', fruit: '#8d5a8f' },
];

export const CROP_BY_ID = Object.fromEntries(CROPS.map((c) => [c.id, c]));

// Visual stages: 0 seed mound, 1 sprout, 2 young, 3 grown, 4 ripe (harvestable).
export function cropStage(crop, age) {
  if (age >= crop.days) return 4;
  return Math.min(3, Math.floor((age / crop.days) * 4));
}

export function inSeason(crop, seasonIndex) {
  return crop.seasons.includes(seasonIndex);
}

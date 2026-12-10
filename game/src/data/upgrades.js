// Refits sold from Út Hoa's market boat: land deeds open new fields, tools reach further,
// dikes keep the flood out, water wheels water whole fields, animals add a daily income.

export const UPGRADES = [
  { id: 'deedB', group: 'Land', name: 'Deed: Middle Paddy', vi: 'Ruộng Giữa', cost: 300, field: 'B', text: '24 plots beside the home garden.' },
  { id: 'deedC', group: 'Land', name: 'Deed: Coconut Field', vi: 'Vườn Dừa', cost: 450, field: 'C', text: '24 high plots under the palms. Never floods.' },
  { id: 'deedD', group: 'Land', name: 'Deed: Low Paddy', vi: 'Ruộng Trũng', cost: 600, field: 'D', text: 'Low ground. Floods in Flood Season, leaves rich silt.' },
  { id: 'deedE', group: 'Land', name: 'Deed: Silt Bank', vi: 'Bãi Bồi', cost: 800, field: 'E', text: 'River bank. Floods first, silt doubles growth after.' },
  { id: 'hoe2', group: 'Tools', name: 'Copper Hoe', vi: 'Cuốc đồng', cost: 250, text: 'Tills 3 plots in a row.' },
  { id: 'hoe3', group: 'Tools', name: 'Buffalo Plough', vi: 'Cày trâu', cost: 700, needs: 'hoe2', text: 'Tills a 3x3 patch at once.' },
  { id: 'can2', group: 'Tools', name: 'Clay Water Jar', vi: 'Lu nước', cost: 250, text: 'Waters 3 plots in a row, holds 40.' },
  { id: 'can3', group: 'Tools', name: 'Bamboo Sprinkler', vi: 'Vòi tre', cost: 700, needs: 'can2', text: 'Waters a 3x3 patch, holds 60.' },
  { id: 'sickle2', group: 'Tools', name: 'Steel Sickle', vi: 'Liềm thép', cost: 350, text: 'Harvests a 3x3 patch.' },
  { id: 'lantern', group: 'Tools', name: 'Oil Lantern', vi: 'Đèn dầu', cost: 150, text: 'Work until 02:00 instead of midnight.' },
  { id: 'wheel1', group: 'Water', name: 'Water Wheel: Home & Middle', vi: 'Guồng nước', cost: 600, fields: ['A', 'B'], text: 'Waters fields A and B every morning.' },
  { id: 'wheel2', group: 'Water', name: 'Water Wheel: Palms & Bank', vi: 'Guồng nước 2', cost: 900, fields: ['C', 'E'], needs: 'wheel1', text: 'Waters fields C and E every morning.' },
  { id: 'dikeD', group: 'Water', name: 'Dike: Low Paddy', vi: 'Đê bao', cost: 500, field: 'D', text: 'Keeps the flood off field D (no silt).' },
  { id: 'dikeE', group: 'Water', name: 'Dike: Silt Bank', vi: 'Đê bao 2', cost: 500, field: 'E', text: 'Keeps the flood off field E (no silt).' },
  { id: 'ducks', group: 'Animals', name: 'Duck Flock', vi: 'Đàn vịt', cost: 350, animal: 'duck', text: '4 ducks. Forage free in flooded fields.' },
  { id: 'pond', group: 'Animals', name: 'Fish Pond Stock', vi: 'Ao cá', cost: 450, animal: 'fish', text: 'Catfish to net every 3 days.' },
  { id: 'buffalo', group: 'Animals', name: 'Water Buffalo', vi: 'Trâu', cost: 600, animal: 'buffalo', text: 'Gives manure: fertiliser adds a day of growth.' },
  { id: 'coop2', group: 'Animals', name: 'Bigger Coop', vi: 'Chuồng gà lớn', cost: 300, animal: 'chicken', text: '+3 hens.' },
];

export const UPGRADE_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));
export const UPGRADE_GROUPS = ['Land', 'Tools', 'Water', 'Animals'];

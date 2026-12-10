// Title screen: the farm at golden hour behind the name, the hook in one line, and the modes.
import { panel, text, INK, rr } from '../render/paint.js';
import { hasSave } from '../systems/state.js';

export function drawTitle(ctx, g) {
  const { ui } = g;
  const grad = ctx.createLinearGradient(0, 0, 0, 800);
  grad.addColorStop(0, 'rgba(255,170,80,0.25)'); grad.addColorStop(1, 'rgba(60,25,5,0.55)');
  ctx.fillStyle = grad; ctx.fillRect(0, 0, 1280, 800);
  ctx.fillStyle = 'rgba(50,25,8,0.6)'; rr(ctx, 290, 70, 700, 210, 24); ctx.fill();
  text(ctx, 'PHÙ SA', 640, 150, { size: 96, align: 'center', color: '#ffd76a', outline: '#5e3416', outlineWidth: 10 });
  text(ctx, 'a Mekong delta farm where the flood is a calendar, not a disaster', 640, 222, { size: 21, align: 'center', color: '#fff3dc' });
  text(ctx, '13 crops · 5 fields · 18 refits · 4 animals · 5 neighbours · 20 feats · a 40-day river year', 640, 254, { size: 14, align: 'center', color: '#ffd9a0', bold: false });
  panel(ctx, 470, 320, 340, hasSave() ? 330 : 280);
  let y = 346;
  if (hasSave()) { ui.button(ctx, 500, y, 280, 44, 'Continue', g.continueGame, { size: 19 }); y += 54; }
  ui.button(ctx, 500, y, 280, 44, 'New Year  (40 days to Tết)', () => g.start('year'), { size: 17 }); y += 54;
  ui.button(ctx, 500, y, 280, 44, 'Endless Farm', () => g.start('endless'), { size: 17, fill: '#e9cf96' }); y += 54;
  ui.button(ctx, 500, y, 280, 44, 'How to Play', () => g.open('help'), { size: 17, fill: '#e9cf96' }); y += 60;
  text(ctx, 'WASD move · click or Space to use a tool · 1-5 tools · N sleep', 640, y, { size: 12, align: 'center', color: INK.soft, bold: false });
}

export const HELP_LINES = [
  ['Move', 'WASD or arrow keys. Click a tile far away and the farmer walks there.'],
  ['Use tool', 'Click a tile next to you, or press Space for the tile you face.'],
  ['Tools', '1 Hoe tills · 2 Can waters (refill at river, pond or well) · 3 Seeds · 4 Sickle · 5 Hand'],
  ['Seeds', 'Q / E or click a packet to pick which seed the bag plants.'],
  ['Growth', 'A watered crop grows one stage a night. Rain waters everything. Ripe crops sparkle.'],
  ['Animals', 'Hand (5) on hens, ducks, buffalo or the pond once a day for eggs, fish and fertiliser.'],
  ['Fertiliser', 'Hand on a growing crop with fertiliser in the basket: one extra day of growth.'],
  ['The river', 'Days 22-29 flood fields D and E. Rice, lotus, taro and spinach survive; the rest drown.'],
  ['Silt', 'After the flood, D and E grow twice as fast for three nights and yield one more.'],
  ['Boat (B)', 'Buy seeds, sell the harvest (fairs every 5th day pay 30% more), buy land and refits.'],
  ['Calendar (C)', 'Seasons, the flood, fairs, forecasts and neighbours\' visits. Plan around it.'],
  ['Neighbours (R)', 'Five stories told through requests. Some ask you to choose.'],
  ['Day', 'Sleep with N or by clicking the house. Past midnight you collapse with less energy.'],
  ['Other', 'Esc pause and settings · M music · F feats. The game saves every morning.'],
];

export function drawHelp(ctx, g) {
  const { ui } = g;
  panel(ctx, 170, 70, 940, 650);
  text(ctx, 'How to farm the delta', 200, 104, { size: 24, color: INK.panelDark });
  ui.button(ctx, 1056, 84, 36, 36, 'X', g.close, { fill: '#e9cf96' });
  HELP_LINES.forEach(([k, v], i) => {
    text(ctx, k, 200, 150 + i * 40, { size: 15, color: INK.panelDark });
    text(ctx, v, 360, 150 + i * 40, { size: 14, color: INK.text, bold: false });
  });
}

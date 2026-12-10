// Tết: the year's end screen. Totals, neighbours' hearts, feats and a three-star rating.
import { FEATS } from '../data/feats.js';
import { VILLAGERS } from '../data/villagers.js';
import { panel, text, INK, formatXu, ellipse } from '../render/paint.js';
import { drawSpark } from '../render/cropArt.js';
import { drawPortrait } from './neighboursPanel.js';

export function yearStars(s) {
  const score = s.stats.earned + s.stats.storiesDone * 500 + Object.keys(s.feats).length * 150;
  return score >= 14000 ? 3 : score >= 7000 ? 2 : 1;
}

export function drawYearEnd(ctx, g) {
  const { s, ui, time } = g;
  ctx.fillStyle = 'rgba(80,10,5,0.75)'; ctx.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 24; i++) {
    const x = (i * 157) % 1280, y = 60 + ((i * 89 + time * 40) % 700);
    ellipse(ctx, x, y, 3, 3, i % 2 ? '#ffd76a' : '#ff8a8a');
  }
  panel(ctx, 240, 70, 800, 660, { fill: '#fff1dc', edge: '#a8281c' });
  text(ctx, 'Chúc Mừng Năm Mới!', 640, 118, { size: 36, align: 'center', color: '#c8281c' });
  text(ctx, 'Tết on the islet: the year of the river is done.', 640, 156, { size: 16, align: 'center', color: INK.soft });
  const stars = yearStars(s);
  for (let i = 0; i < 3; i++) drawSpark(ctx, 580 + i * 60, 206, 14, i < stars ? '#f2b632' : '#d8c8a8');
  const rows = [
    ['Earned this year', `${formatXu(s.stats.earned)} xu`],
    ['Crops harvested', String(s.stats.harvested)],
    ['Kinds grown', `${Object.keys(s.stats.byCrop).length} / 13`],
    ['Fields owned', `${s.fields.length} / 5`],
    ['Crops lost to the flood', String(s.stats.floodLost)],
    ['Feats', `${Object.keys(s.feats).length} / ${FEATS.length}`],
  ];
  rows.forEach(([k, v], i) => { text(ctx, k, 320, 262 + i * 32, { size: 16, bold: false }); text(ctx, v, 960, 262 + i * 32, { size: 16, align: 'right' }); });
  VILLAGERS.forEach((v, i) => {
    const x = 340 + i * 150;
    drawPortrait(ctx, v, x, 486, 24);
    text(ctx, v.name, x, 540, { size: 13, align: 'center' });
    text(ctx, '♥'.repeat(s.villagers[v.id].hearts) || '-', x, 560, { size: 14, align: 'center', color: '#e2456a' });
  });
  ui.button(ctx, 380, 640, 240, 48, 'Keep farming', g.keepFarming, { size: 18 });
  ui.button(ctx, 660, 640, 240, 48, 'New year', () => g.start('year'), { size: 18, fill: '#e9cf96' });
}

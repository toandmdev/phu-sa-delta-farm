// The year calendar: four seasons of ten days with the flood, market fairs, neighbours' visits,
// a three-day weather forecast and the crops each season allows. Plan the low fields around it.
import { SEASONS, isFloodDay, isMarketDay, weatherOf, YEAR_DAYS } from '../data/calendar.js';
import { CROPS } from '../data/crops.js';
import { VILLAGERS } from '../data/villagers.js';
import { panel, text, rr, INK } from '../render/paint.js';
import { seasonBadge, weatherIcon } from '../render/hud.js';
import { drawCropIcon, drawSpark } from '../render/cropArt.js';

const X = 90, Y = 64, PW = 1100, PH = 650;

export function drawCalendar(ctx, g) {
  const { s, ui } = g;
  panel(ctx, X, Y, PW, PH);
  text(ctx, 'The River Calendar', X + 28, Y + 32, { size: 24, color: INK.panelDark });
  text(ctx, 'Low fields D and E flood on days 22-29. Plant rice, lotus, taro or water spinach there before day 21, or build a dike.', X + 28, Y + 60, { size: 13, color: INK.blue });
  ui.button(ctx, X + PW - 54, Y + 14, 36, 36, 'X', g.close, { fill: '#e9cf96' });
  const d0 = Math.floor((s.day - 1) / YEAR_DAYS) * YEAR_DAYS;
  const beats = {};
  for (const v of VILLAGERS) v.beats.forEach((b, i) => { if (s.villagers[v.id].beat <= i) (beats[b.day] ||= []).push(v.name.split(' ')[1] || v.name); });
  for (let si = 0; si < 4; si++) {
    const y = Y + 86 + si * 136;
    ctx.fillStyle = ['#fbe7bd', '#dcefd2', '#d6e8f2', '#f8d9c8'][si]; rr(ctx, X + 20, y, PW - 40, 128, 12); ctx.fill();
    seasonBadge(ctx, X + 46, y + 28, si);
    text(ctx, SEASONS[si].name, X + 72, y + 20, { size: 15 });
    text(ctx, SEASONS[si].en, X + 72, y + 38, { size: 12, color: INK.soft, bold: false });
    for (let k = 0; k < 10; k++) {
      const d = d0 + si * 10 + k + 1;
      const cx = X + 200 + k * 62, cy = y + 8, today = d === s.day, past = d < s.day;
      ctx.fillStyle = isFloodDay(d) ? '#a9d3ea' : past ? 'rgba(255,255,255,0.35)' : '#fffaf0';
      rr(ctx, cx, cy, 56, 74, 8); ctx.fill();
      if (today) { ctx.strokeStyle = INK.red; ctx.lineWidth = 3; ctx.stroke(); }
      text(ctx, String(d - d0), cx + 8, cy + 12, { size: 12, color: past ? '#a08a6a' : INK.text });
      if (d >= s.day && d <= s.day + 2) weatherIcon(ctx, cx + 40, cy + 14, weatherOf(s.seed, d));
      if (isFloodDay(d)) text(ctx, 'FLOOD', cx + 28, cy + 36, { size: 10, align: 'center', color: '#1f5f86' });
      if (isMarketDay(d)) text(ctx, 'FAIR', cx + 28, cy + 50, { size: 10, align: 'center', color: '#b07a10' });
      if (d - d0 === YEAR_DAYS) { drawSpark(ctx, cx + 28, cy + 32, 5, '#e02a1f'); text(ctx, 'TẾT', cx + 28, cy + 64, { size: 11, align: 'center', color: INK.red }); }
      if (beats[d - d0] && !past) text(ctx, beats[d - d0].join(','), cx + 28, cy + 64, { size: 9, align: 'center', color: '#7a2f5a' });
    }
    text(ctx, 'Plant now:', X + 72, y + 100, { size: 12, color: INK.soft });
    CROPS.filter((c) => c.seasons.includes(si)).forEach((c, k) => drawCropIcon(ctx, c, X + 210 + k * 46, y + 102, 22));
  }
}

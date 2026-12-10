// The heads-up display: day, season and clock, the 40-day river calendar, coins, energy and water,
// the tool belt, and the seed and harvest inventory along the bottom.
import { SEASONS, seasonOf, dayInSeason, isFloodDay, isMarketDay, weatherOf, clockText, yearOf, YEAR_DAYS } from '../data/calendar.js';
import { CROPS, CROP_BY_ID } from '../data/crops.js';
import { GOODS } from '../data/animals.js';
import { TOOLS, canCapacity, toolReach } from '../systems/tools.js';
import { rr, text, textWidth, ellipse, INK, formatXu } from './paint.js';
import { drawCropIcon, drawSeedPacket, drawSpark } from './cropArt.js';

export const W = 1280, H = 800;
const SEASON_COL = ['#e8b04a', '#5aa35a', '#4a8fb5', '#d9583a'];

export function drawTopBar(ctx, s, ui, open) {
  const g = ctx.createLinearGradient(0, 0, 0, 48);
  g.addColorStop(0, '#8a5428'); g.addColorStop(1, '#5e3416');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 48);
  ctx.fillStyle = '#f2b632'; ctx.fillRect(0, 46, W, 2);
  const si = seasonOf(s.day);
  seasonBadge(ctx, 28, 24, si);
  const yd = ((s.day - 1) % YEAR_DAYS) + 1;
  text(ctx, `Day ${yd} of ${YEAR_DAYS}`, 54, 15, { size: 17, color: '#fff3dc' });
  text(ctx, `${SEASONS[si].en} ${dayInSeason(s.day)}/10 · ${SEASONS[si].name}`, 54, 35, { size: 12, color: '#ffd9a0', bold: false });
  // Clock and weather.
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, 262, 8, 112, 32, 10); ctx.fill();
  weatherIcon(ctx, 284, 24, weatherOf(s.seed, s.day));
  text(ctx, clockText(s.minutes), 334, 25, { size: 20, align: 'center', color: '#fff3dc' });
  drawCalendarStrip(ctx, s, 392, 8, ui, open);
  // Coins, energy, water.
  coin(ctx, 912, 24, 11);
  text(ctx, formatXu(s.coins), 930, 25, { size: 20, color: '#ffe08a' });
  text(ctx, 'xu', 930 + textWidth(ctx, formatXu(s.coins), 20) + 5, 27, { size: 12, color: '#ffd9a0' });
  bar(ctx, 1040, 10, 120, 12, s.energy / s.maxEnergy, '#7cc35a', 'Energy');
  bar(ctx, 1040, 27, 120, 12, s.water / canCapacity(s), '#5ab4e0', 'Water');
  text(ctx, `Year ${yearOf(s.day)}`, 1222, 24, { size: 14, align: 'center', color: '#ffd9a0' });
}

function bar(ctx, x, y, w, h, f, color, label) {
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x, y, w, h, 6); ctx.fill();
  ctx.fillStyle = color; rr(ctx, x + 1, y + 1, Math.max(0, (w - 2) * Math.min(1, f)), h - 2, 5); ctx.fill();
  text(ctx, label, x + 6, y + h / 2 + 1, { size: 10, color: '#1d1205' });
}

export function coin(ctx, x, y, r) {
  ellipse(ctx, x, y, r, r, '#c98a12'); ellipse(ctx, x, y - 1, r - 1, r - 1, '#f2b632');
  ctx.strokeStyle = '#a86e0a'; ctx.lineWidth = 2; ctx.strokeRect(x - r * 0.35, y - r * 0.35 - 1, r * 0.7, r * 0.7);
}

export function seasonBadge(ctx, x, y, si) {
  ellipse(ctx, x, y, 17, 17, SEASON_COL[si]);
  ctx.strokeStyle = '#fff3dc'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 17, 0, 7); ctx.stroke();
  if (si === 0) { ellipse(ctx, x, y, 7, 7, '#fff3b0'); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; ctx.strokeStyle = '#fff3b0'; ctx.beginPath(); ctx.moveTo(x + Math.cos(a) * 9, y + Math.sin(a) * 9); ctx.lineTo(x + Math.cos(a) * 13, y + Math.sin(a) * 13); ctx.stroke(); } }
  if (si === 1) { ellipse(ctx, x - 3, y - 2, 7, 5, '#fff'); ellipse(ctx, x + 4, y - 3, 6, 5, '#fff'); ctx.fillStyle = '#cfe8ff'; for (let i = 0; i < 3; i++) ctx.fillRect(x - 6 + i * 5, y + 4, 2, 6); }
  if (si === 2) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 3; for (let j = 0; j < 2; j++) { ctx.beginPath(); ctx.moveTo(x - 10, y - 3 + j * 7); ctx.quadraticCurveTo(x - 5, y - 8 + j * 7, x, y - 3 + j * 7); ctx.quadraticCurveTo(x + 5, y + 2 + j * 7, x + 10, y - 3 + j * 7); ctx.stroke(); } }
  if (si === 3) { ellipse(ctx, x, y + 1, 7, 9, '#e02a1f'); ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 4, y + 9, 8, 3); ctx.fillRect(x - 1, y - 11, 2, 3); }
}

export function weatherIcon(ctx, x, y, w) {
  if (w === 'sun') { ellipse(ctx, x, y, 8, 8, '#ffd24a'); return; }
  ellipse(ctx, x - 4, y, 7, 6, w === 'rain' ? '#c9d6e2' : '#eef2f4'); ellipse(ctx, x + 4, y - 2, 7, 6, w === 'rain' ? '#c9d6e2' : '#eef2f4');
  if (w === 'rain') { ctx.fillStyle = '#7fc4ff'; for (let i = 0; i < 3; i++) ctx.fillRect(x - 6 + i * 5, y + 6, 2, 5); }
}

// The year at a glance: seasons, the flood days, market fairs and Tết. Click to open the full calendar.
function drawCalendarStrip(ctx, s, x, y, ui, open) {
  const cw = 12, d0 = Math.floor((s.day - 1) / YEAR_DAYS) * YEAR_DAYS;
  ctx.fillStyle = 'rgba(0,0,0,0.25)'; rr(ctx, x - 6, y, cw * 40 + 12, 32, 8); ctx.fill();
  for (let i = 0; i < YEAR_DAYS; i++) {
    const d = d0 + i + 1, cx = x + i * cw;
    ctx.fillStyle = SEASON_COL[Math.floor(i / 10)];
    ctx.globalAlpha = d < s.day ? 0.45 : 1;
    ctx.fillRect(cx, y + 6, cw - 2, 12);
    ctx.globalAlpha = 1;
    if (isFloodDay(d)) { ctx.fillStyle = '#bfe6ff'; ctx.fillRect(cx, y + 20, cw - 2, 4); }
    if (isMarketDay(d)) ellipse(ctx, cx + cw / 2 - 1, y + 28, 2, 2, '#ffe08a');
  }
  drawSpark(ctx, x + 39 * cw + 5, y + 12, 3, '#fff3b0');
  const px = x + (s.day - d0 - 1) * cw + cw / 2 - 1;
  ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.moveTo(px - 5, y); ctx.lineTo(px + 5, y); ctx.lineTo(px, y + 7); ctx.fill();
  ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.strokeRect(px - cw / 2, y + 5, cw, 14);
  if (ui) ui.region(x - 6, y, cw * 40 + 12, 32, () => open('calendar'));
}

export function drawBottomBar(ctx, s, ui, actions) {
  const y = 728;
  const g = ctx.createLinearGradient(0, y, 0, H);
  g.addColorStop(0, '#6b3f1c'); g.addColorStop(1, '#4a2a10');
  ctx.fillStyle = g; ctx.fillRect(0, y, W, H - y);
  ctx.fillStyle = '#f2b632'; ctx.fillRect(0, y, W, 2);
  // Tool belt.
  TOOLS.forEach((t, i) => {
    const x = 12 + i * 60, sel = s.tool === t.id;
    slot(ctx, x, y + 8, 54, 58, sel);
    toolIcon(ctx, t.id, x + 27, y + 34, s);
    text(ctx, t.key, x + 8, y + 18, { size: 11, color: sel ? '#3d2412' : '#ffe6b8' });
    const reach = toolReach(s, t.id);
    if (reach !== 'one') text(ctx, reach === 'row' ? '1x3' : '3x3', x + 46, y + 58, { size: 10, align: 'right', color: sel ? '#3d2412' : '#bfe6a0' });
    ui.region(x, y + 8, 54, 58, () => actions.tool(t.id));
  });
  // Seed bag.
  section(ctx, 322, y + 10, 'SEEDS  (Q / E)');
  const seeds = CROPS.filter((c) => (s.inv.seeds[c.id] || 0) > 0 || c.id === s.seedSel).slice(0, 7);
  seeds.forEach((c, i) => {
    const x = 322 + i * 46, sel = c.id === s.seedSel;
    slot(ctx, x, y + 22, 42, 46, sel);
    drawSeedPacket(ctx, c, x + 21, y + 43, 34);
    count(ctx, s.inv.seeds[c.id] || 0, x + 38, y + 62);
    ui.region(x, y + 22, 42, 46, () => actions.seed(c.id));
  });
  // Harvest and goods.
  section(ctx, 654, y + 10, 'HARVEST & GOODS');
  const items = [...CROPS.filter((c) => (s.inv.crops[c.id] || 0) > 0).map((c) => ({ crop: c, n: s.inv.crops[c.id] })), ...GOODS.filter((gd) => (s.inv.goods[gd.id] || 0) > 0).map((gd) => ({ good: gd, n: s.inv.goods[gd.id] }))].slice(0, 8);
  if (!items.length) text(ctx, 'Empty baskets: harvest ripe crops (4) or tend animals (5).', 660, y + 46, { size: 12, color: '#e9cfa0', bold: false });
  items.forEach((it, i) => {
    const x = 654 + i * 46;
    slot(ctx, x, y + 22, 42, 46, false);
    if (it.crop) drawCropIcon(ctx, it.crop, x + 21, y + 40, 30);
    else goodIcon(ctx, it.good.id, x + 21, y + 44);
    count(ctx, it.n, x + 38, y + 62);
  });
  // Menu buttons.
  const btns = [['B', 'Boat', 'shop'], ['C', 'Calendar', 'calendar'], ['R', 'Neighbours', 'neighbours'], ['F', 'Feats', 'feats']];
  btns.forEach(([k, label, id], i) => {
    const bx = 1030 + (i % 2) * 122, by = y + 8 + Math.floor(i / 2) * 31;
    ui.button(ctx, bx, by, 116, 27, `${k}  ${label}`, () => actions.open(id), { size: 13, fill: i === 0 ? '#f2b632' : '#e9cf96' });
  });
}

function section(ctx, x, y, label) {
  text(ctx, label, x + 2, y + 2, { size: 10, color: '#ffd9a0' });
}

function slot(ctx, x, y, w, h, sel) {
  ctx.fillStyle = sel ? '#ffe08a' : 'rgba(255,240,210,0.15)';
  rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.strokeStyle = sel ? '#fff8dc' : 'rgba(255,220,160,0.35)'; ctx.lineWidth = sel ? 3 : 1.5; ctx.stroke();
}

function count(ctx, n, x, y) {
  text(ctx, String(n), x, y, { size: 13, align: 'right', color: '#fff', outline: '#3d2412', outlineWidth: 3 });
}

export function goodIcon(ctx, id, x, y) {
  if (id === 'egg' || id === 'duckegg') { ellipse(ctx, x - 4, y, 7, 9, id === 'egg' ? '#f3e2b8' : '#dfe9e4'); ellipse(ctx, x + 5, y + 2, 6, 8, id === 'egg' ? '#ead2a0' : '#cfdcd6'); }
  else if (id === 'fish') { ellipse(ctx, x, y, 13, 6, '#8aa1ad'); ctx.fillStyle = '#6d8592'; ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 18, y - 6); ctx.lineTo(x - 18, y + 6); ctx.fill(); ellipse(ctx, x + 7, y - 1, 1.5, 1.5, '#111'); }
  else if (id === 'manure') { ctx.fillStyle = '#c9a66a'; rr(ctx, x - 10, y - 10, 20, 20, 4); ctx.fill(); ellipse(ctx, x, y, 6, 5, '#7a5a34'); }
}

export function toolIcon(ctx, id, x, y, s) {
  ctx.save();
  if (id === 'hoe') { ctx.translate(x, y); ctx.rotate(-0.6); ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-2, -16, 4, 34); ctx.fillStyle = s.upgrades.hoe3 ? '#d9a441' : s.upgrades.hoe2 ? '#c87a3a' : '#9aa3a8'; ctx.fillRect(-2, -20, 16, 8); }
  else if (id === 'can') { ctx.fillStyle = s.upgrades.can3 ? '#7fa83e' : s.upgrades.can2 ? '#b0643a' : '#3f8a8f'; rr(ctx, x - 12, y - 8, 22, 18, 5); ctx.fill(); ctx.fillRect(x + 8, y - 6, 12, 4); ctx.strokeStyle = '#2f4a4a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x - 1, y - 8, 7, Math.PI, 0); ctx.stroke(); }
  else if (id === 'seed') { const c = CROP_BY_ID[s.seedSel]; ellipse(ctx, x, y + 4, 13, 12, '#d8c08a'); ctx.fillStyle = '#a07a3a'; ctx.fillRect(x - 7, y - 10, 14, 4); drawCropIcon(ctx, c, x, y + 2, 18); }
  else if (id === 'sickle') { ctx.fillStyle = '#7a4a24'; ctx.fillRect(x - 3, y, 6, 16); ctx.strokeStyle = s.upgrades.sickle2 ? '#e8eef2' : '#b9c0c4'; ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(x + 6, y - 2, 12, Math.PI * 1.0, Math.PI * 1.9); ctx.stroke(); }
  else if (id === 'hand') { ellipse(ctx, x, y + 2, 10, 11, '#e9b98c'); for (let i = 0; i < 4; i++) { ctx.fillStyle = '#e9b98c'; rr(ctx, x - 9 + i * 5, y - 14, 4.5, 12, 2); ctx.fill(); } ctx.fillStyle = '#e9b98c'; rr(ctx, x + 8, y - 4, 10, 5, 2); ctx.fill(); }
  ctx.restore();
}

export function drawHint(ctx, msg, step, total) {
  if (!msg) return;
  ctx.font = `bold 15px sans-serif`;
  const w = Math.min(760, ctx.measureText(msg).width + 120);
  ctx.fillStyle = 'rgba(255,244,220,0.95)'; rr(ctx, 16, 58, w, 34, 12); ctx.fill();
  ctx.strokeStyle = INK.panelEdge; ctx.lineWidth = 2; ctx.stroke();
  ctx.fillStyle = INK.green; rr(ctx, 22, 63, 64, 24, 8); ctx.fill();
  text(ctx, `Step ${step}/${total}`, 54, 76, { size: 12, align: 'center', color: '#fff' });
  text(ctx, msg, 96, 76, { size: 15, color: INK.text });
}

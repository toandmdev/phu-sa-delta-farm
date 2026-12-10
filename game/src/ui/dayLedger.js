// The night ledger between days: what was harvested and earned, what grew, what the river did,
// and tomorrow's weather. Ends with one button so the day loop never drags.
import { CROP_BY_ID } from '../data/crops.js';
import { GOOD_BY_ID } from '../data/animals.js';
import { SEASONS, seasonOf, dayInSeason, isFloodDay } from '../data/calendar.js';
import { newRequestsToday } from '../systems/neighbours.js';
import { panel, text, INK, formatXu } from '../render/paint.js';
import { weatherIcon, seasonBadge } from '../render/hud.js';

const X = 340, Y = 120, PW = 600, PH = 540;

export function drawLedger(ctx, g) {
  const { s, ui, report: r } = g;
  ctx.fillStyle = 'rgba(12,16,40,0.72)'; ctx.fillRect(0, 0, 1280, 800);
  for (let i = 0; i < 60; i++) { ctx.fillStyle = `rgba(255,255,230,${0.3 + (i % 5) * 0.12})`; ctx.fillRect((i * 211) % 1280, (i * 97) % 300, 2, 2); }
  panel(ctx, X, Y, PW, PH);
  text(ctx, r.passedOut ? `You fell asleep in the field. Day ${r.day} is over.` : `Night falls on day ${r.day}`, X + PW / 2, Y + 36, { size: 22, align: 'center', color: INK.panelDark });
  let y = Y + 80;
  const line = (label, value, color) => { text(ctx, label, X + 40, y, { size: 16, bold: false }); text(ctx, value, X + PW - 40, y, { size: 16, align: 'right', color: color || INK.text }); y += 30; };
  const harvested = Object.entries(r.harvested).map(([id, n]) => `${n} ${CROP_BY_ID[id].en}`).join(', ');
  const goods = Object.entries(r.goods).map(([id, n]) => `${n} ${GOOD_BY_ID[id].name}`).join(', ');
  line('Harvested', harvested ? '' : 'nothing');
  if (harvested) { text(ctx, harvested, X + 60, y - 8, { size: 13, color: INK.soft, bold: false }); y += 12; }
  line('Animal goods', goods || 'none');
  line('Earned today', `${formatXu(r.earned)} xu`, INK.green);
  line('Crops that grew overnight', String(r.grew), INK.green);
  if (r.lost) line('Crops the flood took', String(r.lost), INK.red);
  if (r.ducks) line('Ducks foraged the flood', `+${r.ducks} duck eggs`, INK.blue);
  y += 8;
  ctx.strokeStyle = '#d9bf8f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(X + 30, y); ctx.lineTo(X + PW - 30, y); ctx.stroke();
  y += 30;
  const si = seasonOf(s.day);
  seasonBadge(ctx, X + 56, y + 6, si);
  text(ctx, `Tomorrow: day ${dayInSeason(s.day)} of ${SEASONS[si].en}`, X + 84, y, { size: 16 });
  weatherIcon(ctx, X + PW - 60, y + 2, r.weather);
  text(ctx, r.weather === 'rain' ? 'Rain waters every plot' : r.weather === 'cloud' ? 'Cloudy' : 'Sunny: bring the can', X + PW - 80, y + 24, { size: 12, align: 'right', color: INK.soft, bold: false });
  y += 44;
  if (r.flooding) { text(ctx, 'The river is rising! Low fields D and E are under water.', X + PW / 2, y, { size: 15, align: 'center', color: INK.blue }); y += 26; }
  if (r.receding) { text(ctx, 'The flood has gone and left rich silt: double growth on D and E.', X + PW / 2, y, { size: 15, align: 'center', color: '#a06a10' }); y += 26; }
  if (!r.flooding && isFloodDay(s.day + 2) && !isFloodDay(s.day)) { text(ctx, 'Flood in 2 days: harvest dry crops from D and E.', X + PW / 2, y, { size: 15, align: 'center', color: INK.red }); y += 26; }
  const fresh = newRequestsToday(s);
  if (fresh.length) text(ctx, `New request from ${fresh.map((q) => q.villager.name).join(' and ')} (R)`, X + PW / 2, y, { size: 15, align: 'center', color: '#8a2f5a' });
  ui.button(ctx, X + PW / 2 - 120, Y + PH - 66, 240, 44, `Wake up: day ${s.day}`, g.wake, { size: 18 });
}

// Buildings and trees: the stilt house, hen coop, well, coconut palms, bamboo, the market boat and the water wheel.
import { TS, BUILDINGS, YARDS } from '../world/farmMap.js';
import { seasonOf } from '../data/calendar.js';
import { rr, ellipse, shade, text } from './paint.js';

export function drawStatics(g, s) {
  fence(g, YARDS.hens, '#b48a57');
  fence(g, YARDS.pasture, '#b48a57');
  drawHouse(g, BUILDINGS.house, seasonOf(s.day) === 3);
  drawCoop(g, BUILDINGS.coop);
  drawWell(g, BUILDINGS.well);
  for (const t of s.tiles) {
    if (t.decor === 'palm') drawPalm(g, t.x * TS + TS / 2, t.y * TS + TS - 6, t.x * 7 + t.y);
    if (t.decor === 'bamboo') drawBamboo(g, t.x * TS + TS / 2, t.y * TS + TS - 4, t.x + t.y);
  }
  signpost(g, 10 * TS + 4, 11 * TS + 4, 'BOAT');
}

function fence(g, r, color) {
  const x = r.x * TS + 2, y = r.y * TS + 2, w = r.w * TS - 4, h = r.h * TS - 4;
  g.strokeStyle = shade(color, -0.3); g.lineWidth = 3;
  g.strokeRect(x, y, w, h);
  g.strokeStyle = color; g.lineWidth = 2; g.strokeRect(x, y - 2, w, h);
  g.fillStyle = shade(color, -0.35);
  for (let px = x; px <= x + w; px += 24) { g.fillRect(px - 2, y - 6, 4, 9); g.fillRect(px - 2, y + h - 6, 4, 9); }
  for (let py = y; py <= y + h; py += 24) { g.fillRect(x - 2, py - 6, 4, 9); g.fillRect(x + w - 2, py - 6, 4, 9); }
}

function drawHouse(g, b, tet) {
  const x = b.x * TS, y = b.y * TS, w = b.w * TS, h = b.h * TS;
  ellipse(g, x + w / 2, y + h - 4, w / 2, 10, 'rgba(40,25,10,0.3)');
  // Stilts and walls.
  g.fillStyle = '#5a3a1c';
  for (let i = 0; i < 5; i++) g.fillRect(x + 12 + i * ((w - 30) / 4), y + h - 26, 6, 22);
  g.fillStyle = '#9a6a3c'; g.fillRect(x + 6, y + h * 0.48, w - 12, h * 0.36);
  g.strokeStyle = '#74491f'; g.lineWidth = 2;
  for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(x + 6 + i * (w - 12) / 8, y + h * 0.48); g.lineTo(x + 6 + i * (w - 12) / 8, y + h * 0.84); g.stroke(); }
  // Door and shuttered windows.
  g.fillStyle = '#4a2c12'; g.fillRect(x + w / 2 - 14, y + h * 0.56, 28, h * 0.28);
  g.fillStyle = '#e9b44c'; g.fillRect(x + w / 2 - 10, y + h * 0.6, 20, h * 0.2);
  for (const wx of [x + 26, x + w - 56]) { g.fillStyle = '#3b6d73'; g.fillRect(wx, y + h * 0.56, 30, 20); g.fillStyle = '#f7d488'; g.fillRect(wx + 4, y + h * 0.56 + 4, 22, 12); }
  // Clay-tile roof.
  g.fillStyle = '#b4502c';
  g.beginPath(); g.moveTo(x - 6, y + h * 0.5); g.lineTo(x + 22, y + 4); g.lineTo(x + w - 22, y + 4); g.lineTo(x + w + 6, y + h * 0.5); g.closePath(); g.fill();
  g.strokeStyle = '#8e3a1c'; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) { const yy = y + 4 + i * (h * 0.46) / 6; g.beginPath(); g.moveTo(x - 6 + 28 * (1 - i / 6), yy); g.lineTo(x + w + 6 - 28 * (1 - i / 6), yy); g.stroke(); }
  for (let i = 0; i < 16; i++) { const xx = x + 10 + i * (w - 20) / 15; g.beginPath(); g.moveTo(xx, y + 6); g.lineTo(xx + (xx - x - w / 2) * 0.12, y + h * 0.5); g.stroke(); }
  g.fillStyle = '#d96a3c'; g.fillRect(x + 22, y + 2, w - 44, 6);
  g.fillStyle = '#7d2f14'; g.fillRect(x - 6, y + h * 0.5 - 4, w + 12, 6);
  // Potted plants and, at Tết, red lanterns and a peach-blossom branch.
  for (const px of [x + 4, x + w - 18]) { g.fillStyle = '#a0522d'; g.fillRect(px, y + h - 18, 14, 12); ellipse(g, px + 7, y + h - 22, 10, 8, '#4c8a3a'); }
  if (tet) {
    for (const lx of [x + 30, x + w - 30]) { g.strokeStyle = '#5a3a1c'; g.beginPath(); g.moveTo(lx, y + h * 0.5); g.lineTo(lx, y + h * 0.56); g.stroke(); ellipse(g, lx, y + h * 0.62, 9, 11, '#e02a1f'); g.fillStyle = '#f2c14e'; g.fillRect(lx - 5, y + h * 0.62 + 9, 10, 4); }
  }
}

function drawCoop(g, b) {
  const x = b.x * TS, y = b.y * TS, w = b.w * TS;
  g.fillStyle = '#8e6236'; g.fillRect(x + 6, y + 18, w - 12, 26);
  g.fillStyle = '#3a2410'; rr(g, x + w / 2 - 9, y + 26, 18, 18, 8); g.fill();
  g.fillStyle = '#d8b36a';
  g.beginPath(); g.moveTo(x, y + 22); g.lineTo(x + w / 2, y - 6); g.lineTo(x + w, y + 22); g.closePath(); g.fill();
  g.strokeStyle = '#b08840'; g.lineWidth = 2;
  for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(x + i * w / 6, y + 22); g.lineTo(x + w / 2, y - 4); g.stroke(); }
  text(g, 'GÀ', x + w / 2, y + 12, { size: 11, align: 'center', color: '#6a4322' });
}

function drawWell(g, b) {
  const x = b.x * TS + TS / 2, y = b.y * TS + TS / 2 + 4;
  ellipse(g, x, y + 4, 19, 12, '#7d7a72');
  ellipse(g, x, y, 18, 11, '#a6a196');
  ellipse(g, x, y, 12, 7, '#3f7d8c');
  g.fillStyle = '#5a391c'; g.fillRect(x - 18, y - 26, 4, 26); g.fillRect(x + 14, y - 26, 4, 26); g.fillRect(x - 20, y - 28, 40, 5);
}

export function drawPalm(g, x, y, k) {
  const lean = ((k % 5) - 2) * 4;
  ellipse(g, x + 8, y, 22, 7, 'rgba(40,25,10,0.25)');
  g.strokeStyle = '#8a6a40'; g.lineWidth = 7; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + lean, y - 30, x + lean * 1.5, y - 56); g.stroke();
  g.strokeStyle = '#6e5230'; g.lineWidth = 1.5;
  for (let i = 1; i < 6; i++) { const yy = y - i * 9; g.beginPath(); g.moveTo(x - 3 + lean * i / 6, yy); g.lineTo(x + 3 + lean * i / 6, yy - 2); g.stroke(); }
  const tx = x + lean * 1.5, ty = y - 58;
  for (let i = 0; i < 7; i++) {
    const a = (i / 7) * Math.PI * 2 + k;
    g.strokeStyle = i % 2 ? '#3f8a3a' : '#52a044'; g.lineWidth = 6;
    g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx + Math.cos(a) * 18, ty + Math.sin(a) * 10 - 10, tx + Math.cos(a) * 30, ty + Math.sin(a) * 18 + 6); g.stroke();
  }
  ellipse(g, tx - 4, ty + 4, 4, 4, '#7a5a2a'); ellipse(g, tx + 4, ty + 5, 4, 4, '#6e5024');
  g.lineCap = 'butt';
}

function drawBamboo(g, x, y, k) {
  for (let i = 0; i < 4; i++) {
    const bx = x - 12 + i * 8, top = y - 52 - ((k + i) % 3) * 8;
    g.strokeStyle = i % 2 ? '#7fa83e' : '#93b84a'; g.lineWidth = 4;
    g.beginPath(); g.moveTo(bx, y); g.lineTo(bx + 3, top); g.stroke();
    g.fillStyle = '#5d7f2a'; for (let j = y - 12; j > top; j -= 12) g.fillRect(bx - 2, j, 7, 2);
    g.fillStyle = '#6fa03a'; ellipse(g, bx + 6, top + 4, 8, 3, '#6fa03a'); ellipse(g, bx - 3, top + 10, 7, 3, '#5d8f32');
  }
}

function signpost(g, x, y, label) {
  g.fillStyle = '#6a4322'; g.fillRect(x + 18, y + 8, 4, 22);
  g.fillStyle = '#f3dfb0'; rr(g, x, y, 40, 16, 3); g.fill(); g.strokeStyle = '#6a4322'; g.lineWidth = 2; g.stroke();
  text(g, label, x + 20, y + 8, { size: 10, align: 'center', color: '#6a4322' });
}

// The market boat bobs at the dock with Út Hoa under the awning and baskets of produce.
export function drawBoat(ctx, ox, oy, time) {
  const b = BUILDINGS.boat;
  const x = ox + b.x * TS, y = oy + b.y * TS + Math.sin(time * 1.6) * 2, w = b.w * TS;
  ellipse(ctx, x + w / 2, y + 62, w / 2 + 6, 12, 'rgba(70,45,20,0.35)');
  ctx.fillStyle = '#7a4a24';
  ctx.beginPath(); ctx.moveTo(x - 10, y + 26); ctx.quadraticCurveTo(x + w / 2, y + 78, x + w + 10, y + 26); ctx.lineTo(x + w - 6, y + 46); ctx.quadraticCurveTo(x + w / 2, y + 70, x + 6, y + 46); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9b6234'; rr(ctx, x, y + 20, w, 34, 14); ctx.fill();
  ctx.fillStyle = '#c84b2f'; ctx.fillRect(x + 4, y + 22, w - 8, 5);
  // Painted eye at the bow, as delta boats carry.
  ellipse(ctx, x + w - 18, y + 36, 7, 5, '#fff3dc'); ellipse(ctx, x + w - 17, y + 36, 3, 3, '#1d1d1d');
  // Awning.
  ctx.fillStyle = '#3f7d73'; ctx.beginPath(); ctx.moveTo(x + 30, y + 22); ctx.quadraticCurveTo(x + 80, y - 18, x + 130, y + 22); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2c5a52'; ctx.lineWidth = 2; for (let i = 1; i < 5; i++) { ctx.beginPath(); ctx.moveTo(x + 30 + i * 20, y + 22); ctx.lineTo(x + 30 + i * 20, y + (i === 2 || i === 3 ? 0 : 8)); ctx.stroke(); }
  // Produce baskets.
  const fruits = ['#e8327a', '#f4c534', '#7cc35a', '#e8782a'];
  fruits.forEach((c, i) => { const bx = x + 18 + i * 44 + (i > 1 ? 40 : 0); ellipse(ctx, bx, y + 30, 14, 8, '#c49a5a'); for (let j = 0; j < 4; j++) ellipse(ctx, bx - 6 + j * 4, y + 26 - (j % 2) * 3, 5, 5, c); });
  // Út Hoa.
  const hx = x + 80, hy = y + 18;
  ellipse(ctx, hx, hy + 4, 10, 9, '#b4385a');
  ellipse(ctx, hx, hy - 8, 7, 7, '#f1c9a0');
  ellipse(ctx, hx, hy - 12, 14, 6, '#e9dcae');
  ctx.fillStyle = '#d4c48e'; ctx.beginPath(); ctx.moveTo(hx - 14, hy - 12); ctx.lineTo(hx, hy - 24); ctx.lineTo(hx + 14, hy - 12); ctx.closePath(); ctx.fill();
  // Flag.
  ctx.fillStyle = '#5a391c'; ctx.fillRect(x + w - 30, y - 30, 3, 52);
  ctx.fillStyle = '#f2b632'; ctx.beginPath(); ctx.moveTo(x + w - 27, y - 30); ctx.lineTo(x + w - 2 + Math.sin(time * 4) * 3, y - 24); ctx.lineTo(x + w - 27, y - 16); ctx.closePath(); ctx.fill();
  text(ctx, 'CHỢ NỔI', x + w / 2 + 2, y + 46, { size: 12, align: 'center', color: '#fff3dc' });
}

export function drawWheel(ctx, ox, oy, time) {
  const b = BUILDINGS.wheel;
  const cx = ox + b.x * TS + TS / 2, cy = oy + b.y * TS + TS / 2;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(time * 1.2);
  ctx.strokeStyle = '#a07a3a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(0, 0, 22, 0, 7); ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a) * 24, Math.sin(a) * 24); ctx.stroke(); ctx.fillStyle = '#7fa83e'; ctx.fillRect(Math.cos(a) * 24 - 3, Math.sin(a) * 24 - 3, 6, 6); }
  ctx.restore();
  ctx.fillStyle = '#5a391c'; ctx.fillRect(cx - 26, cy - 3, 52, 6);
}

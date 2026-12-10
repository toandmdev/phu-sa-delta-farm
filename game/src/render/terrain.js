// Ground painting: grass, paths, the silt-brown river, field bunds and soil. The static layer is
// painted once into an offscreen canvas and repainted only when the season, land or river changes.
import { TS, COLS, ROWS, FIELDS, isWaterKind } from '../world/farmMap.js';
import { SEASONS, seasonOf, isFloodDay } from '../data/calendar.js';
import { hash01 } from '../world/rng.js';
import { shade, rr, text } from './paint.js';
import { drawStatics } from './buildings.js';

const RIVER = '#b88b52';
const RIVER_DARK = '#a17544';
const POND = '#5f9c86';

let cache = null;
let cacheKey = '';

function groundKey(s) {
  return [seasonOf(s.day), s.fields.join(''), isFloodDay(s.day), !!s.upgrades.dikeD, !!s.upgrades.dikeE].join('|');
}

export function invalidateGround() { cacheKey = ''; }

export function drawGround(ctx, s, ox, oy) {
  const key = groundKey(s);
  if (!cache || key !== cacheKey) {
    if (!cache) { cache = document.createElement('canvas'); cache.width = COLS * TS; cache.height = ROWS * TS; }
    paintGround(cache.getContext('2d'), s);
    cacheKey = key;
  }
  ctx.drawImage(cache, ox, oy);
}

function paintGround(g, s) {
  const season = SEASONS[seasonOf(s.day)];
  const flood = isFloodDay(s.day);
  g.clearRect(0, 0, COLS * TS, ROWS * TS);
  for (const t of s.tiles) {
    const x = t.x * TS, y = t.y * TS;
    const h = hash01(s.seed, t.x * 97 + t.y * 13);
    if (t.kind === 'river' || t.kind === 'canal') paintWater(g, x, y, RIVER, RIVER_DARK, h);
    else if (t.kind === 'pond') paintWater(g, x, y, POND, shade(POND, -0.15), h);
    else if (t.kind === 'path' || t.kind === 'bridge') paintPath(g, x, y, h);
    else if (t.kind === 'dock') paintDock(g, x, y);
    else paintGrass(g, x, y, season.grass, h, t);
    if (t.kind === 'bridge') paintBridge(g, x, y);
  }
  // Flood season: the river climbs the bank onto the pasture's lowest row.
  if (flood) for (let x = 0; x < COLS; x++) { if (x === 10) continue; paintWater(g, x * TS, 11 * TS, RIVER, RIVER_DARK, 0.3); }
  paintBanks(g, s, flood);
  for (const [id, f] of Object.entries(FIELDS)) paintField(g, s, id, f);
  drawStatics(g, s);
}

function paintGrass(g, x, y, base, h, t) {
  g.fillStyle = shade(base, (h - 0.5) * 0.12);
  g.fillRect(x, y, TS, TS);
  g.strokeStyle = shade(base, -0.22);
  g.lineWidth = 1.5;
  for (let i = 0; i < 4; i++) {
    const tx = x + 6 + hash01(h * 1e6, i) * (TS - 12), ty = y + 8 + hash01(h * 1e6, i + 9) * (TS - 14);
    g.beginPath(); g.moveTo(tx - 3, ty); g.lineTo(tx - 1, ty - 6); g.moveTo(tx, ty); g.lineTo(tx + 1, ty - 7); g.moveTo(tx + 3, ty); g.lineTo(tx + 4, ty - 5); g.stroke();
  }
  if (h > 0.82 && !t.field) {
    const colors = ['#f6e27a', '#f49ac1', '#ffffff', '#f7b267'];
    for (let i = 0; i < 3; i++) {
      g.fillStyle = colors[Math.floor(hash01(h * 1e5, i) * 4)];
      g.beginPath(); g.arc(x + 8 + hash01(h * 1e4, i) * 32, y + 8 + hash01(h * 1e4, i + 5) * 32, 2.6, 0, 7); g.fill();
    }
  }
}

function paintPath(g, x, y, h) {
  g.fillStyle = '#dcb47a'; g.fillRect(x, y, TS, TS);
  g.fillStyle = '#c99d62';
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + hash01(h * 1e6, i) * TS, y + hash01(h * 1e6, i + 7) * TS, 2 + hash01(h * 1e3, i) * 2, 0, 7); g.fill(); }
  g.fillStyle = 'rgba(255,240,200,0.35)'; g.fillRect(x, y + 2, TS, 3);
}

function paintWater(g, x, y, base, dark, h) {
  g.fillStyle = base; g.fillRect(x, y, TS, TS);
  g.strokeStyle = dark; g.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    const yy = y + 12 + i * 20 + h * 6;
    g.beginPath(); g.moveTo(x + 4, yy); g.quadraticCurveTo(x + 14, yy - 4, x + 24, yy); g.quadraticCurveTo(x + 34, yy + 4, x + 44, yy); g.stroke();
  }
}

function paintDock(g, x, y) {
  paintWater(g, x, y, RIVER, RIVER_DARK, 0.2);
  g.fillStyle = '#8f6036'; g.fillRect(x, y, TS, TS - 8);
  g.strokeStyle = '#6a4322'; g.lineWidth = 2;
  for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x + i * 12, y); g.lineTo(x + i * 12, y + TS - 8); g.stroke(); }
  g.fillStyle = '#5a391c'; g.fillRect(x + 3, y + TS - 10, 6, 10); g.fillRect(x + TS - 9, y + TS - 10, 6, 10);
}

function paintBridge(g, x, y) {
  paintWater(g, x, y, RIVER, RIVER_DARK, 0.5);
  g.fillStyle = '#a06b3c'; g.fillRect(x - 2, y + 4, TS + 4, TS - 8);
  g.strokeStyle = '#6e4521'; g.lineWidth = 2;
  for (let i = 0; i < 6; i++) { g.beginPath(); g.moveTo(x + i * 8 + 2, y + 4); g.lineTo(x + i * 8 + 2, y + TS - 4); g.stroke(); }
  g.fillStyle = '#5a391c'; g.fillRect(x - 2, y + 2, TS + 4, 4); g.fillRect(x - 2, y + TS - 6, TS + 4, 4);
}

function paintBanks(g, s, flood) {
  // A sandy lip where grass meets water, so the river reads as a river even when shrunk.
  for (const t of s.tiles) {
    if (isWaterKind(t.kind) || t.kind === 'dock' || t.kind === 'bridge') continue;
    if (flood && t.y === 11 && t.x !== 10) continue;
    const below = s.tiles[(t.y + 1) * COLS + t.x];
    if (below && (isWaterKind(below.kind) || (flood && t.y === 10 && t.x !== 10 && !t.field))) {
      g.fillStyle = '#e6c88e'; g.fillRect(t.x * TS, t.y * TS + TS - 7, TS, 7);
      g.fillStyle = 'rgba(90,60,20,0.25)'; g.fillRect(t.x * TS, t.y * TS + TS - 2, TS, 2);
    }
  }
}

function paintField(g, s, id, f) {
  const owned = s.fields.includes(id);
  const x = f.x * TS, y = f.y * TS, w = f.w * TS, h = f.h * TS;
  if (owned) {
    g.fillStyle = '#c99c62'; g.fillRect(x, y, w, h);
    for (let i = 0; i < f.w * f.h * 3; i++) {
      g.fillStyle = i % 2 ? 'rgba(120,80,40,0.25)' : 'rgba(255,230,180,0.25)';
      g.fillRect(x + hash01(s.seed + i, 3) * w, y + hash01(s.seed + i, 5) * h, 3, 2);
    }
    // Bunds: the raised earth rims of a delta paddy.
    g.strokeStyle = '#8a5d33'; g.lineWidth = 5; rr(g, x - 1, y - 1, w + 2, h + 2, 6); g.stroke();
    g.strokeStyle = '#e3c18a'; g.lineWidth = 2; rr(g, x - 3, y - 3, w + 6, h + 6, 8); g.stroke();
    const diked = (id === 'D' && s.upgrades.dikeD) || (id === 'E' && s.upgrades.dikeE);
    if (diked) { g.strokeStyle = '#7a6a55'; g.lineWidth = 6; rr(g, x - 7, y - 7, w + 14, h + 14, 10); g.stroke(); g.strokeStyle = '#a99a80'; g.lineWidth = 2; g.stroke(); }
  } else {
    g.fillStyle = 'rgba(60,90,30,0.25)'; g.fillRect(x, y, w, h);
    g.strokeStyle = 'rgba(70,100,30,0.7)'; g.lineWidth = 2;
    for (let i = 0; i < f.w * f.h * 2; i++) {
      const tx = x + hash01(s.seed + i, 11) * w, ty = y + 10 + hash01(s.seed + i, 13) * (h - 10);
      g.beginPath(); g.moveTo(tx, ty); g.lineTo(tx - 4, ty - 12); g.moveTo(tx, ty); g.lineTo(tx + 3, ty - 14); g.stroke();
    }
    g.setLineDash([6, 6]); g.strokeStyle = 'rgba(255,240,200,0.7)'; g.lineWidth = 2; g.strokeRect(x + 3, y + 3, w - 6, h - 6); g.setLineDash([]);
    const sx = x + w / 2, sy = y + h / 2;
    g.fillStyle = '#6a4322'; g.fillRect(sx - 3, sy - 4, 6, 22);
    g.fillStyle = '#f3dfb0'; rr(g, sx - 44, sy - 22, 88, 24, 4); g.fill(); g.strokeStyle = '#6a4322'; g.lineWidth = 2; g.stroke();
    text(g, `${id}: FOR SALE`, sx, sy - 10, { size: 12, align: 'center', color: '#6a4322' });
  }
  text(g, id, x + 8, y + 10, { size: 13, color: 'rgba(255,248,230,0.85)', outline: 'rgba(80,50,20,0.6)', outlineWidth: 3 });
}

// Dynamic soil: tilled furrows, wet soil and flooded paddies, drawn every frame under the crops.
export function drawSoil(ctx, s, ox, oy, time) {
  for (const t of s.tiles) {
    if (t.kind !== 'field') continue;
    const x = ox + t.x * TS, y = oy + t.y * TS;
    if (!t.flooded && !s.fields.includes(t.field)) continue;
    if (t.flooded) {
      const wg = ctx.createLinearGradient(x, y, x, y + TS);
      wg.addColorStop(0, '#7fb0b4'); wg.addColorStop(1, '#5f9198');
      ctx.fillStyle = wg; ctx.fillRect(x, y, TS, TS);
      ctx.fillStyle = 'rgba(176,136,82,0.28)'; ctx.fillRect(x, y + TS * 0.55, TS, TS * 0.45);
      ctx.fillStyle = 'rgba(235,250,255,0.35)'; ctx.fillRect(x + 6 + ((t.x * 13) % 20), y + 8 + ((t.y * 11) % 24), 14, 2);
      ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2;
      const p = (time * 0.8 + t.x * 0.37 + t.y * 0.21) % 1;
      ctx.beginPath(); ctx.ellipse(x + TS / 2, y + TS / 2, 6 + p * 14, 3 + p * 6, 0, 0, 7); ctx.globalAlpha = 1 - p; ctx.stroke(); ctx.globalAlpha = 1;
      continue;
    }
    if (!t.tilled) continue;
    const wet = t.watered;
    ctx.fillStyle = wet ? '#6a4429' : '#9a6438';
    ctx.fillRect(x + 2, y + 2, TS - 4, TS - 4);
    ctx.fillStyle = wet ? '#4f311c' : '#7c4d2a';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 5, y + 9 + i * 13, TS - 10, 4);
    ctx.fillStyle = wet ? 'rgba(160,200,230,0.35)' : 'rgba(255,220,170,0.3)';
    for (let i = 0; i < 3; i++) ctx.fillRect(x + 5, y + 7 + i * 13, TS - 10, 2);
    if (t.silt > 0) { ctx.fillStyle = 'rgba(240,200,120,0.35)'; ctx.fillRect(x + 2, y + 2, TS - 4, TS - 4); }
    if (t.fert) { ctx.fillStyle = '#5a3a1a'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(x + 10 + i * 7, y + TS - 9 - (i % 2) * 4, 2.5, 0, 7); ctx.fill(); } }
  }
}

export function drawWaterShimmer(ctx, s, ox, oy, time) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,240,200,0.35)'; ctx.lineWidth = 2;
  for (const t of s.tiles) {
    if (!isWaterKind(t.kind)) continue;
    const ph = (time * 0.6 + t.x * 0.31 + t.y * 0.17) % 1;
    const x = ox + t.x * TS + ph * 30, y = oy + t.y * TS + 10 + ((t.x * 7) % 26);
    ctx.globalAlpha = Math.sin(ph * Math.PI);
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 12, y); ctx.stroke();
  }
  ctx.restore();
}

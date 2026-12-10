// Composes one frame of the farm: ground, soil, water, boat, crops, animals and farmer in depth order,
// particles, rain, the evening light and the aimed-tile marker.
import { TS, MAP_X, MAP_Y, COLS, ROWS } from '../world/farmMap.js';
import { CROP_BY_ID, cropStage } from '../data/crops.js';
import { SEASONS, seasonOf, weatherOf } from '../data/calendar.js';
import { drawGround, drawSoil, drawWaterShimmer } from './terrain.js';
import { drawBoat, drawWheel } from './buildings.js';
import { drawCrop } from './cropArt.js';
import { drawAnimal } from './animalArt.js';
import { drawFarmer } from './farmerArt.js';
import { rr } from './paint.js';

export function drawFarm(ctx, s, time, fx, aim) {
  ctx.fillStyle = '#5c8a3a'; ctx.fillRect(0, 0, 1280, 800);
  drawGround(ctx, s, MAP_X, MAP_Y);
  drawSoil(ctx, s, MAP_X, MAP_Y, time);
  drawWaterShimmer(ctx, s, MAP_X, MAP_Y, time);
  drawBoat(ctx, MAP_X, MAP_Y, time);
  if (s.upgrades.wheel1) drawWheel(ctx, MAP_X, MAP_Y, time);
  if (aim) drawAim(ctx, aim);
  const items = [];
  for (const t of s.tiles) {
    if (!t.crop) continue;
    const crop = CROP_BY_ID[t.crop.id];
    const bx = MAP_X + t.x * TS + TS / 2, by = MAP_Y + t.y * TS + TS - 8;
    items.push({ y: by, draw: () => drawCrop(ctx, crop, cropStage(crop, t.crop.age), bx, by, time, t.flooded) });
  }
  for (const a of s.animals) items.push({ y: a.kind === 'fish' ? -1 : a.y, draw: () => drawAnimal(ctx, a, time, s) });
  items.push({ y: s.player.y, draw: () => drawFarmer(ctx, s.player, time) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.draw();
  fx.drawWorld(ctx);
  drawSky(ctx, s, time);
}

function drawAim(ctx, aim) {
  ctx.save();
  for (const t of aim.tiles) {
    const x = MAP_X + t.x * TS, y = MAP_Y + t.y * TS;
    ctx.strokeStyle = aim.ok ? 'rgba(255,248,200,0.95)' : 'rgba(255,120,90,0.9)';
    ctx.lineWidth = 3; ctx.setLineDash([8, 5]);
    rr(ctx, x + 3, y + 3, TS - 6, TS - 6, 6); ctx.stroke();
  }
  ctx.setLineDash([]);
  ctx.restore();
}

// Season tint, rain streaks and the evening: the light goes amber, then blue, and the house windows glow.
function drawSky(ctx, s, time) {
  const season = SEASONS[seasonOf(s.day)];
  ctx.fillStyle = season.tint; ctx.fillRect(MAP_X, MAP_Y, COLS * TS, ROWS * TS);
  if (weatherOf(s.seed, s.day) === 'rain') {
    ctx.fillStyle = 'rgba(60,80,100,0.16)'; ctx.fillRect(0, 0, 1280, 800);
    ctx.strokeStyle = 'rgba(220,235,255,0.55)'; ctx.lineWidth = 1.5;
    for (let i = 0; i < 140; i++) {
      const x = (i * 97.3 + time * 90) % 1300 - 10, y = (i * 53.7 + time * 620) % 820 - 10;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 4, y + 13); ctx.stroke();
    }
  }
  const m = s.minutes;
  if (m > 16.5 * 60) {
    const f = Math.min(1, (m - 16.5 * 60) / (4.5 * 60));
    ctx.fillStyle = `rgba(255,140,60,${0.14 * Math.sin(Math.min(1, f * 1.6) * Math.PI)})`; ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = `rgba(20,30,80,${0.48 * f})`; ctx.fillRect(0, 0, 1280, 800);
    if (f > 0.4) {
      ctx.fillStyle = `rgba(255,210,120,${(f - 0.4) * 0.9})`;
      for (const [wx, wy] of [[1 * TS + 26, 1.68 * TS], [4 * TS - 40, 1.68 * TS], [2.5 * TS - 6, 1.8 * TS]]) { ctx.beginPath(); ctx.arc(MAP_X + wx + 12, MAP_Y + wy + 8, 24, 0, 7); ctx.fill(); }
    }
  }
}

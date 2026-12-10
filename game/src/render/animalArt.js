// Hens, ducks, the buffalo and the pond's catfish. An animal still waiting to be tended shows a small bubble.
import { ellipse, rr } from './paint.js';
import { isFloodDay } from '../data/calendar.js';

export function drawAnimal(ctx, a, time, s) {
  if (a.kind === 'chicken') hen(ctx, a, time);
  else if (a.kind === 'duck') duck(ctx, a, time, isFloodDay(s.day));
  else if (a.kind === 'buffalo') buffalo(ctx, a, time);
  else if (a.kind === 'fish') fish(ctx, a, time);
  if (!a.tended && (a.kind !== 'fish' || a.ready >= 3)) wantBubble(ctx, a.x, a.y - (a.kind === 'buffalo' ? 40 : 26), time, a.kind);
}

function hen(ctx, a, t) {
  const peck = Math.max(0, Math.sin(a.phase * 0.5)) * 4;
  const f = a.face;
  ellipse(ctx, a.x, a.y + 2, 9, 3.5, 'rgba(30,20,8,0.3)');
  ellipse(ctx, a.x, a.y - 7, 9, 7, '#f6efe0');
  ellipse(ctx, a.x - f * 8, a.y - 11, 4, 5, '#e8dcc4');
  ellipse(ctx, a.x + f * 7, a.y - 14 + peck, 5, 5, '#f6efe0');
  ellipse(ctx, a.x + f * 7, a.y - 19 + peck, 2.5, 2, '#d9342b');
  ctx.fillStyle = '#f2a23a'; ctx.beginPath(); ctx.moveTo(a.x + f * 11, a.y - 15 + peck); ctx.lineTo(a.x + f * 15, a.y - 13 + peck); ctx.lineTo(a.x + f * 11, a.y - 12 + peck); ctx.fill();
  ellipse(ctx, a.x + f * 8, a.y - 15 + peck, 1, 1, '#222');
  ctx.fillStyle = '#e09a3a'; ctx.fillRect(a.x - 3, a.y - 1, 2, 3); ctx.fillRect(a.x + 2, a.y - 1, 2, 3);
}

function duck(ctx, a, t, flood) {
  const f = a.face;
  const swim = flood;
  if (swim) { ctx.strokeStyle = 'rgba(255,240,200,0.5)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(a.x, a.y - 2, 13 + Math.sin(a.phase) * 2, 4, 0, 0, 7); ctx.stroke(); }
  else ellipse(ctx, a.x, a.y + 2, 10, 3.5, 'rgba(30,20,8,0.3)');
  ellipse(ctx, a.x, a.y - 6, 11, 6.5, '#fbfaf4');
  ellipse(ctx, a.x - f * 9, a.y - 9, 4, 3, '#e8e6dc');
  ellipse(ctx, a.x + f * 8, a.y - 14, 5, 5, '#fbfaf4');
  ctx.fillStyle = '#f08a2a'; rr(ctx, a.x + f * 11 - (f < 0 ? 7 : 0), a.y - 15, 7, 3.5, 1.5); ctx.fill();
  ellipse(ctx, a.x + f * 9, a.y - 15.5, 1, 1, '#222');
}

function buffalo(ctx, a, t) {
  const f = a.face;
  const chew = Math.sin(a.phase * 0.4) * 1.5;
  ellipse(ctx, a.x, a.y + 3, 26, 7, 'rgba(30,20,8,0.3)');
  ctx.fillStyle = '#4a4a4f';
  for (const dx of [-14, -6, 8, 15]) ctx.fillRect(a.x + dx, a.y - 8, 5, 11);
  ellipse(ctx, a.x, a.y - 16, 24, 13, '#5c5c63');
  ellipse(ctx, a.x - 4, a.y - 21, 14, 5, '#6d6d75');
  const hx = a.x + f * 24, hy = a.y - 18 + chew;
  ellipse(ctx, hx, hy, 9, 8, '#55555c');
  ellipse(ctx, hx + f * 5, hy + 3, 5, 4, '#8a8a90');
  ctx.strokeStyle = '#d9cfb8'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(hx - f * 2, hy - 8, 9, Math.PI * 1.05, Math.PI * 1.55); ctx.stroke();
  ctx.beginPath(); ctx.arc(hx + f * 2, hy - 8, 9, Math.PI * 1.45, Math.PI * 1.95); ctx.stroke();
  ctx.lineCap = 'butt';
  ellipse(ctx, hx + f * 2, hy - 2, 1.3, 1.3, '#111');
  ctx.strokeStyle = '#444'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(a.x - f * 24, a.y - 18); ctx.quadraticCurveTo(a.x - f * 30, a.y - 10 + Math.sin(a.phase) * 3, a.x - f * 28, a.y - 4); ctx.stroke();
}

function fish(ctx, a, t) {
  ctx.save();
  ctx.globalAlpha = 0.55;
  ctx.translate(a.x, a.y); ctx.scale(a.face, 1);
  ellipse(ctx, 0, 0, 12, 4.5, '#2d4a48');
  ctx.fillStyle = '#2d4a48'; ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(-17, -5 + Math.sin(a.phase * 2) * 2); ctx.lineTo(-17, 5 + Math.sin(a.phase * 2) * 2); ctx.fill();
  ctx.restore();
  if (a.ready >= 3) { const p = (t * 0.7 + a.phase) % 1; ctx.strokeStyle = `rgba(255,255,255,${1 - p})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(a.x + 4, a.y - 6 - p * 10, 2 + p * 2, 0, 7); ctx.stroke(); }
}

function wantBubble(ctx, x, y, t, kind) {
  const b = Math.sin(t * 4 + x) * 1.5;
  ctx.fillStyle = 'rgba(255,250,235,0.95)'; rr(ctx, x - 9, y - 20 + b, 18, 16, 6); ctx.fill();
  ctx.fillStyle = 'rgba(255,250,235,0.95)'; ctx.beginPath(); ctx.moveTo(x - 3, y - 4 + b); ctx.lineTo(x, y + 1 + b); ctx.lineTo(x + 3, y - 4 + b); ctx.fill();
  if (kind === 'fish') ellipse(ctx, x, y - 12 + b, 5, 3, '#4f7a8a');
  else if (kind === 'buffalo') ellipse(ctx, x, y - 12 + b, 5, 4, '#7a5a34');
  else ellipse(ctx, x, y - 12 + b, 4, 5, kind === 'duck' ? '#dfe9e4' : '#f3e2b8');
}

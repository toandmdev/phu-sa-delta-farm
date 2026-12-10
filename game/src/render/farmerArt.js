// The farmer: conical straw hat, indigo shirt, checked river scarf, and the tool in hand mid-swing.
import { ellipse, shade, rr } from './paint.js';

const SHIRT = '#2f4f7a';
const SKIN = '#e9b98c';

export function drawFarmer(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y); ctx.scale(1.5, 1.5); ctx.translate(-p.x, -p.y);
  drawFarmerBody(ctx, p, time);
  ctx.restore();
}

function drawFarmerBody(ctx, p, time) {
  const x = p.x, y = p.y;
  const step = p.moving ? Math.sin(p.walk * 12) : 0;
  const bob = p.moving ? Math.abs(step) * 2 : Math.sin(time * 2) * 0.6;
  const swing = p.swing;
  ellipse(ctx, x, y + 2, 15, 6, 'rgba(30,20,8,0.35)');
  const behind = p.dir === 'up';
  if (behind) drawTool(ctx, p, x, y - 20 - bob, swing);
  // Legs.
  ctx.fillStyle = '#2a2420';
  ctx.fillRect(x - 7, y - 10 + step * 2, 6, 10); ctx.fillRect(x + 1, y - 10 - step * 2, 6, 10);
  // Body.
  ctx.fillStyle = SHIRT; rr(ctx, x - 11, y - 30 - bob, 22, 22, 7); ctx.fill();
  ctx.fillStyle = shade(SHIRT, 0.2); ctx.fillRect(x - 1, y - 28 - bob, 2, 18);
  // Checked scarf.
  for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? '#1c1c1c' : '#f2efe6'; ctx.fillRect(x - 11 + i * 3.7, y - 31 - bob, 3.7, 4); }
  // Arms.
  ctx.fillStyle = SHIRT;
  const armSwing = swing > 0 ? -swing * 6 : step * 3;
  rr(ctx, x - 16, y - 28 - bob + armSwing * (p.dir === 'left' ? 1 : 0), 6, 15, 3); ctx.fill();
  rr(ctx, x + 10, y - 28 - bob + armSwing * (p.dir === 'right' ? 1 : 0), 6, 15, 3); ctx.fill();
  // Head.
  ellipse(ctx, x, y - 38 - bob, 9, 9, SKIN);
  if (p.dir === 'down') { ellipse(ctx, x - 3.5, y - 37 - bob, 1.4, 1.8, '#2a1a10'); ellipse(ctx, x + 3.5, y - 37 - bob, 1.4, 1.8, '#2a1a10'); ellipse(ctx, x, y - 33 - bob, 2.4, 1, '#b5684a'); }
  if (p.dir === 'left') ellipse(ctx, x - 5, y - 37 - bob, 1.4, 1.8, '#2a1a10');
  if (p.dir === 'right') ellipse(ctx, x + 5, y - 37 - bob, 1.4, 1.8, '#2a1a10');
  // Nón lá: a wide straw cone seen from above-front.
  const hy = y - 44 - bob;
  ellipse(ctx, x, hy + 3, 21, 8, 'rgba(60,40,10,0.25)');
  ctx.fillStyle = '#e8d29a';
  ctx.beginPath(); ctx.moveTo(x - 21, hy + 2); ctx.quadraticCurveTo(x, hy + 9, x + 21, hy + 2); ctx.lineTo(x + 2, hy - 13); ctx.lineTo(x - 2, hy - 13); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#c4a764'; ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(x - 21 + i * 4.6, hy + 2 - i * 3.6); ctx.quadraticCurveTo(x, hy + 7 - i * 3.4, x + 21 - i * 4.6, hy + 2 - i * 3.6); ctx.stroke(); }
  ctx.strokeStyle = '#a88a48'; ctx.beginPath(); ctx.moveTo(x - 21, hy + 2); ctx.quadraticCurveTo(x, hy + 9, x + 21, hy + 2); ctx.stroke();
  if (!behind) drawTool(ctx, p, x, y - 20 - bob, swing);
}

// A pale swoosh behind the blade, from where the swing began to where the tool is now.
function drawSwingTrail(ctx, from, to, r) {
  if (to <= from) return;
  ctx.save();
  ctx.rotate(-Math.PI / 2);
  for (let i = 0; i < 3; i++) {
    ctx.strokeStyle = `rgba(255,250,225,${0.55 - i * 0.15})`;
    ctx.lineWidth = 6 - i * 2;
    ctx.beginPath(); ctx.arc(0, 0, r - i * 5, from, to); ctx.stroke();
  }
  ctx.restore();
}

// The tool hangs at the hand; during a swing it arcs from raised to struck, landing toward the aimed tile.
function drawTool(ctx, p, x, y, swing) {
  const tool = p.swing > 0 ? p.swingTool : p.tool;
  if (tool === 'hand') return;
  const side = p.dir === 'left' ? -1 : 1;
  const hx = x + (p.dir === 'left' ? -14 : p.dir === 'right' ? 14 : 12), hy = y - 2;
  const arc = swing > 0 ? (-1.9 + (1 - swing) * 2.6) : 0.35;
  ctx.save();
  ctx.translate(hx, hy);
  ctx.scale(side, 1);
  const base = p.dir === 'up' ? -0.4 : p.dir === 'down' ? 0.2 : 0;
  if (swing > 0 && (tool === 'hoe' || tool === 'sickle')) drawSwingTrail(ctx, base - 1.9, base + arc, tool === 'hoe' ? 30 : 22);
  ctx.rotate(base + arc);
  if (tool === 'hoe') {
    ctx.fillStyle = '#8a5a2b'; ctx.fillRect(-2, -26, 4, 32);
    ctx.fillStyle = '#9aa3a8'; ctx.beginPath(); ctx.moveTo(0, -28); ctx.lineTo(14, -24); ctx.lineTo(13, -18); ctx.lineTo(0, -22); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#6c757a'; ctx.fillRect(10, -24, 4, 6);
  } else if (tool === 'can') {
    ctx.rotate(swing > 0 ? 0.6 : 0);
    ctx.fillStyle = '#3f8a8f'; rr(ctx, -2, -6, 18, 14, 4); ctx.fill();
    ctx.fillStyle = '#2f6a6e'; ctx.fillRect(14, -4, 10, 3); ctx.fillRect(22, -7, 4, 6);
    ctx.strokeStyle = '#2f6a6e'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(7, -6, 6, Math.PI, 0); ctx.stroke();
  } else if (tool === 'seed') {
    ellipse(ctx, 4, 2, 8, 9, '#d8c08a'); ctx.fillStyle = '#a07a3a'; ctx.fillRect(0, -8, 8, 3);
    ellipse(ctx, 4, 3, 3, 3, '#7aa83e');
  } else if (tool === 'sickle') {
    ctx.fillStyle = '#7a4a24'; ctx.fillRect(-2, -6, 4, 14);
    ctx.strokeStyle = '#c9d0d4'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(8, -8, 9, Math.PI * 1.05, Math.PI * 1.9); ctx.stroke();
  }
  ctx.restore();
}

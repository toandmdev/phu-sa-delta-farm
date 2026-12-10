// Crop drawings: thirteen plant forms, each drawn at five stages (seed, sprout, young, grown, ripe),
// so a field reads at a glance: what is planted, how far along, and what is ready to cut.
import { ellipse, shade } from './paint.js';

const SCALE = [0.3, 0.5, 0.72, 0.95, 1.05];

function leaf(ctx, x, y, len, ang, wid, color) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.quadraticCurveTo(wid, -len * 0.5, 0, -len); ctx.quadraticCurveTo(-wid, -len * 0.5, 0, 0); ctx.fill();
  ctx.strokeStyle = shade(color, -0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -len * 0.9); ctx.stroke();
  ctx.restore();
}

function blade(ctx, x, y, len, ang, color, w = 3) {
  ctx.strokeStyle = color; ctx.lineWidth = w; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + Math.sin(ang) * len * 0.4, y - len * 0.6, x + Math.sin(ang) * len, y - Math.cos(ang) * len); ctx.stroke();
  ctx.lineCap = 'butt';
}

function sprout(ctx, x, y, c) {
  ctx.strokeStyle = shade(c.leaf, -0.2); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 8); ctx.stroke();
  leaf(ctx, x, y - 7, 9, -1.0, 5, shade(c.leaf, 0.2)); leaf(ctx, x, y - 7, 9, 1.0, 5, shade(c.leaf, 0.2));
}

function seedMound(ctx, x, y) {
  ellipse(ctx, x, y - 2, 12, 5, '#7a4c2a');
  ctx.fillStyle = '#e7d3a1';
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(x - 6 + i * 6, y - 3 - (i % 2), 1.8, 0, 7); ctx.fill(); }
}

const FORMS = {
  leafy(ctx, x, y, c, st, k) {
    const n = 3 + st * 2;
    for (let i = 0; i < n; i++) leaf(ctx, x + (i - n / 2) * 2.4, y, 12 + st * 4, (i / (n - 1) - 0.5) * 2.2, 6, i % 2 ? c.leaf : c.fruit);
  },
  bean(ctx, x, y, c, st) {
    for (let i = 0; i < 5 + st; i++) leaf(ctx, x + Math.sin(i * 2.1) * 6, y - (i % 3) * 5, 10 + st * 2, Math.sin(i * 1.7) * 1.3, 6, i % 2 ? c.leaf : shade(c.leaf, 0.15));
    if (st >= 4) for (let i = 0; i < 4; i++) { ctx.strokeStyle = c.fruit; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x - 10 + i * 7, y - 16); ctx.quadraticCurveTo(x - 12 + i * 7, y - 8, x - 8 + i * 7, y - 4); ctx.stroke(); ctx.lineCap = 'butt'; }
  },
  grass(ctx, x, y, c, st) {
    const n = 5 + st * 2;
    for (let i = 0; i < n; i++) blade(ctx, x + (i - n / 2) * 1.4, y, 14 + st * 6, (i / (n - 1) - 0.5) * 1.1, i % 3 ? c.leaf : (st >= 4 ? c.fruit : shade(c.leaf, 0.2)), 2.5);
    if (st >= 3) { ctx.fillStyle = '#c9d98a'; ctx.fillRect(x - 6, y - 6, 12, 6); }
  },
  vine(ctx, x, y, c, st) {
    for (let i = 0; i < 3 + st * 2; i++) {
      const a = (i * 2.4) % 6.28, r = 4 + (i % 3) * 5;
      heartLeaf(ctx, x + Math.cos(a) * r * 1.4, y - 6 + Math.sin(a) * r * 0.6, 6 + st, i % 2 ? c.leaf : shade(c.leaf, 0.12));
    }
    if (st >= 4) { ellipse(ctx, x - 8, y - 1, 7, 4, c.fruit); ellipse(ctx, x + 7, y, 6, 4, shade(c.fruit, 0.1)); }
  },
  bush(ctx, x, y, c, st) {
    for (let i = 0; i < 6 + st; i++) leaf(ctx, x + Math.sin(i * 1.9) * 7, y - (i % 3) * 5, 9 + st * 2, Math.sin(i * 2.3) * 1.4, 5, i % 2 ? c.leaf : shade(c.leaf, 0.18));
    if (st >= 3) {
      const n = st >= 4 ? 7 : 3;
      for (let i = 0; i < n; i++) {
        const fx = x - 10 + (i * 37 % 21), fy = y - 10 - (i * 13 % 16);
        ctx.strokeStyle = st >= 4 ? c.fruit : '#6aa03a'; ctx.lineWidth = 4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + 2, fy + 7); ctx.stroke(); ctx.lineCap = 'butt';
      }
    }
  },
  stalk(ctx, x, y, c, st) {
    const h = 10 + st * 11;
    ctx.strokeStyle = shade(c.leaf, -0.1); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - h); ctx.stroke();
    for (let i = 0; i < 2 + st; i++) leaf(ctx, x, y - 4 - i * (h / (2 + st)), 12 + st * 3, (i % 2 ? 1 : -1) * (0.9 + i * 0.1), 4, i % 2 ? c.leaf : shade(c.leaf, 0.15));
    if (st >= 3) { ctx.fillStyle = '#e6d08a'; for (let i = -1; i <= 1; i++) { ctx.fillRect(x + i * 3 - 1, y - h - 8, 2, 9); } }
    if (st >= 4) { ctx.save(); ctx.translate(x + 5, y - h * 0.55); ctx.rotate(0.35); ellipse(ctx, 0, 0, 5, 10, c.fruit); ctx.strokeStyle = '#c99a20'; ctx.lineWidth = 1; for (let j = -6; j <= 6; j += 3) { ctx.beginPath(); ctx.moveTo(-4, j); ctx.lineTo(4, j); ctx.stroke(); } leaf(ctx, 0, 10, 14, 0.2, 4, '#9cc25a'); ctx.restore(); }
  },
  grain(ctx, x, y, c, st) {
    const n = 7 + st * 2;
    for (let i = 0; i < n; i++) blade(ctx, x + (i - n / 2) * 1.6, y, 14 + st * 6, (i / (n - 1) - 0.5) * 0.9, i % 2 ? c.leaf : shade(c.leaf, st >= 4 ? 0.3 : 0.12), 2.5);
    if (st >= 3) {
      const col = st >= 4 ? c.fruit : '#b8cf6a';
      for (let i = 0; i < 5; i++) {
        const px = x - 10 + i * 5, py = y - 18 - st * 4;
        ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(px + 6, py - 4, px + 8, py + (st >= 4 ? 8 : 2)); ctx.stroke(); ctx.lineCap = 'butt';
      }
    }
  },
  flower(ctx, x, y, c, st) {
    for (let i = 0; i < 6 + st; i++) leaf(ctx, x + Math.sin(i * 2.1) * 8, y - (i % 3) * 4, 9 + st * 2, Math.sin(i * 1.3) * 1.4, 5, i % 2 ? c.leaf : shade(c.leaf, 0.15));
    if (st >= 3) {
      const pts = [[-8, -16], [6, -20], [0, -10], [10, -8], [-12, -6]];
      for (const [dx, dy] of pts.slice(0, st >= 4 ? 5 : 3)) {
        if (st >= 4) { for (let j = 0; j < 8; j++) ellipse(ctx, x + dx + Math.cos(j) * 4, y + dy + Math.sin(j) * 4, 3.5, 3.5, j % 2 ? c.fruit : '#f8c23a'); ellipse(ctx, x + dx, y + dy, 3, 3, '#d9700a'); }
        else ellipse(ctx, x + dx, y + dy, 3, 4, '#9cc25a');
      }
    }
  },
  taro(ctx, x, y, c, st) {
    const n = 2 + st;
    for (let i = 0; i < n; i++) {
      const a = (i / (n - 1 || 1) - 0.5) * 1.6;
      const lx = x + Math.sin(a) * (8 + st * 4), ly = y - 10 - st * 5 - Math.cos(a) * 4;
      ctx.strokeStyle = '#6d8f5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(lx, ly + 4); ctx.stroke();
      heartLeaf(ctx, lx, ly, 6 + st * 2.6, i % 2 ? c.leaf : shade(c.leaf, 0.15));
    }
    if (st >= 4) { ellipse(ctx, x - 5, y - 1, 7, 5, c.fruit); ellipse(ctx, x + 6, y, 6, 4, shade(c.fruit, -0.1)); }
  },
  pumpkin(ctx, x, y, c, st) {
    for (let i = 0; i < 3 + st; i++) heartLeaf(ctx, x - 14 + (i * 23 % 28), y - 6 - (i * 7 % 12), 6 + st * 1.4, i % 2 ? c.leaf : shade(c.leaf, 0.12));
    if (st >= 3) {
      const r = st >= 4 ? 12 : 7, col = st >= 4 ? c.fruit : '#8cbf4a';
      for (let j = -1; j <= 1; j++) ellipse(ctx, x + 2 + j * r * 0.5, y - r * 0.6, r * 0.6, r * 0.8, shade(col, j === 0 ? 0.08 : -0.05));
      ctx.fillStyle = '#5a7a2a'; ctx.fillRect(x + 1, y - r * 1.4 - 3, 3, 5);
    }
  },
  lotus(ctx, x, y, c, st) {
    for (let i = 0; i < 2 + st; i++) {
      const px = x - 12 + (i * 29 % 26), py = y - 6 - (i * 11 % 14);
      ellipse(ctx, px, py, 7 + st * 1.5, 5 + st, i % 2 ? c.leaf : shade(c.leaf, 0.12));
      ctx.strokeStyle = shade(c.leaf, -0.3); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 6, py - 3); ctx.stroke();
    }
    if (st >= 3) {
      ctx.strokeStyle = '#4f8a5a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x + 2, y - 8); ctx.lineTo(x + 2, y - 26); ctx.stroke();
      if (st >= 4) { for (let j = 0; j < 6; j++) leaf(ctx, x + 2, y - 24, 12, (j / 5 - 0.5) * 2.2, 5, j % 2 ? c.fruit : shade(c.fruit, 0.25)); ellipse(ctx, x + 2, y - 28, 3, 3, '#f7d34a'); }
      else ellipse(ctx, x + 2, y - 30, 4, 7, shade(c.fruit, 0.2));
    }
  },
  cactus(ctx, x, y, c, st) {
    const h = 8 + st * 7;
    ctx.fillStyle = '#7a5a34'; ctx.fillRect(x - 2, y - h - 6, 4, h + 6);
    for (let i = 0; i < 2 + st; i++) {
      const a = (i % 2 ? 1 : -1) * (0.5 + (i >> 1) * 0.35);
      ctx.strokeStyle = i % 2 ? c.leaf : shade(c.leaf, 0.12); ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(x, y - h); ctx.quadraticCurveTo(x + Math.sin(a) * 18, y - h - 8, x + Math.sin(a) * 20, y - h + 10 + (i >> 1) * 4); ctx.stroke(); ctx.lineCap = 'butt';
    }
    if (st >= 4) for (const [dx, dy] of [[-14, -h + 8], [14, -h + 10], [0, -h - 8]]) { ellipse(ctx, x + dx, y + dy, 6, 7, c.fruit); leaf(ctx, x + dx, y + dy - 4, 6, 0.4, 3, '#9ccf5a'); }
    else if (st >= 3) ellipse(ctx, x + 12, y - h + 8, 3, 4, '#f6f0c8');
  },
  cane(ctx, x, y, c, st) {
    const h = 10 + st * 12;
    for (let i = -1; i <= 1; i++) {
      const sx = x + i * 7;
      ctx.strokeStyle = st >= 4 ? c.fruit : shade(c.leaf, -0.1); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(sx, y); ctx.lineTo(sx + i, y - h); ctx.stroke();
      ctx.fillStyle = '#e8d9a8'; for (let j = y - 8; j > y - h; j -= 9) ctx.fillRect(sx - 2, j, 5, 2);
      leaf(ctx, sx + i, y - h, 14 + st * 2, i * 0.7 + 0.2, 3, c.leaf);
      leaf(ctx, sx + i, y - h + 6, 12 + st * 2, i * 0.7 - 0.6, 3, shade(c.leaf, 0.15));
    }
  },
};

function heartLeaf(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y + r);
  ctx.bezierCurveTo(x - r * 1.4, y, x - r * 0.8, y - r * 1.2, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.8, y - r * 1.2, x + r * 1.4, y, x, y + r);
  ctx.fill();
  ctx.strokeStyle = shade(color, -0.25); ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(x, y + r); ctx.lineTo(x, y - r * 0.3); ctx.stroke();
}

// Draws one crop with its base at (x, y), the bottom centre of its tile.
export function drawCrop(ctx, crop, stage, x, y, time, flooded) {
  ctx.save();
  if (stage === 0) { if (!flooded) seedMound(ctx, x, y); else ellipse(ctx, x, y - 3, 6, 2, '#d6e8a0'); ctx.restore(); return; }
  ellipse(ctx, x, y, 14 * SCALE[stage], 4, 'rgba(40,25,10,0.25)');
  if (stage === 1) { sprout(ctx, x, y, crop); ctx.restore(); return; }
  const sway = Math.sin(time * 1.5 + x * 0.05) * 0.03;
  ctx.translate(x, y); ctx.rotate(sway); ctx.scale(SCALE[stage], SCALE[stage]); ctx.translate(-x, -y);
  FORMS[crop.form](ctx, x, y, crop, stage);
  ctx.restore();
  if (stage === 4) {
    const b = Math.sin(time * 3 + x) * 2;
    drawSpark(ctx, x + 15, y - 36 + b, 4, '#fff6b0');
  }
}

export function drawSpark(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x, y - r * 2); ctx.lineTo(x + r * 0.5, y - r * 0.5); ctx.lineTo(x + r * 2, y); ctx.lineTo(x + r * 0.5, y + r * 0.5);
  ctx.lineTo(x, y + r * 2); ctx.lineTo(x - r * 0.5, y + r * 0.5); ctx.lineTo(x - r * 2, y); ctx.lineTo(x - r * 0.5, y - r * 0.5);
  ctx.closePath(); ctx.fill();
}

// A small icon of a crop for the inventory and the shop: its ripe form, scaled to fit.
export function drawCropIcon(ctx, crop, cx, cy, size) {
  ctx.save();
  const s = size / 40;
  ctx.translate(cx, cy + size * 0.38); ctx.scale(s, s);
  FORMS[crop.form](ctx, 0, 0, crop, 4);
  ctx.restore();
}

export function drawSeedPacket(ctx, crop, cx, cy, size) {
  ctx.save();
  ctx.fillStyle = '#f1e0b8'; ctx.strokeStyle = '#8a6440'; ctx.lineWidth = 2;
  ctx.fillRect(cx - size * 0.38, cy - size * 0.45, size * 0.76, size * 0.9); ctx.strokeRect(cx - size * 0.38, cy - size * 0.45, size * 0.76, size * 0.9);
  ctx.fillStyle = crop.fruit; ctx.fillRect(cx - size * 0.38, cy - size * 0.45, size * 0.76, size * 0.18);
  ctx.restore();
  drawCropIcon(ctx, crop, cx, cy + size * 0.02, size * 0.62);
}

// Small drawing helpers shared by every renderer: rounded panels, outlined text, colour mixing.

export const FONT = '"Trebuchet MS", "Segoe UI", Verdana, sans-serif';

export const INK = {
  panel: '#fff4dc', panelEdge: '#7a4a24', panelDark: '#5b3418', text: '#3d2412', soft: '#8a6440',
  gold: '#f2b632', red: '#d9472b', green: '#5f9e2f', blue: '#3c7fb3', cream: '#fff8ea', shadow: 'rgba(40,20,5,0.35)',
};

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function panel(ctx, x, y, w, h, opts = {}) {
  ctx.save();
  ctx.fillStyle = INK.shadow;
  rr(ctx, x + 3, y + 5, w, h, 12); ctx.fill();
  ctx.fillStyle = opts.fill || INK.panel;
  rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.lineWidth = 3; ctx.strokeStyle = opts.edge || INK.panelEdge; ctx.stroke();
  ctx.lineWidth = 1; ctx.strokeStyle = 'rgba(255,255,255,0.6)';
  rr(ctx, x + 4, y + 4, w - 8, h - 8, 9); ctx.stroke();
  ctx.restore();
}

export function text(ctx, str, x, y, opts = {}) {
  ctx.save();
  ctx.font = `${opts.bold === false ? '' : 'bold '}${opts.size || 16}px ${FONT}`;
  ctx.textAlign = opts.align || 'left';
  ctx.textBaseline = opts.base || 'middle';
  if (opts.outline) { ctx.lineWidth = opts.outlineWidth || 4; ctx.strokeStyle = opts.outline; ctx.lineJoin = 'round'; ctx.strokeText(str, x, y); }
  ctx.fillStyle = opts.color || INK.text;
  ctx.fillText(str, x, y);
  ctx.restore();
}

export function textWidth(ctx, str, size = 16, bold = true) {
  ctx.save();
  ctx.font = `${bold ? 'bold ' : ''}${size}px ${FONT}`;
  const w = ctx.measureText(str).width;
  ctx.restore();
  return w;
}

export function wrap(ctx, str, maxW, size = 15) {
  const words = str.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (textWidth(ctx, t, size, false) > maxW && line) { lines.push(line); line = w; } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

export function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = (v) => Math.max(0, Math.min(255, Math.round(v + amt * (amt > 0 ? 255 - v : v))));
  const r = c((n >> 16) & 255), g = c((n >> 8) & 255), b = c(n & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

export function ellipse(ctx, x, y, rx, ry, fill) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
}

export function formatXu(n) {
  return `${Math.round(n).toLocaleString('en-US')}`;
}

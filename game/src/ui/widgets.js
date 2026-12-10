// Immediate-mode buttons: each frame registers its clickable rectangles; a click tests the latest set.
import { rr, text, INK } from '../render/paint.js';

export function makeUI() {
  let hits = [];
  let next = [];
  let mouse = { x: -1, y: -1 };
  return {
    begin() { next = []; },
    end() { hits = next; },
    setMouse(x, y) { mouse = { x, y }; },
    get mouse() { return mouse; },
    over(x, y, w, h) { return mouse.x >= x && mouse.x <= x + w && mouse.y >= y && mouse.y <= y + h; },
    region(x, y, w, h, fn) { next.push({ x, y, w, h, fn }); },
    button(ctx, x, y, w, h, label, fn, opts = {}) {
      const hot = !opts.disabled && this.over(x, y, w, h);
      ctx.fillStyle = 'rgba(40,20,5,0.35)'; rr(ctx, x + 2, y + 3, w, h, 9); ctx.fill();
      ctx.fillStyle = opts.disabled ? '#cdbb9c' : hot ? (opts.hot || '#ffd76a') : (opts.fill || '#f2b632');
      rr(ctx, x, y, w, h, 9); ctx.fill();
      ctx.strokeStyle = opts.edge || INK.panelDark; ctx.lineWidth = 2; ctx.stroke();
      text(ctx, label, x + w / 2, y + h / 2 + 1, { size: opts.size || 15, align: 'center', color: opts.disabled ? '#8a7a60' : (opts.color || INK.text) });
      if (!opts.disabled && fn) next.push({ x, y, w, h, fn });
      return hot;
    },
    click(x, y) {
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i];
        if (x >= h.x && x <= h.x + h.w && y >= h.y && y <= h.y + h.h) { h.fn(); return true; }
      }
      return false;
    },
  };
}

// Juice: dirt clods, water drops, leaves, hearts, floating numbers, message toasts, feat banners and screen shake.
import { rr, text, ellipse } from './paint.js';
import { drawSpark } from './cropArt.js';

export function makeEffects(rng, audio) {
  const parts = [];
  const floats = [];
  const toasts = [];
  const banners = [];
  const fliers = [];
  let shake = 0;

  const fx = {
    burst(kind, x, y, n, color) {
      for (let i = 0; i < n; i++) {
        const a = rng.next() * Math.PI * 2, sp = 40 + rng.next() * 90;
        const p = { kind, x: x + (rng.next() - 0.5) * 16, y: y + (rng.next() - 0.5) * 10, vx: Math.cos(a) * sp, vy: -60 - rng.next() * 110, life: 0.5 + rng.next() * 0.4, t: 0, size: 2 + rng.next() * 3, color };
        if (kind === 'drops' || kind === 'splash') { p.vy = -30 - rng.next() * 80; p.vx *= 0.6; }
        if (kind === 'heart') { p.vx *= 0.2; p.vy = -50; p.life = 0.9; }
        if (kind === 'rain') { p.vx = -40; p.vy = 520; p.life = 2; }
        parts.push(p);
      }
    },
    toast(msg, color = '#fff3b0', x, y) {
      if (x !== undefined) floats.push({ msg, color, x, y, t: 0 });
      else { if (toasts.length && toasts[toasts.length - 1].msg === msg) { toasts[toasts.length - 1].t = 0; return; } toasts.push({ msg, color, t: 0 }); if (toasts.length > 3) toasts.shift(); }
    },
    banner(title, sub) { banners.push({ title, sub, t: 0 }); },
    shake(n) { shake = Math.max(shake, n); },
    sound(name) { audio.play(name); },
    pickup(id, x, y) { fliers.push({ id, x, y, t: 0 }); },
    get fliers() { return fliers; },
    update(dt) {
      for (const p of parts) {
        p.t += dt; p.x += p.vx * dt; p.y += p.vy * dt;
        if (p.kind !== 'rain') p.vy += 380 * dt;
        if (p.kind === 'heart') p.vy += -360 * dt;
      }
      for (let i = parts.length - 1; i >= 0; i--) if (parts[i].t > parts[i].life) parts.splice(i, 1);
      for (const f of floats) f.t += dt;
      for (let i = floats.length - 1; i >= 0; i--) if (floats[i].t > 1.4) floats.splice(i, 1);
      for (const t of toasts) t.t += dt;
      for (let i = toasts.length - 1; i >= 0; i--) if (toasts[i].t > 3.2) toasts.splice(i, 1);
      for (const b of banners) b.t += dt;
      if (banners.length && banners[0].t > 3) banners.shift();
      for (const f of fliers) f.t += dt * 1.8;
      for (let i = fliers.length - 1; i >= 0; i--) if (fliers[i].t > 1) fliers.splice(i, 1);
      shake = Math.max(0, shake - dt * 18);
    },
    shakeOffset() { return shake > 0 ? { x: (rng.next() - 0.5) * shake * 2, y: (rng.next() - 0.5) * shake * 2 } : { x: 0, y: 0 }; },
    drawWorld(ctx) {
      for (const p of parts) {
        const a = 1 - p.t / p.life;
        ctx.globalAlpha = Math.max(0, a);
        if (p.kind === 'dirt') { ctx.fillStyle = p.size > 3.5 ? '#6e4426' : '#9a6438'; ctx.fillRect(p.x, p.y, p.size + 1, p.size + 1); }
        else if (p.kind === 'drops' || p.kind === 'splash' || p.kind === 'rain') { ctx.fillStyle = p.kind === 'rain' ? 'rgba(220,235,255,0.7)' : '#bfe6ff'; if (p.kind === 'rain') ctx.fillRect(p.x, p.y, 1.5, 12); else ellipse(ctx, p.x, p.y, p.size * 0.6, p.size, '#bfe6ff'); }
        else if (p.kind === 'leaf') { ellipse(ctx, p.x, p.y, p.size + 1, p.size * 0.6, p.color || '#6aa83e'); }
        else if (p.kind === 'seed') { ellipse(ctx, p.x, p.y, 2, 2, '#e7d3a1'); }
        else if (p.kind === 'heart') { heart(ctx, p.x, p.y, 6, '#f2557a'); }
        else if (p.kind === 'spark') { drawSpark(ctx, p.x, p.y, p.size, '#fff2a0'); }
      }
      ctx.globalAlpha = 1;
      for (const f of floats) {
        ctx.globalAlpha = Math.min(1, 1.6 - f.t);
        text(ctx, f.msg, f.x, f.y - f.t * 34, { size: 17, align: 'center', color: f.color, outline: '#3d2412', outlineWidth: 4 });
      }
      ctx.globalAlpha = 1;
    },
    drawScreen(ctx, W) {
      toasts.forEach((t, i) => {
        const a = Math.min(1, t.t * 6, (3.2 - t.t) * 3);
        ctx.globalAlpha = Math.max(0, a);
        const y = 92 + i * 38;
        ctx.font = `bold 16px sans-serif`;
        const w = ctx.measureText(t.msg).width + 36;
        ctx.fillStyle = 'rgba(45,26,10,0.85)'; rr(ctx, W / 2 - w / 2, y - 16, w, 32, 16); ctx.fill();
        text(ctx, t.msg, W / 2, y, { size: 16, align: 'center', color: t.color });
      });
      ctx.globalAlpha = 1;
      if (banners.length) {
        const b = banners[0];
        const slide = Math.min(1, b.t * 4, (3 - b.t) * 4);
        const y = -60 + slide * 150;
        ctx.fillStyle = 'rgba(70,35,10,0.92)'; rr(ctx, W / 2 - 200, y, 400, 58, 14); ctx.fill();
        ctx.strokeStyle = '#f2b632'; ctx.lineWidth = 3; ctx.stroke();
        drawSpark(ctx, W / 2 - 176, y + 29, 6, '#f2b632'); drawSpark(ctx, W / 2 + 176, y + 29, 6, '#f2b632');
        text(ctx, b.title, W / 2, y + 20, { size: 19, align: 'center', color: '#ffd76a' });
        text(ctx, b.sub, W / 2, y + 42, { size: 13, align: 'center', color: '#fff3dc', bold: false });
      }
    },
    clear() { parts.length = 0; floats.length = 0; toasts.length = 0; banners.length = 0; fliers.length = 0; },
  };
  return fx;
}

function heart(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.5, y - r * 0.2, x, y + r * 0.9);
  ctx.fill();
}

// The neighbours: who asks for what, what you hold, and the choice when a story branches.
import { VILLAGERS } from '../data/villagers.js';
import { activeRequests, deliver, itemName, itemCount } from '../systems/neighbours.js';
import { panel, text, rr, ellipse, INK, wrap } from '../render/paint.js';

const X = 140, Y = 70, PW = 1000, PH = 640;

export function drawPortrait(ctx, v, x, y, r) {
  ellipse(ctx, x, y + r * 0.9, r * 0.9, r * 0.6, v.color);
  ellipse(ctx, x, y, r * 0.55, r * 0.6, '#efc49a');
  ellipse(ctx, x - r * 0.2, y, r * 0.07, r * 0.09, '#2a1a10'); ellipse(ctx, x + r * 0.2, y, r * 0.07, r * 0.09, '#2a1a10');
  ctx.strokeStyle = '#9a5a3a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y + r * 0.15, r * 0.18, 0.2, Math.PI - 0.2); ctx.stroke();
  ctx.fillStyle = v.hat;
  ctx.beginPath(); ctx.moveTo(x - r * 1.05, y - r * 0.35); ctx.lineTo(x, y - r * 1.15); ctx.lineTo(x + r * 1.05, y - r * 0.35); ctx.closePath(); ctx.fill();
}

export function drawNeighbours(ctx, g) {
  const { s, ui } = g;
  panel(ctx, X, Y, PW, PH);
  text(ctx, 'Neighbours on the Canal', X + 28, Y + 32, { size: 24, color: INK.panelDark });
  text(ctx, 'Grow what they ask for. Each finished request moves their story on, and some ask you to choose.', X + 28, Y + 60, { size: 13, color: INK.soft });
  ui.button(ctx, X + PW - 54, Y + 14, 36, 36, 'X', g.close, { fill: '#e9cf96' });
  const active = activeRequests(s);
  VILLAGERS.forEach((v, i) => {
    const y = Y + 84 + i * 108, st = s.villagers[v.id];
    ctx.fillStyle = '#fffaf0'; rr(ctx, X + 24, y, PW - 48, 100, 12); ctx.fill();
    ctx.strokeStyle = '#d9bf8f'; ctx.lineWidth = 1.5; ctx.stroke();
    drawPortrait(ctx, v, X + 70, y + 46, 30);
    text(ctx, v.name, X + 118, y + 22, { size: 18 });
    text(ctx, v.role, X + 118, y + 42, { size: 12, color: INK.soft, bold: false });
    for (let h = 0; h < 3; h++) heart(ctx, X + 126 + h * 22, y + 66, 8, h < st.hearts ? '#e2456a' : '#e3d3bb');
    const req = active.find((r) => r.villager.id === v.id);
    const beat = v.beats[st.beat];
    const tx = X + 230;
    if (!beat) {
      text(ctx, 'Story complete.', tx, y + 26, { size: 15, color: INK.green });
      const last = v.beats[2];
      wrap(ctx, `"${last.thanks || ''}"`, 640, 14).slice(0, 2).forEach((ln, k) => text(ctx, ln, tx, y + 52 + k * 18, { size: 14, color: INK.text, bold: false }));
    } else if (!req) {
      const when = beat.day > s.day ? `Visits on day ${beat.day}.` : 'Back tomorrow with a new request.';
      text(ctx, when, tx, y + 26, { size: 15, color: INK.soft });
      if (st.beat > 0) { const prev = v.beats[st.beat - 1]; const line = prev.choice ? prev.choice[st.choices[st.choices.length - 1] || 'a'].line : prev.thanks; wrap(ctx, `"${line}"`, 640, 14).slice(0, 2).forEach((ln, k) => text(ctx, ln, tx, y + 52 + k * 18, { size: 14, bold: false })); }
    } else {
      wrap(ctx, `"${beat.ask}"`, 470, 14).slice(0, 2).forEach((ln, k) => text(ctx, ln, tx, y + 22 + k * 18, { size: 14, bold: false }));
      const have = itemCount(s, beat.item);
      text(ctx, `Wants ${beat.qty} ${itemName(beat.item)} · you have ${have} · pays ${beat.reward} xu`, tx, y + 70, { size: 13, color: have >= beat.qty ? INK.green : INK.red });
      const ready = have >= beat.qty;
      if (beat.choice) {
        text(ctx, beat.choice.prompt, X + PW - 300, y + 22, { size: 11, color: INK.soft, bold: false });
        ui.button(ctx, X + PW - 300, y + 40, 124, 32, beat.choice.a.label, () => give(g, v.id, 'a'), { size: 13, disabled: !ready });
        ui.button(ctx, X + PW - 166, y + 40, 124, 32, beat.choice.b.label, () => give(g, v.id, 'b'), { size: 13, disabled: !ready });
      } else ui.button(ctx, X + PW - 200, y + 34, 156, 36, ready ? 'Give' : 'Not enough', () => give(g, v.id), { size: 15, disabled: !ready });
    }
  });
}

function give(g, vid, choice) {
  const line = deliver(g.s, vid, choice);
  if (line) { g.audio.play('feat'); g.fx.toast(line, '#ffd6e2'); g.afterGift(); }
}

function heart(ctx, x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.moveTo(x, y + r * 0.9);
  ctx.bezierCurveTo(x - r * 1.5, y - r * 0.2, x - r * 0.6, y - r * 1.4, x, y - r * 0.4);
  ctx.bezierCurveTo(x + r * 0.6, y - r * 1.4, x + r * 1.5, y - r * 0.2, x, y + r * 0.9);
  ctx.fill();
}

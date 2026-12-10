// Feats: twenty goals, earned ones lit in gold with the day they were won.
import { FEATS } from '../data/feats.js';
import { panel, text, rr, INK } from '../render/paint.js';
import { drawSpark } from '../render/cropArt.js';

const X = 140, Y = 80, PW = 1000, PH = 620;

export function drawFeats(ctx, g) {
  const { s, ui } = g;
  panel(ctx, X, Y, PW, PH);
  const got = FEATS.filter((f) => s.feats[f.id]).length;
  text(ctx, `Feats  ${got} / ${FEATS.length}`, X + 28, Y + 32, { size: 24, color: INK.panelDark });
  ui.button(ctx, X + PW - 54, Y + 14, 36, 36, 'X', g.close, { fill: '#e9cf96' });
  FEATS.forEach((f, i) => {
    const col = i % 4, row = Math.floor(i / 4);
    const x = X + 24 + col * 240, y = Y + 66 + row * 108, w = 228, h = 98;
    const won = s.feats[f.id];
    ctx.fillStyle = won ? '#fff0c2' : '#ece0c8'; rr(ctx, x, y, w, h, 12); ctx.fill();
    ctx.strokeStyle = won ? '#f2b632' : '#cdbb9c'; ctx.lineWidth = won ? 3 : 1.5; ctx.stroke();
    drawSpark(ctx, x + 26, y + 30, 7, won ? '#f2b632' : '#cdbb9c');
    text(ctx, f.name, x + 46, y + 30, { size: 15, color: won ? INK.text : '#8a7a60' });
    text(ctx, f.text, x + 14, y + 62, { size: 12, color: won ? INK.soft : '#9a8a70', bold: false });
    if (won) text(ctx, `day ${won}`, x + w - 12, y + 84, { size: 11, align: 'right', color: INK.green });
  });
}

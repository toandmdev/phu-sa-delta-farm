// Út Hoa's market boat: three tabs, seeds to buy, the harvest to sell at today's price, and refits.
import { CROPS } from '../data/crops.js';
import { GOODS } from '../data/animals.js';
import { UPGRADES, UPGRADE_GROUPS } from '../data/upgrades.js';
import { SEASONS, seasonOf, isMarketDay } from '../data/calendar.js';
import { sellPrice, sellAll, buySeeds, buyUpgrade, canBuyUpgrade, upgradeCost } from '../systems/market.js';
import { panel, text, rr, INK, formatXu, wrap } from '../render/paint.js';
import { drawSeedPacket, drawCropIcon } from '../render/cropArt.js';
import { goodIcon, coin } from '../render/hud.js';
import { invalidateGround } from '../render/terrain.js';

const X = 120, Y = 70, PW = 1040, PH = 640;

export function drawShop(ctx, g) {
  const { s, ui } = g;
  panel(ctx, X, Y, PW, PH);
  text(ctx, 'Chợ Nổi · Út Hoa\'s Market Boat', X + 28, Y + 32, { size: 24, color: INK.panelDark });
  const fair = isMarketDay(s.day);
  text(ctx, fair ? 'Market fair today: the boat pays 30% more!' : 'Fair every 5th day pays 30% more. Out-of-season crops sell for 25% more.', X + 28, Y + 60, { size: 13, color: fair ? INK.red : INK.soft, bold: fair });
  coin(ctx, X + PW - 170, Y + 34, 12);
  text(ctx, `${formatXu(s.coins)} xu`, X + PW - 150, Y + 35, { size: 20, color: INK.panelDark });
  ui.button(ctx, X + PW - 54, Y + 14, 36, 36, 'X', g.close, { fill: '#e9cf96' });
  const tabs = [['seeds', 'Seeds'], ['sell', 'Sell harvest'], ['refits', 'Refits & land']];
  tabs.forEach(([id, label], i) => ui.button(ctx, X + 28 + i * 170, Y + 78, 160, 34, label, () => { g.shopTab = id; g.audio.play('click'); }, { fill: g.shopTab === id ? '#f2b632' : '#e9cf96' }));
  if (g.shopTab === 'seeds') seedsTab(ctx, g);
  else if (g.shopTab === 'sell') sellTab(ctx, g);
  else refitsTab(ctx, g);
}

function seedsTab(ctx, g) {
  const { s, ui } = g;
  const si = seasonOf(s.day);
  CROPS.forEach((c, i) => {
    const col = i % 3, row = Math.floor(i / 3);
    const x = X + 28 + col * 332, y = Y + 126 + row * 100, w = 320, h = 92;
    const ok = c.seasons.includes(si);
    ctx.fillStyle = ok ? '#fffaf0' : '#efe2c6'; rr(ctx, x, y, w, h, 10); ctx.fill();
    ctx.strokeStyle = '#c9a66a'; ctx.lineWidth = 1.5; ctx.stroke();
    drawSeedPacket(ctx, c, x + 36, y + 46, 58);
    text(ctx, `${c.en}`, x + 74, y + 18, { size: 16, color: INK.text });
    text(ctx, c.name, x + 74 + ctx.measureText(c.en).width * 1.45 + 10, y + 18, { size: 12, color: INK.soft, bold: false });
    text(ctx, `${c.cost} xu · ${c.days} days · sells ${c.sell}${c.yield > 1 ? ` x${c.yield}` : ''}${c.regrow ? ` · regrows ${c.regrow}d` : ''}`, x + 74, y + 40, { size: 12, color: INK.text, bold: false });
    const tags = [c.floodOK ? 'survives flood' : 'drowns in flood', c.lowOnly ? 'low fields only' : '', c.tet ? 'x2 near Tết' : ''].filter(Boolean).join(' · ');
    text(ctx, tags, x + 74, y + 58, { size: 11, color: c.floodOK ? INK.blue : INK.soft, bold: false });
    SEASONS.forEach((se, k) => { ctx.fillStyle = c.seasons.includes(k) ? ['#e8b04a', '#5aa35a', '#4a8fb5', '#d9583a'][k] : '#d8ccb4'; rr(ctx, x + 74 + k * 22, y + 70, 18, 10, 3); ctx.fill(); });
    text(ctx, `have ${s.inv.seeds[c.id] || 0}`, x + 170, y + 76, { size: 11, color: INK.soft });
    ui.button(ctx, x + w - 98, y + 60, 42, 26, '+1', () => buy(g, c.id, 1), { size: 13, disabled: s.coins < c.cost });
    ui.button(ctx, x + w - 50, y + 60, 42, 26, '+5', () => buy(g, c.id, 5), { size: 13, disabled: s.coins < c.cost * 5 });
  });
}

function buy(g, id, n) {
  if (buySeeds(g.s, id, n)) { g.s.seedSel = id; g.audio.play('coin'); } else g.audio.play('deny');
}

function sellTab(ctx, g) {
  const { s, ui } = g;
  const rows = [
    ...CROPS.filter((c) => (s.inv.crops[c.id] || 0) > 0).map((c) => ({ id: c.id, name: c.en, n: s.inv.crops[c.id], crop: c })),
    ...GOODS.filter((gd) => gd.sell > 0 && (s.inv.goods[gd.id] || 0) > 0).map((gd) => ({ id: gd.id, name: gd.name, n: s.inv.goods[gd.id], good: gd })),
  ];
  let total = 0;
  rows.forEach((r, i) => {
    const col = i % 2, row = Math.floor(i / 2);
    const x = X + 28 + col * 500, y = Y + 130 + row * 56;
    if (row > 7) return;
    ctx.fillStyle = '#fffaf0'; rr(ctx, x, y, 484, 48, 10); ctx.fill();
    if (r.crop) drawCropIcon(ctx, r.crop, x + 30, y + 20, 34); else goodIcon(ctx, r.id, x + 30, y + 24);
    const p = sellPrice(s, r.id);
    total += p * r.n;
    text(ctx, `${r.name}  x${r.n}`, x + 62, y + 24, { size: 16 });
    text(ctx, `${p} xu each`, x + 300, y + 24, { size: 13, color: INK.soft, bold: false });
    text(ctx, `${formatXu(p * r.n)}`, x + 470, y + 24, { size: 16, align: 'right', color: INK.green });
  });
  if (!rows.length) text(ctx, 'Nothing to sell yet. Harvest ripe crops (they sparkle) and tend the animals.', X + PW / 2, Y + 300, { size: 16, align: 'center', color: INK.soft });
  ui.button(ctx, X + PW / 2 - 150, Y + PH - 70, 300, 46, rows.length ? `Sell all for ${formatXu(total)} xu` : 'Sell all', () => {
    const r = sellAll(s);
    if (r.total > 0) { g.audio.play('coin'); g.fx.toast(`Sold for ${formatXu(r.total)} xu`, '#ffe08a'); g.afterSale(r.total); }
  }, { size: 18, disabled: !rows.length });
}

function refitsTab(ctx, g) {
  const { s, ui } = g;
  UPGRADE_GROUPS.forEach((grp, gi) => {
    const x = X + 24 + gi * 252;
    text(ctx, grp.toUpperCase(), x + 4, Y + 134, { size: 13, color: INK.soft });
    UPGRADES.filter((u) => u.group === grp).forEach((u, i) => {
      const y = Y + 148 + i * 80, w = 240, h = 74;
      const st = canBuyUpgrade(s, u.id);
      ctx.fillStyle = st === 'owned' ? '#e3f0cf' : st === 'locked' ? '#eadcc0' : '#fffaf0'; rr(ctx, x, y, w, h, 10); ctx.fill();
      ctx.strokeStyle = st === 'owned' ? INK.green : '#c9a66a'; ctx.lineWidth = 1.5; ctx.stroke();
      text(ctx, u.name, x + 10, y + 15, { size: 13, color: INK.text });
      wrap(ctx, u.text, w - 84, 11).slice(0, 2).forEach((ln, k) => text(ctx, ln, x + 10, y + 35 + k * 14, { size: 11, color: INK.soft, bold: false }));
      if (st === 'owned') text(ctx, 'Owned', x + w - 12, y + 56, { size: 13, align: 'right', color: INK.green });
      else if (st === 'locked') text(ctx, u.needs ? 'Needs earlier refit' : 'Buy the field first', x + w - 12, y + 60, { size: 10, align: 'right', color: INK.soft });
      else ui.button(ctx, x + w - 78, y + 40, 68, 26, `${upgradeCost(s, u.id)}`, () => {
        if (buyUpgrade(s, u.id)) { g.audio.play('buy'); g.fx.banner(`Refit: ${u.name}`, u.text); invalidateGround(); g.afterRefit(u.id); }
      }, { size: 13, disabled: st === 'poor' });
    });
  });
}

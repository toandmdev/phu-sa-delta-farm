// Phù Sa: boot, the game loop, input, and the switch between title, farm, night ledger and Tết.
import { newGame, loadGame, saveGame, dayEndMinutes } from './systems/state.js';
import { useTool, areaTiles } from './systems/tools.js';
import { endDay } from './systems/growth.js';
import { checkFeats } from './systems/featTracker.js';
import { updateAnimals, animalNear, tend } from './systems/animalLife.js';
import { updatePlayer, playerTile, facingTile, inReach, faceToward, screenToTile } from './systems/player.js';
import { tutorialHint } from './systems/tutorial.js';
import { newRequestsToday } from './systems/neighbours.js';
import { CROPS, CROP_BY_ID, cropStage } from './data/crops.js';
import { isFloodDay } from './data/calendar.js';
import { tileAt, TS, MAP_X, MAP_Y, BUILDINGS, COLS, ROWS } from './world/farmMap.js';
import { makeRng } from './world/rng.js';
import { makeAudio } from './audio/synth.js';
import { makeEffects } from './render/effects.js';
import { drawFarm } from './render/farmScene.js';
import { drawTopBar, drawBottomBar, drawHint, goodIcon, W, H } from './render/hud.js';
import { drawCropIcon } from './render/cropArt.js';
import { invalidateGround } from './render/terrain.js';
import { makeUI } from './ui/widgets.js';
import { drawShop } from './ui/shopPanel.js';
import { drawCalendar } from './ui/calendarPanel.js';
import { drawNeighbours } from './ui/neighboursPanel.js';
import { drawFeats } from './ui/featsPanel.js';
import { drawLedger } from './ui/dayLedger.js';
import { drawTitle, drawHelp } from './ui/titleScreen.js';
import { drawPause } from './ui/pauseMenu.js';
import { drawYearEnd } from './ui/yearEnd.js';
import { buildShot, showcaseState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const audio = makeAudio();
const rng = makeRng(Number(params.get('seed')) || 7);
const fx = makeEffects(rng, audio);
const ui = makeUI();
const keys = new Set();

const g = {
  scene: 'title', panel: null, s: null, demo: showcaseState(), report: null, time: 0, shopTab: 'seeds', lateWarned: false,
  ui, fx, audio,
  close() { g.panel = null; audio.play('click'); },
  open(p) { g.panel = g.panel === p ? null : p; audio.play('click'); },
  start(mode) { g.s = newGame(mode, 20261210 + Math.floor(Math.random() * 1000)); enterFarm(); fx.banner('Day 1 · Dry Season', 'Till, plant, water, sleep. The river floods on day 22.'); },
  continueGame() { const s = loadGame(); if (s) { g.s = s; enterFarm(); } },
  wake() { g.scene = g.report.yearDone ? 'yearEnd' : 'play'; audio.play('dawn'); invalidateGround(); announceMorning(); },
  toTitle() { if (g.s) saveGame(g.s); g.scene = 'title'; g.panel = null; },
  keepFarming() { g.s.mode = 'endless'; g.scene = 'play'; saveGame(g.s); },
  afterSale() { checkFeats(g.s, fx); },
  afterRefit() { checkFeats(g.s, fx); },
  afterGift() { checkFeats(g.s, fx); },
};

function enterFarm() {
  g.scene = 'play'; g.panel = null; g.lateWarned = false; fx.clear(); invalidateGround();
}

function announceMorning() {
  const s = g.s;
  for (const r of newRequestsToday(s)) fx.toast(`${r.villager.name} has a request (R)`, '#ffd6e2');
  if (isFloodDay(s.day) && !isFloodDay(s.day - 1)) fx.banner('Mùa Nước Nổi', 'The river is up. Ducks swim the low paddies.');
}

const actions = {
  tool(id) { g.s.tool = id; audio.play('click'); },
  seed(id) { g.s.seedSel = id; g.s.tool = 'seed'; audio.play('click'); },
  open(id) { g.open(id); },
};

function sleep(passedOut) {
  const s = g.s;
  audio.play('night');
  const wasTet = s.day % 40 === 0;
  g.report = endDay(s, passedOut);
  if (wasTet) s.stats.tetDone = true;
  checkFeats(s, fx);
  fx.clear();
  g.lateWarned = false;
  g.scene = 'ledger'; g.panel = null;
  saveGame(s);
}

// One swing at tile (tx, ty): tends an animal there, fertilises with the hand, or applies the tool.
function act(tx, ty) {
  const s = g.s;
  faceToward(s, tx, ty);
  s.player.swing = 1; s.player.swingTool = s.tool;
  const tile = tileAt(s.tiles, tx, ty);
  const cx = MAP_X + tx * TS + TS / 2, cy = MAP_Y + ty * TS + TS / 2;
  const a = animalNear(s, cx, cy, 44);
  if (a && (s.tool === 'hand' || !tile || tile.kind !== 'field')) { tend(s, a, fx); }
  else if (s.tool === 'hand' && tile && tile.crop && cropStage(CROP_BY_ID[tile.crop.id], tile.crop.age) < 4 && s.inv.goods.manure > 0 && !tile.fert) {
    tile.fert = true; s.inv.goods.manure--; fx.toast('Fertilised: +1 day tonight', '#e8d0a0', cx, cy - 16); fx.burst('dirt', cx, cy, 6); audio.play('seed');
  } else useTool(s, tx, ty, fx);
  checkFeats(s, fx);
}

function aimTile() {
  const s = g.s;
  const m = ui.mouse;
  const t = screenToTile(m.x, m.y);
  if (m.y > MAP_Y && m.y < 728 && t.x >= 0 && t.y >= 0 && t.x < COLS && t.y < ROWS && inReach(s, t.x, t.y)) return t;
  return facingTile(s);
}

function worldClick(x, y) {
  const s = g.s;
  const b = BUILDINGS.boat;
  if (x >= MAP_X + b.x * TS - 10 && x <= MAP_X + (b.x + b.w) * TS + 10 && y >= MAP_Y + b.y * TS - 30 && y <= MAP_Y + (b.y + b.h) * TS) { g.open('shop'); return; }
  const h = BUILDINGS.house;
  if (x >= MAP_X + h.x * TS && x <= MAP_X + (h.x + h.w) * TS && y >= MAP_Y && y <= MAP_Y + h.h * TS) { fx.toast('Home. Press N to sleep and end the day.', '#fff3b0'); return; }
  const t = screenToTile(x, y);
  if (t.x < 0 || t.y < 0 || t.x >= COLS || t.y >= ROWS) return;
  if (inReach(s, t.x, t.y)) act(t.x, t.y);
  else { s.player.goal = { x: t.x, y: t.y }; s.player.goalTime = 0; }
}

function cycleSeed(dir) {
  const s = g.s;
  const list = CROPS.filter((c) => (s.inv.seeds[c.id] || 0) > 0);
  const pool = list.length ? list : CROPS;
  const i = pool.findIndex((c) => c.id === s.seedSel);
  s.seedSel = pool[(i + dir + pool.length) % pool.length].id;
  s.tool = 'seed';
  audio.play('click');
}

window.addEventListener('keydown', (e) => {
  audio.unlock();
  if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
  if (g.scene !== 'play') { if (e.code === 'Escape' && g.panel) g.close(); return; }
  if (e.code === 'Escape') { g.panel ? g.close() : g.open('pause'); return; }
  const panelKeys = { KeyB: 'shop', KeyC: 'calendar', KeyR: 'neighbours', KeyF: 'feats' };
  if (panelKeys[e.code]) { g.open(panelKeys[e.code]); return; }
  if (e.code === 'KeyM') { audio.toggleMusic(); return; }
  if (g.panel) return;
  keys.add(e.code);
  const toolKeys = { Digit1: 'hoe', Digit2: 'can', Digit3: 'seed', Digit4: 'sickle', Digit5: 'hand' };
  if (toolKeys[e.code]) actions.tool(toolKeys[e.code]);
  if (e.code === 'KeyQ') cycleSeed(-1);
  if (e.code === 'KeyE') cycleSeed(1);
  if (e.code === 'Space' && !e.repeat) { const t = aimTile(); act(t.x, t.y); }
  if (e.code === 'KeyN') sleep(false);
});
window.addEventListener('keyup', (e) => keys.delete(e.code));
window.addEventListener('blur', () => keys.clear());

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
}
canvas.addEventListener('mousemove', (e) => { const p = toCanvas(e); ui.setMouse(p.x, p.y); });
canvas.addEventListener('mousedown', (e) => {
  audio.unlock();
  const p = toCanvas(e);
  ui.setMouse(p.x, p.y);
  if (ui.click(p.x, p.y)) return;
  if (g.scene === 'play' && !g.panel && p.y > MAP_Y && p.y < 728) worldClick(p.x, p.y);
});
canvas.addEventListener('contextmenu', (e) => e.preventDefault());

function update(dt) {
  g.time += dt;
  fx.update(dt);
  audio.tick();
  if (g.scene === 'title') { updateAnimals(g.demo, dt, rng); return; }
  if (g.scene !== 'play' || g.panel) return;
  const s = g.s;
  if (updatePlayer(s, dt, keys) && s.player.goal) { const goal = s.player.goal; s.player.goal = null; act(goal.x, goal.y); }
  updateAnimals(s, dt, rng);
  s.minutes += dt * 6;
  if (!g.lateWarned && s.minutes >= dayEndMinutes(s) - 120) { g.lateWarned = true; fx.toast('It is getting late. Sleep soon (N).', '#cfe0ff'); }
  if (s.minutes >= dayEndMinutes(s)) sleep(true);
}

function render() {
  ui.begin();
  const s = g.scene === 'title' ? g.demo : g.s;
  const sh = fx.shakeOffset();
  ctx.save(); ctx.translate(sh.x, sh.y);
  let aim = null;
  if (g.scene === 'play' && !g.panel) {
    const t = aimTile();
    const tiles = areaTiles(s, t.x, t.y, s.tool);
    aim = { tiles, ok: true };
  }
  drawFarm(ctx, s, g.time, fx, aim);
  ctx.restore();
  if (g.scene === 'title') {
    drawTitle(ctx, g);
    if (g.panel === 'help') drawHelp(ctx, g);
  } else {
    drawTopBar(ctx, s, ui, (p) => g.open(p));
    drawBottomBar(ctx, s, ui, actions);
    drawFliers();
    if (g.scene === 'play' && !g.panel) { const h = tutorialHint(s); if (h) drawHint(ctx, h.text, h.step, h.total); }
    if (g.scene === 'play') drawPanel();
    if (g.scene === 'ledger') drawLedger(ctx, g);
    if (g.scene === 'yearEnd') drawYearEnd(ctx, g);
  }
  fx.drawScreen(ctx, W);
  ui.end();
}

function drawPanel() {
  const p = g.panel;
  if (!p) return;
  if (p !== 'pause' && p !== 'help') { ctx.fillStyle = 'rgba(30,15,5,0.4)'; ctx.fillRect(0, 0, W, H); }
  if (p === 'shop') drawShop(ctx, g);
  else if (p === 'calendar') drawCalendar(ctx, g);
  else if (p === 'neighbours') drawNeighbours(ctx, g);
  else if (p === 'feats') drawFeats(ctx, g);
  else if (p === 'pause') drawPause(ctx, g);
  else if (p === 'help') drawHelp(ctx, g);
}

// Harvested items fly from the field to the basket in the bottom bar.
function drawFliers() {
  for (const f of fx.fliers) {
    const k = f.t * f.t * (3 - 2 * f.t);
    const x = f.x + (760 - f.x) * k, y = f.y + (764 - f.y) * k - Math.sin(k * Math.PI) * 80;
    if (CROP_BY_ID[f.id]) drawCropIcon(ctx, CROP_BY_ID[f.id], x, y, 26); else goodIcon(ctx, f.id, x, y);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  update(dt);
  render();
  requestAnimationFrame(frame);
}

const shotName = params.get('shot');
if (shotName) {
  const shot = buildShot(shotName, fx);
  Object.assign(g, shot.game);
  g.time = shot.time;
  for (let i = 0; i < 8; i++) fx.update(1 / 60);
  render();
  document.body.dataset.ready = '1';
} else {
  requestAnimationFrame(frame);
}

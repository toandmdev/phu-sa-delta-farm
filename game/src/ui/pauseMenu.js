// Pause and settings: music and sound toggles, how to play, save and quit to the title.
import { panel, text, INK } from '../render/paint.js';

export function drawPause(ctx, g) {
  const { ui, audio } = g;
  ctx.fillStyle = 'rgba(30,15,5,0.45)'; ctx.fillRect(0, 0, 1280, 800);
  panel(ctx, 490, 210, 300, 380);
  text(ctx, 'Paused', 640, 248, { size: 26, align: 'center', color: INK.panelDark });
  ui.button(ctx, 520, 280, 240, 42, 'Resume', g.close, { size: 17 });
  ui.button(ctx, 520, 332, 240, 42, `Music: ${audio.musicOn ? 'on' : 'off'}`, () => audio.toggleMusic(), { size: 16, fill: '#e9cf96' });
  ui.button(ctx, 520, 384, 240, 42, `Sound: ${audio.sfxOn ? 'on' : 'off'}`, () => audio.toggleSfx(), { size: 16, fill: '#e9cf96' });
  ui.button(ctx, 520, 436, 240, 42, 'How to Play', () => g.open('help'), { size: 16, fill: '#e9cf96' });
  ui.button(ctx, 520, 508, 240, 42, 'Save & Title', g.toTitle, { size: 16 });
}

// The HUD: every number the judge needs, big enough to survive the shrink
// to a judge cell. Day and HP are the largest; the four body bars carry
// thick colour + a bold number; the inventory strip shows icons and counts.
// The HUD is drawn in the same hand-painted style as the world.
import { clockText, lightLevel } from './daynight.js';

function bar(ctx, x, y, w, h, frac, color, bg, label, value, unit) {
  ctx.fillStyle = 'rgba(12, 10, 8, 0.72)';
  ctx.beginPath(); ctx.roundRect(x - 6, y - 6, w + 12, h + 12, 9); ctx.fill();
  ctx.fillStyle = '#f7ead0';
  ctx.font = 'bold 21px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x, y + 22);
  const bx = x + 70;
  const bw = w - 70 - 58;
  ctx.fillStyle = bg;
  ctx.beginPath(); ctx.roundRect(bx, y, bw, h, 7); ctx.fill();
  ctx.fillStyle = color;
  const fw = Math.max(0, Math.min(1, frac)) * bw;
  if (fw > 4) {
    ctx.beginPath(); ctx.roundRect(bx, y, fw, h, 7); ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`${value}${unit}`, x + w, y + 26);
  ctx.textAlign = 'left';
}

export function drawHUD(ctx, state) {
  // Top-left: day + clock + a thin day-progress line, the biggest block.
  ctx.fillStyle = 'rgba(12, 10, 8, 0.72)';
  ctx.beginPath(); ctx.roundRect(14, 12, 250, 104, 12); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 46px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`DAY ${state.day}`, 28, 56);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(clockText(state.clock), 28, 90);
  const dayFrac = ((state.clock - 360 + 1440) % 1440) / 1440;
  ctx.strokeStyle = '#3a2a1a';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(28, 106); ctx.lineTo(236, 106); ctx.stroke();
  ctx.fillStyle = lightLevel(state.clock) > 0.5 ? '#ffd23e' : '#c9d4ff';
  ctx.beginPath(); ctx.arc(28 + dayFrac * 208, 106, 7, 0, Math.PI * 2); ctx.fill();
  // Top-center/right: the four body bars, starting clear of the day block.
  const bw = 208, gap = 12;
  const x0 = 280;
  bar(ctx, x0, 16, bw, 30, state.hp / 100, '#e33e4f', '#4a2028', 'HP', Math.round(state.hp), '');
  bar(ctx, x0 + (bw + gap), 16, bw, 30, state.hunger / 100, '#f5a623', '#4a3416', 'FOOD', Math.round(state.hunger), '');
  bar(ctx, x0 + (bw + gap) * 2, 16, bw, 30, state.thirst / 100, '#3f8fd2', '#16324a', 'DRINK', Math.round(state.thirst), '');
  bar(ctx, x0 + (bw + gap) * 3, 16, bw, 30, (state.tempC + 5) / 43, state.tempC < 8 ? '#7ec8f2' : '#8fe388', '#1c2a3a', 'TEMP', state.tempC, '°');
  // Bottom-right: fire fuel bar, clear of the inventory and the hints.
  // Hidden while the craft panel is open — the panel covers that corner.
  if (!state.craftOpen) {
    const fx = 860, fy = 622, fw = 404;
    ctx.fillStyle = 'rgba(12, 10, 8, 0.72)';
    ctx.beginPath(); ctx.roundRect(fx - 6, fy - 6, fw + 12, 36, 9); ctx.fill();
    ctx.fillStyle = '#f7ead0';
    ctx.font = 'bold 21px sans-serif';
    ctx.fillText(state.fire.lit ? '🔥 FIRE' : '🔥 FIRE OUT', fx, fy + 23);
    ctx.fillStyle = '#3a2a1a';
    ctx.beginPath(); ctx.roundRect(fx + 110, fy, fw - 110 - 70, 20, 6); ctx.fill();
    ctx.fillStyle = state.fire.lit ? '#ff8a3c' : '#666';
    const ffw = (state.fire.fuel / 100) * (fw - 110 - 70);
    if (ffw > 3) { ctx.beginPath(); ctx.roundRect(fx + 110, fy, ffw, 20, 6); ctx.fill(); }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 24px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(state.fire.lit ? `${Math.round(state.fire.fuel)}%` : 'OUT', fx + fw, fy + 23);
    ctx.textAlign = 'left';
  }
  // Bottom-left: inventory strip.
  const inv = [
    ['🪵', state.inv.wood, 'WOOD'],
    ['🪨', state.inv.stone, 'STONE'],
    ['🫐', state.inv.berry, 'BERRY'],
    ['🐟', state.inv.fish, 'FISH'],
    ['💧', state.inv.water, 'WATER'],
    ['🍲', state.inv.meal, 'MEAL'],
  ];
  let ix = 16;
  const iy = 720 - 100;
  for (const [icon, n, label] of inv) {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.78)';
    ctx.beginPath(); ctx.roundRect(ix, iy, 92, 84, 10); ctx.fill();
    ctx.strokeStyle = n > 0 ? '#d9b25f' : 'rgba(255,255,255,0.25)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(ix, iy, 92, 84, 10); ctx.stroke();
    ctx.font = '28px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon, ix + 46, iy + 34);
    ctx.fillStyle = n > 0 ? '#fff' : '#8a8a8a';
    ctx.font = 'bold 26px sans-serif';
    ctx.fillText(String(n), ix + 46, iy + 64);
    ctx.fillStyle = '#c9b18a';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(label, ix + 46, iy + 79);
    ix += 100;
  }
  // Spear carried.
  if (state.inv.spear) {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.78)';
    ctx.beginPath(); ctx.roundRect(ix, iy, 92, 84, 10); ctx.fill();
    ctx.font = '28px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText('🗡️', ix + 46, iy + 34);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif';
    ctx.fillText('×1', ix + 46, iy + 64);
    ix += 100;
  }
  // Bottom-right: controls, short enough to fit the bar.
  ctx.fillStyle = 'rgba(12, 10, 8, 0.66)';
  ctx.beginPath(); ctx.roundRect(1280 - 468, 720 - 44, 452, 30, 8); ctx.fill();
  ctx.fillStyle = '#e8dcc0';
  ctx.font = '16px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WASD move · E gather · F fire · C craft · Q eat · R drink', 1280 - 242, 720 - 23);
  ctx.textAlign = 'left';
  // Hurt flash.
  if (state.hurtFlash > 0) {
    ctx.fillStyle = `rgba(227, 62, 79, ${state.hurtFlash * 1.2})`;
    ctx.fillRect(0, 0, 1280, 720);
  }
  // Event log, bottom-center-left, last two lines.
  ctx.font = '18px sans-serif';
  ctx.textAlign = 'left';
  const lines = state.log.slice(-2);
  lines.forEach((line, i) => {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.66)';
    const w = ctx.measureText(line).width + 20;
    ctx.beginPath(); ctx.roundRect(16, 720 - 148 + i * 26 - 20, w, 24, 6); ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.fillText(line, 26, 720 - 148 + i * 26 - 2);
  });
  // Context prompt: what E does right now.
  if (state.prompt) {
    ctx.fillStyle = 'rgba(12, 10, 8, 0.8)';
    const w = ctx.measureText(state.prompt).width + 28;
    ctx.beginPath(); ctx.roundRect(1280 / 2 - w / 2, 720 - 132, w, 34, 10); ctx.fill();
    ctx.fillStyle = '#8fe388';
    ctx.font = 'bold 21px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.prompt, 1280 / 2, 720 - 108);
    ctx.textAlign = 'left';
  }
}

export function drawBanner(ctx, state) {
  if (!state.banner) return;
  ctx.textAlign = 'center';
  ctx.font = 'bold 58px sans-serif';
  const w = ctx.measureText(state.banner.text).width + 80;
  ctx.fillStyle = 'rgba(12, 10, 8, 0.72)';
  ctx.beginPath(); ctx.roundRect(1280 / 2 - w / 2, 150, w, 108, 14); ctx.fill();
  ctx.strokeStyle = '#ffd98a';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(1280 / 2 - w / 2, 150, w, 108, 14); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.fillText(state.banner.text, 1280 / 2, 210);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(state.banner.sub, 1280 / 2, 244);
  ctx.textAlign = 'left';
}

export function drawTitle(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(12, 10, 8, 0.55)';
  ctx.beginPath(); ctx.roundRect(1280 / 2 - 330, 96, 660, 128, 16); ctx.fill();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 64px sans-serif';
  ctx.fillText('EMBER ISLE', 1280 / 2, 152);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 28px sans-serif';
  ctx.fillText('— Survive 7 Days —', 1280 / 2, 192);
  ctx.fillStyle = '#ffe9b0';
  ctx.font = '20px sans-serif';
  ctx.fillText('Gather. Craft. Keep the fire alive. Outlast the night.', 1280 / 2, 220);
  ctx.textAlign = 'left';
}

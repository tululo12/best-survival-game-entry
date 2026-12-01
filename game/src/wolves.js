// Night wolves: the threat on screen. They come out of the dark after dusk,
// circle the firelight, chew the fence first, and lunge at the survivor.
// A spear thrust (SPACE) or a lit torch drives one off — and a driven-off
// wolf leaves meat behind.
import { CAMP } from './world.js';
import { clamp } from './rng.js';

export function spawnWolves(state, n) {
  const angles = [0.4, 2.2, 3.8, 5.1, 1.4, 4.6];
  for (let i = 0; i < n; i++) {
    const a = angles[i % angles.length] + (state.day * 0.35);
    const r = 420 + (i % 3) * 40;
    state.wolves.push({
      x: CAMP.x + Math.cos(a) * r,
      y: CAMP.y + Math.sin(a) * r * 0.72,
      hp: 2, state: 'stalk', lunge: 0, dir: -1, phase: i * 1.7,
    });
  }
}

export function updateWolves(state, dt) {
  const p = state.player;
  for (const w of state.wolves) {
    if (w.state === 'flee') {
      const dx = w.x - CAMP.x, dy = w.y - CAMP.y;
      const d = Math.hypot(dx, dy) || 1;
      w.x += (dx / d) * 190 * dt;
      w.y += (dy / d) * 190 * dt;
      continue;
    }
    const dp = Math.hypot(p.x - w.x, p.y - w.y);
    const df = Math.hypot(CAMP.x - w.x, CAMP.y - w.y);
    // Wolves will not step into bright firelight while the fire burns.
    const fireLine = state.fire.lit ? 150 : 60;
    let tx, ty, speed;
    if (w.state === 'lunge') {
      w.lunge -= dt;
      tx = p.x; ty = p.y; speed = 230;
      if (w.lunge <= 0) w.state = 'stalk';
    } else if (dp < 120 && df > fireLine) {
      w.state = 'lunge';
      w.lunge = 0.9;
      tx = p.x; ty = p.y; speed = 230;
    } else if (state.fenceBuilt && df < 190 && df > 130) {
      // Chew the fence: it buys the player time.
      tx = w.x; ty = w.y; speed = 0;
      state.fenceHp -= dt * 4;
      if (state.fenceHp <= 0) {
        state.fenceBuilt = false;
        state.log.push('The wolves tore through the fence!');
      }
    } else {
      // Circle just outside the firelight.
      const ang = Math.atan2(w.y - CAMP.y, w.x - CAMP.x) + dt * 0.12;
      tx = CAMP.x + Math.cos(ang) * Math.max(df, fireLine + 26);
      ty = CAMP.y + Math.sin(ang) * Math.max(df, fireLine + 26) * 0.72;
      speed = 55;
    }
    const dx = tx - w.x, dy = ty - w.y;
    const d = Math.hypot(dx, dy);
    if (d > 2) {
      w.x += (dx / d) * speed * dt;
      w.y += (dy / d) * speed * dt;
      w.dir = dx >= 0 ? 1 : -1;
    }
    // A wolf that reaches the player bites.
    if (dp < 34 && w.state !== 'flee') {
      state.hp = clamp(state.hp - 26 * dt, 0, 100);
      if (!state.hurtFlash || state.hurtFlash < 0.05) state.hurtFlash = 0.25;
    }
  }
  state.wolves = state.wolves.filter((w) => Math.hypot(w.x - CAMP.x, w.y - CAMP.y) < 900);
}

export function driveOff(state, x, y, range) {
  let hit = false;
  for (const w of state.wolves) {
    if (w.state !== 'flee' && Math.hypot(w.x - x, w.y - y) < range) {
      w.hp -= 1;
      if (w.hp <= 0) {
        w.state = 'flee';
        state.inv.fish += 1; // meat from the hunt, counted as food
        state.stats.wolvesDriven++;
        state.log.push('Wolf driven off — +1 meat from the hunt.');
      }
      hit = true;
    }
  }
  return hit;
}

export function drawWolves(ctx, state, t) {
  for (const w of state.wolves) {
    // Shot presets may scale a wolf up so the pack reads at a glance;
    // live play always uses scale 1.
    const s = w.scale || 1;
    const bob = Math.sin(t * 5 + w.phase) * 2;
    ctx.save();
    ctx.translate(w.x, w.y);
    ctx.scale(s, s);
    const y = bob * 0.4;
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath(); ctx.ellipse(0, 16, 24, 6, 0, 0, Math.PI * 2); ctx.fill();
    // Body: low, grey, unmistakably not the player.
    ctx.fillStyle = '#5a5f6b';
    ctx.beginPath(); ctx.ellipse(0, y, 26, 12, 0, 0, Math.PI * 2); ctx.fill();
    // Head + snout + ears.
    const hx = 26 * w.dir;
    ctx.beginPath(); ctx.arc(hx, y - 6, 10, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 6 * w.dir, y - 8);
    ctx.lineTo(hx + 16 * w.dir, y - 3);
    ctx.lineTo(hx + 6 * w.dir, y + 1);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx - 6, y - 14); ctx.lineTo(hx - 2, y - 22); ctx.lineTo(hx + 2, y - 14);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(hx + 4, y - 14); ctx.lineTo(hx + 8, y - 22); ctx.lineTo(hx + 12, y - 14);
    ctx.closePath();
    ctx.fill();
    // Tail.
    ctx.strokeStyle = '#4a4f5b';
    ctx.lineWidth = 6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-24 * w.dir, y - 2);
    ctx.quadraticCurveTo(-34 * w.dir, y - 12, -30 * w.dir, y - 20);
    ctx.stroke();
    // Legs.
    ctx.strokeStyle = '#4a4f5b';
    ctx.lineWidth = 5;
    const step = Math.sin(t * 9 + w.phase) * 5;
    ctx.beginPath(); ctx.moveTo(-14, y + 8); ctx.lineTo(-14 + step, y + 18); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(14, y + 8); ctx.lineTo(14 - step, y + 18); ctx.stroke();
    // Glowing eyes — the first thing you see in the dark.
    ctx.fillStyle = '#ffd23e';
    ctx.beginPath(); ctx.arc(hx + 2 * w.dir, y - 8, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(hx + 7 * w.dir, y - 8, 3.2, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
}

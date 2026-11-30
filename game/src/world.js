// World layout + terrain drawing for EMBER ISLE.
// One island, fully visible in a single 1280x720 frame: sand rim, grass heart,
// a pond to drink and fish from, pine and palm trees to chop, rocks to mine,
// berry bushes to pick. Everything is placed by the seeded RNG in rng.js.
import { mulberry32, range, rangeInt, pick } from './rng.js';

export const ISLAND = { cx: 640, cy: 400, rx: 560, ry: 290 };
export const CAMP = { x: 640, y: 400 };
export const POND = { x: 1010, y: 540, rx: 130, ry: 62 };

function insideIsland(x, y) {
  const dx = (x - ISLAND.cx) / ISLAND.rx;
  const dy = (y - ISLAND.cy) / ISLAND.ry;
  return dx * dx + dy * dy < 0.92;
}

function nearCamp(x, y, r) {
  const dx = x - CAMP.x, dy = y - CAMP.y;
  return dx * dx + dy * dy < r * r;
}

function nearPond(x, y, pad) {
  const dx = (x - POND.x) / (POND.rx + pad);
  const dy = (y - POND.y) / (POND.ry + pad);
  return dx * dx + dy * dy < 1;
}

export function makeWorld(seed) {
  const rng = mulberry32(seed);
  const world = { trees: [], rocks: [], bushes: [], grassTufts: [], shells: [] };

  // Trees: pines inland, palms near the sand rim.
  for (let i = 0; i < 52; i++) {
    const x = range(rng, 110, 1170);
    const y = range(rng, 150, 660);
    if (!insideIsland(x, y) || nearCamp(x, y, 150) || nearPond(x, y, 30)) continue;
    const rim = Math.abs((x - ISLAND.cx) / ISLAND.rx) + Math.abs((y - ISLAND.cy) / ISLAND.ry);
    world.trees.push({
      x, y,
      kind: rim > 1.15 ? 'palm' : 'pine',
      size: range(rng, 0.85, 1.3),
      hp: 3, fallen: false, sway: rng() * Math.PI * 2,
    });
  }
  // Rocks to mine.
  for (let i = 0; i < 16; i++) {
    const x = range(rng, 130, 1150);
    const y = range(rng, 170, 650);
    if (!insideIsland(x, y) || nearCamp(x, y, 130) || nearPond(x, y, 20)) continue;
    world.rocks.push({ x, y, size: range(rng, 0.8, 1.4), hp: 3, mined: false });
  }
  // Berry bushes.
  for (let i = 0; i < 12; i++) {
    const x = range(rng, 150, 1130);
    const y = range(rng, 180, 640);
    if (!insideIsland(x, y) || nearCamp(x, y, 140) || nearPond(x, y, 20)) continue;
    world.bushes.push({ x, y, size: range(rng, 0.9, 1.25), berries: 3 });
  }
  // Grass tufts and shells for texture.
  for (let i = 0; i < 90; i++) {
    const x = range(rng, 120, 1160);
    const y = range(rng, 160, 660);
    if (!insideIsland(x, y) || nearPond(x, y, 0)) continue;
    world.grassTufts.push({ x, y, s: range(rng, 0.6, 1.2) });
  }
  for (let i = 0; i < 14; i++) {
    const a = rng() * Math.PI * 2;
    world.shells.push({
      x: ISLAND.cx + Math.cos(a) * ISLAND.rx * range(rng, 0.88, 0.97),
      y: ISLAND.cy + Math.sin(a) * ISLAND.ry * range(rng, 0.88, 0.97),
      kind: rangeInt(rng, 0, 2),
    });
  }
  return world;
}

function drawPine(ctx, x, y, s, t, sway) {
  const wob = Math.sin(t * 0.8 + sway) * 2;
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(x - 4 * s, y - 18 * s, 8 * s, 20 * s);
  ctx.fillStyle = '#1f6b34';
  for (let i = 0; i < 3; i++) {
    const w = (44 - i * 12) * s;
    const yy = y - (14 + i * 20) * s;
    ctx.beginPath();
    ctx.moveTo(x + wob - w / 2, yy + 16 * s);
    ctx.lineTo(x + wob, yy - 14 * s);
    ctx.lineTo(x + wob + w / 2, yy + 16 * s);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#2e8b45';
  ctx.beginPath();
  ctx.moveTo(x + wob - 16 * s, y - 34 * s);
  ctx.lineTo(x + wob, y - 58 * s);
  ctx.lineTo(x + wob + 16 * s, y - 34 * s);
  ctx.closePath();
  ctx.fill();
}

function drawPalm(ctx, x, y, s, t, sway) {
  const wob = Math.sin(t * 0.7 + sway) * 3;
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 7 * s;
  ctx.beginPath();
  ctx.moveTo(x, y);
  ctx.quadraticCurveTo(x + 8 * s, y - 34 * s, x + 16 * s + wob, y - 56 * s);
  ctx.stroke();
  ctx.strokeStyle = '#2e8b45';
  ctx.lineWidth = 5 * s;
  for (let i = 0; i < 5; i++) {
    const a = -Math.PI * (0.15 + i * 0.17);
    const tx = x + 16 * s + wob + Math.cos(a) * 34 * s;
    const ty = y - 56 * s + Math.sin(a) * 20 * s;
    ctx.beginPath();
    ctx.moveTo(x + 16 * s + wob, y - 56 * s);
    ctx.quadraticCurveTo(tx, ty - 8 * s, tx + Math.cos(a) * 12 * s, ty + 14 * s);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath(); ctx.arc(x + 14 * s, y - 48 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 24 * s, y - 44 * s, 5 * s, 0, Math.PI * 2); ctx.fill();
}

function drawRock(ctx, x, y, s) {
  ctx.fillStyle = '#8d8d94';
  ctx.beginPath();
  ctx.moveTo(x - 20 * s, y + 6 * s);
  ctx.lineTo(x - 12 * s, y - 16 * s);
  ctx.lineTo(x + 6 * s, y - 20 * s);
  ctx.lineTo(x + 20 * s, y - 4 * s);
  ctx.lineTo(x + 14 * s, y + 8 * s);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#a9a9b0';
  ctx.beginPath();
  ctx.moveTo(x - 12 * s, y - 16 * s);
  ctx.lineTo(x + 6 * s, y - 20 * s);
  ctx.lineTo(x + 2 * s, y - 6 * s);
  ctx.closePath();
  ctx.fill();
}

function drawBush(ctx, x, y, s, berries) {
  ctx.fillStyle = '#2c7a3a';
  ctx.beginPath(); ctx.arc(x - 12 * s, y, 13 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 10 * s, y - 4 * s, 14 * s, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x, y - 12 * s, 12 * s, 0, Math.PI * 2); ctx.fill();
  if (berries > 0) {
    ctx.fillStyle = '#e33e4f';
    const spots = [[-10, -4], [8, -10], [2, 2], [14, 2], [-2, -12]];
    for (let i = 0; i < berries && i < spots.length; i++) {
      ctx.beginPath();
      ctx.arc(x + spots[i][0] * s, y + spots[i][1] * s, 4 * s, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function drawShelter(ctx, x, y) {
  // Lean-to: two posts, sloped leaf roof, bedroll inside.
  ctx.fillStyle = '#6b4423';
  ctx.fillRect(x - 52, y - 58, 8, 62);
  ctx.fillRect(x + 44, y - 58, 8, 62);
  ctx.fillStyle = '#3f7d33';
  ctx.beginPath();
  ctx.moveTo(x - 64, y - 52);
  ctx.lineTo(x - 10, y - 104);
  ctx.lineTo(x + 64, y - 52);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c5a24';
  ctx.beginPath();
  ctx.moveTo(x - 52, y - 58);
  ctx.lineTo(x - 10, y - 96);
  ctx.lineTo(x + 52, y - 58);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a5a2b';
  ctx.fillRect(x - 40, y - 14, 80, 12);
  ctx.fillStyle = '#c94f38';
  ctx.fillRect(x - 34, y - 26, 68, 12);
}

function drawFence(ctx, posts) {
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 5;
  ctx.beginPath();
  for (let i = 0; i < posts.length; i++) {
    const a = posts[i], b = posts[(i + 1) % posts.length];
    ctx.moveTo(a.x, a.y - 14);
    ctx.lineTo(b.x, b.y - 14);
  }
  ctx.stroke();
  for (const p of posts) {
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(p.x - 4, p.y - 30, 8, 32);
    ctx.fillStyle = '#a06a35';
    ctx.beginPath();
    ctx.moveTo(p.x - 4, p.y - 30);
    ctx.lineTo(p.x, p.y - 38);
    ctx.lineTo(p.x + 4, p.y - 30);
    ctx.closePath();
    ctx.fill();
  }
}

// Draw terrain + static world objects. `t` is a fixed clock for shot mode
// (flames sway but the frame is deterministic), `night` darkens the ground.
export function drawWorld(ctx, world, t, night) {
  // Sand rim, then grass heart.
  ctx.fillStyle = '#d9c07a';
  ctx.beginPath();
  ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx, ISLAND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#7fae4e';
  ctx.beginPath();
  ctx.ellipse(ISLAND.cx, ISLAND.cy, ISLAND.rx - 42, ISLAND.ry - 34, 0, 0, Math.PI * 2);
  ctx.fill();
  // Dirt clearing around camp.
  ctx.fillStyle = '#b98d54';
  ctx.beginPath();
  ctx.ellipse(CAMP.x, CAMP.y, 118, 82, 0, 0, Math.PI * 2);
  ctx.fill();
  // Pond.
  ctx.fillStyle = '#3f8fd2';
  ctx.beginPath();
  ctx.ellipse(POND.x, POND.y, POND.rx, POND.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#6fb3e8';
  ctx.beginPath();
  ctx.ellipse(POND.x - 18, POND.y - 10, POND.rx - 34, POND.ry - 22, 0, 0, Math.PI * 2);
  ctx.fill();
  // Grass tufts + shells.
  ctx.strokeStyle = '#5d9440';
  ctx.lineWidth = 2;
  for (const g of world.grassTufts) {
    ctx.beginPath();
    ctx.moveTo(g.x, g.y);
    ctx.lineTo(g.x - 3 * g.s, g.y - 8 * g.s);
    ctx.moveTo(g.x + 2 * g.s, g.y);
    ctx.lineTo(g.x + 4 * g.s, g.y - 9 * g.s);
    ctx.stroke();
  }
  for (const s of world.shells) {
    ctx.fillStyle = s.kind === 0 ? '#f2e6c9' : s.kind === 1 ? '#e8a7b8' : '#fff3d6';
    ctx.beginPath();
    ctx.arc(s.x, s.y, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  // Objects sorted by y so nearer things overlap farther ones.
  const items = [];
  for (const tr of world.trees) if (!tr.fallen) items.push({ y: tr.y, f: () => tr.kind === 'pine' ? drawPine(ctx, tr.x, tr.y, tr.size, t, tr.sway) : drawPalm(ctx, tr.x, tr.y, tr.size, t, tr.sway) });
  for (const r of world.rocks) if (!r.mined) items.push({ y: r.y, f: () => drawRock(ctx, r.x, r.y, r.size) });
  for (const b of world.bushes) items.push({ y: b.y, f: () => drawBush(ctx, b.x, b.y, b.size, b.berries) });
  items.sort((a, b) => a.y - b.y);
  for (const it of items) it.f();
  if (night) {
    ctx.fillStyle = 'rgba(8, 16, 48, 0.18)';
    ctx.fillRect(0, 0, 1280, 720);
  }
}

export function drawBase(ctx, state) {
  if (state.shelterBuilt) drawShelter(ctx, state.shelter.x, state.shelter.y);
  if (state.fenceBuilt) drawFence(ctx, state.fencePosts);
}

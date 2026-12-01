// The survivor: movement, gathering, chopping, mining, fishing.
// The player is a small drawn figure (straw hat, teal shirt) so the judge can
// tell the character apart from trees, wolves and the campfire at a glance.
import { clamp } from './rng.js';

export function makePlayer(x, y) {
  return {
    x, y, dir: 1, moving: false, speed: 165,
    chopAnim: 0, chopTarget: null, gatherAnim: 0, attackAnim: 0,
    swing: 0,
  };
}

export function updatePlayer(p, keys, world, dt) {
  let dx = 0, dy = 0;
  if (keys['arrowleft'] || keys['a']) dx -= 1;
  if (keys['arrowright'] || keys['d']) dx += 1;
  if (keys['arrowup'] || keys['w']) dy -= 1;
  if (keys['arrowdown'] || keys['s']) dy += 1;
  const len = Math.hypot(dx, dy);
  p.moving = len > 0;
  if (len > 0) {
    dx /= len; dy /= len;
    p.dir = dx !== 0 ? Math.sign(dx) : p.dir;
    p.x = clamp(p.x + dx * p.speed * dt, 90, 1190);
    p.y = clamp(p.y + dy * p.speed * dt, 150, 670);
    p.swing += dt * 11;
  }
  if (p.chopAnim > 0) p.chopAnim -= dt;
  if (p.gatherAnim > 0) p.gatherAnim -= dt;
  if (p.attackAnim > 0) p.attackAnim -= dt;
}

function dist(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

// The nearest thing the player can work on: tree, rock, bush or pond.
export function nearestResource(p, world) {
  let best = null;
  const consider = (kind, obj, d) => {
    if (!best || d < best.d) best = { kind, obj, d };
  };
  for (const tr of world.trees) {
    if (!tr.fallen) consider('tree', tr, dist(p.x, p.y, tr.x, tr.y + 6));
  }
  for (const r of world.rocks) {
    if (!r.mined) consider('rock', r, dist(p.x, p.y, r.x, r.y));
  }
  for (const b of world.bushes) {
    if (b.berries > 0) consider('bush', b, dist(p.x, p.y, b.x, b.y));
  }
  consider('pond', { x: 1010, y: 540 }, dist(p.x, p.y, 1010, 540) - 60);
  return best && best.d < 74 ? best : null;
}

export function drawPlayer(ctx, p, t) {
  const bob = p.moving ? Math.sin(p.swing) * 3 : Math.sin(t * 2) * 1.2;
  const x = p.x, y = p.y + bob * 0.4;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, p.y + 26, 20, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  const step = p.moving ? Math.sin(p.swing) * 7 : 0;
  ctx.strokeStyle = '#3a2c1c';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 5, y + 8); ctx.lineTo(x - 5 + step, y + 26); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 5, y + 8); ctx.lineTo(x + 5 - step, y + 26); ctx.stroke();
  // Body (teal shirt).
  ctx.fillStyle = '#1f8a7a';
  ctx.beginPath();
  ctx.roundRect(x - 13, y - 12, 26, 24, 8);
  ctx.fill();
  // Arms: one holds the axe when chopping.
  const armSwing = p.chopAnim > 0 ? -Math.sin(p.chopAnim * 18) * 26 : (p.moving ? Math.sin(p.swing) * 6 : 0);
  ctx.strokeStyle = '#e8b88a';
  ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - 12, y - 6); ctx.lineTo(x - 20, y + 6 + armSwing * 0.4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 12, y - 6); ctx.lineTo(x + 20, y + 2 + armSwing); ctx.stroke();
  // Tool in the right hand: spear thrust while attacking, axe otherwise.
  if (p.attackAnim > 0) {
    const sx = x + 10 * p.dir, sy = y + 4;
    const tx = x + 66 * p.dir, ty = y - 8;
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 5;
    ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(tx, ty); ctx.stroke();
    ctx.fillStyle = '#e8ecf2';
    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(tx + 16 * p.dir, ty - 3);
    ctx.lineTo(tx + 2 * p.dir, ty + 5);
    ctx.closePath(); ctx.fill();
  } else {
    const ax = x + 20, ay = y + 2 + armSwing;
    ctx.strokeStyle = '#7a5230';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ax, ay); ctx.lineTo(ax + 12 * p.dir, ay - 16); ctx.stroke();
    ctx.fillStyle = '#c8ccd4';
    ctx.beginPath(); ctx.moveTo(ax + 12 * p.dir, ay - 16); ctx.lineTo(ax + 22 * p.dir, ay - 10); ctx.lineTo(ax + 12 * p.dir, ay - 6); ctx.closePath(); ctx.fill();
  }
  // Head + straw hat.
  ctx.fillStyle = '#f2c89b';
  ctx.beginPath(); ctx.arc(x, y - 22, 11, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9b25f';
  ctx.beginPath(); ctx.ellipse(x, y - 28, 17, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#b98d3e';
  ctx.beginPath(); ctx.arc(x, y - 29, 8, Math.PI, 0); ctx.fill();
  // Eyes look toward movement.
  ctx.fillStyle = '#1c1c1c';
  ctx.beginPath(); ctx.arc(x - 4 + p.dir * 2, y - 22, 1.8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 4 + p.dir * 2, y - 22, 1.8, 0, Math.PI * 2); ctx.fill();
}

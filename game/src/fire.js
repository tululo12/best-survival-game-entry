// The campfire: the island's heart. It gives light at night, warmth against
// the cold, and the only way to cook. It burns fuel; feed it wood (F) or it
// goes out — and a night without fire is a night the wolves own.
import { CAMP } from './world.js';

export function drawFire(ctx, fire, t) {
  if (!fire.built) {
    // Unbuilt fire pit: a ring of stones waiting for wood.
    ctx.strokeStyle = '#8d8d94';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(CAMP.x + Math.cos(a) * 26, CAMP.y + Math.sin(a) * 20, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#5d5348';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIRE PIT — craft a campfire [C]', CAMP.x, CAMP.y + 52);
    return;
  }
  if (!fire.lit) {
    ctx.fillStyle = '#3a3230';
    ctx.beginPath();
    ctx.ellipse(CAMP.x, CAMP.y + 8, 26, 10, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#8d8d94';
    ctx.lineWidth = 4;
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(CAMP.x + Math.cos(a) * 30, CAMP.y + Math.sin(a) * 22, 6, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.fillStyle = '#cfc4ae';
    ctx.font = 'bold 18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('FIRE OUT — press F near it with 2 wood', CAMP.x, CAMP.y + 56);
    return;
  }
  // Log teepee.
  ctx.strokeStyle = '#5d3a1e';
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(CAMP.x - 18, CAMP.y + 10); ctx.lineTo(CAMP.x + 4, CAMP.y - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(CAMP.x + 18, CAMP.y + 10); ctx.lineTo(CAMP.x - 4, CAMP.y - 12); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(CAMP.x, CAMP.y + 12); ctx.lineTo(CAMP.x, CAMP.y - 14); ctx.stroke();
  // Flames: three layered, flickering with time.
  const flick = (i) => Math.sin(t * 6 + i * 2.1) * 4 + Math.sin(t * 11 + i) * 2;
  const flame = (w, h, color) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(CAMP.x - w, CAMP.y + 8);
    ctx.quadraticCurveTo(CAMP.x - w * 0.7, CAMP.y - h * 0.5, CAMP.x + flick(1), CAMP.y - h);
    ctx.quadraticCurveTo(CAMP.x + w * 0.7, CAMP.y - h * 0.5, CAMP.x + w, CAMP.y + 8);
    ctx.closePath();
    ctx.fill();
  };
  flame(26, 44, '#e85d1f');
  flame(18, 34, '#f5a623');
  flame(10, 24, '#ffe08a');
  // Embers rising.
  ctx.fillStyle = '#ffb347';
  for (let i = 0; i < 6; i++) {
    const et = (t * 0.35 + i / 6) % 1;
    const ex = CAMP.x + Math.sin(i * 7.3 + t) * 14 * et;
    const ey = CAMP.y - 10 - et * 66;
    ctx.globalAlpha = 1 - et;
    ctx.beginPath(); ctx.arc(ex, ey, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function updateFire(state, dt) {
  if (!state.fire.lit) return;
  state.fire.fuel -= dt * 1.1; // ~90 seconds of burn per full tank
  if (state.fire.fuel <= 0) {
    state.fire.fuel = 0;
    state.fire.lit = false;
    state.log.push('The fire died. The dark feels closer now.');
  }
}

// Distance from the player to the campfire.
export function fireDistance(state) {
  return Math.hypot(state.player.x - CAMP.x, state.player.y - CAMP.y);
}

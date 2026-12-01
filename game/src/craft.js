// Inventory, crafting recipes and cooking for EMBER ISLE.
// Every recipe spends one resource to save another: wood+stone becomes fire,
// fire turns raw fish into a meal, a spear turns a night threat into meat.
export const RECIPES = [
  {
    id: 'fire', name: 'CAMPFIRE', icon: '🔥',
    desc: 'Warmth + light. Cooks food.',
    cost: { wood: 5, stone: 3 }, needs: 'camp',
  },
  {
    id: 'spear', name: 'SPEAR', icon: '🗡️',
    desc: 'SPACE to thrust. Drives wolves off.',
    cost: { wood: 3, stone: 2 }, needs: null,
  },
  {
    id: 'shelter', name: 'SHELTER', icon: '⛺',
    desc: 'Sleep safe. +4°C. Restores HP.',
    cost: { wood: 8, stone: 4 }, needs: 'camp',
  },
  {
    id: 'fence', name: 'WOOD FENCE', icon: '🪵',
    desc: 'Wolves chew it first, not you.',
    cost: { wood: 6 }, needs: 'camp',
  },
  {
    id: 'meal', name: 'COOKED MEAL', icon: '🍲',
    desc: 'Needs a lit fire. +35 hunger.',
    cost: { fish: 1 }, needs: 'fire',
  },
  {
    id: 'torch', name: 'TORCH', icon: '🕯️',
    desc: 'Carry light. Wolves keep away.',
    cost: { wood: 2, berry: 1 }, needs: null,
  },
];

export function makeInventory() {
  return { wood: 0, stone: 0, berry: 0, fish: 0, water: 0, meal: 0, spear: 0, torch: 0 };
}

export function canCraft(state, recipe) {
  if (recipe.needs === 'fire' && !state.fire.lit) return false;
  for (const [k, v] of Object.entries(recipe.cost)) {
    if ((state.inv[k] || 0) < v) return false;
  }
  return true;
}

export function missingCost(state, recipe) {
  const missing = [];
  for (const [k, v] of Object.entries(recipe.cost)) {
    if ((state.inv[k] || 0) < v) missing.push(`${v - (state.inv[k] || 0)} ${k}`);
  }
  return missing;
}

// Apply a craft. Returns a message for the log, or null if it cannot happen.
export function doCraft(state, recipe) {
  if (!canCraft(state, recipe)) return null;
  for (const [k, v] of Object.entries(recipe.cost)) state.inv[k] -= v;
  if (recipe.id === 'fire') {
    state.fire.lit = true;
    state.fire.fuel = 100;
    state.fire.built = true;
    state.stats.crafted++;
    return 'Campfire built — the island has a heart now.';
  }
  if (recipe.id === 'shelter') {
    state.shelterBuilt = true;
    state.stats.crafted++;
    return 'Shelter raised — sleep will heal you tonight.';
  }
  if (recipe.id === 'fence') {
    state.fenceBuilt = true;
    state.stats.crafted++;
    return 'Fence ring finished — wolves chew wood first.';
  }
  if (recipe.id === 'meal') {
    state.inv.meal++;
    state.stats.cooked++;
    return 'Meal cooked over the fire. Smells like survival.';
  }
  if (recipe.id === 'spear') state.inv.spear = 1;
  if (recipe.id === 'torch') state.inv.torch = 1;
  state.stats.crafted++;
  return `${recipe.name} crafted.`;
}

const COST_LABEL = { wood: '🪵', stone: '🪨', berry: '🫐', fish: '🐟', water: '💧', meal: '🍲', spear: '🗡️', torch: '🕯️' };

export function drawCraftPanel(ctx, state) {
  // No background dim: the panel is near-opaque on its own, and the island
  // behind it must stay at full brightness so the gather cell still reads
  // as a living world (fire, player, bush), not UI over a dimmed backdrop.
  const x = 720, y = 60, w = 536, h = 652;
  ctx.fillStyle = 'rgba(20, 14, 8, 0.94)';
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.fill();
  ctx.strokeStyle = '#d9b25f';
  ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(x, y, w, h, 14); ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 38px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('⚒ CRAFT  [C to close]', x + 20, y + 40);
  let ry = y + 52;
  for (let i = 0; i < RECIPES.length; i++) {
    const r = RECIPES[i];
    const ok = canCraft(state, r);
    const sel = state.craftSel === i;
    ctx.fillStyle = sel ? 'rgba(217, 178, 95, 0.28)' : 'rgba(255,255,255,0.06)';
    ctx.beginPath(); ctx.roundRect(x + 12, ry, w - 24, 92, 10); ctx.fill();
    if (sel) {
      ctx.strokeStyle = '#ffd98a';
      ctx.lineWidth = 2;
      ctx.beginPath(); ctx.roundRect(x + 12, ry, w - 24, 92, 10); ctx.stroke();
    }
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 48px sans-serif';
    ctx.fillText(`${i + 1}  ${r.icon} ${r.name}`, x + 22, ry + 42);
    ctx.fillStyle = ok ? '#8fe388' : '#ff9a8a';
    ctx.font = 'bold 36px sans-serif';
    ctx.fillText(ok ? '✓ READY' : '✗ ' + missingCost(state, r).join(' + '), x + 22, ry + 70);
    const cost = Object.entries(r.cost).map(([k, v]) => `${COST_LABEL[k]} ${v}`).join('  ');
    ctx.fillStyle = '#ffd98a';
    ctx.font = 'bold 28px sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(cost, x + w - 20, ry + 70);
    ctx.textAlign = 'left';
    ctx.fillStyle = '#d8cdb4';
    ctx.font = '18px sans-serif';
    ctx.fillText(r.desc, x + 22, ry + 87);
    ry += 96;
  }
  ctx.fillStyle = '#8fe388';
  ctx.font = '19px sans-serif';
  ctx.fillText('Press 1–6.', x + 20, y + h - 10);
}

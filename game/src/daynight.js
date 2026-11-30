// Day-night cycle + temperature for EMBER ISLE.
// One day is 06:00–06:00. Light 1.0 at noon, ~0.12 at midnight. Temperature
// follows the sun, and a lit campfire or a shelter warms the player back up.
import { clamp, lerp } from './rng.js';

export function isNight(clock) {
  return clock < 360 || clock >= 1140; // night 19:00–06:00
}

export function lightLevel(clock) {
  // clock in minutes. Sunrise 06:00 (360), sunset 19:00 (1140).
  if (clock >= 420 && clock < 1020) return 1.0; // 07:00–17:00 full light
  if (clock >= 360 && clock < 420) return lerp(0.25, 1.0, (clock - 360) / 60);
  if (clock >= 1020 && clock < 1140) return lerp(1.0, 0.25, (clock - 1020) / 120);
  if (clock >= 1140 || clock < 300) return 0.12;
  return lerp(0.12, 0.25, (clock - 300) / 60); // 05:00–06:00 dawn
}

export function skyColors(clock) {
  const l = lightLevel(clock);
  if (l > 0.9) return { top: '#7ec8f2', mid: '#bfe6f7', bot: '#ffe9b0' };
  if (l > 0.5) return { top: '#f2a35e', mid: '#f7c98d', bot: '#ffe9b0' };
  if (l > 0.25) return { top: '#5a4a8a', mid: '#c97e5a', bot: '#f2a35e' };
  return { top: '#0a1030', mid: '#1c2450', bot: '#2c3a6e' };
}

export function tempAt(clock, nearFire, inShelter) {
  // Base air temperature by hour: peaks 14:00 (26°C), bottoms 02:00 (3°C).
  // The night really is cold, and that is why the fire matters.
  const hour = clock / 60;
  const base = 14.5 + 11.5 * Math.sin(((hour - 8) / 24) * Math.PI * 2);
  let t = base;
  if (nearFire) t += 7;
  if (inShelter) t += 4;
  return Math.round(clamp(t, -4, 38));
}

export function clockText(clock) {
  const h = Math.floor(clock / 60) % 24;
  const m = Math.floor(clock % 60);
  const sun = isNight(clock) ? '☾' : '☀';
  return `${sun} ${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

export function dayPhase(clock) {
  if (clock >= 360 && clock < 660) return 'MORNING';
  if (clock >= 660 && clock < 1020) return 'AFTERNOON';
  if (clock >= 1020 && clock < 1140) return 'DUSK';
  if (clock >= 1140 || clock < 300) return 'NIGHT';
  return 'DAWN';
}

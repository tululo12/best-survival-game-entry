// Tiny WebAudio synth: no audio files, everything is an oscillator or a
// burst of filtered noise, so the game loads nothing over the network.
let ctx = null;

function audio() {
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') ctx.resume();
  return ctx;
}

export function initAudio() {
  audio();
}

function tone(freq, dur, type, vol, slideTo) {
  const ac = audio();
  if (!ac) return;
  const o = ac.createOscillator();
  const g = ac.createGain();
  o.type = type || 'sine';
  o.frequency.setValueAtTime(freq, ac.currentTime);
  if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, ac.currentTime + dur);
  g.gain.setValueAtTime(vol || 0.12, ac.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + dur);
  o.connect(g).connect(ac.destination);
  o.start();
  o.stop(ac.currentTime + dur);
}

function noiseBurst(dur, vol, freq) {
  const ac = audio();
  if (!ac) return;
  const len = Math.floor(ac.sampleRate * dur);
  const buf = ac.createBuffer(1, len, ac.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ac.createBufferSource();
  src.buffer = buf;
  const f = ac.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq || 800;
  const g = ac.createGain();
  g.gain.value = vol || 0.15;
  src.connect(f).connect(g).connect(ac.destination);
  src.start();
}

export function playSound(kind) {
  try {
    if (kind === 'chop') { noiseBurst(0.09, 0.25, 500); tone(140, 0.08, 'triangle', 0.1, 70); }
    else if (kind === 'pickup') { tone(660, 0.09, 'sine', 0.1, 990); }
    else if (kind === 'craft') { tone(440, 0.1, 'square', 0.07, 660); tone(660, 0.12, 'square', 0.06, 880); }
    else if (kind === 'eat') { tone(520, 0.1, 'sine', 0.1, 780); tone(780, 0.12, 'sine', 0.08, 1040); }
    else if (kind === 'fire') { noiseBurst(0.3, 0.12, 1200); tone(220, 0.25, 'sawtooth', 0.05, 110); }
    else if (kind === 'hurt') { tone(180, 0.25, 'sawtooth', 0.12, 60); }
    else if (kind === 'howl') { tone(420, 0.9, 'sine', 0.06, 720); }
    else if (kind === 'win') { tone(523, 0.15, 'sine', 0.1); tone(659, 0.15, 'sine', 0.1); tone(784, 0.3, 'sine', 0.1); }
    else if (kind === 'spear') { noiseBurst(0.12, 0.2, 2400); }
  } catch {
    // Audio is decoration; a failure never stops the game.
  }
}

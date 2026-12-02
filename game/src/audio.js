// Sunnybrook Garden — tiny synthesised sounds, no audio files.
// Every effect is an oscillator or a burst of filtered noise through one
// AudioContext, created on the first user gesture so browsers allow it.

let ctx = null;
let muted = false;

export function setMuted(value) {
  muted = value;
}

function audio() {
  if (muted) return null;
  try {
    if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

// One short tone that slides from `from` Hz to `to` Hz.
export function tone(from, to, seconds, type = 'sine', volume = 0.12) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(Math.max(1, to), t + seconds);
  gain.gain.setValueAtTime(volume, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + seconds);
  osc.connect(gain);
  gain.connect(ac.destination);
  osc.start(t);
  osc.stop(t + seconds + 0.02);
}

// A splash of filtered noise, for the watering can.
export function splash() {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const length = Math.floor(ac.sampleRate * 0.25);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
  const source = ac.createBufferSource();
  source.buffer = buffer;
  const filter = ac.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 1200;
  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.18, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
  source.connect(filter);
  filter.connect(gain);
  gain.connect(ac.destination);
  source.start(t);
}

export function soundPlant() { tone(520, 760, 0.12, 'triangle', 0.1); }
export function soundWater() { splash(); tone(300, 180, 0.2, 'sine', 0.05); }
export function soundHarvest() { tone(660, 660, 0.09, 'triangle', 0.1); setTimeout(() => tone(880, 880, 0.12, 'triangle', 0.1), 90); }
export function soundCoin() { tone(990, 1320, 0.15, 'square', 0.05); setTimeout(() => tone(1320, 1760, 0.18, 'square', 0.05), 110); }
export function soundShovel() { tone(180, 90, 0.15, 'sawtooth', 0.07); }
export function soundError() { tone(220, 160, 0.15, 'sawtooth', 0.06); }
export function soundDay() {
  [523, 659, 784].forEach((f, i) => setTimeout(() => tone(f, f, 0.16, 'triangle', 0.09), i * 120));
}
export function soundClick() { tone(700, 700, 0.05, 'sine', 0.06); }

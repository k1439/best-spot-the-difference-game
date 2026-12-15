// Tiny synthesized sound effects: every note is made with WebAudio
// oscillators, so the game needs no audio files and works offline.

let context = null;
let muted = false;

function ensureContext() {
  if (!context) {
    const Factory = window.AudioContext || window.webkitAudioContext;
    if (!Factory) return null;
    context = new Factory();
  }
  if (context.state === 'suspended') context.resume();
  return context;
}

function tone(freq, start, length, type = 'sine', volume = 0.16, slideTo = null) {
  const ctx = ensureContext();
  if (!ctx || muted) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const t0 = ctx.currentTime + start;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + length);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(volume, t0 + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
  osc.connect(gain).connect(ctx.destination);
  osc.start(t0);
  osc.stop(t0 + length + 0.05);
}

export function setMuted(value) {
  muted = value;
  return muted;
}
export function isMuted() {
  return muted;
}

/** Bright two-note chime, higher with each combo step. */
export function playFound(combo = 1) {
  const base = 660 * Math.pow(1.059, Math.min(combo - 1, 7));
  tone(base, 0, 0.16, 'triangle', 0.2);
  tone(base * 1.5, 0.07, 0.24, 'triangle', 0.2);
  tone(base * 2, 0.14, 0.3, 'sine', 0.12);
}

/** Low buzz for a wrong guess. */
export function playWrong() {
  tone(190, 0, 0.22, 'sawtooth', 0.07, 130);
  tone(95, 0, 0.22, 'square', 0.05, 70);
}

/** Soft sparkle when a hint rings a spot. */
export function playHint() {
  tone(1180, 0, 0.18, 'sine', 0.1);
  tone(1560, 0.1, 0.22, 'sine', 0.1);
  tone(2090, 0.2, 0.3, 'sine', 0.08);
}

/** Little fanfare when a level is cleared. */
export function playWin() {
  [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.13, 0.34, 'triangle', 0.18));
  tone(1319, 0.56, 0.55, 'triangle', 0.18);
  tone(262, 0, 0.7, 'sine', 0.08);
}

/** Gentle descending notes when time runs out. */
export function playTimeUp() {
  [392, 330, 262].forEach((f, i) => tone(f, i * 0.18, 0.32, 'triangle', 0.14));
}

/** Quiet tick for the last ten seconds. */
export function playTick() {
  tone(980, 0, 0.06, 'square', 0.045);
}

/** Click for buttons and tabs. */
export function playClick() {
  tone(740, 0, 0.07, 'triangle', 0.08);
}

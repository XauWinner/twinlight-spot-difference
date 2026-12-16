// audio-synth.js — original WebAudio chimes, no audio files, no network.

let audioContext = null;
let muted = false;

export function setMuted(value) { muted = value; }
export function isMuted() { return muted; }

function ensureContext() {
  if (muted) return null;
  if (!audioContext) {
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return null;
    audioContext = new Ctor();
  }
  if (audioContext.state === 'suspended') audioContext.resume();
  return audioContext;
}

function tone(freq, startOffset, duration, type, gainValue) {
  const ctx = ensureContext();
  if (!ctx) return;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  const start = ctx.currentTime + startOffset;
  osc.type = type;
  osc.frequency.setValueAtTime(freq, start);
  gain.gain.setValueAtTime(gainValue, start);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
  osc.connect(gain).connect(ctx.destination);
  osc.start(start);
  osc.stop(start + duration + 0.02);
}

export function playFindChime(streak) {
  const base = 523 + Math.min(streak, 8) * 45;
  tone(base, 0, 0.22, 'sine', 0.16);
  tone(base * 1.5, 0.07, 0.3, 'sine', 0.13);
  tone(base * 2, 0.14, 0.36, 'triangle', 0.08);
}

export function playMissThud() {
  tone(150, 0, 0.2, 'triangle', 0.14);
  tone(105, 0.05, 0.26, 'sine', 0.12);
}

export function playHintSparkle() {
  [880, 1174, 1568].forEach((freq, i) => tone(freq, i * 0.08, 0.24, 'sine', 0.09));
}

export function playWinFanfare() {
  [523, 659, 784, 1046, 784, 1046].forEach((freq, i) => tone(freq, i * 0.13, 0.42, 'triangle', 0.13));
}

export function playClickTick() { tone(700, 0, 0.07, 'sine', 0.05); }

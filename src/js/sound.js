// Every sound is made here, from the way metal rings. There are no audio files.

import { state } from "./store.js";

let ctx;
let out;
let noise;

function ready() {
  if (!state.settings.sound) return null;
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    out = ctx.createGain();
    const soft = ctx.createDynamicsCompressor();
    out.connect(soft).connect(ctx.destination);
    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
    const d = noise.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ctx.state === "suspended") ctx.resume().catch(() => {});
  out.gain.value = state.settings.volume * 0.8;
  return ctx;
}

// A struck disc does not ring in whole-number harmonics. These ratios are close to one.
const DISC = [1, 1.73, 2.33, 3.91, 4.6];

function ring(at, base, gain, decay, bright = 1) {
  DISC.forEach((ratio, i) => {
    const f = base * ratio;
    if (f > 15000) return;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.frequency.value = f * (1 + (Math.random() - 0.5) * 0.004);
    const v = (gain * bright ** i) / (1 + i * 0.7);
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(v, at + 0.0015);
    g.gain.exponentialRampToValueAtTime(0.0001, at + decay / (1 + i * 0.45));
    o.connect(g).connect(out);
    o.start(at);
    o.stop(at + decay + 0.05);
  });
}

function hiss(at, len, freq, q, gain, to) {
  const s = ctx.createBufferSource();
  const f = ctx.createBiquadFilter();
  const g = ctx.createGain();
  s.buffer = noise;
  s.loop = true;
  f.type = "bandpass";
  f.frequency.setValueAtTime(freq, at);
  if (to) f.frequency.exponentialRampToValueAtTime(to, at + len);
  f.Q.value = q;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(gain, at + Math.min(0.02, len / 4));
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  s.connect(f).connect(g).connect(out);
  s.start(at, Math.random() * 0.5);
  s.stop(at + len + 0.02);
}

function thud(at, freq, gain, len) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.frequency.setValueAtTime(freq, at);
  o.frequency.exponentialRampToValueAtTime(freq * 0.5, at + len);
  g.gain.setValueAtTime(gain, at);
  g.gain.exponentialRampToValueAtTime(0.0001, at + len);
  o.connect(g).connect(out);
  o.start(at);
  o.stop(at + len + 0.02);
}

const play = (fn) => (...args) => {
  try {
    if (ready()) fn(ctx.currentTime + 0.002, ...args);
  } catch { /* sound is never worth breaking a toss over */ }
};

export const sound = {
  wake: play(() => {}),
  ping: play((t, pitch = 1, power = 1, air = 0.9) => {
    hiss(t, 0.03, 5200, 1, 0.12);
    ring(t, 2350 * pitch, 0.16 * Math.min(1.2, 0.6 + power * 0.4), 1.1, 0.85);
    // the flutter of a turning coin
    const turns = Math.round(air * 15);
    for (let i = 1; i < turns; i++) hiss(t + (i / turns) * air, 0.035, 1500 * pitch, 2, 0.022);
  }),
  clink: play((t, pitch = 1, strength = 1) => {
    ring(t, (1950 + Math.random() * 260) * pitch, 0.15 * strength, 0.16 + 0.34 * strength, 0.8);
    thud(t, 170, 0.22 * strength, 0.07);
    hiss(t, 0.02, 3800, 1, 0.1 * strength);
  }),
  // a settling coin chatters faster and faster, then stops dead
  settle: play((t, pitch = 1, len = 0.75, strength = 1) => {
    let k = 0;
    let gap = 0.085;
    while (k < len) {
      const v = 1 - k / len;
      ring(t + k, 1500 * pitch * (1 + 0.25 * (k / len)), 0.05 * strength * (0.3 + v), 0.05, 0.6);
      thud(t + k, 260, 0.05 * strength * (0.3 + v), 0.03);
      k += gap;
      gap = Math.max(0.014, gap * 0.87);
    }
  }),
  whirl: play((t, pitch = 1, len = 1.8) => {
    for (let k = 0; k < len; k += 0.045 + 0.05 * (k / len)) hiss(t + k, 0.05, 2300 * pitch, 6, 0.03 * (1 - 0.6 * (k / len)));
    ring(t, 2100 * pitch, 0.06, 0.5, 0.7);
  }),
  tick: play((t) => {
    ring(t, 3100, 0.035, 0.05, 0.5);
    thud(t, 320, 0.05, 0.03);
  }),
  lift: play((t) => hiss(t, 0.16, 500, 0.8, 0.05, 1900)),
  drop: play((t) => hiss(t, 0.14, 1700, 0.8, 0.045, 420)),
  strike: play((t) => {
    thud(t, 95, 0.6, 0.22);
    hiss(t, 0.05, 900, 0.7, 0.25);
    ring(t + 0.03, 1700, 0.13, 0.9, 0.8);
  }),
  charge: play((t, k) => ring(t, 900 + k * 1500, 0.02 + k * 0.02, 0.09, 0.4)),
  good: play((t) => [1, 1.26, 1.5].forEach((r, i) => ring(t + i * 0.09, 1568 * r, 0.1, 0.7, 0.6))),
  bad: play((t) => {
    thud(t, 150, 0.35, 0.2);
    ring(t, 620, 0.07, 0.18, 0.4);
  }),
};

const BUZZ = {
  tap: 8, land: [14, 40, 8], launch: 16, press: 6, good: [12, 50, 12, 50, 24], bad: [40, 40, 40], strike: [28, 20, 60], step: 4,
};
export function buzz(kind) {
  if (!state.settings.haptics || !navigator.vibrate) return;
  try {
    navigator.vibrate(BUZZ[kind] ?? 8);
  } catch { /* blocked until the first tap */ }
}

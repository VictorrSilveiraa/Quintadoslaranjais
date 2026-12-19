// Trilha original, gerada em código (sem direitos de terceiros): pad quente, baixo,
// arpejo de "kalimba/piano" e um chocalho leve. Mais os efeitos de toque e de transição.
// uso: node trilha.cjs <segundos>
const fs = require('fs');
const path = require('path');
const SR = 44100;
const DUR = +(process.argv[2] || 44.5);
const OUT = path.resolve(__dirname, '..', 'audio');

function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
function writeWav(file, L, R) {
  const n = L.length, buf = Buffer.alloc(44 + n * 4);
  buf.write('RIFF', 0); buf.writeUInt32LE(36 + n * 4, 4); buf.write('WAVE', 8); buf.write('fmt ', 12);
  buf.writeUInt32LE(16, 16); buf.writeUInt16LE(1, 20); buf.writeUInt16LE(2, 22); buf.writeUInt32LE(SR, 24);
  buf.writeUInt32LE(SR * 4, 28); buf.writeUInt16LE(4, 32); buf.writeUInt16LE(16, 34); buf.write('data', 36); buf.writeUInt32LE(n * 4, 40);
  let peak = 0; for (let i = 0; i < n; i++) peak = Math.max(peak, Math.abs(L[i]), Math.abs(R[i]));
  const g = peak > 0 ? 0.89 / peak : 1;
  for (let i = 0; i < n; i++) { buf.writeInt16LE(Math.round(L[i] * g * 32767), 44 + i * 4); buf.writeInt16LE(Math.round(R[i] * g * 32767), 46 + i * 4); }
  fs.writeFileSync(file, buf);
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

// ---------- trilha ----------
const N = Math.round(DUR * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const BPM = 84, beat = 60 / BPM, bar = beat * 4;
// Ré maior, aconchegante: D maj9, B m7, G maj7, A sus4 -> A, repetindo; fim em D maj9
const chords = [
  { root: 50, notes: [62, 66, 69, 73, 76] }, // Dmaj9
  { root: 47, notes: [59, 62, 66, 69, 74] }, // Bm7(11)
  { root: 43, notes: [59, 62, 66, 67, 71] }, // Gmaj7
  { root: 45, notes: [57, 62, 64, 69, 73] }, // Asus
];
const r = rng(7);
function addTone(t0, dur, f, amp, pan, kind) {
  const i0 = Math.max(0, Math.round(t0 * SR)), i1 = Math.min(N, Math.round((t0 + dur) * SR));
  for (let i = i0; i < i1; i++) {
    const t = (i - i0) / SR; let v, env;
    if (kind === 'pluck') {
      env = Math.min(1, t / 0.004) * Math.exp(-t * 3.2);
      v = Math.sin(2 * Math.PI * f * t) + 0.35 * Math.sin(2 * Math.PI * 2 * f * t) * Math.exp(-t * 6) + 0.12 * Math.sin(2 * Math.PI * 3.01 * f * t) * Math.exp(-t * 9);
    } else if (kind === 'pad') {
      const a = 1.6, rel = 1.8; env = Math.min(1, t / a) * Math.min(1, (dur - t) / rel);
      v = Math.sin(2 * Math.PI * f * t) + 0.5 * Math.sin(2 * Math.PI * f * 1.003 * t + 1) + 0.18 * Math.sin(2 * Math.PI * 2 * f * t);
      v *= 0.85 + 0.15 * Math.sin(2 * Math.PI * 0.21 * t);
    } else { // bass
      env = Math.min(1, t / 0.03) * Math.min(1, (dur - t) / 0.4) * (0.75 + 0.25 * Math.exp(-t * 2));
      v = Math.sin(2 * Math.PI * f * t) + 0.12 * Math.sin(2 * Math.PI * 2 * f * t);
    }
    const s = v * env * amp;
    L[i] += s * (1 - pan) ; R[i] += s * (1 + pan);
  }
}
const bars = Math.ceil(DUR / bar);
for (let b = 0; b < bars; b++) {
  const last = b * bar + bar > DUR - 4.5;
  const c = last ? chords[0] : chords[b % 4];
  const t0 = b * bar;
  const intro = b === 0;
  // pad
  for (const n of c.notes.slice(0, 4)) addTone(t0, bar + 1.6, mtof(n - 12), 0.05, (r() - 0.5) * 0.6, 'pad');
  // baixo
  if (!intro) addTone(t0, bar * 0.98, mtof(c.root - 12), 0.16, 0, 'bass');
  // arpejo em colcheias, padrão que respira
  const pat = [0, 2, 4, 1, 3, 2, 4, 3];
  for (let k = 0; k < 8; k++) {
    if (intro && k < 4) continue;
    if (last && k > 4) continue;
    const n = c.notes[pat[k]] + (k === 6 && b % 2 ? 12 : 0);
    addTone(t0 + k * beat / 2 + (r() - 0.5) * 0.008, 1.8, mtof(n), k % 2 ? 0.045 : 0.06, (k % 2 ? 0.35 : -0.35), 'pluck');
  }
  if (last) break;
}
// final: acorde dedilhado que fica soando
const tf = Math.floor((DUR - 4.5) / bar) * bar + bar;
// chocalho leve nos contratempos depois da virada (6 s), some no fim
const rs = rng(3);
for (let t = 6 + beat / 2; t < tf - 0.2; t += beat / 2) {
  const i0 = Math.round(t * SR), len = Math.round(0.07 * SR), off = Math.round(t / (beat / 2)) % 2;
  let lp = 0;
  for (let i = 0; i < len && i0 + i < N; i++) {
    const n = rs() * 2 - 1; lp = lp * 0.4 + n * 0.6; const hp = n - lp;
    const s = hp * Math.exp(-i / SR * 55) * (off ? 0.022 : 0.012);
    L[i0 + i] += s * 0.8; R[i0 + i] += s * 1.2;
  }
}
// eco simples (reverb barato) e fade
const taps = [[0.113, 0.32], [0.191, 0.24], [0.277, 0.18], [0.389, 0.12], [0.521, 0.08]];
const L2 = Float32Array.from(L), R2 = Float32Array.from(R);
for (const [d, g] of taps) { const k = Math.round(d * SR); for (let i = k; i < N; i++) { L2[i] += R[i - k] * g; R2[i] += L[i - k] * g; } }
for (let i = 0; i < N; i++) { const t = i / SR; const f = Math.min(1, t / 1.2) * Math.min(1, (DUR - t) / 2.5); L2[i] *= f; R2[i] *= f; }
writeWav(path.join(OUT, 'trilha.wav'), L2, R2);

// ---------- efeitos ----------
function sfx(name, dur, fn) {
  const n = Math.round(dur * SR), a = new Float32Array(n), b = new Float32Array(n);
  fn(a, b, n); writeWav(path.join(OUT, name), a, b);
}
// toque: um "tic" macio de vidro
sfx('toque.wav', 0.12, (a, b, n) => { for (let i = 0; i < n; i++) { const t = i / SR; const v = (Math.sin(2 * Math.PI * 1900 * t) * 0.6 + Math.sin(2 * Math.PI * 950 * t) * 0.4) * Math.exp(-t * 60); a[i] = b[i] = v; } });
// transição: sopro de ar que cresce e some
const rw = rng(11);
sfx('sopro.wav', 0.7, (a, b, n) => { let lp = 0, lp2 = 0; for (let i = 0; i < n; i++) { const t = i / SR, p = t / 0.7; const k = 0.04 + 0.25 * Math.sin(Math.PI * p); const x = rw() * 2 - 1; lp += (x - lp) * k; lp2 += (lp - lp2) * k; const env = Math.pow(Math.sin(Math.PI * Math.min(1, p * 1.15)), 2); a[i] = lp2 * env * (1 - p * 0.5); b[i] = lp2 * env * (0.5 + p * 0.5); } });
console.log('trilha.wav, toque.wav, sopro.wav');

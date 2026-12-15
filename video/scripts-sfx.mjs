// Синтезує музику і звукові ефекти для відео (16-біт WAV), без жодних завантажень: node scripts-sfx.mjs
import { writeFileSync } from "node:fs";

const SR = 44100;
function wav(path, ch) {
  const n = ch[0].length, c = ch.length, data = Buffer.alloc(n * c * 2);
  for (let i = 0; i < n; i++) for (let k = 0; k < c; k++) data.writeInt16LE(Math.max(-1, Math.min(1, ch[k][i])) * 32767 | 0, (i * c + k) * 2);
  const h = Buffer.alloc(44);
  h.write("RIFF", 0); h.writeUInt32LE(36 + data.length, 4); h.write("WAVE", 8); h.write("fmt ", 12);
  h.writeUInt32LE(16, 16); h.writeUInt16LE(1, 20); h.writeUInt16LE(c, 22); h.writeUInt32LE(SR, 24);
  h.writeUInt32LE(SR * c * 2, 28); h.writeUInt16LE(c * 2, 32); h.writeUInt16LE(16, 34); h.write("data", 36); h.writeUInt32LE(data.length, 40);
  writeFileSync(path, Buffer.concat([h, data]));
}
const hz = (m) => 440 * 2 ** ((m - 69) / 12);
let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647) * 2 - 1;

// ---- музика: 100 BPM, тепла пульсація ----
const BPM = 100, beat = 60 / BPM, dur = 954 / 30 + 0.6, N = Math.ceil(dur * SR);
const L = new Float32Array(N), R = new Float32Array(N);
const chords = [[48, 55, 59, 64], [45, 52, 55, 60], [41, 48, 52, 57], [43, 50, 55, 59]]; // Cmaj7 Am7 Fmaj7 G
const add = (i, v, pan = 0) => { if (i >= 0 && i < N) { L[i] += v * (1 - pan); R[i] += v * (1 + pan); } };
const barLen = beat * 4;
for (let bar = 0; bar * barLen < dur; bar++) {
  const ch = chords[Math.floor(bar / 2) % 4], t0 = bar * barLen;
  // пед: кілька розстроєних синусів, повільна атака
  if (bar % 2 === 0) for (const m of ch) for (const det of [-0.08, 0.08]) {
    const f = hz(m + 12) * (1 + det / 100), len = barLen * 2;
    for (let s = 0; s < len * SR; s++) {
      const t = s / SR, env = Math.min(1, t / 0.6) * Math.min(1, (len - t) / 0.5);
      add(Math.floor((t0 + t) * SR), Math.sin(2 * Math.PI * f * t) * env * 0.022, det * 3);
    }
  }
  // арпеджіо восьмими
  for (let e = 0; e < 8; e++) {
    const m = ch[[0, 2, 1, 3, 2, 1, 3, 2][e]] + 24, f = hz(m), st = t0 + e * beat / 2;
    for (let s = 0; s < 0.5 * SR; s++) {
      const t = s / SR, env = Math.exp(-t * 7) * Math.min(1, t / 0.004);
      add(Math.floor((st + t) * SR), (Math.sin(2 * Math.PI * f * t) + 0.3 * Math.sin(4 * Math.PI * f * t)) * env * 0.05, e % 2 ? 0.25 : -0.25);
    }
  }
  // м'який бас і бочка на 1 і 3
  for (const b of [0, 2]) {
    const st = t0 + b * beat;
    for (let s = 0; s < 0.35 * SR; s++) {
      const t = s / SR, f = 50 + 70 * Math.exp(-t * 30);
      add(Math.floor((st + t) * SR), Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 9) * 0.28);
    }
    const fb = hz(ch[0] - 12);
    for (let s = 0; s < beat * 1.8 * SR; s++) {
      const t = s / SR; add(Math.floor((st + t) * SR), Math.sin(2 * Math.PI * fb * t) * Math.exp(-t * 2.2) * 0.09);
    }
  }
  // тихий шейкер на слабких долях
  for (let e = 1; e < 8; e += 2) {
    const st = t0 + e * beat / 2;
    for (let s = 0; s < 0.06 * SR; s++) { const t = s / SR; add(Math.floor((st + t) * SR), rnd() * Math.exp(-t * 60) * 0.025, 0.4); }
  }
}
for (let i = 0; i < N; i++) { const t = i / SR, fade = Math.min(1, t / 0.4) * Math.min(1, (dur - t) / 1.2); L[i] *= fade; R[i] *= fade; }
wav("public/sfx/music.wav", [L, R]);

// ---- whoosh: шум зі смуговим «підйомом» ----
{
  const n = Math.floor(0.45 * SR), o = new Float32Array(n); let lp = 0, lp2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, a = 0.02 + 0.25 * Math.sin(Math.PI * t);
    lp += a * (rnd() - lp); lp2 += 0.5 * (lp - lp2);
    o[i] = (lp - lp2 * 0.6) * Math.sin(Math.PI * t) ** 1.5 * 1.6;
  }
  wav("public/sfx/whoosh.wav", [o]);
}
// ---- pop: короткий спад висоти ----
{
  const n = Math.floor(0.16 * SR), o = new Float32Array(n); let ph = 0;
  for (let i = 0; i < n; i++) { const t = i / SR, f = 320 + 700 * Math.exp(-t * 40); ph += 2 * Math.PI * f / SR; o[i] = Math.sin(ph) * Math.exp(-t * 28) * 0.6; }
  wav("public/sfx/pop.wav", [o]);
}
console.log("sfx written");

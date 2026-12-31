// "A little something" — an original music-box waltz, synthesised from scratch and saved as MP3.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import { Mp3Encoder } from '@breezystack/lamejs';
const SR = 44100, BPM = 84, B = 60 / BPM, bars = 32, len = Math.round(bars * 3 * B * SR), N = len + SR * 6;
const L = new Float32Array(N), R = new Float32Array(N), sendL = new Float32Array(N), sendR = new Float32Array(N);
const semis = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
const hz = (n) => { const m = /^([A-G])(#|b)?(\d)$/.exec(n); return 440 * 2 ** ((semis[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + (m[3] - 4) * 12 - 9) / 12); };
let seed = 9; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
function voice(t, dur, f, amp, pan, kind) {
  t += (rnd() - 0.5) * 0.016; amp *= 0.9 + rnd() * 0.2; const s0 = Math.max(0, Math.round(t * SR)), n = Math.min(N - s0, Math.round(dur * SR)), gl = Math.cos((pan + 1) * Math.PI / 4), gr = Math.sin((pan + 1) * Math.PI / 4);
  const parts = { box: [[1, 1, 1.5], [2.0, 0.22, 0.8], [3.01, 0.16, 0.42], [5.4, 0.09, 0.13], [8.9, 0.035, 0.05]], harp: [[1, 1, 1.1], [2, 0.42, 0.6], [3, 0.16, 0.35], [4, 0.07, 0.2]], pad: [[0.9985, 0.5, 0], [1.0015, 0.5, 0], [2, 0.14, 0], [3, 0.035, 0]] }[kind];
  const send = { box: 0.42, harp: 0.3, pad: 0.4 }[kind];
  for (const [m, a, tau] of parts) { const w = 2 * Math.PI * f * m / SR, ph = kind === 'pad' ? rnd() * 6 : 0, k = 2 * Math.cos(w), last = kind === 'pad' ? n : Math.min(n, Math.round(tau * 9 * SR)); let s1 = Math.sin(ph - w), s2 = Math.sin(ph - 2 * w); for (let i = 0; i < last; i++) { const sn = k * s1 - s2; s2 = s1; s1 = sn; const x = i / SR, e = kind === 'pad' ? Math.min(1, x / 1.1) * Math.min(1, (dur - x) / 1.3) : Math.min(1, x / 0.0035) * Math.exp(-x / tau) * Math.min(1, (dur - x) / 0.05); const v = sn * e * a * amp; L[s0 + i] += v * gl; R[s0 + i] += v * gr; sendL[s0 + i] += v * gl * send; sendR[s0 + i] += v * gr * send; } }
}
const ch = { D: ['D3', 'A3', 'F#4', 'D4'], G: ['G2', 'D4', 'B3', 'G3'], A: ['A2', 'E4', 'C#4', 'A3'], Bm: ['B2', 'F#4', 'D4', 'B3'], Em: ['E3', 'B3', 'G4', 'E4'], 'F#m': ['F#2', 'C#4', 'A3', 'F#3'], Gm: ['G2', 'D4', 'Bb3', 'G3'] };
const prog = ['D', 'F#m', 'G', 'D', 'Bm', 'Em', 'G', 'A', 'D', 'F#m', 'G', 'D', 'Bm', 'Em', 'A', 'D', 'G', 'A', 'F#m', 'Bm', 'Em', 'A', 'D', 'D', 'G', 'Gm', 'D', 'Bm', 'Em', 'A', 'D', 'D'];
const tune = [ // [beat, note, length] per bar
  [[0, 'F#5'], [2, 'A5']], [[0, 'C#6'], [1.5, 'B5'], [2, 'A5']], [[0, 'B5'], [2, 'G5']], [[0, 'A5']], [[0, 'D6'], [1, 'C#6'], [2, 'B5']], [[0, 'G5'], [2, 'B5']], [[0, 'A5'], [1, 'G5'], [2, 'E5']], [[0, 'E5'], [2, 'F5'.replace('F', 'F#')]],
  [[0, 'F#5'], [2, 'A5']], [[0, 'C#6'], [1.5, 'D6'], [2, 'E6']], [[0, 'D6'], [2, 'B5']], [[0, 'A5'], [2, 'F#5']], [[0, 'B5'], [1, 'A5'], [2, 'F#5']], [[0, 'G5'], [1, 'E5'], [2, 'G5']], [[0, 'E5'], [1.5, 'F#5'], [2, 'E5']], [[0, 'D5']],
  [[0, 'B5'], [1, 'D6'], [2, 'G6']], [[0, 'E6'], [2, 'C#6']], [[0, 'A5'], [1, 'C#6'], [2, 'F#6']], [[0, 'D6']], [[0, 'G5'], [1, 'B5'], [2, 'E6']], [[0, 'D6'], [1.5, 'C#6'], [2, 'B5']], [[0, 'A5'], [2, 'F#5']], [[1, 'A5'], [2, 'D6']],
  [[0, 'B5'], [2, 'D6']], [[0, 'Bb5'], [2, 'D6']], [[0, 'A5'], [1, 'F#5'], [2, 'A5']], [[0, 'F#5']], [[0, 'G5'], [1, 'F#5'], [2, 'E5']], [[0, 'A4'], [1, 'E5'], [2, 'C#5']], [[0, 'D5']], [[1, 'A5'], [2, 'D6']]];
prog.forEach((c, b) => { const t = b * 3 * B, [ba, x, y, z] = ch[c].map(hz);
  voice(t, 2.6, ba, 0.2, -0.15, 'harp'); voice(t + B, 1.8, x, 0.085, 0.25, 'harp'); voice(t + 2 * B, 1.8, y, 0.08, -0.3, 'harp'); if (b % 2) voice(t + 1.5 * B, 1.6, z, 0.05, 0.4, 'harp');
  for (const [i, f] of [x, y, z].entries()) voice(t, 3 * B + 1.2, f, b < 4 ? 0.022 : 0.034, [-0.6, 0.6, 0][i], 'pad');
  for (const [q, n] of tune[b]) { voice(t + q * B, 4, hz(n), 0.2, 0.08, 'box'); if (b >= 16 && q === 0) voice(t + q * B + 0.02, 3, hz(n) / 2, 0.05, -0.2, 'harp'); }
  if (b % 8 === 7) ['A5', 'D6', 'F#6', 'A6'].forEach((n, i) => voice(t + (1.5 + i * 0.36) * B, 3, hz(n), 0.045, 0.5 - i * 0.3, 'box')); });
// small, warm room
const reverb = (inp, out, k) => { const wet = new Float32Array(N); for (const d of [1557, 1617, 1491, 1422, 1277, 1356]) { const D = d + k, buf = new Float32Array(D); let j = 0, lp = 0; for (let i = 0; i < N; i++) { const y = buf[j]; lp = y * 0.62 + lp * 0.38; buf[j] = inp[i] + lp * 0.86; wet[i] += y / 6; j = (j + 1) % D; } } for (const d of [556, 441, 341]) { const D = d + k, buf = new Float32Array(D); let j = 0; for (let i = 0; i < N; i++) { const b = buf[j], x = wet[i]; buf[j] = x + b * 0.5; wet[i] = b - x * 0.5; j = (j + 1) % D; } } for (let i = 0; i < N; i++) out[i] += wet[i] * 0.9; };
reverb(sendL, L, 0); reverb(sendR, R, 23);
for (let i = len; i < N; i++) { L[i - len] += L[i]; R[i - len] += R[i]; } // the last echo folds into the first bar: seamless loop
let pk = 0; for (let i = 0; i < len; i++) pk = Math.max(pk, Math.abs(L[i]), Math.abs(R[i]));
const i16 = (a) => Int16Array.from(a.subarray(0, len), (v) => v / pk * 0.82 * 32767), l = i16(L), r = i16(R);
const enc = new Mp3Encoder(2, SR, 96), out = []; for (let i = 0; i < len; i += 1152) out.push(Buffer.from(enc.encodeBuffer(l.subarray(i, i + 1152), r.subarray(i, i + 1152)))); out.push(Buffer.from(enc.flush()));
const f = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../public/assets/audio/little-waltz.mp3'); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, Buffer.concat(out));
console.log((len / SR).toFixed(1) + 's', (fs.statSync(f).size / 1024 | 0) + 'KB', 'peak', pk.toFixed(2));

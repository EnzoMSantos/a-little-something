import { P, C, TAU, rng, art, stroke, dash, fill, pencil, wash, leaf, spline, poly, ell, trace, mix, ramp, css, jit, clamp, lerp, smooth, noise, fbm } from './engine.js';
const K = (n, w, h, fn, o) => art(n, w, h, fn, { dir: 'cats', s: 1.45, grain: 0.13, ...o });

// Fur: short strokes that follow the body, then loose tufts breaking the silhouette.
function fur(c, r, pts, col, dir, { w = 7, len = 30, tuft = 17, dens = 1, soft = 0.3, skip } = {}) {
  fill(c, r, pts, { col, dir, wild: 0.3, w, len, dens, a: 0.55, v: 0.035, line: 0, pool: 0.5, passes: [[1.8, 1.4, 1], [1, 1, 1.1], [0.42, 0.85, 0.9]] });
  const [x0, y0, x1, y1] = pts.reduce((b, p) => [Math.min(b[0], p[0]), Math.min(b[1], p[1]), Math.max(b[2], p[0]), Math.max(b[3], p[1])], [1e9, 1e9, -1e9, -1e9]);
  for (let i = 0; i < pts.length; i++) { const [x, y] = pts[i]; if (skip && skip(x, y)) continue; for (let k = 0; k < 2; k++) { const u = (x - x0) / (x1 - x0), v = (y - y0) / (y1 - y0), a = dir(x, y, u, v) + r.g() * soft; dash(c, r, x + r.g() * 4 + Math.cos(a) * tuft * 0.18, y + r.g() * 4 + Math.sin(a) * tuft * 0.18, a, tuft * r.r(0.7, 1.3), 4.2, col(x, y, u, v), { n: 3, taper: 0.8, a: 0.9 }); } }
}
const BL = ['#1F2842', '#303D59', '#475779', '#7184A8', '#A5B2D0'];
const WH = ['#B9A3AE', '#DCC8C4', '#F5E9DC', '#FFFAF0'];
const OR = ['#A4623F', '#CC8650', '#E3A76E', '#F3CB97'];

const blue = (cx, cy, rx, ry, k = 0) => (x, y) => ramp(BL, clamp(0.36 + k - ((x - cx) / rx * 0.24 + (y - cy) / ry * 0.2) + (fbm(x * 0.025, y * 0.025) - 0.5) * 0.28));
const calico = (cx, cy, rx, ry, spots) => (x, y) => { const l = clamp(0.72 - ((x - cx) / rx * 0.3 + (y - cy) / ry * 0.17) + (fbm(x * 0.03, y * 0.03) - 0.5) * 0.25), n = (noise(x * 0.045, y * 0.045) - 0.5) * 0.5; for (const [sx, sy, sr, sq = 1] of spots) if (Math.hypot(x - sx, (y - sy) / sq) / sr + n < 1) return ramp(OR, l); return ramp(WH, l); };

// ---- head ----
function head(c, r, X, Y, S, col, o) {
  c.save(); c.translate(X, Y); c.scale(S, S);
  const at = (x, y) => col(X + x * S, Y + y * S);
  for (const s of [-1, 1]) { // ears
    const e = spline([[s * 34, -76], [s * 58, -128], [s * 86, -166], [s * 100, -160], [s * 113, -104], [s * 112, -44], [s * 70, -52]], true, 5);
    fur(c, r, e, at, () => -1.57 + s * 0.28, { w: 6, len: 24, tuft: 13 });
    const q = spline([[s * 58, -84], [s * 74, -120], [s * 90, -142], [s * 99, -104], [s * 97, -64]], true, 5);
    fill(c, r, q, { col: (x, y, u, v) => mix(o.ear, mix(o.ear, P.wine, 0.55), v * 0.8), dir: -1.3 * s, w: 6, line: 0, pool: 0 });
    for (let i = 0; i < 14; i++) dash(c, r, s * (60 + r() * 14), -74 - r() * 32, -1.57 + s * r.r(0.4, 0.9), 40, 3, at(s * 60, -120), { n: 2, taper: 0.8, a: 0.8 });
  }
  const f = spline([[0, -108], [58, -97], [104, -54], [127, 2], [118, 50], [74, 88], [0, 100], [-74, 88], [-118, 50], [-127, 2], [-104, -54], [-58, -97]], true, 5);
  fur(c, r, f, at, (x, y) => Math.atan2(y - 22, x) * 1, { w: 7, len: 27, tuft: 20 });
  for (const s of [-1, 1]) for (let i = 0; i < 16; i++) { const a = r.r(0.05, 0.95); dash(c, r, s * (112 + r.g() * 8), 24 + a * 48, (s > 0 ? 0 : Math.PI) + s * (0.3 + a * 0.5), 40, 5, at(s * 100, 10), { n: 3, taper: 0.8 }); }
  o.marks?.(at);
  // muzzle
  for (let i = 0; i < 150; i++) { const s = r() < 0.5 ? -1 : 1, a = r() * TAU, d = Math.sqrt(r()); dash(c, r, s * 23 + Math.cos(a) * d * 31, 45 + Math.sin(a) * d * 23, Math.atan2(Math.sin(a) + 0.4, Math.cos(a) + s * 0.6), 15, 5, mix(o.muz, o.muzD, clamp(0.35 + Math.sin(a) * d * 0.5 + s * 0.12)), { n: 3, a: 0.5 }); }
  for (const s of [-1, 1]) wash(c, s * 76, 44, 30, 20, P.deepRose, o.blush ?? 0.4);
  const line = o.line, m = o.mouth;
  fill(c, r, spline([[-13, 21], [0, 18], [13, 21], [8, 31], [0, 36], [-8, 31]], true, 3), { col: (x, y, u, v) => mix('#EFB3B0', '#B96A74', v), w: 4, line: 1.4, lineCol: '#5B3440', lineA: 0.8 }); wash(c, -4, 23, 6, 3, P.white, 0.8);
  stroke(c, r, [[0, 36], [0, 45]], 2.6, line, { n: 2, a: 0.9, dry: 0 });
  for (const s of [-1, 1]) stroke(c, r, spline([[0, 45], [s * 10, 45 + m * 9], [s * 23, 45 + m * 6 - (m < 0 ? -3 : 3)], [s * 31, 45 - m * 3]], false, 3), 2.8, line, { n: 2, a: 0.9, dry: 0.02 });
  const w0 = o.whisk; for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) pencil(c, r, spline([[s * 44, 40 + i * 8], [s * 100, 32 + i * 14], [s * 158, 34 + i * 24]], false, 5), w0, 1.9, 0.8); for (let i = 0; i < 4; i++) { c.fillStyle = css(line, 0.4); c.beginPath(); c.arc(s * (22 + (i % 2) * 11), 40 + i * 4, 1.5, 0, TAU); c.fill(); } }
  const er = rng(91); for (const s of [-1, 1]) o.eye(c, er, s * 54, 0, s, at); c.restore();
}
const eyeOpen = ({ iris, irisL, line, lid = 0, tilt = 0, pupil = 0.62, ry = 29 }) => (c, r, x, y, s, at) => {
  const rx = 29; c.save(); c.translate(x, y); c.rotate(s * -0.1);
  const lidY = (X) => -ry * (1 - lid) + s * X * -tilt; // sloping upper lid
  const shape = ell(0, 0, rx, ry, 0, 36).map(([a, b]) => [a, Math.max(b, lidY(a) - Math.abs(a / rx) ** 2 * -3)]);
  c.fillStyle = css(line, 0.95); trace(c, ell(0, 1, rx + 4, ry + 4, 0, 30).map(([a, b]) => [a, Math.max(b, lidY(a) - 5)])); c.fill();
  c.save(); trace(c, shape); c.clip();
  for (let i = 0; i < 160; i++) { const a = r() * TAU, d = r.r(0.1, 1); dash(c, r, Math.cos(a) * d * rx, Math.sin(a) * d * ry, a, 14, 3.6, mix(iris, irisL, clamp(0.35 + Math.sin(a) * d * 0.75 + r.g() * 0.2)), { n: 2, a: 0.85 }); }
  if (pupil) { c.fillStyle = css('#1C1A2A', 0.97); c.beginPath(); c.ellipse(0, 0, rx * pupil, ry * Math.min(0.86, pupil + 0.2), 0, 0, TAU); c.fill(); }
  const g = c.createLinearGradient(0, lidY(0), 0, lidY(0) + 17); g.addColorStop(0, css('#241E30', 0.55)); g.addColorStop(1, css('#241E30', 0)); c.fillStyle = g; c.fillRect(-rx, -ry - 6, rx * 2, ry * 2);
  c.restore();
  if (pupil) { c.fillStyle = css(P.white, 0.97); c.beginPath(); c.ellipse(-9, Math.max(-11, lidY(-9) + 9), 7, 7.6, 0.3, 0, TAU); c.fill(); c.globalAlpha = 0.75; c.beginPath(); c.ellipse(9, 12, 3.6, 3.6, 0, 0, TAU); c.fill(); c.globalAlpha = 1; }
  stroke(c, r, Array.from({ length: 13 }, (_, i) => { const X = lerp(-rx - 3, rx + 3, i / 12); return [X, Math.max(lidY(X), -Math.sqrt(Math.max(0, 1 - (X / (rx + 3.2)) ** 2)) * ry) - 1]; }), 5.5, line, { n: 4, a: 0.95, dry: 0.01 });
  c.restore();
};
const eyeShut = (line, k = 1) => (c, r, x, y, s) => { stroke(c, r, spline([[x - 28, y + 3 - k * 3], [x - 14, y + 3 + k * 9], [x, y + 3 + k * 13], [x + 14, y + 3 + k * 9], [x + 28, y + 3 - k * 3]], false, 4), 5.5, line, { n: 4, a: 0.95, dry: 0.01 }); for (const d of [0, 1, 2]) stroke(c, r, [[x + s * (17 + d * 6), y + 3 + k * (8 - d * 4)], [x + s * (23 + d * 7), y + 8 + k * (12 - d * 5)]], 2.4, line, { n: 1, a: 0.8, dry: 0 }); };

// Chimia: midnight blue, permanently unimpressed.
const chimiaHead = (eye) => (c, r) => head(c, r, 270, 215, 1.1, blue(270, 200, 150, 150, 0.05), { ear: C('#C98F9E'), muz: C('#A5B2D0'), muzD: C('#5E7096'), line: C('#161B30'), whisk: C('#DDE2EE'), blush: 0.22, mouth: -1.15, eye, marks: () => { for (const s of [-1, 1]) { wash(c, s * 54, 4, 47, 42, '#8396BC', 0.42); stroke(c, r, spline([[s * 20, -23], [s * 48, -39], [s * 80, -47]], false, 4), 9, '#92A3C6', { n: 6, a: 0.75, taper: 0.4 }); } for (const x of [-7, 7]) stroke(c, r, spline([[x, -32], [x * 0.75, -18], [x * 1.2, -8]], false, 3), 3.6, '#8396BC', { n: 2, a: 0.8, taper: 0.5 }); for (const x of [-15, 0, 15]) stroke(c, r, [[x, -88 + Math.abs(x) * 0.2], [x * 0.8, -56]], 6, BL[0], { n: 4, a: 0.55, taper: 0.6 }); } });
// Chinoca: cream and orange, in love with everybody.
const chinocaHead = (eye) => (c, r) => head(c, r, 270, 215, 1.04, calico(270, 200, 150, 150, [[368, 118, 88, 1.2], [176, 80, 52, 1.5], [168, 300, 24]]), { ear: C('#EBB3AE'), muz: C('#FFFAF0'), muzD: C('#E2CDC6'), line: C('#4A2D38'), whisk: C('#8D7078'), blush: 0.42, mouth: 1.1, eye, marks: () => { for (const s of [-1, 1]) { wash(c, s * 54, 6, 40, 34, P.shade, 0.16); for (let i = 0; i < 20; i++) dash(c, r, s * (54 + r.g() * 14), -44 + r.g() * 4, s * 0.2, 14, 3.4, s > 0 ? OR[0] : WH[0], { n: 2, a: 0.4 }); } for (const x of [28, 46, 62]) stroke(c, r, [[x, -92 + x * 0.25], [x * 0.93, -62]], 6, OR[0], { n: 4, a: 0.5, taper: 0.6 }); } });
const CROSS = { iris: C('#D29A4C'), irisL: C('#FBE0A0'), line: C('#12172A'), lid: 0.56, tilt: 0.36, pupil: 0 }, SWEET = { iris: C('#7F9A5E'), irisL: C('#DCE3A6'), line: C('#4A2D38'), lid: 0.1, tilt: -0.06, pupil: 0.7 };
K('chimia-head', 540, 380, chimiaHead(eyeOpen(CROSS)), { seed: 11 });
K('chimia-head-shut', 540, 380, chimiaHead(eyeShut(C('#10142A'), 0.25)), { seed: 11 });
K('chinoca-head', 540, 380, chinocaHead(eyeOpen(SWEET)), { seed: 23 });
K('chinoca-head-shut', 540, 380, chinocaHead(eyeShut(C('#5B3440'))), { seed: 23 });
K('chimia-pupils', 540, 380, (c) => { for (const s of [-1, 1]) { const x = 270 + s * 54 * 1.1, y = 215 + 8; c.fillStyle = css('#151324', 0.98); c.beginPath(); c.ellipse(x, y + 3, 10, 15, 0, 0, TAU); c.fill(); c.fillStyle = css(P.white, 0.95); c.beginPath(); c.arc(x - 3.5, y - 2, 3.6, 0, TAU); c.fill(); } }, { hand: 0 });

// ---- sitting bodies ----
const BODY = spline([[210, 60], [270, 46], [330, 60], [372, 130], [402, 230], [436, 330], [440, 420], [404, 474], [320, 492], [220, 492], [136, 474], [100, 420], [104, 330], [138, 230], [168, 130]], true, 7);
function sitting(c, r, col, o) {
  wash(c, 270, 486, 220, 26, P.pine, 0.5);
  fur(c, r, BODY, col, (x, y, u, v) => 1.57 - (u - 0.5) * 1.1 * (0.4 + v), { w: 9, len: 40, tuft: 24, skip: (x, y) => y > 480 });
  for (const s of [-1, 1]) { const h = spline([[270 + s * 92, 330], [270 + s * 152, 340], [270 + s * 172, 420], [270 + s * 140, 476], [270 + s * 70, 482], [270 + s * 62, 400]], true, 7); fur(c, r, h, (x, y) => mix(col(x, y), o.dark, s > 0 ? 0.1 : 0), (x, y) => Math.atan2(y - 360, x - 270) + s * 0.5, { w: 7, len: 30, tuft: 10, dens: 0.7 }); pencil(c, r, spline([[270 + s * 74, 398], [270 + s * 104, 342], [270 + s * 146, 342]], false, 6), o.dark, 2.6, 0.55); }
  for (const s of [-1, 1]) { const x = 270 + s * 38, l = spline([[x - 30, 250], [x + 30, 250], [x + 30, 400], [x + 38, 466], [x + 28, 486], [x - 28, 486], [x - 38, 466], [x - 30, 400]], true, 7); fur(c, r, l, (X, Y) => mix(mix(col(X, Y), o.dark, clamp((X - x) / 60 + 0.12)), o.paw, smooth(430, 470, Y) * (o.pawK ?? 0)), () => 1.57, { w: 7, len: 34, tuft: 9, dens: 0.8, skip: (X, Y) => Y < 330 || Y > 478 }); for (const d of [-10, 10]) pencil(c, r, spline([[x + d, 462], [x + d * 1.1, 484]], false, 4), o.line, 2.4, 0.8); }
  pencil(c, r, spline([[270, 330], [271, 400], [270, 480]], false, 8), o.line, 3, 0.7);
  for (let i = 0; i < 190; i++) { const v = r(), x = 270 + r.g() * 78 * (1 - v * 0.55), y = 105 + v * 200; dash(c, r, x, y, 1.57 - (x - 270) * 0.007 + r.g() * 0.2, 42, 9, ramp(o.chest, clamp(0.85 - v * 0.4 - (x - 230) / 300 + r.g() * 0.2)), { n: 5, taper: 0.7, a: 0.62 }); }
}
K('chimia-body', 540, 520, (c, r) => { sitting(c, r, blue(270, 280, 190, 260, -0.02), { dark: C(BL[0]), line: C('#141A2E'), paw: C(BL[3]), pawK: 0.6, chest: ['#3C4A6B', '#5E7096', '#8C9CC0', '#B7C2DA'] }); });
K('chinoca-body', 540, 520, (c, r) => { sitting(c, r, calico(270, 280, 190, 260, [[418, 330, 96, 1.25], [140, 215, 56, 1.4], [120, 440, 46, 1]]), { dark: C(WH[0]), line: C('#7C5A62'), paw: C(WH[3]), pawK: 0.5, chest: ['#E3D0C9', '#F3E6DA', '#FFFAF0', '#FFFCF5'] });
  const n = spline([[158, 160], [212, 190], [270, 200], [328, 190], [382, 160]], false, 6); stroke(c, r, n, 20, '#D9A3AC', { n: 11, a: 0.98, dry: 0.01 }); stroke(c, r, n.map(([x, y]) => [x, y - 5]), 6, '#F6D9D6', { n: 4, a: 0.7 }); fill(c, r, ell(270, 224, 21, 21), { col: (x, y, u, v) => mix('#FBE7B0', '#B9854B', u * 0.5 + v * 0.55), w: 6 }); pencil(c, r, spline([[255, 228], [270, 232], [285, 228]], false, 4), P.woodD, 3, 1); c.fillStyle = css(P.woodD); c.beginPath(); c.arc(270, 235, 3.6, 0, TAU); c.fill(); });
const tail = (pts, W, col) => (c, r) => { const s = spline(pts, false, 5), n = s.length; for (let i = 0; i < n; i++) { const t = i / (n - 1), w = W * (0.72 + 0.42 * Math.sin(Math.PI * clamp(t * 0.9 + 0.14))) * Math.sqrt(clamp((1.03 - t) / 0.2)), [x, y] = s[i], q = s[Math.min(n - 1, i + 2)], p = s[Math.max(0, i - 2)], a = Math.atan2(q[1] - p[1], q[0] - p[0]); for (let k = 0; k < 13; k++) { const o = r.r(-0.5, 0.5); dash(c, r, x - Math.sin(a) * o * w, y + Math.cos(a) * o * w, a + o * (t > 0.85 ? 0.3 : 1.1), 32, 7, col(x, y, t, o), { n: 4, taper: 0.7, a: 0.85 }); } } };
K('chimia-tail', 330, 330, tail([[40, 290], [130, 300], [220, 270], [262, 190], [240, 110], [190, 82]], 58, (x, y, t, o) => ramp(BL, clamp(0.36 - o * 0.5 + t * 0.16))));
K('chinoca-tail', 330, 330, tail([[40, 290], [140, 300], [224, 262], [250, 180], [286, 110], [270, 54]], 46, (x, y, t, o) => ramp((t > 0.14 && t < 0.36) || (t > 0.56 && t < 0.72) || t > 0.88 ? OR : WH, clamp(0.68 - o * 0.6))));

// Chimia, having decided not to participate (seen from behind)
K('chimia-back', 540, 760, (c, r) => { const col = blue(270, 420, 190, 330, 0.02); c.save(); c.translate(0, 240); wash(c, 270, 486, 220, 26, P.pine, 0.5); fur(c, r, BODY, (x, y) => col(x, y + 240), (x, y, u, v) => 1.57 - (u - 0.5) * 1.2 * (0.4 + v), { w: 9, len: 42, tuft: 24, skip: (x, y) => y > 480 }); c.restore();
  pencil(c, r, spline([[270, 400], [274, 500], [270, 610]], false, 9), BL[0], 5, 0.7);
  for (const s of [-1, 1]) fur(c, r, spline([[270 + s * 34, 140], [270 + s * 62, 84], [270 + s * 92, 46], [270 + s * 106, 52], [270 + s * 118, 110], [270 + s * 114, 172], [270 + s * 70, 164]], true, 5), (x, y) => mix(col(x, y), BL[0], 0.15), () => -1.57 + s * 0.28, { w: 6, len: 24, tuft: 13 });
  fur(c, r, spline([[270, 104], [334, 120], [382, 162], [402, 222], [386, 276], [334, 312], [270, 322], [206, 312], [154, 276], [138, 222], [158, 162], [206, 122]], true, 5), col, (x, y) => 1.57 - (x - 270) * 0.006, { w: 8, len: 30, tuft: 21 }); });

// Chinoca asleep in a tidy crescent
K('chinoca-sleep', 620, 360, (c, r) => { const col = calico(310, 190, 280, 170, [[400, 110, 95, 0.9], [520, 250, 62, 1]]); fur(c, r, spline([[70, 230], [110, 120], [220, 62], [360, 58], [490, 110], [552, 210], [530, 296], [420, 332], [200, 334], [96, 304]], true, 8), col, (x, y) => Math.atan2(y - 270, x - 320) + 1.35, { w: 10, len: 46, tuft: 26 });
  pencil(c, r, spline([[440, 130], [390, 170], [380, 230], [420, 290]], false, 7), WH[0], 5, 0.8);
  tail([[540, 262], [500, 318], [400, 336], [280, 330], [214, 318]], 54, (x, y, t, o) => ramp(t > 0.3 && t < 0.52 || t > 0.8 ? OR : WH, clamp(0.68 - o * 0.6)))(c, r);
  c.save(); c.translate(178, 214); c.rotate(-0.16); c.translate(-270, -215); chinocaHead(eyeShut(C('#5B3440')))(c, r); c.restore(); }, { seed: 31 });

// ---- where they sit ----
K('cushion', 560, 220, (c, r) => { wash(c, 280, 186, 280, 34, P.pine, 0.6); fill(c, r, spline([[24, 96], [100, 42], [280, 28], [460, 42], [536, 96], [526, 156], [440, 190], [280, 200], [120, 190], [34, 156]], true, 8), { col: (x, y, u, v) => mix(mix('#F3D3D3', '#C4808D', clamp(u * 0.35 + v * 0.75)), P.wine, smooth(0.8, 1, v) * 0.4), dir: (x, y) => (x - 280) * 0.0022, w: 14, len: 60, line: 1.8 }); fill(c, r, ell(280, 82, 200, 38), { col: (x, y, u, v) => mix('#D59AA5', '#EFC4C6', v), dir: 0, w: 11, line: 0, pool: 0 }); for (let i = 0; i < 17; i++) { const x = 60 + i * 27.5; stroke(c, r, spline([[x, 138], [x + (x - 280) * 0.02, 160], [x - (x - 280) * 0.03, 188]], false, 6), 3, '#A8636F', { n: 2, a: 0.5 }); } stroke(c, r, spline([[28, 126], [150, 146], [280, 151], [410, 146], [532, 126]], false, 8), 8, P.honey, { n: 5, a: 0.95, dry: 0.01, v: 0.1 }); for (const [x, s] of [[30, -1], [530, 1]]) { for (let k = 0; k < 12; k++) stroke(c, r, spline([[x, 128], [x + s * r.r(2, 12), 150], [x + s * r.r(-4, 20), 180]], false, 5), 3, jit(P.gold, r, 0.12), { n: 2 }); fill(c, r, ell(x, 128, 9, 9), { col: P.honey, w: 4 }); } for (const [x, y] of [[120, 96], [200, 116], [370, 114], [450, 94]]) floret(c, r, x, y); });
const floret = (c, r, x, y) => { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; c.fillStyle = css(P.white, 0.9); c.beginPath(); c.ellipse(x + Math.cos(a) * 6, y + Math.sin(a) * 6, 6, 4.4, a, 0, TAU); c.fill(); } c.fillStyle = css(P.gold); c.beginPath(); c.arc(x, y, 3, 0, TAU); c.fill(); };
K('yarn', 150, 140, (c, r) => { stroke(c, r, spline([[108, 112], [128, 126], [146, 122]], false, 4), 5, '#A98CC2', { n: 3, dry: 0, a: 1 }); fill(c, r, ell(70, 68, 56, 56), { col: (x, y, u, v) => mix('#DCCBE8', '#8E74AC', u * 0.45 + v * 0.55), w: 10, line: 1.8, over: () => { for (let k = 0; k < 4; k++) for (let i = -5; i < 6; i++) { const a = k * 0.85 + 0.2, q = []; for (let j = -5; j <= 5; j++) { const X = j * 9, Y = i * 11 + Math.cos(j / 5 * 1.4) * 9; q.push([70 + X * Math.cos(a) - Y * Math.sin(a), 68 + X * Math.sin(a) + Y * Math.cos(a)]); } if (r() < 0.6 - k * 0.08) stroke(c, r, q, 5, r.pick(['#EFE3F3', '#B79CCE', '#8268A2']), { n: 3, a: 0.65, taper: 0.4 }); } } }); });
K('stump', 480, 260, (c, r) => { wash(c, 240, 232, 240, 28, P.pine, 0.6); fill(c, r, spline([[70, 66], [410, 66], [402, 160], [430, 226], [466, 246], [330, 238], [240, 248], [150, 238], [14, 246], [54, 220], [80, 160]], true, 8), { col: (x, y, u, v) => mix(mix('#B98C68', '#6B4A3E', clamp(u * 0.75 + (noise(x * 0.09, 3) - 0.4) * 0.6)), P.moss, smooth(0.7, 1, v) * 0.45), dir: 1.57, wild: 0.1, w: 10, len: 60, line: 1.8 }); fill(c, r, ell(240, 66, 172, 40), { col: (x, y, u) => mix('#EBCDA2', '#C79A70', u), dir: 0, w: 9, line: 1.8 }); for (const k of [0.8, 0.6, 0.4, 0.2]) pencil(c, r, ell(240 + r.g() * 6, 66, 172 * k, 40 * k, 0, 40), P.woodD, 2, 0.6); for (let i = 0; i < 130; i++) { const x = r.r(50, 440); leaf(c, r, x, 236 - r() * 32 * (Math.abs(x - 240) / 200), -1.57 + r.g(), 22, 9, ramp(['#4E6150', '#6F8568', '#97A67F', '#C3C795'], r())); } });

// ---- garden visitors ----
const wing = (a, b, d) => (c, r) => { // right-hand pair, hinge at x=0
  fill(c, r, spline([[2, 70], [30, 30], [72, 8], [102, 16], [104, 48], [78, 76], [34, 84]], true, 4), { col: (x, y, u, v) => mix(mix(a, b, clamp(u * 1.1 - v * 0.25)), d, smooth(0.8, 1, u) * 0.75), dir: (x, y) => Math.atan2(y - 74, x), w: 5, len: 24, line: 1.4 });
  fill(c, r, spline([[2, 78], [40, 80], [78, 92], [84, 118], [58, 140], [30, 126]], true, 4), { col: (x, y, u, v) => mix(mix(a, b, u), d, smooth(0.78, 1, v) * 0.7), dir: (x, y) => Math.atan2(y - 78, x), w: 5, len: 22, line: 1.4 }); for (const [x, y, q] of [[82, 30, 5], [88, 48, 4], [62, 112, 5]]) fill(c, r, ell(x, y, q, q, 0, 9), { col: P.white, w: 3, line: 0.5 }); for (const [x, y] of [[72, 20], [90, 40], [66, 66]]) pencil(c, r, spline([[4, 74], [x * 0.6, lerp(74, y, 0.55)], [x, y]], false, 5), d, 1.6, 0.6); };
[['rose', '#FBE3DC', '#E3A9B6', '#8E5868'], ['lilac', '#F0E6F2', '#B9A2D2', '#6E5C8C'], ['gold', '#FFF3D3', '#EBC082', '#A06F4B'], ['blue', '#E6EAF3', '#9AA8CB', '#3F4C6E']].forEach(([n, a, b, d]) => art(`wing-${n}`, 112, 150, wing(C(a), C(b), C(d)), { dir: 'decorations', s: 1 }));
art('bee', 110, 90, (c, r) => { for (const [x, y, a] of [[50, 26, -0.5], [68, 24, 0.1]]) fill(c, r, ell(x, y, 13, 24, a), { col: (X, Y, u, v) => mix('#FFFDF6', '#CFD0E2', v), w: 5, a: 0.7, line: 1.2 }); fill(c, r, ell(54, 54, 34, 22), { col: (x, y, u, v) => Math.abs(u - 0.36) < 0.08 || Math.abs(u - 0.62) < 0.08 ? '#5B4038' : mix('#FBDD98', '#C98A4B', v), dir: 1.57, w: 5, len: 16 }); fill(c, r, ell(86, 52, 14, 14), { col: '#6B4A3E', w: 4 }); c.fillStyle = css(P.white); c.beginPath(); c.arc(90, 48, 2.6, 0, TAU); c.fill(); for (const d of [0, 1]) pencil(c, r, spline([[90, 40], [96 + d * 5, 28], [102 + d * 5, 27]], false, 3), '#5B4038', 1.8, 1); }, { dir: 'decorations', s: 1 });

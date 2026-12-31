// A tiny gouache engine: everything in the book is painted with these brushes.
export function rng(seed) {
  let a = seed >>> 0;
  const f = () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.r = (lo, hi) => lo + (hi - lo) * f();
  f.g = () => (f() + f() + f() - 1.5) / 1.5;            // soft gaussian, -1..1
  f.pick = (arr) => arr[Math.floor(f() * arr.length)];
  return f;
}
export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };

export const C = (h) => Array.isArray(h) ? h : [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { a = C(a); b = C(b); t = clamp(t); return a.map((v, i) => v + (b[i] - v) * t); };
export const ramp = (cols, t) => {
  t = clamp(t) * (cols.length - 1);
  const i = Math.min(cols.length - 2, Math.floor(t));
  return mix(cols[i], cols[i + 1], t - i);
};
export const css = (c, a = 1) => { c = C(c); return `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`; };
export const jit = (c, r, v = 0.05) => {
  c = C(c);
  const l = r.g() * v * 255, w = r.g() * v * 110;
  return [clamp(c[0] + l + w, 0, 255), clamp(c[1] + l, 0, 255), clamp(c[2] + l - w, 0, 255)];
};

export const P = {
  cream: C('#F5EBDD'), rose: C('#EBCBD0'), pink: C('#E8BFC8'), lav: C('#C9B8D9'), gold: C('#D6A36F'),
  sage: C('#84977A'), wine: C('#754E57'), brown: C('#69534B'), blue: C('#303D59'),
  white: C('#FFF9EE'), peach: C('#F3D3BC'), deepRose: C('#C98391'), berry: C('#B4505C'),
  moss: C('#5F7359'), pine: C('#465A4C'), leaf: C('#A3B086'), lime: C('#C6C996'), honey: C('#EBC687'),
  shade: C('#8C7A94'), wood: C('#A97C58'), woodD: C('#7C5743'), woodL: C('#CDA47A'),
};

// ---------- value noise ----------
const NT = new Float32Array(65536);
{ const r = rng(77); for (let i = 0; i < 65536; i++) NT[i] = r(); }
export function noise(x, y) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const g = (a, b) => NT[((b & 255) << 8) | (a & 255)];
  return lerp(lerp(g(xi, yi), g(xi + 1, yi), u), lerp(g(xi, yi + 1), g(xi + 1, yi + 1), u), v);
}
export const fbm = (x, y) => noise(x, y) * 0.5 + noise(x * 2.1 + 9, y * 2.1) * 0.3 + noise(x * 4.3, y * 4.3 + 5) * 0.2;

// ---------- geometry ----------
export function spline(pts, closed = false, step = 8) {
  const n = pts.length, out = [];
  const g = (i) => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2);
    const s = Math.max(2, Math.ceil(Math.hypot(c[0] - b[0], c[1] - b[1]) / step));
    for (let k = 0; k < s; k++) {
      const t = k / s, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t3)));
    }
  }
  if (!closed) out.push(pts[n - 1]);
  return out;
}
export function poly(pts, step = 14, wob = 1.2, seed = 1) { // straight-edged, slightly shaky hand
  const out = [];
  pts.forEach((a, i) => {
    const b = pts[(i + 1) % pts.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), s = Math.max(1, Math.round(L / step));
    for (let k = 0; k < s; k++) {
      const x = lerp(a[0], b[0], k / s), y = lerp(a[1], b[1], k / s);
      out.push([x + (noise(x * 0.05 + seed, y * 0.05) - 0.5) * wob * 2, y + (noise(x * 0.05, y * 0.05 + seed + 40) - 0.5) * wob * 2]);
    }
  });
  return out;
}
export const ell = (x, y, rx, ry, rot = 0, n = 28) => Array.from({ length: n }, (_, i) => {
  const a = i / n * TAU, X = Math.cos(a) * rx, Y = Math.sin(a) * ry;
  return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)];
});
export const rect = (x, y, w, h, wob = 1.2, seed = 1) => poly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], 14, wob, seed);
export const trace = (c, pts, closed = true) => {
  c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); if (closed) c.closePath();
};
export const bbox = (pts) => {
  let a = 1e9, b = 1e9, c = -1e9, d = -1e9;
  for (const p of pts) { a = Math.min(a, p[0]); b = Math.min(b, p[1]); c = Math.max(c, p[0]); d = Math.max(d, p[1]); }
  return [a, b, c, d];
};

// ---------- brushes ----------
// One brush stroke made of individual bristles, each with its own pigment load.
export function stroke(c, r, pts, w, col, o = {}) {
  const n = o.n ?? Math.round(clamp(w / 1.7, 2, 22)), v = o.v ?? 0.045, a = o.a ?? 0.8, dry = o.dry ?? 0.12;
  const m = pts.length;
  c.lineCap = 'round'; c.lineJoin = 'round';
  for (let i = 0; i < n; i++) {
    const off = n === 1 ? 0 : (i / (n - 1) - 0.5) * w * 0.9;
    const t0 = r() * dry, t1 = 1 - r() * dry * 1.6;
    c.strokeStyle = css(jit(col, r, v), a * r.r(0.55, 1));
    c.lineWidth = (w / n) * r.r(1.1, 2.1);
    c.beginPath();
    for (let k = 0; k < m; k++) {
      const t = m === 1 ? 0 : k / (m - 1);
      if (t < t0 || t > t1) continue;
      const p = pts[k], q = pts[Math.min(m - 1, k + 1)], s = pts[Math.max(0, k - 1)];
      const dx = q[0] - s[0], dy = q[1] - s[1], L = Math.hypot(dx, dy) || 1;
      const prof = o.taper ? Math.pow(Math.sin(Math.PI * clamp(t * 0.94 + 0.03)), o.taper) : 1;
      const X = p[0] - dy / L * off * prof, Y = p[1] + dx / L * off * prof;
      c.lineTo(X, Y);
    }
    c.stroke();
  }
}
export const dash = (c, r, x, y, ang, len, w, col, o = {}) => {
  const bend = (o.bend ?? 0.12) * len * r.g(), ux = Math.cos(ang), uy = Math.sin(ang), pts = [];
  for (let k = 0; k <= 5; k++) {
    const t = k / 5 - 0.5, b = bend * (1 - 4 * t * t);
    pts.push([x + ux * len * t - uy * b, y + uy * len * t + ux * b]);
  }
  stroke(c, r, pts, w, col, o);
};

// Fill a silhouette with gouache. `col(x,y,u,v)` is the pigment, `dir(x,y,u,v)` the hand's direction.
export function fill(c, r, pts, o) {
  const [x0, y0, x1, y1] = bbox(pts), W = x1 - x0, H = y1 - y0;
  const colAt = typeof o.col === 'function' ? o.col : () => o.col;
  const dirAt = typeof o.dir === 'function' ? o.dir : () => (o.dir ?? 0.4);
  c.save(); trace(c, pts);
  c.fillStyle = css(colAt((x0 + x1) / 2, (y0 + y1) / 2, 0.5, 0.5)); c.fill(); c.clip();
  const sw = o.w ?? clamp(Math.min(W, H) * 0.22, 3, 40), len = o.len ?? sw * 3;
  const passes = o.passes ?? [[1.5, 1.5, 1], [1, 1, 1], [0.55, 0.75, 0.7]];
  for (const [kw, kl, kd] of passes) {
    const n = Math.ceil((W + sw) * (H + sw) / (sw * kw * len * kl) * 2.4 * kd * (o.dens ?? 1));
    for (let i = 0; i < n; i++) {
      const x = r.r(x0 - 4, x1 + 4), y = r.r(y0 - 4, y1 + 4), u = (x - x0) / W, v = (y - y0) / H;
      dash(c, r, x, y, dirAt(x, y, u, v) + r.g() * (o.wild ?? 0.25), len * kl * r.r(0.7, 1.2), sw * kw * r.r(0.7, 1.2), colAt(x, y, u, v), { a: o.a ?? 0.62, v: o.v ?? 0.04, bend: o.bend, dry: 0.2 });
    }
  }
  if (o.over) o.over(c, r, [x0, y0, x1, y1]);
  if (o.pool !== 0) { // pigment pooling at the edge, like drying watercolour
    c.lineWidth = (o.pool ?? 1) * 5; c.strokeStyle = css(o.poolCol ?? mix(colAt(x0 + W * 0.7, y1 - H * 0.1, 0.7, 0.9), P.wine, 0.35), 0.13); trace(c, pts); c.stroke();
    c.lineWidth = (o.pool ?? 1) * 2.2; c.stroke();
  }
  c.restore();
  if (o.line !== 0) pencil(c, r, [...pts, pts[0]], o.lineCol ?? P.wine, o.line ?? 1.3, o.lineA ?? 0.5);
}

// Broken, pressure-sensitive coloured-pencil contour.
export function pencil(c, r, pts, col = P.wine, w = 1.3, a = 0.55) {
  c.lineCap = 'round';
  const s0 = r() * 100;
  for (let pass = 0; pass < 2; pass++) {
    const ox = r.g() * w * 0.6, oy = r.g() * w * 0.6;
    for (let i = 0; i < pts.length - 1; i++) {
      const p = pts[i], q = pts[i + 1], n = noise(i * 0.13 + s0 + pass * 31, pass * 7.3);
      if (n < 0.24) continue;
      c.strokeStyle = css(col, a * (pass ? 0.45 : 1) * (0.35 + n * 0.8));
      c.lineWidth = w * (0.45 + n * 1.1);
      c.beginPath(); c.moveTo(p[0] + ox, p[1] + oy); c.lineTo(q[0] + ox, q[1] + oy); c.stroke();
    }
  }
}
// soft wash (blurred pigment)
export function wash(c, x, y, rx, ry, col, a = 0.4, mode = 'source-over') {
  c.save(); c.globalCompositeOperation = mode; c.translate(x, y); c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, css(col, a)); g.addColorStop(0.35, css(col, a * 0.72)); g.addColorStop(0.7, css(col, a * 0.22)); g.addColorStop(1, css(col, 0));
  c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore();
}
export function leaf(c, r, x, y, ang, len, wid, col, o = {}) {
  c.save(); c.translate(x, y); c.rotate(ang);
  const b = r.g() * wid * 0.5;
  c.fillStyle = css(jit(col, r, o.v ?? 0.05), o.a ?? 0.95);
  c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, -wid * 0.75 + b, len * 0.7, -wid * 0.55 + b, len, b); c.bezierCurveTo(len * 0.65, wid * 0.55 + b, len * 0.3, wid * 0.7 + b, 0, 0); c.fill();
  if (o.vein) {
    c.fillStyle = css(mix(col, P.lime, 0.45), 0.5);
    c.beginPath(); c.moveTo(0, 0); c.bezierCurveTo(len * 0.25, -wid * 0.7 + b, len * 0.7, -wid * 0.5 + b, len, b); c.quadraticCurveTo(len * 0.5, b * 1.3, 0, 0); c.fill();
    c.strokeStyle = css(mix(col, P.pine, 0.5), 0.45); c.lineWidth = Math.max(0.6, wid * 0.05); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, b * 1.2, len * 0.95, b); c.stroke();
    for (let i = 1; i < 5; i++) { const t = i / 5.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(len * t, b * t); c.lineTo(len * (t + 0.12), b * t + s * wid * 0.34 * Math.sin(Math.PI * (t + 0.08))); c.stroke(); } }
  }
  c.restore();
}

// ---------- registry & finishing ----------
export const arts = {};
export const art = (name, w, h, fn, o = {}) => { arts[name] = { w, h, fn, ...o }; };

let grain;
function paper() {
  if (grain) return grain;
  const n = 512, d = new Float32Array(n * n);
  const wrap = (f, x, y) => { const u = x / n, v = y / n; return lerp(lerp(f(x, y), f(x - n, y), u), lerp(f(x, y - n), f(x - n, y - n), u), v); };
  const r = rng(5);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) d[y * n + x] = wrap((a, b) => noise(a * 0.45 + 300, b * 0.45 + 300) * 0.5 + noise(a * 0.12 + 700, b * 0.16 + 700) * 0.3, x, y) + r() * 0.2 - 0.5;
  return (grain = { n, d });
}
export function render(name) {
  const A = arts[name], S = A.s ?? 1.25, W = Math.round(A.w * S), H = Math.round(A.h * S);
  const mk = () => { const k = document.createElement('canvas'); k.width = W; k.height = H; return k; };
  const a = mk(), c = a.getContext('2d');
  let hash = 7; for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) | 0;
  c.scale(S, S); A.fn(c, rng(A.seed ?? hash), A.w, A.h);
  // the trembling hand: displace every edge a little
  const b = mk(), d = b.getContext('2d', { willReadFrequently: true });
  if (A.hand !== 0) d.filter = 'url(#hand)';
  if (A.opaque) d.drawImage(a, 0, 0);
  d.drawImage(a, 0, 0); d.filter = 'none';
  // paper grain & pigment granulation
  const im = d.getImageData(0, 0, W, H), p = im.data, g = paper(), k = A.grain ?? 0.15;
  let x0 = W, y0 = H, x1 = 0, y1 = 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4; if (!p[i + 3]) continue;
    if (p[i + 3] > 6) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const n = g.d[(y % g.n) * g.n + (x % g.n)], cloud = (noise(x * 0.011, y * 0.011) - 0.5) * 0.06, m = 1 + n * k + cloud;
    p[i] *= m; p[i + 1] *= m; p[i + 2] *= m * (1 - cloud * 0.4);
  }
  d.putImageData(im, 0, 0);
  if (A.opaque) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
  const w = x1 - x0 + 1, h = y1 - y0 + 1, out = document.createElement('canvas'); out.width = w; out.height = h;
  out.getContext('2d').drawImage(b, -x0, -y0);
  return { canvas: out, meta: { x: +(x0 / S).toFixed(1), y: +(y0 / S).toFixed(1), w: +(w / S).toFixed(1), h: +(h / S).toFixed(1), W: A.w, H: A.h } };
}

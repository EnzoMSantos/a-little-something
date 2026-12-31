import { calm, rand, tick } from './motion.js';
import { load, view } from './stage.js';

// The air of the book: pollen, petals, fireflies, butterflies, bees, steam and sparkles.
// Everything shares one canvas and one loop.
const cv = document.getElementById('air'), c = cv.getContext('2d');
let dpr = 1, list = [], tier = (navigator.hardwareConcurrency || 4) <= 2 ? 0.5 : 1, art = {};
const soft = (rgb) => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.18, `rgba(${rgb},.75)`); q.addColorStop(0.45, `rgba(${rgb},.2)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return k; };
const GOLD = soft('255,226,150'), FIRE = soft('250,240,160'), CREAM = soft('255,250,236'), STEAM = soft('255,252,246');

export function resize() { dpr = Math.min(2, devicePixelRatio || 1); cv.width = Math.round(view.w * dpr); cv.height = Math.round(view.h * dpr); }
const glow = (im, x, y, r, a) => { if (a <= 0.004) return; c.globalAlpha = Math.min(1, a); c.drawImage(im, x - r, y - r, r * 2, r * 2); };
const span = () => { const w = view.w / view.scale; return [700 - w / 2, 700 + w / 2]; };

const kinds = {
  mote(p, t, dt) { p.x += (Math.sin(t * p.f + p.p) * 9 + 5) * dt; p.y -= p.v * dt; if (p.y < p.y0) { p.y = p.y1; p.x = rand(...span()); } glow(GOLD, p.x, p.y, p.r, (0.3 + 0.35 * Math.sin(t * p.f * 2.3 + p.p)) * p.a); },
  fire(p, t, dt, age) { const x = p.x + Math.sin(t * p.f + p.p) * 60 + Math.sin(t * p.f * 2.7) * 18, y = p.y + Math.cos(t * p.f * 1.3 + p.p) * 38; const b = Math.max(0, Math.sin(t * p.b + p.p)) ** 2 * Math.min(1, Math.max(0, (age - p.at) / 3)); glow(FIRE, x, y, 30, b * 0.7); glow(CREAM, x, y, 9, b); },
  petal(p, t, dt) { p.y += p.v * dt; p.x += (Math.sin(t * p.f + p.p) * 38 - 12) * dt; if (p.y > 1840) { p.y = -40; p.x = rand(...span()) + 80; } c.save(); c.globalAlpha = 0.9; c.translate(p.x, p.y); c.rotate(t * p.f * 0.7 + p.p); c.scale(p.s, p.s * (0.45 + 0.55 * Math.abs(Math.sin(t * p.f * 1.1 + p.p)))); c.drawImage(art[p.im], -20, -14, 40, 28); c.restore(); },
  butterfly(p, t, dt, age) {
    if (age < p.at) return;
    const q = t * p.f + p.p, drift = p.cross ? ((age - p.at) * p.cross) : 0, [a, b] = span(), wrap = b - a + 260;
    if (p.once && Math.abs(drift) > wrap) { p.dead = true; return; }
    let x = p.x + Math.sin(q) * p.rx + Math.sin(q * 2.3 + 1) * p.rx * 0.3, y = p.y + Math.cos(q * 0.8) * p.ry + Math.sin(q * 3.1) * p.ry * 0.22;
    if (p.cross) x = a - 130 + ((drift + Math.sin(q * 2) * 40) % wrap + wrap) % wrap;
    const want = lure && now < lure.until ? 1 : 0; p.near = (p.near || 0) + (want - (p.near || 0)) * Math.min(1, dt * (want ? 1.5 : 0.7)); if (lure && p.near > 0.01) { const e = p.near * p.near * (3 - 2 * p.near) * 0.92; x += (lure.x + Math.sin(q * 5 + p.p) * 55 - x) * e; y += (lure.y - 40 + Math.cos(q * 6 + p.p) * 40 - y) * e; }
    y += Math.sin(p.fl) * 3;
    const dx = p.lx == null ? 0 : x - p.lx, dy = p.lx == null ? 0 : y - p.ly; p.lx = x; p.ly = y;
    if (Math.abs(dx) < 60) { p.vx = (p.vx || 0) * 0.94 + dx * 0.06; p.vy = (p.vy || 0) * 0.94 + dy * 0.06; }
    p.fl += dt * (Math.sin(q * 1.7) > 0.55 ? 5 : 13);  // flutters, then glides
    const flap = 0.22 + 0.78 * Math.abs(Math.cos(p.fl * 0.5)), tilt = Math.max(-0.75, Math.min(0.75, Math.atan2(p.vx || 0, Math.abs(p.vy || 0) + 0.7)));
    c.save(); c.globalAlpha = Math.min(1, (age - p.at) / 1.2); c.translate(x, y); c.rotate(tilt); const im = art[p.im], w = 112 * p.s, h = 150 * p.s;
    for (const s of [1, -1]) { c.save(); c.scale(s * flap, 1); c.drawImage(im, 0, -h * 0.5, w, h); c.restore(); }
    c.strokeStyle = '#5b4038'; c.lineCap = 'round'; c.lineWidth = 7 * p.s; c.beginPath(); c.moveTo(0, -20 * p.s); c.lineTo(0, 30 * p.s); c.stroke(); c.lineWidth = 2.4 * p.s; c.beginPath(); c.moveTo(0, -20 * p.s); c.quadraticCurveTo(-5 * p.s, -40 * p.s, -15 * p.s, -48 * p.s); c.moveTo(0, -20 * p.s); c.quadraticCurveTo(5 * p.s, -40 * p.s, 15 * p.s, -48 * p.s); c.stroke(); c.restore();
  },
  bee(p, t) { const q = t * p.f + p.p, hover = Math.sin(q * 0.5) > 0.6 ? 0.25 : 1; const x = p.x + Math.sin(q) * p.rx + Math.sin(q * 2.7) * 14 * hover, y = p.y + Math.sin(q * 2) * p.ry + Math.sin(t * 9 + p.p) * 2.5, dir = Math.cos(q) >= 0 ? 1 : -1; p.d = (p.d ?? dir) + (dir - (p.d ?? dir)) * 0.09; c.save(); c.globalAlpha = 1; c.translate(x, y); c.scale((Math.abs(p.d) < 0.15 ? 0.15 * dir : p.d) * p.s, p.s); c.rotate(Math.cos(q * 2) * 0.16); c.drawImage(art.bee, -55, -45, 110, 90); c.restore(); },
  steam(p, t) { const k = (t * p.v + p.p) % 1, y = p.y - k * 190, x = p.x + Math.sin(k * 6 + p.p * 9 + t * 0.4) * (8 + 24 * k); glow(STEAM, x, y, 16 + 36 * k, Math.sin(Math.PI * k) * 0.26); },
  bit(p, t, dt, age) { const k = (age - p.at) / p.life; if (k < 0) return; if (k > 1) { p.dead = true; return; } p.vx *= 0.975; p.vy = p.vy * 0.975 + p.g * dt; p.x += (p.vx + Math.sin(t * 2 + p.p) * 16) * dt; p.y += p.vy * dt; const w = art[p.im].naturalWidth * p.s, h = art[p.im].naturalHeight * p.s; c.save(); c.globalAlpha = Math.min(1, k * 8, (1 - k) * 2.5); c.translate(p.x, p.y); if (p.im === 'heart') c.rotate(Math.sin(t * 1.6 + p.p) * 0.3); else { c.rotate(t * p.f * 3 + p.p); c.scale(1, 0.45 + 0.55 * Math.abs(Math.sin(t * p.f * 4 + p.p))); } c.drawImage(art[p.im], -w / 2, -h / 2, w, h); c.restore(); },
  drop(p, t, dt, age) { const k = (age - p.at) / p.life; if (k < 0) return; if (k > 1) { p.dead = true; return; } p.vy += 520 * dt; p.x += p.vx * dt; p.y += p.vy * dt; glow(STEAM, p.x, p.y, p.r * 1.8, 0.9 * (1 - k * k)); },
  spark(p, t, dt, age) { const k = (age - p.at) / p.life; if (k < 0) return; if (k > 1) { p.dead = true; return; } p.vx *= 0.985; p.vy = p.vy * 0.985 + 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; const a = Math.sin(Math.PI * Math.sqrt(k)) * (0.75 + 0.25 * Math.sin(t * 8 + p.p)); glow(GOLD, p.x, p.y, p.r * 2.4, a * 0.55); glow(CREAM, p.x, p.y, p.r * 0.75, a); },
};

let born = 0, now = 0, lure = null;
const n = (k) => Math.max(1, Math.round(k * tier));
const add = (k, count, make) => { for (let i = 0; i < count; i++) list.push({ k, p: rand(0, 6.28), f: rand(0.25, 0.6), ...make(i) }); };
const recipe = {
  motes: (k, y0 = 200, y1 = 1750) => add('mote', n(k), () => ({ x: rand(200, 1200), y: rand(y0, y1), y0, y1, v: rand(5, 17), r: rand(7, 17), a: rand(0.6, 1.2) })),
  fireflies: (k, y0 = 800, y1 = 1600) => add('fire', n(k), (i) => ({ x: rand(290, 1110), y: rand(y0, y1), b: rand(0.5, 1), at: 3 + i * 0.9 })),
  petals: (k) => add('petal', n(k), (i) => ({ x: rand(250, 1200), y: rand(-100, 1700), v: rand(28, 52), s: rand(0.6, 1), im: i % 4 === 3 ? 'leafbit' : 'petal', f: rand(0.6, 1.1) })),
  butterflies: (arr) => arr.forEach((b) => add('butterfly', 1, () => ({ rx: 170, ry: 100, s: 0.55, at: 1, fl: rand(0, 6), f: rand(0.28, 0.42), ...b, im: `wing-${b.im}` }))),
  bees: (arr) => arr.forEach((b) => add('bee', 1, () => ({ rx: 75, ry: 26, s: 0.42, f: rand(0.7, 1), ...b }))),
  steam: (x, y) => add('steam', 9, (i) => ({ x, y, p: i / 9, v: 0.13 })),
};
export const air = {
  start(mix) { list = []; lure = null; born = now; if (!calm) for (const [k, v] of Object.entries(mix)) recipe[k](...(k === 'butterflies' || k === 'bees' ? [v] : [].concat(v))); cv.style.opacity = 1; },
  add(mix) { if (!calm) for (const [k, v] of Object.entries(mix)) { const from = list.length; recipe[k](...(k === 'butterflies' || k === 'bees' ? [v] : [].concat(v))); for (const p of list.slice(from)) if (p.at) p.at += now - born; } },
  hush() { cv.style.opacity = 0; },
  call(x, y) { lure = { x, y, until: now + 3.5 }; },
  fling(im, x, y, count = 6, reach = 90) { if (!calm) add('bit', n(count), () => { const a = rand(-2.9, -0.2), v = rand(0.4, 1) * reach, heart = im === 'heart'; return { im, x: x + rand(-26, 26), y: y + rand(-16, 10), vx: Math.cos(a) * v, vy: Math.sin(a) * v * (heart ? 1.25 : 1), g: heart ? -26 : 62, s: heart ? rand(0.42, 0.8) : rand(0.65, 1.1), life: rand(1.6, 2.9), at: now - born + rand(0, 0.25) }; }); },
  splash(x, y) { if (!calm) add('drop', n(20), () => ({ x: x + rand(-20, 20), y, vx: rand(-130, 130), vy: rand(-330, -150), r: rand(4, 9), life: rand(0.6, 1), at: now - born + rand(0, 0.2) })); },
  burst(x, y, count = 26, reach = 150) { if (!calm) add('spark', n(count), () => { const a = rand(-3.0, -0.14), v = rand(0.25, 1) * reach; return { x: x + rand(-40, 40), y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: rand(6, 13), life: rand(1.5, 3.4), at: now - born + rand(0, 0.7) }; }); },
};

let slow = 0, frames = 0, sum = 0;
export async function breathe() {
  const names = ['wing-rose', 'wing-lilac', 'wing-gold', 'wing-blue', 'bee', 'petal', 'leafbit', 'heart'];
  (await load(names)).forEach((im, i) => { art[names[i]] = im; });
  if (calm) return;
  tick((t, dt) => {
    now += dt; c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, view.w, view.h);
    c.translate(view.left, view.top); c.scale(view.scale, view.scale);
    for (const p of list) kinds[p.k](p, t, dt, now - born);
    if (list.some((p) => p.dead)) list = list.filter((p) => !p.dead);
    c.globalAlpha = 1;
    // Struggling phone? Thin the air and let the smaller plants rest.
    sum += dt; if (++frames === 90) { if (sum / 90 > 0.027 && ++slow === 2) { tier = 0.5; list = list.filter((p, i) => !['mote', 'fire', 'petal'].includes(p.k) || i % 2); document.documentElement.classList.add('lite'); } frames = 0; sum = 0; }
  });
}

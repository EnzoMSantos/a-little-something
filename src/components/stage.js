import art from '../data/art.json';
import { calm, rand } from './motion.js';

export const W = 1400, H = 1800;           // the painted page, in "paint" units
const BLEED = 1.04;                        // a little extra paint so parallax never shows an edge
const page = document.getElementById('page');
export const view = { scale: 1, left: 0, top: 0, w: 0, h: 0 };

const url = (name) => `${import.meta.env.BASE_URL}assets/${art[name].src}`;
const cache = new Map();
export function load(names) {
  return Promise.all(names.map((n) => {
    if (!cache.has(n)) {
      const im = new Image(); im.decoding = 'async'; im.src = url(n);
      cache.set(n, im.decode().catch(() => {}).then(() => im));
    }
    return cache.get(n);
  }));
}
export const release = (names) => names.forEach((n) => cache.delete(n));

export function measure() {
  view.w = page.clientWidth; view.h = page.clientHeight;
  view.scale = view.h / H * BLEED;
  view.left = (view.w - W * view.scale) / 2; view.top = (view.h - H * view.scale) / 2;
  const st = page.style, seen = view.w / view.scale;
  st.setProperty('--s', view.scale); st.setProperty('--x', `${view.left}px`); st.setProperty('--y', `${view.top}px`);
  // Short screens (Safari with its bars open) show more width: use it to keep the words large.
  st.setProperty('--f', Math.min(1.2, Math.max(1, seen / 850)).toFixed(3));
}
export const toWorld = (px, py) => { const r = page.getBoundingClientRect(); return [(px - r.left - view.left) / view.scale, (py - r.top - view.top) / view.scale]; };

export const el = (tag, cls, parent, text) => {
  const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; parent?.append(e); return e;
};

// Place one painting. (x, y) is where its foot stands; hang: true uses its top instead.
export function put(parent, name, x, y, { s = 1, sx = s, sy = s, flip, cls = '', sway = 0, hang, wrap, pivot } = {}) {
  const m = art[name], im = document.createElement('img');
  im.src = url(name); im.alt = ''; im.draggable = false; im.decoding = 'async';
  const mx = flip ? m.W - m.x - m.w : m.x;
  const left = x + (mx - m.W / 2) * sx, top = hang ? y + m.y * sy : y + (m.y - m.H) * sy;
  const [px, py] = pivot ?? [m.W / 2, hang ? 0 : m.H];
  const box = { left: `${left}px`, top: `${top}px`, width: `${m.w * sx}px`, height: `${m.h * sy}px`, transformOrigin: `${(px - mx) * sx}px ${(py - m.y) * sy}px` };
  let host = im;
  if (flip || wrap) { host = document.createElement('div'); host.append(im); im.className = 'fill'; if (flip) im.style.transform = 'scaleX(-1)'; }
  Object.assign(host.style, box); host.className = `art ${cls}`;
  if (sway && !calm) {
    host.classList.add('sway', `wind${1 + (Math.random() * 3 | 0)}`);
    host.style.setProperty('--a', `${(sway * rand(0.75, 1.2)).toFixed(2)}deg`);
    host.style.animationDuration = `${rand(6.5, 11.5).toFixed(2)}s`; host.style.animationDelay = `${rand(-12, 0).toFixed(2)}s`;
  }
  parent.append(host); return host;
}

// Painted hearts instead of the "♡" glyph (iOS may swap it for another font).
const fillText = (parent, text) => text.split('♡').forEach((t, i) => { if (i) { const h = el('img', 'heart', parent); h.src = url('heart'); h.alt = '♡'; } if (t) parent.append(t); });
export function words(parent, tag, cls, text) { // every word can fade in on its own
  const p = el(tag, `words ${cls}`, parent);
  p.append(...text.split(' ').flatMap((w, i) => { const s = el('span'); fillText(s, w); return i ? [' ', s] : [s]; }));
  return p;
}
export function write(p, ms = 85) {
  const s = [...p.querySelectorAll('span')];
  p.style.opacity = 1;
  s.forEach((w, i) => w.animate([{ opacity: 0 }, { opacity: 1 }], { duration: calm ? 300 : 650, delay: calm ? 0 : i * ms, easing: 'ease-out', fill: 'both' }));
  return calm ? 400 : s.length * ms + 650;
}
export { fillText, url };

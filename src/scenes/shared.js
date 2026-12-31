import { SOFT, calm, rand, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put } from '../components/stage.js';
import { murmur, plantToy, toy, wiggle } from '../components/toys.js';
import { content } from '../data/content.js';

export const backdrop = (w, name) => put(w, name, 700, 1800, { cls: 'bg' });

// A bed of plants: [name, x, y, scale, sway, flip]. Painted back to front.
export const bed = (w, plants, cls = '') => plants.sort((a, b) => a[2] - b[2]).map(([n, x, y, s = 1, sway = 2, flip]) => { const e = put(w, n, x, y, { s, sway, flip, cls }); plantToy(e, n, s); return e; });

// A pale moon in the daytime sky.
let greeting = 0;
export function moon(w, x, y, s = 0.8, dy = 70) {
  const m = put(w, 'moon', x, y + 85 * s, { s });
  toy(m, () => { if (!calm) m.animate({ scale: ['1', '1.09', '1'], filter: ['brightness(1)', 'brightness(1.08)', 'brightness(1)'] }, { duration: 1900, easing: 'ease-in-out' }); air.burst(x, y, 10, 80); murmur(w, content.moon[greeting++ % content.moon.length], dy < 0 ? 690 : Math.max(520, Math.min(880, x)), y + dy, 'dark small'); }, [0, 0, 1, 1]);
  return m;
}

// The cottage: touch it and its windows go to sleep, or wake up again.
export const homely = (house, glow, w) => { let on = true; toy(house, (x, y) => { on = !on; fade(glow, 700, on ? 1 : 0); wiggle(house, 0.7, 900); air.burst(x, y, 10, 90); }, [0.05, 0.25, 0.95, 0.97]); };

// Plants grow in, one after another, from the ground up.
export const bloom = (els, start = 0, gap = 70) => els.forEach((e, i) => {
  if (calm) return void e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, fill: 'backwards' });
  e.animate([{ opacity: 0, scale: '.55 .3' }, { opacity: 1, offset: 0.35 }, { opacity: 1, scale: '1' }], { duration: rand(1300, 1900), delay: start + i * gap, easing: SOFT, fill: 'backwards' });
});

export function sign(world, text, y = 150) {
  const s = el('div', 'sign', world); s.style.top = `${y}px`;
  put(s, 'ribbon', 700, 18, { s: 0.87, hang: true }); el('h2', 'chapter', s, text); s.style.opacity = 0;
  return s;
}
export const show = (e, ms = 1200, dy = 14) => to(e, [{ opacity: 0, transform: `translateY(${dy}px)` }, { opacity: 1, transform: 'none' }], ms, { easing: SOFT });
export const fade = (e, ms = 900, a = 0) => to(e, { opacity: a }, ms);
export const names = (list) => [...new Set(list.map((p) => p[0]))];

// ---- the two cats, assembled from their painted parts: identical wherever they appear ----
export const CHINOCA = ['chinoca-body', 'chinoca-head', 'chinoca-head-shut', 'chinoca-tail'], CHIMIA = ['chimia-body', 'chimia-head', 'chimia-head-shut', 'chimia-pupils', 'chimia-tail', 'chimia-back'];
export function cat(world, who, x, y, s) {
  const box = el('div', 'cat', world); Object.assign(box.style, { left: `${x - 270}px`, top: `${y - 632}px`, transform: `scale(${s})`, transformOrigin: '270px 632px' });
  const sweet = who === 'chinoca', rig = el('div', 'rig', box); rig.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  const front = el('div', '', rig); front.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  put(front, `${who}-tail`, 531, 628, { cls: `tail ${sweet ? '' : 'cross'}`, pivot: [40, 290] });
  const body = el('div', `breath ${sweet ? 'slow' : ''}`, front); body.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  put(body, `${who}-body`, 270, 665);
  const turn = el('div', '', body); turn.style.cssText = 'position:absolute;inset:0;transform-origin:270px 285px';
  const head = el('div', sweet ? 'nod' : '', turn); head.style.cssText = 'position:absolute;inset:0;transform-origin:270px 285px';
  const open = el('div', '', head); open.style.cssText = 'position:absolute;inset:0';
  put(open, `${who}-head`, 270, 380); const pupils = sweet ? null : put(open, 'chimia-pupils', 270, 380);
  const shut = put(head, `${who}-head-shut`, 270, 380); shut.style.opacity = 0;
  let back = null;
  if (!sweet) { back = el('div', '', rig); back.style.cssText = 'position:absolute;inset:0;opacity:0;transform-origin:50% 95%'; put(back, 'chimia-tail', 531, 628, { cls: 'tail cross', pivot: [40, 290] }); put(back, 'chimia-back', 270, 665); }
  if (pupils) pupils.style.transition = 'transform .7s cubic-bezier(.4,0,.2,1)';
  const eyes = (closed) => { shut.style.opacity = closed ? 1 : 0; open.style.opacity = closed ? 0 : 1; };
  return { box, rig, front, back, turn, eyes, look: (dx, dy = 0) => { if (pupils) pupils.style.transform = `translate(${dx}px,${dy}px)`; } };
}
// Paper-puppet turn: she narrows, and what comes round is her other side.
export async function spin(from, onto) {
  await to(from, [{ transform: 'none' }, { transform: calm ? 'none' : 'scaleX(.12) skewY(2deg)' }], 520, { easing: 'cubic-bezier(.5,0,.8,.5)' });
  from.style.opacity = 0; onto.style.opacity = 1;
  await to(onto, [{ transform: calm ? 'none' : 'scaleX(.12) skewY(-2deg)' }, { transform: 'none' }], 700, { easing: SOFT });
}
// Slow, contented blinks at irregular moments.
export async function blinks(ctx, c, lo, hi, closed) { while (ctx.alive) { await ctx.wait(rand(lo, hi)); if (c.busy) continue; c.eyes(true); await ctx.wait(closed); if (!c.busy) c.eyes(false); } }

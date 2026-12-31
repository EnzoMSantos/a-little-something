import { SOFT, calm, rand, to } from '../components/motion.js';
import { el, put } from '../components/stage.js';

export const backdrop = (w, name) => put(w, name, 700, 1800, { cls: 'bg' });

// A bed of plants: [name, x, y, scale, sway, flip]. Painted back to front.
export const bed = (w, plants, cls = '') => plants.sort((a, b) => a[2] - b[2]).map(([n, x, y, s = 1, sway = 2, flip]) => put(w, n, x, y, { s, sway, flip, cls }));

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
export const CHIMIA = ['chimia-body', 'chimia-head', 'chimia-head-shut', 'chimia-tail'], CHINOCA = ['chinoca-body', 'chinoca-head', 'chinoca-head-shut', 'chinoca-pupils', 'chinoca-tail', 'chinoca-back'];
export function cat(world, who, x, y, s) {
  const box = el('div', 'cat', world); Object.assign(box.style, { left: `${x - 270}px`, top: `${y - 632}px`, transform: `scale(${s})`, transformOrigin: '270px 632px' });
  const blue = who === 'chimia', rig = el('div', 'rig', box); rig.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  const front = el('div', '', rig); front.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  put(front, `${who}-tail`, 531, 628, { cls: `tail ${blue ? '' : 'cross'}`, pivot: [40, 290] });
  const body = el('div', `breath ${blue ? 'slow' : ''}`, front); body.style.cssText = 'position:absolute;inset:0;transform-origin:50% 95%';
  put(body, `${who}-body`, 270, 665);
  const turn = el('div', '', body); turn.style.cssText = 'position:absolute;inset:0;transform-origin:270px 285px';
  const head = el('div', blue ? 'nod' : '', turn); head.style.cssText = 'position:absolute;inset:0;transform-origin:270px 285px';
  const open = el('div', '', head); open.style.cssText = 'position:absolute;inset:0';
  put(open, `${who}-head`, 270, 380); const pupils = blue ? null : put(open, 'chinoca-pupils', 270, 380);
  const shut = put(head, `${who}-head-shut`, 270, 380); shut.style.opacity = 0;
  let back = null;
  if (!blue) { back = el('div', '', rig); back.style.cssText = 'position:absolute;inset:0;opacity:0;transform-origin:50% 95%'; put(back, 'chinoca-tail', 531, 628, { cls: 'tail cross', pivot: [40, 290] }); put(back, 'chinoca-back', 270, 665); }
  if (pupils) pupils.style.transition = 'transform .7s cubic-bezier(.4,0,.2,1)';
  const eyes = (closed) => { shut.style.opacity = closed ? 1 : 0; open.style.opacity = closed ? 0 : 1; };
  return { box, rig, front, back, turn, eyes, look: (dx, dy = 0) => { if (pupils) pupils.style.transform = `translate(${dx}px,${dy}px)`; } };
}
// Slow, contented blinks at irregular moments.
export async function blinks(ctx, c, lo, hi, closed) { while (ctx.alive) { await ctx.wait(rand(lo, hi)); if (c.busy) continue; c.eyes(true); await ctx.wait(closed); if (!c.busy) c.eyes(false); } }

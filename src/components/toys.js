import { calm, rand } from './motion.js';
import { air } from './particles.js';
import { el, fillText, toWorld } from './stage.js';

// Everything that answers to a touch. Plants sway constantly, so touches are matched by position
// against where each painting is right now, front to back, instead of by DOM events.
let toys = [];
export const clearToys = () => { toys = []; };
// area: [left, top, right, bottom] as fractions of the painting that react
export const toy = (node, fn, area = [0.08, 0.05, 0.92, 0.95]) => { toys.push({ node, fn, area }); return node; };
export const zone = (world, x, y, w, h, fn) => { const z = el('div', '', world); z.style.cssText = `position:absolute;left:${x}px;top:${y}px;width:${w}px;height:${h}px`; return toy(z, fn, [0, 0, 1, 1]); };

export function touch(px, py) {
  const [x, y] = toWorld(px, py);
  for (let i = toys.length - 1; i >= 0; i--) {
    const { node, fn, area: [l, t, r, b] } = toys[i], q = node.getBoundingClientRect();
    if (!node.isConnected || px < q.left + q.width * l || px > q.left + q.width * r || py < q.top + q.height * t || py > q.top + q.height * b) continue;
    if (fn(x, y) !== false) return;
  }
  air.burst(x, y, 7, 70); air.call(x, y); // thin air: a little gold, and a curious butterfly
}

// `rotate`/`translate` are separate from the wind's transform, so a nudge adds to the sway.
export const wiggle = (n, a = 6, ms = 1200) => { if (!calm) n.animate({ rotate: ['0deg', `${a}deg`, `${-a * 0.7}deg`, `${a * 0.4}deg`, `${-a * 0.15}deg`, '0deg'] }, { duration: ms, easing: 'ease-in-out' }); };
export const hop = (n, h = 26, ms = 620) => { if (!calm) n.animate({ translate: ['0 0', `0 ${-h}px`, '0 0', `0 ${-h * 0.3}px`, '0 0'], scale: ['1.05 .93', '.97 1.05', '1.05 .95', '1 1.01', '1'] }, { duration: ms, easing: 'ease-in-out' }); };

// A handwritten word that floats up and fades.
export function murmur(world, text, x, y, cls = '') {
  const p = el('span', `murmur ${cls}`, world); fillText(p, text); p.style.left = `${x}px`; p.style.top = `${y}px`; const a = rand(-9, 9), up = calm ? 0 : 1;
  p.animate([{ opacity: 0, transform: `translate(-50%,${20 * up}px) rotate(${a}deg)` }, { opacity: 1, offset: 0.2 }, { opacity: 1, offset: 0.6 }, { opacity: 0, transform: `translate(-50%,${-80 * up}px) rotate(${a}deg)` }], { duration: 2000, easing: 'ease-out', fill: 'both' }).finished.catch(() => {}).then(() => p.remove());
}

// Plants shake and let go of a few petals or leaves.
const LEAFY = /fern|grass|cypress|tree-sage|tree-warm|bush-round|branch-leaf|ivy/;
export function plantToy(node, name, s) {
  const big = /tree|bush|cypress/.test(name), low = /grass|fern|bush|mushrooms/.test(name);
  toy(node, (x, y) => {
    if (name === 'mushrooms') { hop(node, 34); air.burst(x, y - 10, 12, 100); return; }
    wiggle(node, big ? 2.2 : 8, big ? 1500 : 1200);
    air.fling(LEAFY.test(name) ? 'leafbit' : 'petal', x, y, big ? 12 : 6, big ? 130 : 85); air.burst(x, y, 4, 60);
  }, big ? [0.1, 0.03, 0.9, name.startsWith('tree') ? 0.62 : 0.95] : low ? [0.12, 0.1, 0.88, 0.9] : [0.05, 0, 0.95, /lavender|foxglove|hollyhock/.test(name) ? 0.62 : 0.42]);
}

import { content } from '../data/content.js';
import { calm, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put } from '../components/stage.js';
import { murmur, toy, wiggle, zone } from '../components/toys.js';
import { backdrop, bed, fade, names, show, sign } from './shared.js';

const mid = [['bush-roses', 215, 1430, 0.85, 0.7], ['bush-hydrangea', 1200, 1430, 0.85, 0.7], ['foxglove', 340, 1440, 0.62, 1.8], ['hollyhock', 1075, 1440, 0.62, 1.5], ['lavender-1', 420, 1440, 0.5, 2.3], ['daisy-2', 990, 1440, 0.5, 2.5]];
const front = [['fern-1', 230, 1850, 1.15, 1.5], ['rose-white', 330, 1800, 0.95, 1.8], ['tulip-rose', 440, 1860, 0.85, 2.3], ['lavender-2', 270, 1890, 1.1, 2.5], ['grass-1', 430, 1860, 1, 2], ['daisy-1', 520, 1900, 0.75, 2.7], ['fern-2', 1200, 1850, 1.15, 1.5], ['rose-pink', 1080, 1800, 0.95, 1.8], ['tulip-cream', 980, 1860, 0.85, 2.3], ['cosmos-lilac', 1130, 1900, 1.05, 2.5], ['grass-3', 940, 1860, 1, 2], ['bluebell', 880, 1890, 0.7, 2.5]];

export default {
  id: 'door', enter: 'page',
  assets: ['door-bg', 'door-inside', 'door-leaf', 'door-roses', 'lantern', 'ivy', 'pots', 'ribbon', 'branch-leaf', ...names([...mid, ...front])],
  air: { motes: [18, 500], butterflies: [{ im: 'rose', x: 900, y: 760, s: 0.5 }, { im: 'gold', x: 420, y: 1150, s: 0.42 }], bees: [{ x: 380, y: 1020, s: 0.42 }] },
  build(ctx) {
    const wall = ctx.layer(7), mids = ctx.layer(14), near = ctx.layer(28, 'fg'), type = ctx.layer(6);
    backdrop(wall, 'door-bg'); put(wall, 'ivy', 250, -30, { hang: true, s: 1.25, sway: 0.5 }); put(wall, 'ivy', 1190, -60, { hang: true, s: 1.35, sway: 0.5, flip: true }); put(wall, 'ivy', 720, -330, { hang: true, s: 1.1, sway: 0.4 });
    put(wall, 'door-inside', 700, 1352);
    ctx.leafD = put(wall, 'door-leaf', 700, 1352, { pivot: [35, 330] });
    // letters that only the moon can read
    const runes = ctx.runes = el('div', 'runes', wall); runes.append(Object.assign(document.createElementNS('http://www.w3.org/2000/svg', 'svg'), {})); runes.firstChild.setAttribute('viewBox', '0 0 120 60'); runes.firstChild.innerHTML = '<path d="M66 8a22 22 0 1 0 0 44a27 27 0 0 1 0-44Z"/><path d="M86 22l2 6 6 2-6 2-2 6-2-6-6-2 6-2ZM22 24l1.6 4.6 4.6 1.6-4.6 1.6L22 36.400l-1.600-4.600-4.600-1.600 4.600-1.600Z"/>'; content.door.runes.forEach((t) => el('span', '', runes, t));
    ctx.seep = el('div', 'halo hide', wall); ctx.seep.style.cssText = 'left:300px;top:640px;width:800px;height:900px;opacity:0';
    put(wall, 'door-roses', 697, 1372, { s: 1.12, sway: 0.25 });
    zone(wall, 535, 770, 330, 560, (x, y) => { if (!ctx.opened) { murmur(type, content.door.knock, x + 120, y - 330); wiggle(ctx.leafD, 0.8, 500); } ctx.wait(ctx.opened ? 0 : 700).then(() => ctx.poke?.()); });
    for (const [x, f] of [[345, true], [1055, false]]) { const l = put(wall, 'lantern', x, 1010, { s: 0.85, cls: f ? 'flicker' : 'flicker b', flip: f }); let on = true; toy(l, () => { on = !on; l.style.filter = on ? '' : 'brightness(.55) saturate(.5)'; wiggle(l, 5); if (on) air.burst(x, 930, 10, 80); }); }
    bed(mids, mid); put(mids, 'pots', 985, 1480, { s: 0.55 }); put(near, 'branch-leaf', 1230, -60, { hang: true, sway: 1, flip: true, s: 0.9 }); bed(near, front); ctx.sign = sign(type, content.door.title, 170);
  },
  async play(ctx) {
    show(ctx.sign, 1500); ctx.wait(1300).then(() => fade(ctx.runes, 2200, 1));
    await ctx.until(9000); ctx.opened = true; fade(ctx.runes, 700);
    to(ctx.seep, [{ opacity: 0 }, { opacity: 0.75 }], 3600);
    to(ctx.leafD, [{ transform: 'none' }, { transform: 'scaleX(.95) skewY(-1deg)', offset: 0.18 }, { transform: 'scaleX(.92) skewY(-1.5deg)', offset: 0.32 }, { transform: 'scaleX(.14) skewY(-9deg)' }], 3600, { easing: 'cubic-bezier(.45,0,.3,1)' });
    await ctx.wait(1500); air.burst(700, 1080, 20, 120); fade(ctx.sign, 1200); await ctx.wait(calm ? 800 : 1500);
    if (ctx.alive) ctx.next();
  },
};

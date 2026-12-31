import { content } from '../data/content.js';
import { air } from '../components/particles.js';
import { el, put, words, write } from '../components/stage.js';
import { hop, murmur, toy, wiggle } from '../components/toys.js';
import { backdrop, bed, cat, fade, homely, moon, names, show, sign, spin, CHIMIA } from './shared.js';

const far = [['tree-warm', 330, 800, 0.55, 0.6], ['tree-blossom', 1190, 850, 0.72, 0.7], ['cypress', 1050, 770, 0.42, 0.6], ['cypress', 760, 765, 0.34, 0.6], ['tree-sage', 120, 900, 0.8, 0.6], ['cypress', 1110, 780, 0.5, 0.6], ['bush-roses', 1060, 850, 0.32, 0.6]];
const mid = [
  ['hollyhock', 260, 1010, 0.45, 1.5], ['foxglove', 340, 1015, 0.42, 1.8], ['lavender-1', 420, 1010, 0.4, 2.2], ['daisy-2', 490, 1000, 0.36, 2.4], ['tulip-rose', 545, 1005, 0.36, 2.2], ['tulip-cream', 580, 1012, 0.33, 2.2],
  ['cosmos-lilac', 1010, 1040, 0.42, 2.4], ['bush-roses', 1130, 1100, 0.62, 0.8], ['lavender-3', 900, 1060, 0.45, 2.3], ['rose-white', 1225, 1080, 0.55, 1.6], ['tulip-peach', 960, 1068, 0.42, 2.2],
  ['bush-hydrangea', 235, 1330, 0.75, 0.8], ['foxglove', 610, 1255, 0.5, 2], ['bluebell', 560, 1290, 0.52, 2.4], ['daisy-3', 660, 1290, 0.46, 2.6], ['lavender-2', 330, 1360, 0.62, 2.4], ['tulip-wine', 420, 1350, 0.5, 2.4], ['tulip-peach', 480, 1362, 0.52, 2.4],
  ['mushrooms', 985, 1440, 0.62, 0], ['fern-2', 1190, 1440, 0.75, 1.4], ['cosmos-pink', 1080, 1420, 0.62, 2.4], ['grass-2', 930, 1290, 0.5, 2]];
const front = [
  ['rose-wine', 300, 1690, 0.85, 1.8], ['hollyhock', 180, 1740, 1, 1.5], ['fern-1', 330, 1850, 1.15, 1.5], ['daisy-1', 400, 1830, 0.95, 2.8], ['tulip-rose', 480, 1880, 0.95, 2.3], ['lavender-1', 245, 1870, 1.25, 2.6], ['cosmos-pink', 345, 1930, 1.1, 2.6], ['grass-1', 510, 1880, 1.1, 2],
  ['rose-pink', 1110, 1700, 0.9, 1.8, 1], ['foxglove', 1210, 1740, 1, 1.8], ['grass-3', 930, 1880, 1.1, 2], ['daisy-2', 990, 1870, 0.95, 2.8], ['tulip-peach', 910, 1900, 0.85, 2.3], ['lavender-3', 1170, 1860, 1.25, 2.6], ['cosmos-lilac', 1065, 1930, 1.1, 2.6], ['tulip-cream', 1250, 1890, 1.1, 2.3], ['daisy-3', 700, 1960, 0.7, 2.8], ['grass-2', 790, 1900, 0.8, 2], ['grass-2', 610, 1905, 0.8, 2, 1]];

export default {
  id: 'garden', enter: 'open', turnable: true,
  assets: ['garden-bg', 'moon', 'burrow', 'cloud-1', 'cloud-2', 'cloud-3', 'cottage', 'cottage-lights', 'fence', 'fountain', 'pots', 'branch-leaf', 'branch-blossom', 'ribbon', 'page-back', ...CHIMIA, 'heart', ...names([...far, ...mid, ...front])],
  air: { motes: [22, 500], fireflies: [11, 850, 1500], petals: [5], butterflies: [{ im: 'lilac', x: 760, y: 1120, s: 0.55 }, { im: 'gold', x: 450, y: 880, s: 0.36, at: 2 }, { im: 'rose', y: 1450, cross: 42, s: 0.72, ry: 120, at: 3 }, { im: 'blue', y: 620, cross: -30, s: 0.4, ry: 70, at: 6 }], bees: [{ x: 420, y: 960 }, { x: 1090, y: 1040, s: 0.38 }, { x: 960, y: 1560, s: 0.6 }] },
  build(ctx) {
    const sky = ctx.layer(5), land = ctx.layer(9), mids = ctx.layer(17), near = ctx.layer(34, 'fg'), type = ctx.layer(6);
    backdrop(sky, 'garden-bg'); moon(sky, 545, 425, 0.72); put(sky, 'cloud-1', 330, 460, { cls: 'cloud' }); put(sky, 'cloud-2', 930, 560, { cls: 'cloud b', s: 0.8 }); put(sky, 'cloud-3', 560, 390, { cls: 'cloud c' });
    bed(land, far, 'rest'); const hole = put(land, 'burrow', 590, 838, { s: 0.52 }); toy(hole, () => { air.burst(588, 790, 9, 60); murmur(land, content.garden.burrow, 620, 650, 'small dark'); });
    const house = put(land, 'cottage', 946, 796, { s: 0.42 }), glow = el('div', '', land); put(glow, 'cottage-lights', 946, 796, { s: 0.42, cls: 'flicker' }); homely(house, glow);
    put(mids, 'fence', 330, 960, { s: 0.85 }); put(mids, 'fence', 1130, 985, { s: 0.85 }); put(mids, 'fence', 1560, 990, { s: 0.85 }); put(mids, 'fence', -100, 965, { s: 0.85 });
    const c = ctx.chimia = cat(mids, 'chimia', 1022, 862, 0.25); c.look(-14, 5);
    const sun = el('div', 'halo sunshift', mids); sun.style.cssText = 'left:420px;top:880px;width:760px;height:420px;opacity:.5';
    const water = put(mids, 'fountain', 400, 1235, { s: 0.72 }); toy(water, (x, y) => { hop(water, 8); air.splash(400, 1085); air.splash(x, y); }); ctx.plants = bed(mids, mid, 'rest'); const pots = put(mids, 'pots', 1090, 1270, { s: 0.6 }); toy(pots, (x, y) => { hop(pots, 22); air.fling('petal', x, y - 30, 7, 90); });
    toy(c.box, async () => { murmur(mids, content.cats.grumpy[Math.random() * 4 | 0], 1000, 640, 'small dark'); if (c.busy) return; c.busy = true; await spin(c.front, c.back); await ctx.wait(4500); await spin(c.back, c.front); c.busy = false; }, [0.15, 0.05, 0.85, 1]);
    ctx.branches = [put(near, 'branch-leaf', 240, -50, { hang: true, sway: 1, s: 0.95 }), put(near, 'branch-blossom', 1210, -60, { hang: true, sway: 1, flip: true, s: 0.95 })];
    ctx.branches.forEach((b, i) => toy(b, (x, y) => { wiggle(b, 3, 1500); air.fling(i ? 'petal' : 'leafbit', x, y, 12, 90); }));
    ctx.flowers = bed(near, front); ctx.hint = words(type, 'p', 'hand mid hint', content.garden.hint); ctx.sign = sign(type, content.garden.title);
  },
  async play(ctx) {
    ctx.chimia.look(8, 2); await show(ctx.sign, 1500);
    await ctx.wait(3500); ctx.chimia.look(-12, 4); await ctx.wait(3000); fade(ctx.sign, 1800); ctx.chimia.look(0, 0);
    ctx.chimia.eyes(true); await ctx.wait(260); ctx.chimia.eyes(false);
    await ctx.wait(900); write(ctx.hint, 110); await ctx.wait(7500); fade(ctx.hint, 1500);
  },
};

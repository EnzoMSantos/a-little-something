import { content } from '../data/content.js';
import { to } from '../components/motion.js';
import { el, fillText, put, words, write } from '../components/stage.js';
import { air } from '../components/particles.js';
import { toy, wiggle } from '../components/toys.js';
import { backdrop, bed, bloom, fade, homely, moon, names, show } from './shared.js';

const T = content.opening;
const far = [['tree-blossom', 285, 1235, 0.78, 0.7], ['tree-sage', 1165, 1200, 0.78, 0.7, 1], ['cypress', 1035, 1165, 0.62, 0.6], ['cypress', 500, 1160, 0.5, 0.6], ['tree-warm', 70, 1290, 0.95, 0.6], ['tree-blossom', 1370, 1330, 0.95, 0.6]];
const mid = [['bush-roses', 390, 1290, 0.6, 0.8], ['bush-round', 1085, 1275, 0.62, 0.8], ['bush-hydrangea', 1210, 1385, 0.72, 0.8], ['bush-round', 190, 1385, 0.75, 0.8, 1], ['foxglove', 440, 1350, 0.42, 2], ['hollyhock', 985, 1262, 0.36, 1.6], ['lavender-1', 530, 1310, 0.42, 2.4], ['lavender-2', 940, 1330, 0.45, 2.4]];
const front = [
  ['foxglove', 235, 1700, 0.95, 2], ['hollyhock', 1190, 1690, 0.95, 1.6], ['rose-pink', 325, 1735, 0.85, 1.8], ['rose-white', 1095, 1735, 0.85, 1.8, 1], ['fern-1', 160, 1830, 1.1, 1.6], ['fern-2', 1270, 1830, 1.1, 1.6],
  ['lavender-2', 420, 1815, 0.82, 2.6], ['daisy-2', 325, 1860, 0.95, 2.8], ['tulip-rose', 500, 1850, 0.72, 2.4], ['cosmos-pink', 235, 1880, 1.05, 2.6], ['tulip-peach', 590, 1870, 0.62, 2.4], ['daisy-1', 670, 1880, 0.6, 2.8], ['grass-1', 530, 1840, 0.9, 2], ['grass-2', 700, 1845, 0.8, 2], ['grass-3', 880, 1840, 0.9, 2],
  ['bluebell', 760, 1862, 0.65, 2.6], ['tulip-cream', 845, 1870, 0.65, 2.4], ['daisy-3', 925, 1855, 0.75, 2.8], ['lavender-3', 1000, 1815, 0.82, 2.6], ['cosmos-lilac', 1165, 1880, 1.05, 2.6], ['tulip-wine', 1075, 1860, 0.85, 2.4], ['grass-1', 320, 1845, 1, 2, 1], ['grass-3', 1120, 1845, 1, 2]];

export default {
  id: 'opening', enter: 'dissolve',
  assets: ['opening-bg', 'moon', 'cloud-1', 'cloud-2', 'cloud-3', 'cottage', 'cottage-lights', 'branch-blossom', 'branch-leaf', 'wisteria', 'tag', 'heart', 'music-on', 'music-off', 'leafcorner', ...names([...far, ...mid, ...front])],
  air: { motes: [22], petals: [5], butterflies: [{ im: 'rose', x: 480, y: 1010, s: 0.5, at: 2.5 }, { im: 'lilac', x: 930, y: 840, s: 0.42, at: 4 }, { im: 'gold', y: 1240, cross: 34, s: 0.55, ry: 90, at: 5 }] },
  build(ctx) {
    const sky = ctx.layer(5), land = ctx.layer(10), home = ctx.layer(14), near = ctx.layer(30, 'fg'), type = ctx.layer(7);
    backdrop(sky, 'opening-bg'); moon(sky, 1022, 405, 0.76, -185);
    ctx.clouds = [put(sky, 'cloud-1', 420, 330, { cls: 'cloud' }), put(sky, 'cloud-2', 950, 520, { cls: 'cloud b' }), put(sky, 'cloud-3', 200, 640, { cls: 'cloud c' })];
    ctx.trees = bed(land, far, 'rest');
    ctx.house = [put(home, 'cottage', 790, 1206, { s: 0.8 })];
    const glow = el('div', 'hide', home); put(glow, 'cottage-lights', 790, 1206, { s: 0.8, cls: 'flicker' }); ctx.glow = glow; homely(ctx.house[0], glow);
    ctx.mid = bed(home, mid, 'rest');
    ctx.branches = [put(near, 'wisteria', 270, -60, { hang: true, sway: 0.9, s: 0.92 }), put(near, 'branch-blossom', 1190, -40, { hang: true, sway: 1, flip: true, s: 0.95 })];
    ctx.branches.forEach((b) => toy(b, (x, y) => { wiggle(b, 3, 1500); air.fling('petal', x, y, 12, 90); }));
    ctx.flowers = bed(near, front);
    ctx.title = words(type, 'h1', 'title mid', T.title.join(' ')); ctx.title.setAttribute('aria-label', T.title.join(' '));
    // keep the two written lines together
    const s = [...ctx.title.querySelectorAll('span')], cut = T.title[0].split(' ').length; ctx.title.replaceChildren(); [s.slice(0, cut), s.slice(cut)].forEach((row) => { const line = el('div', '', ctx.title); row.forEach((w, i) => { w.style.display = 'inline-block'; if (i) line.append(' '); line.append(w); }); });
    ctx.sub = words(type, 'p', 'subtitle mid', T.subtitle);
    const tag = ctx.tag = el('button', 'tap hide', type); tag.id = 'gift'; tag.type = 'button'; tag.setAttribute('aria-label', T.button.replace('♡', ''));
    const swing = el('div', 'beckon', tag); swing.style.cssText = 'position:absolute;inset:0;transform-origin:12% 50%'; const im = put(swing, 'tag', 350, 230); im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; const t = el('span', 'hand', swing); fillText(t, T.button);
    tag.addEventListener('click', ctx.next, { once: false });
    const hint = ctx.hint = el('span', 'musichint', ctx.root, T.music); hint.style.opacity = 0;
  },
  async play(ctx) {
    ctx.trees.concat(ctx.mid, ctx.house).forEach((e, i) => e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 1500, delay: 100 + i * 60, fill: 'backwards', easing: 'ease-out' }));
    bloom(ctx.flowers, 500, 65);
    await ctx.wait(1100); write(ctx.title, 170);
    await ctx.wait(1300); to(ctx.glow, [{ opacity: 0 }, { opacity: 1 }], 2600);
    write(ctx.sub, 70);
    await ctx.wait(1000); show(ctx.tag, 1300, 26); fade(ctx.hint, 1500, 1);
    await ctx.wait(9000); fade(ctx.hint, 1500);
  },
};

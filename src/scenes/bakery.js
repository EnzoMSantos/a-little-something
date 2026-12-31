import { content } from '../data/content.js';
import { SOFT, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put, words, write } from '../components/stage.js';
import { hop, murmur, toy, wiggle as nudge, zone } from '../components/toys.js';
import { backdrop, fade, show } from './shared.js';

const T = content.bakery;
export default {
  id: 'bakery', enter: 'walk', toward: [50, 61], turnable: true,
  assets: ['bakery-bg', 'curtain', 'lamp', 'cupboard-door', 'cup', 'lembas', 'gift-back', 'gift-front', 'gift-band', 'gift-lid', 'bow-left', 'bow-right', 'gift-cake', 'card', 'heart'],
  air: { motes: [26, 150, 1250], steam: [395, 1118] },
  build(ctx) {
    const room = ctx.layer(7), stuff = ctx.layer(13), type = ctx.layer(13);
    backdrop(room, 'bakery-bg');
    const sun = el('div', 'halo sunshift', room); sun.style.cssText = 'left:240px;top:240px;width:600px;height:700px;opacity:.4';
    for (const [x, flip] of [[385, false], [690, true]]) { const c = put(room, 'curtain', x, 214, { hang: true, s: 0.92, sway: 0.7, flip }); toy(c, (x, y) => { nudge(c, 4, 1700); air.burst(x, y, 8, 80); }); }
    // sweets on the shelves answer with little hearts
    for (const [x, y, w, h] of [[800, 270, 470, 170], [800, 540, 470, 120], [60, 250, 212, 520], [30, 790, 330, 170], [450, 880, 280, 90]]) zone(room, x, y, w, h, (a, b) => { air.fling('heart', a, b, 4, 70); air.burst(a, b, 8, 80); });
    // little wall cupboard: 192 x 196 opening at (860, 746)
    ctx.cup = put(room, 'cupboard-door', 958, 955, { sx: 1.16, sy: 0.92, pivot: [10, 120] }); ctx.ajar = false; ctx.swing = () => { ctx.ajar = !ctx.ajar; const o = { transform: 'scaleX(.2) skewY(-7deg)' }, s = { transform: 'none' }; to(ctx.cup, ctx.ajar ? [s, o] : [o, s], 1500); };
    zone(room, 860, 746, 192, 196, (x, y) => { ctx.swing(); if (ctx.ajar) air.fling('heart', x, y, 4, 80); });
    for (const [x, y, s, c] of [[540, 60, 0.8, ''], [905, 60, 0.62, 'b']]) { const l = put(stuff, 'lamp', x, y, { hang: true, s, sway: 0.7 }); let on = true; toy(l, () => { on = !on; h.style.visibility = on ? '' : 'hidden'; l.style.filter = on ? '' : 'brightness(.8)'; nudge(l, 5, 1800); }, [0, 0.35, 1, 1]); const h = el('div', `halo flicker ${c}`, stuff); h.style.cssText = `left:${x - 230 * s}px;top:${y + 60 * s}px;width:${460 * s}px;height:${420 * s}px`; }
    let crumbs = 0; const tea = put(stuff, 'cup', 400, 1216, { s: 0.92 }); toy(tea, () => { hop(tea, 16); air.fling('heart', 395, 1080, 3, 60); }); ctx.parcel = put(stuff, 'lembas', 1000, 1212, { s: 0.98 }); toy(ctx.parcel, (x, y) => { hop(ctx.parcel, 26); air.fling('leafbit', x, y - 40, 7, 110); murmur(stuff, T.bread[crumbs++ % 2], 915, 1050, 'small dark'); });
    ctx.halo = el('div', 'halo', stuff); ctx.halo.style.cssText = 'left:300px;top:540px;width:800px;height:800px;opacity:0';
    const g = ctx.gift = el('div', '', stuff); g.style.cssText = 'position:absolute;left:0;top:0;width:1400px;height:1800px;transform-origin:700px 1205px';
    put(g, 'gift-back', 700, 1020); const peek = el('div', '', g); peek.style.cssText = 'position:absolute;left:380px;top:300px;width:640px;height:880px;overflow:hidden'; ctx.cake = put(peek, 'gift-cake', 320, 880, { s: 0.86 }); ctx.cake.style.opacity = 0;
    put(g, 'gift-front', 700, 1228); ctx.band = put(g, 'gift-band', 700, 1228, { pivot: [30, 238] });
    ctx.lid = el('div', '', g); ctx.lid.style.cssText = 'position:absolute;left:0;top:0;width:1400px;height:1800px;transform-origin:890px 1020px'; put(ctx.lid, 'gift-lid', 700, 1038);
    ctx.bow = [put(g, 'bow-left', 700, 1026, { pivot: [130, 104] }), put(g, 'bow-right', 700, 1026, { pivot: [130, 104] })];
    let bites = 0; zone(stuff, 515, 1000, 370, 215, () => { if (ctx.served) { hop(g, 16); air.burst(700, 1000, 14, 130); } else { nudge(g, 1.6, 700); air.burst(700, 960, 8, 90); ctx.poke?.(); } });
    zone(stuff, 560, 690, 280, 330, (x, y) => { if (!ctx.served) return false; to(ctx.cake, [{ transform: 'translateY(-150px)' }, { transform: 'translateY(-146px) scale(1.05,.95)' }, { transform: 'translateY(-156px) scale(.98,1.03)' }, { transform: 'translateY(-150px)' }], 620); air.fling('heart', x, y, 7, 130); murmur(stuff, T.cake[bites++ % T.cake.length], x + 40, y - 165, 'dark'); });
    const card = ctx.card = el('div', 'card', type); const im = put(card, 'card', 0, 0); im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%';
    ctx.one = words(card, 'p', 'say', T.first); ctx.two = words(card, 'p', 'aside', T.second);
  },
  async play(ctx) {
    const wiggle = (e, a, ms) => to(e, [{ transform: 'none' }, { transform: `rotate(${-a}deg) translateY(-3px)` }, { transform: `rotate(${a}deg)` }, { transform: `rotate(${-a * 0.7}deg) translateY(-2px)` }, { transform: `rotate(${a * 0.4}deg)` }, { transform: 'none' }], ms);
    (async () => { await ctx.wait(1500); if (!ctx.ajar) ctx.swing(); while (ctx.alive) { await ctx.wait(5200); wiggle(ctx.parcel, 2.4, 1300); } })();
    await Promise.race([ctx.until(6200), (async () => { await ctx.wait(1900); await wiggle(ctx.gift, 1.6, 1100); await ctx.wait(1000); await wiggle(ctx.gift, 2.4, 1200); await new Promise(() => {}); })()]); ctx.gift.getAnimations().forEach((a) => a.cancel()); await ctx.wait(300);
    // the ribbon lets go
    to(ctx.bow[0], [{ transform: 'none', opacity: 1 }, { transform: 'rotate(-26deg) scale(.86,.8)', opacity: 1, offset: 0.45 }, { transform: 'translate(-150px,170px) rotate(-74deg) scale(.7,.55)', opacity: 0 }], 2100);
    to(ctx.bow[1], [{ transform: 'none', opacity: 1 }, { transform: 'rotate(24deg) scale(.86,.8)', opacity: 1, offset: 0.45 }, { transform: 'translate(150px,176px) rotate(70deg) scale(.7,.55)', opacity: 0 }], 2100, { delay: 130 });
    to(ctx.band, [{ transform: 'none', opacity: 1 }, { transform: 'scaleY(.04)', opacity: 0 }], 1500, { delay: 800 });
    await ctx.wait(1750);
    // the lid tips open, light first, then the cake
    to(ctx.lid, [{ transform: 'none', opacity: 1 }, { transform: 'rotate(7deg) translateY(-10px)', opacity: 1, offset: 0.3 }, { transform: 'translate(150px,-150px) rotate(38deg)', opacity: 1, offset: 0.7 }, { transform: 'translate(235px,-90px) rotate(62deg)', opacity: 0 }], 2600, { easing: 'cubic-bezier(.4,0,.4,1)' });
    to(ctx.halo, [{ opacity: 0, transform: 'scale(.4)' }, { opacity: 1, transform: 'scale(1)' }], 2600, { delay: 350 });
    await ctx.wait(900); air.burst(700, 980, 30, 190); ctx.cake.style.opacity = 1;
    await to(ctx.cake, [{ transform: 'translateY(330px) scale(.9)' }, { transform: 'translateY(-160px) scale(1)', offset: 0.78 }, { transform: 'translateY(-150px)' }], 2600, { easing: SOFT });
    ctx.served = true; air.burst(700, 820, 22, 170); air.fling('heart', 700, 800, 6, 150); air.add({ butterflies: [{ im: 'rose', x: 700, y: 640, s: 0.42, rx: 220, ry: 70, at: 1.5 }] });
    show(ctx.card, 900, 20); await ctx.wait(500); await ctx.wait(write(ctx.one, 110) + 900); await ctx.wait(write(ctx.two, 80));
    fade(ctx.halo, 4000, 0.7);
  },
};

import { content } from '../data/content.js';
import { SOFT, calm, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put, url, words, write } from '../components/stage.js';
import { backdrop, blinks, cat, fade, CHIMIA, CHINOCA } from './shared.js';

const T = content.letter;
export default {
  id: 'letter', enter: 'page',
  assets: ['letter-bg', 'curtain', 'env-back', 'env-front', 'env-flap', 'env-flap-in', 'seal', 'paper', 'desk-vase', 'desk-ribbon', 'cup', 'macarons', 'heart', 'rose-pink', 'lavender-1', 'daisy-2', 'cosmos-pink', 'tulip-rose', ...CHIMIA, ...CHINOCA],
  air: { motes: [20, 200], steam: [1002, 1540], butterflies: [{ im: 'lilac', y: 470, cross: 105, once: true, s: 0.42, ry: 60, at: 0.3 }] },
  build(ctx) {
    const room = ctx.layer(6), desk = ctx.layer(11), near = ctx.layer(20, 'fg');
    backdrop(room, 'letter-bg'); const sun = el('div', 'halo sunshift', room); sun.style.cssText = 'left:300px;top:100px;width:800px;height:900px;opacity:.4';
    // flowers outside, nodding at the window
    const out = el('div', '', room); out.style.cssText = 'position:absolute;left:334px;top:136px;width:732px;height:814px;overflow:hidden';
    [['daisy-2', 60, 0.7], ['tulip-rose', 150, 0.62], ['lavender-1', 250, 0.7], ['cosmos-pink', 500, 0.72], ['daisy-2', 600, 0.62], ['rose-pink', 690, 0.8]].forEach(([n, x, s]) => put(out, n, x, 900, { s, sway: 2.4 }));
    put(room, 'curtain', 330, 84, { hang: true, sx: 1.25, sy: 1.55, sway: 0.6 }); put(room, 'curtain', 1070, 84, { hang: true, sx: 1.25, sy: 1.55, sway: 0.6, flip: true });
    put(desk, 'macarons', 985, 1215, { s: 0.95 }); put(desk, 'desk-ribbon', 430, 1230, { s: 0.85 });
    ctx.env = el('div', '', desk); ctx.env.style.cssText = 'position:absolute;left:0;top:0;width:1400px;height:1800px;transform-origin:700px 1620px';
    put(ctx.env, 'env-back', 700, 1640); ctx.flapIn = put(ctx.env, 'env-flap-in', 700, 1262, { pivot: [320, 270] }); ctx.flapIn.style.opacity = 0;
    // the cats peek from behind the paper at the very end
    const small = (parseFloat(document.getElementById('page').style.getPropertyValue('--f')) || 1) ** -1.6; // short screens leave less sky above the letter
    ctx.chimia = cat(desk, 'chimia', 520, 1010, 0.74 * small); ctx.chinoca = cat(desk, 'chinoca', 880, 1010, 0.7 * small); ctx.chimia.top = 1010 - 632 * 0.74 * small; ctx.chinoca.top = 1010 - 632 * 0.7 * small; ctx.small = small; for (const c of [ctx.chimia, ctx.chinoca]) c.box.style.visibility = 'hidden';
    const s = ctx.sheet = el('article', 'sheet', desk); s.lang = 'pt-BR';
    ctx.folds = [0, 1, 2].map((i) => { const f = el('div', 'fold', s); f.style.top = `${i * 33.25}%`; f.style.transformOrigin = i === 0 ? '50% 100%' : '50% 0'; const im = el('img', '', f); im.src = url('paper'); im.alt = ''; im.style.top = `${-i * 99.4}%`; return f; });
    const body = el('div', 'body', s); ctx.lines = T.paragraphs.map((p) => words(body, 'p', 'ink', p));
    ctx.pocket = put(ctx.env, 'env-front', 700, 1640); ctx.flap = put(ctx.env, 'env-flap', 700, 1512, { pivot: [320, 20] }); ctx.seal = put(ctx.env, 'seal', 700, 1535, { pivot: [65, 65] });
    put(desk, 'desk-vase', 385, 1665, { s: 0.66, sway: 0.35 }); put(desk, 'cup', 1010, 1650, { s: 0.82 });
    ctx.foot = words(near, 'p', 'foot mid', T.footer); ctx.foot.style.top = '1684px';
  },
  async play(ctx) {
    await ctx.wait(2600);
    to(ctx.env, [{ transform: 'none' }, { transform: 'rotate(-1.2deg) translateY(-6px)' }, { transform: 'rotate(1deg)' }, { transform: 'none' }], 1200); await ctx.wait(1100);
    to(ctx.seal, [{ transform: 'none', opacity: 1 }, { transform: 'scale(1.16) rotate(-9deg)', opacity: 1, offset: 0.4 }, { transform: 'translateY(70px) rotate(24deg) scale(.9)', opacity: 0 }], 1100); await ctx.wait(700);
    await to(ctx.flap, [{ transform: 'none' }, { transform: 'scaleY(.02)' }], 850, { easing: 'cubic-bezier(.5,0,.9,.6)' }); ctx.flap.style.opacity = 0; ctx.flapIn.style.opacity = 1;
    await to(ctx.flapIn, [{ transform: 'scaleY(.02)' }, { transform: 'none' }], 850, { easing: SOFT }); air.burst(700, 1250, 18, 140);
    // the folded sheet rises, then opens in three
    const [top, , low] = ctx.folds; for (const f of [top, low]) f.style.transform = 'scaleY(0)';
    await to(ctx.sheet, [{ opacity: 0, transform: 'translateY(560px) scale(.72)' }, { opacity: 1, transform: 'translateY(360px) scale(.76)', offset: 0.3 }, { opacity: 1, transform: 'none' }], 2100, { easing: 'cubic-bezier(.3,.1,.2,1)' });
    to(ctx.env, [{ transform: 'none', opacity: 1 }, { transform: 'translateY(26px) scale(.56)', opacity: 1 }], 1500);
    to(low, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 1100, { easing: SOFT }); await ctx.wait(420); await to(top, [{ transform: 'scaleY(0)' }, { transform: 'scaleY(1)' }], 1100, { easing: SOFT });
    ctx.folds.forEach((f) => { f.getAnimations().forEach((a) => a.cancel()); f.style.transform = ''; });
    for (const l of ctx.lines) await ctx.wait(write(l, 95) * 0.8 + 250);
    // golden dust, one more butterfly, and two familiar faces
    air.add({ motes: [16, 200], petals: [5], butterflies: [{ im: 'gold', y: 1525, cross: 62, s: 0.62, ry: 48, at: 0.8 }] }); air.burst(700, 1500, 24, 200);
    await ctx.wait(900); ctx.foot.dataset.on = 1; await ctx.wait(write(ctx.foot, 110));
    // measure where the paper starts so the heads always rise just above it
    const f = parseFloat(getComputedStyle(ctx.root).getPropertyValue('--f')) || 1, edge = 262 - (f - 1) * 600;
    const peek = (c, lift, ms) => { const up = Math.min(lift * ctx.small, edge - 4); c.box.style.visibility = ''; return to(c.box, [{ translate: `0 ${edge - c.top}px` }, { translate: `0 ${edge - c.top - up}px` }], calm ? 1 : ms, { easing: SOFT }); };
    await ctx.wait(1200); blinks(ctx, ctx.chimia, 2200, 5000, 420); peek(ctx.chimia, 226, 1900);
    await ctx.wait(2600); peek(ctx.chinoca, 186, 2600); blinks(ctx, ctx.chinoca, 4200, 8000, 170);
    while (ctx.alive) { await ctx.wait(4200); ctx.chinoca.look(-13, 6); await ctx.wait(2200); ctx.chinoca.look(0, 0); }
  },
};

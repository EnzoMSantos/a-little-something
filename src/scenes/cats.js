import { content } from '../data/content.js';
import { SOFT, calm, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put, words, write } from '../components/stage.js';
import { backdrop, bed, blinks, cat, fade, names, show, sign, CHIMIA, CHINOCA } from './shared.js';

const T = content.cats;
const back = [['tree-sage', 190, 1130, 0.95, 0.6], ['tree-blossom', 1270, 1110, 0.95, 0.6], ['hollyhock', 330, 1140, 0.5, 1.5], ['foxglove', 700, 1110, 0.42, 1.8], ['rose-pink', 640, 1120, 0.5, 1.6], ['lavender-1', 760, 1125, 0.42, 2.2], ['foxglove', 1110, 1150, 0.55, 1.8, 1], ['cosmos-lilac', 1050, 1130, 0.45, 2.2], ['bush-hydrangea', 210, 1230, 0.7, 0.7]];
const mid = [['fern-2', 1130, 1300, 0.65, 1.3], ['daisy-2', 1080, 1330, 0.5, 2.5], ['mushrooms', 745, 1290, 0.55, 0], ['tulip-peach', 265, 1420, 0.65, 2.3], ['lavender-2', 215, 1450, 0.75, 2.4], ['grass-1', 1010, 1300, 0.5, 2], ['grass-2', 700, 1300, 0.42, 2]];
const front = [['fern-1', 215, 1850, 1.15, 1.5], ['daisy-1', 330, 1860, 0.8, 2.8], ['tulip-rose', 420, 1880, 0.72, 2.3], ['grass-1', 480, 1850, 0.95, 2], ['bluebell', 560, 1875, 0.65, 2.5], ['daisy-3', 660, 1880, 0.62, 2.7], ['grass-3', 740, 1850, 0.9, 2], ['tulip-cream', 850, 1875, 0.75, 2.3], ['lavender-3', 950, 1850, 0.85, 2.5], ['cosmos-pink', 1070, 1870, 0.98, 2.5], ['rose-white', 1190, 1840, 1.1, 1.8], ['grass-2', 1010, 1855, 0.9, 2]];

export default {
  id: 'cats', enter: 'page', turnable: true,
  assets: ['nook-bg', 'cloud-1', 'cloud-2', 'cushion', 'stump', 'chimia-sleep', 'ribbon', 'card', 'heart', 'branch-leaf', 'wisteria', ...CHIMIA, ...CHINOCA, ...names([...back, ...mid, ...front])],
  air: { motes: [16, 500], fireflies: [7, 900, 1500], petals: [4], butterflies: [{ im: 'gold', x: 800, y: 800, s: 0.5 }, { im: 'rose', y: 1050, cross: 32, s: 0.5, at: 7 }], bees: [{ x: 1060, y: 960, s: 0.4 }] },
  build(ctx) {
    const sky = ctx.layer(5), land = ctx.layer(10), stage = ctx.layer(16), near = ctx.layer(30, 'fg'), type = ctx.layer(6);
    backdrop(sky, 'nook-bg'); put(sky, 'cloud-1', 360, 560, { cls: 'cloud' }); put(sky, 'cloud-2', 900, 690, { cls: 'cloud b' });
    bed(land, back, 'rest'); bed(stage, mid);
    put(stage, 'stump', 925, 1330, { s: 0.88 }); put(stage, 'cushion', 545, 1545, { s: 1 });
    ctx.sleep = put(stage, 'chimia-sleep', 545, 1470, { s: 0.92, cls: 'breath slow' });
    const a = ctx.chimia = cat(stage, 'chimia', 540, 1452, 0.92), b = ctx.chinoca = cat(stage, 'chinoca', 920, 1166, 0.66);
    a.box.style.opacity = 0;
    for (const [txt, x, y] of [['Chimia', 545, 1568], ['Chinoca', 965, 1255]]) { const n = el('span', 'nametag', stage, txt); n.style.left = `${x}px`; n.style.top = `${y - 28}px`; }
    ctx.purrs = [[318, 930, -14], [310, 1130, 8], [700, 1215, 12]].map(([x, y, r]) => { const p = el('span', 'purr', stage, 'purr…'); Object.assign(p.style, { left: `${x}px`, top: `${y}px`, rotate: `${r}deg` }); return p; });
    put(near, 'wisteria', 250, -90, { hang: true, sway: 0.9, s: 0.9 }); put(near, 'branch-leaf', 1210, -50, { hang: true, sway: 1, flip: true, s: 0.95 });
    bed(near, front);
    ctx.sign = sign(type, T.title);
    const note = (text) => { const n = el('div', 'note', type); const im = put(n, 'card', 0, 0); im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; n.p = words(n, 'p', 'say', text); n.setAttribute('role', 'status'); return n; };
    const notes = { chimia: note(T.chimia), chinoca: note(T.chinoca) }; let open = null;
    const say = (who) => { fade(ctx.sign, 500); if (open === notes[who]) return; if (open) fade(open, 400); open = notes[who]; show(open, 800); write(open.p, 75); };

    ctx.seen = {};
    a.pet = async () => {
      ctx.seen.chimia = 1; say('chimia'); if (a.busy || !a.awake) return; a.busy = true; a.eyes(true); air.burst(500, 960, 9, 90);
      to(a.rig, [{ transform: 'none' }, { transform: 'scale(1.07) translateY(4px)' }, { transform: 'scale(1.07) translateY(4px)' }, { transform: 'none' }], 4200);
      ctx.purrs.forEach((p, i) => to(p, [{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, offset: 0.3 }, { opacity: 1, offset: 0.6 }, { opacity: 0, transform: 'translateY(-34px)' }], 2600, { delay: 300 + i * 480 }));
      await to(a.turn, [{ transform: 'none' }, { transform: 'rotate(-10deg) translate(-12px,8px)' }, { transform: 'rotate(7deg) translate(12px,6px)' }, { transform: 'rotate(-9deg) translate(-10px,9px)' }, { transform: 'rotate(5deg) translate(6px,4px)' }, { transform: 'none' }], 4200);
      if (!ctx.alive) return; a.eyes(false); a.busy = false;
    };
    // Paper-puppet turn: she narrows, and what comes round is her back.
    const spin = async (from, onto) => { await to(from, [{ transform: 'none' }, { transform: calm ? 'none' : 'scaleX(.12) skewY(2deg)' }], 620, { easing: 'cubic-bezier(.5,0,.8,.5)' }); from.style.opacity = 0; onto.style.opacity = 1; await to(onto, [{ transform: calm ? 'none' : 'scaleX(.12) skewY(-2deg)' }, { transform: 'none' }], 760, { easing: SOFT }); };
    b.snub = async () => {
      ctx.seen.chinoca = 1; say('chinoca'); if (b.busy) return; b.busy = true;
      b.look(0, 0); await ctx.wait(500); b.look(12, -3);
      await to(b.turn, [{ transform: 'none' }, { transform: 'rotate(6deg) translate(12px,2px)' }], 700); b.eyes(true); await ctx.wait(650);
      await spin(b.front, b.back); await ctx.wait(6500);
      b.turn.getAnimations().forEach((x) => x.cancel()); b.eyes(false); b.look(-12, 3); await spin(b.back, b.front); await ctx.wait(900); b.look(0, 0); b.busy = false;
    };
    for (const [c, label, fn] of [[a, 'Pet Chimia', a.pet], [b, 'Try to pet Chinoca', b.snub]]) { const t = el('button', 'tap', c.box); t.type = 'button'; t.setAttribute('aria-label', label); t.addEventListener('click', () => { ctx.touch(); fn(); }); }
  },
  async play(ctx) {
    const { chimia: a, chinoca: b } = ctx;
    blinks(ctx, a, 2600, 5600, 420); blinks(ctx, b, 4200, 8000, 170);
    (async () => { while (ctx.alive) { await ctx.wait(4200); if (!b.busy) b.look(-13, 6); await ctx.wait(2300); if (!b.busy) b.look(0, 0); } })(); // disapproving glances at Chimia
    show(ctx.sign, 1400); await ctx.wait(2600);
    // Chimia wakes up, stretches and sits
    a.busy = true; a.eyes(true);
    to(ctx.sleep, [{ transform: 'none' }, { transform: 'scale(1.07,.93)', offset: 0.4 }, { transform: 'scale(1.01,1.03)' }], 1500);
    await ctx.wait(1150); fade(a.box, 380, 1).then(() => fade(ctx.sleep, 300));
    await to(a.rig, [{ transform: 'scale(1.1,.76)' }, { transform: 'scale(.97,1.05)', offset: 0.55 }, { transform: 'none' }], 1500, { easing: SOFT });
    ctx.sleep.style.visibility = 'hidden'; await ctx.wait(350); a.eyes(false); a.busy = false; a.awake = true;
    // If she only wants to watch, the story tells itself.
    await ctx.wait(4200); if (!ctx.seen.chimia) a.pet();
    await ctx.wait(7000); if (!ctx.seen.chinoca) b.snub(); await ctx.wait(3000);
  },
};

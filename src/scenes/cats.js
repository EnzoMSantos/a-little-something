import { content } from '../data/content.js';
import { SOFT, calm, rand, to } from '../components/motion.js';
import { air } from '../components/particles.js';
import { el, put, words, write } from '../components/stage.js';
import { hop, murmur, toy, wiggle } from '../components/toys.js';
import { backdrop, bed, blinks, cat, fade, names, show, sign, spin, CHIMIA, CHINOCA } from './shared.js';

const T = content.cats;
const back = [['tree-sage', 190, 1130, 0.95, 0.6], ['tree-blossom', 1270, 1110, 0.95, 0.6], ['hollyhock', 330, 1140, 0.5, 1.5], ['foxglove', 700, 1110, 0.42, 1.8], ['rose-pink', 640, 1120, 0.5, 1.6], ['lavender-1', 760, 1125, 0.42, 2.2], ['foxglove', 1110, 1150, 0.55, 1.8, 1], ['cosmos-lilac', 1050, 1130, 0.45, 2.2], ['bush-hydrangea', 210, 1230, 0.7, 0.7]];
const mid = [['fern-2', 1130, 1300, 0.65, 1.3], ['daisy-2', 1080, 1330, 0.5, 2.5], ['mushrooms', 745, 1290, 0.55, 0], ['tulip-peach', 265, 1420, 0.65, 2.3], ['lavender-2', 215, 1450, 0.75, 2.4], ['grass-1', 1010, 1300, 0.5, 2], ['grass-2', 700, 1300, 0.42, 2]];
const front = [['fern-1', 215, 1850, 1.15, 1.5], ['daisy-1', 330, 1860, 0.8, 2.8], ['tulip-rose', 420, 1880, 0.72, 2.3], ['grass-1', 480, 1850, 0.95, 2], ['bluebell', 560, 1875, 0.65, 2.5], ['daisy-3', 660, 1880, 0.62, 2.7], ['grass-3', 740, 1850, 0.9, 2], ['tulip-cream', 850, 1875, 0.75, 2.3], ['lavender-3', 950, 1850, 0.85, 2.5], ['cosmos-pink', 1070, 1870, 0.98, 2.5], ['rose-white', 1190, 1840, 1.1, 1.8], ['grass-2', 1010, 1855, 0.9, 2]];

export default {
  id: 'cats', enter: 'page', turnable: true,
  assets: ['nook-bg', 'cloud-1', 'cloud-2', 'cushion', 'stump', 'yarn', 'ring', 'chinoca-sleep', 'ribbon', 'card', 'heart', 'branch-leaf', 'wisteria', ...CHIMIA, ...CHINOCA, ...names([...back, ...mid, ...front])],
  air: { motes: [16, 500], fireflies: [7, 900, 1500], petals: [4], butterflies: [{ im: 'gold', x: 800, y: 800, s: 0.5 }, { im: 'rose', y: 1050, cross: 32, s: 0.5, at: 7 }], bees: [{ x: 1060, y: 960, s: 0.4 }] },
  build(ctx) {
    const sky = ctx.layer(5), land = ctx.layer(10), stage = ctx.layer(16), near = ctx.layer(30, 'fg'), type = ctx.layer(6);
    backdrop(sky, 'nook-bg'); put(sky, 'cloud-1', 360, 560, { cls: 'cloud' }); put(sky, 'cloud-2', 900, 690, { cls: 'cloud b' });
    bed(land, back, 'rest'); bed(stage, mid);
    put(stage, 'stump', 925, 1330, { s: 0.88 }); put(stage, 'cushion', 545, 1545, { s: 1 });
    ctx.sleep = put(stage, 'chinoca-sleep', 545, 1470, { s: 0.92, cls: 'breath slow' });
    const b = ctx.chimia = cat(stage, 'chimia', 920, 1166, 0.66), a = ctx.chinoca = cat(stage, 'chinoca', 540, 1452, 0.92);
    a.box.style.opacity = 0;
    for (const [txt, x, y] of [['Chinoca', 545, 1540], ['Chimia', 965, 1227]]) { const n = el('span', 'nametag', stage, txt); n.style.left = `${x}px`; n.style.top = `${y}px`; }

    // a ball of yarn to roll back and forth; both pretend not to care
    const yarn = put(stage, 'yarn', 905, 1535, { s: 0.85, pivot: [70, 68] }); let side = 0;
    toy(yarn, () => { const from = side, on = side ? 0 : 1; side = on; const at = (k) => ({ translate: `${k * -190}px 0`, rotate: `${k * -300}deg` }); to(yarn, [at(from), at(on)], calm ? 1 : 1500, { easing: 'cubic-bezier(.2,.7,.3,1)' }); air.burst(905 - from * 190, 1490, 6, 60); if (!b.busy) { b.look(on ? -13 : 4, 8); ctx.wait(1900).then(() => b.look(0, 0)); } }, [-0.1, -0.1, 1.1, 1.1]);

    // something small and golden in the grass. Chimia has noticed.
    const ring = put(stage, 'ring', 1015, 1425, { s: 0.8 });
    toy(ring, () => { wiggle(ring, 9, 900); air.burst(1015, 1390, 12, 90); murmur(stage, T.ring, 905, 690, 'dark'); if (!b.busy) { b.look(9, 9); ctx.wait(2600).then(() => { if (!b.busy) b.look(0, 0); }); } }, [-0.3, -0.4, 1.3, 1.3]);

    put(near, 'wisteria', 250, -90, { hang: true, sway: 0.9, s: 0.9 }); put(near, 'branch-leaf', 1210, -50, { hang: true, sway: 1, flip: true, s: 0.95 });
    bed(near, front);
    ctx.sign = sign(type, T.title); ctx.hint = words(type, 'p', 'hand mid hint', T.hint);
    const note = (text) => { const n = el('div', 'note', type); const im = put(n, 'card', 0, 0); im.style.cssText = 'position:absolute;inset:0;width:100%;height:100%'; n.p = words(n, 'p', 'say', text); n.setAttribute('role', 'status'); return n; };
    const notes = { chimia: note(T.chimia), chinoca: note(T.chinoca), secret: note(T.secret) }; let open = null;
    const say = (who) => { fade(ctx.sign, 400); fade(ctx.hint, 400); if (open === notes[who]) return; if (open) fade(open, 400); open = notes[who]; show(open, 800); write(open.p, 75); };
    ctx.seen = {};

    // ---- Chinoca: stroke her with a finger for as long as you like ----
    a.turn.style.transition = 'transform .45s cubic-bezier(.3,0,.3,1)';
    let settle = 0, lastPurr = 0, joy = 0, words_ = 0;
    a.love = (dx) => { // dx: -1..1, where the hand is on her
      if (!a.awake) return;
      ctx.seen.chinoca = 1; ctx.touch(); say('chinoca'); a.busy = true; a.eyes(true);
      if (!calm) a.turn.style.transform = `rotate(${dx * 11}deg) translate(${dx * 16}px,${7 - Math.abs(dx) * 4}px)`;
      const now = performance.now();
      if (now - lastPurr > 520) { lastPurr = now; air.fling('heart', 540 + dx * 130, 960, 2, 90); if (joy++ % 2 === 0) murmur(stage, T.purr[words_++ % T.purr.length], 540 + (words_ % 2 ? -1 : 1) * rand(160, 215), rand(900, 1040), 'dark'); if (joy % 9 === 0) { hop(a.rig, 34); air.fling('heart', 540, 1000, 12, 190); } }
      clearTimeout(settle); settle = setTimeout(() => { if (!ctx.alive) return; a.turn.style.transform = 'none'; a.eyes(false); a.busy = false; }, 1300);
    };
    a.nuzzle = async () => { for (const d of [-0.8, 0.8, -0.7, 0.6, -0.3]) { a.love(d); await ctx.wait(560); } };

    // ---- Chimia: would rather not ----
    let tries = 0;
    const grump = (x = 920) => murmur(stage, T.grumpy[tries % T.grumpy.length], x - 60, 690, 'dark');
    b.snub = async () => {
      ctx.seen.chimia = 1; ctx.touch(); tries++;
      if (tries >= 4 && b.away && !b.told) { // persistence pays
        b.told = true; say('secret'); await spin(b.back, b.front); b.away = false; b.eyes(true); air.fling('heart', 920, 800, 4, 80); murmur(stage, 'prr… hmpf.', 860, 680, 'dark');
        await to(b.turn, [{ transform: 'none' }, { transform: 'rotate(-6deg) translate(-6px,4px)' }, { transform: 'rotate(4deg)' }, { transform: 'none' }], 2400); b.eyes(false); b.look(12, -3); await ctx.wait(2500); b.look(0, 0); b.busy = false; return;
      }
      if (!b.told || tries < 6) grump(); else { say('chimia'); grump(); }
      if (b.away) { wiggle(b.back, 3, 700); return; }
      if (b.busy) return; b.busy = true; if (!b.told) say('chimia');
      b.look(12, -3); await to(b.turn, [{ transform: 'none' }, { transform: 'rotate(6deg) translate(12px,2px)' }], 500); b.eyes(true); await ctx.wait(350);
      b.away = true; await spin(b.front, b.back); await ctx.wait(7500); if (!b.away) return;
      b.turn.getAnimations().forEach((x) => x.cancel()); b.eyes(false); b.look(-12, 3); b.away = false; await spin(b.back, b.front); await ctx.wait(900); b.look(0, 0); b.busy = false;
    };

    const hand = (c, label) => { const t = el('button', 'tap', c.box); t.type = 'button'; t.setAttribute('aria-label', label); return t; };
    const pa = hand(a, T.petChinoca), pb = hand(b, T.petChimia); let down = false, px = 0, py = 0;
    const where = (e) => { const r = pa.getBoundingClientRect(); return Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width - 0.5) * 2)); };
    pa.addEventListener('pointerdown', (e) => { down = true; px = e.clientX; py = e.clientY; pa.setPointerCapture?.(e.pointerId); a.love(where(e)); });
    pa.addEventListener('pointermove', (e) => { if (!down || Math.hypot(e.clientX - px, e.clientY - py) < 9) return; px = e.clientX; py = e.clientY; a.love(where(e)); });
    for (const n of ['pointerup', 'pointercancel']) pa.addEventListener(n, () => { down = false; });
    pa.addEventListener('click', (e) => { if (e.detail === 0) a.nuzzle(); }); // keyboard and VoiceOver
    pb.addEventListener('click', () => b.snub());
  },
  async play(ctx) {
    const { chinoca: a, chimia: b } = ctx;
    blinks(ctx, a, 2600, 5600, 420); blinks(ctx, b, 4200, 8000, 170);
    (async () => { while (ctx.alive) { await ctx.wait(4200); if (!b.busy) b.look(-13, 6); await ctx.wait(2300); if (!b.busy) b.look(0, 0); } })(); // disapproving glances
    show(ctx.sign, 1400); await ctx.wait(2600);
    // Chinoca wakes up, stretches and sits
    a.busy = true; a.eyes(true);
    to(ctx.sleep, [{ transform: 'none' }, { transform: 'scale(1.07,.93)', offset: 0.4 }, { transform: 'scale(1.01,1.03)' }], 1500);
    await ctx.wait(1150); fade(a.box, 380, 1).then(() => fade(ctx.sleep, 300));
    await to(a.rig, [{ transform: 'scale(1.1,.76)' }, { transform: 'scale(.97,1.05)', offset: 0.55 }, { transform: 'none' }], 1500, { easing: SOFT });
    ctx.sleep.style.visibility = 'hidden'; await ctx.wait(350); a.eyes(false); a.busy = false; a.awake = true;
    if (!ctx.seen.chinoca) { fade(ctx.sign, 700); await ctx.wait(500); if (!ctx.seen.chinoca && !ctx.seen.chimia) write(ctx.hint, 110); }
    // If she only wants to watch, the story tells itself.
    await ctx.wait(8000); if (!ctx.seen.chinoca) await a.nuzzle();
    await ctx.wait(7000); if (!ctx.seen.chimia) b.snub(); await ctx.wait(3000);
  },
};

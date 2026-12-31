import { calm, to } from './motion.js';
import { view } from './stage.js';

const scenes = document.getElementById('scenes'), veil = document.getElementById('veil');
const ease = (t) => t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;

// A soft cross-dissolve, also used when reduced motion is on.
export async function dissolve(from, next, ms = 900) {
  scenes.append(next); await to(next, [{ opacity: 0 }, { opacity: 1 }], ms); from?.remove();
}

// Turning a paper page, entirely in 2D: the old scene is clipped by a moving, slightly slanted
// fold while the cream back of the sheet follows it. Only transforms move, so it stays smooth on iOS.
export async function turnPage(from, next) {
  if (calm) return dissolve(from, next);
  const w = view.w, pad = w * 0.25, ms = 1700, N = 30;
  scenes.append(next);
  const leaf = document.createElement('div'), inner = document.createElement('div'), back = document.createElement('div'), shade = document.createElement('div');
  leaf.className = 'leaf'; inner.className = 'leaf-in'; back.className = 'leaf-back'; shade.className = 'leaf-shade';
  Object.assign(leaf.style, { left: `${-pad}px`, width: `${w + pad}px` }); Object.assign(inner.style, { left: `${pad}px`, width: `${w}px` });
  from.classList.add('still'); inner.append(from); leaf.append(inner); scenes.append(shade, leaf, back);
  const A = [], B = [], K = [], S = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, e = ease(t), d = -e * (w * 1.62), sk = -7 * Math.sin(Math.PI * Math.min(1, e * 1.15));
    const fold = w + d, wide = Math.max(0.001, Math.min(1, (w - fold) * 0.62 / w));
    A.push({ transform: `translateX(${d}px) skewX(${sk}deg)` });
    B.push({ transform: `translateX(${-pad}px) skewX(${-sk}deg) translateX(${-d + pad}px)` });
    K.push({ transform: `translateX(${fold}px) skewX(${sk}deg) scaleX(${wide})` });
    S.push({ transform: `translateX(${fold}px) skewX(${sk}deg)`, opacity: Math.min(1, e * 6) });
  }
  const o = { easing: 'linear' };
  await Promise.all([to(leaf, A, ms, o), to(inner, B, ms, o), to(back, K, ms, o), to(shade, S, ms, o)]);
  leaf.remove(); back.remove(); shade.remove();
}

// Walk into a warm light: the camera leans towards (x%, y%) and the light opens onto the next scene.
export async function walkIn(from, next, x = 50, y = 58) {
  if (calm) return dissolve(from, next);
  from.style.transformOrigin = `${x}% ${y}%`; from.classList.add('still');
  const near = to(from, [{ transform: 'scale(1)' }, { transform: 'scale(3.1)' }], 2300, { easing: 'cubic-bezier(.5,0,.75,.6)' });
  await to(veil, [{ opacity: 0 }, { opacity: 0, offset: 0.35 }, { opacity: 1 }], 2150);
  scenes.append(next); near.then(() => from.remove()); from.remove();
  next.style.transformOrigin = '50% 60%';
  to(next, [{ transform: 'scale(1.12)' }, { transform: 'scale(1)' }], 2600, { easing: 'cubic-bezier(.2,.7,.3,1)' }).then(() => next.getAnimations().forEach((a) => a.cancel()));
  await to(veil, [{ opacity: 1 }, { opacity: 0 }], 1700);
}

export const leanIn = (scene, x, y, k = 1.22, ms = 1500) => { if (calm) return Promise.resolve(); scene.style.transformOrigin = `${x}% ${y}%`; return to(scene, [{ transform: 'scale(1)' }, { transform: `scale(${k})` }], ms, { easing: 'cubic-bezier(.5,0,.6,1)' }); };

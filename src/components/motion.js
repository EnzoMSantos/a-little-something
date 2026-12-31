// Small helpers for time and movement, shared by every scene.
export const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
export const rand = (a, b) => a + Math.random() * (b - a);
export const EASE = 'cubic-bezier(.45,.05,.35,1)';
export const SOFT = 'cubic-bezier(.22,.8,.3,1)';

// Animate and keep the final state. With reduced motion only opacity is allowed to travel.
export function to(el, frames, ms, o = {}) {
  if (calm && !('opacity' in (Array.isArray(frames) ? frames.at(-1) : frames))) ms = 1;
  const a = el.animate(frames, { duration: ms, easing: EASE, fill: 'both', ...o });
  return a.finished.catch(() => {});
}

// One requestAnimationFrame loop for the whole book.
const jobs = new Set();
let last = 0, raf = 0;
const loop = (t) => {
  const dt = Math.min(0.05, (t - last) / 1000); last = t;
  for (const j of jobs) j(t / 1000, dt);
  raf = jobs.size ? requestAnimationFrame(loop) : 0;
};
export function tick(fn) {
  jobs.add(fn);
  if (!raf) { last = performance.now(); raf = requestAnimationFrame(loop); }
  return () => jobs.delete(fn);
}

import { calm, tick } from './motion.js';
import { view } from './stage.js';

// Layers drift with a slow breath, a finger or a mouse. No permission is ever requested.
export function parallax(root) {
  if (calm) return () => {};
  let tx = 0, ty = 0, x = 0, y = 0;
  const point = (e) => { const r = root.getBoundingClientRect(); tx = ((e.clientX - r.left) / r.width - 0.5) * -2; ty = ((e.clientY - r.top) / r.height - 0.5) * -2; };
  const rest = (e) => { if (e.pointerType !== 'mouse') { tx = 0; ty = 0; } };
  const tilt = (e) => { if (e.gamma == null) return; tx = Math.max(-1, Math.min(1, e.gamma / 25)); ty = Math.max(-1, Math.min(1, (e.beta - 45) / 30)); };
  root.addEventListener('pointermove', point, { passive: true });
  root.addEventListener('pointerup', rest); root.addEventListener('pointercancel', rest);
  const free = window.DeviceOrientationEvent && !DeviceOrientationEvent.requestPermission; // Android only: iOS would show a prompt
  if (free) addEventListener('deviceorientation', tilt, { passive: true });
  const stop = tick((t, dt) => {
    const k = 1 - Math.exp(-dt * 2.2); x += (tx - x) * k; y += (ty - y) * k;
    const X = x * 0.8 + Math.sin(t * 0.21) * 0.45, Y = y * 0.5 + Math.sin(t * 0.17 + 1) * 0.3;
    for (const l of root.querySelectorAll('.scene.live .layer')) { const d = +l.dataset.d * view.scale; l.style.transform = `translate3d(${(X * d).toFixed(2)}px,${(Y * d * 0.5).toFixed(2)}px,0)`; }
  });
  return () => { stop(); removeEventListener('deviceorientation', tilt); };
}

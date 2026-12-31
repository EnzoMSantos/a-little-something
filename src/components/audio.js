import { content } from '../data/content.js';
import { url } from './stage.js';

// Music is a choice: nothing is downloaded or played until she taps the little note.
export function music(btn) {
  const on = Object.assign(new Image(), { src: url('music-on'), alt: '' }), off = Object.assign(new Image(), { src: url('music-off'), alt: '' });
  on.className = 'on'; off.className = 'off'; btn.append(on, off);
  let a, playing = false, fade = 0;
  const level = (v, then) => { clearInterval(fade); fade = setInterval(() => { const d = v - a.volume; if (Math.abs(d) < 0.03) { a.volume = v; clearInterval(fade); then?.(); } else a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * 0.025)); }, 45); };
  const show = () => { btn.setAttribute('aria-pressed', playing); btn.setAttribute('aria-label', playing ? content.ui.pause : content.ui.play); };
  btn.addEventListener('click', async () => {
    if (!a) { a = new Audio(`${import.meta.env.BASE_URL}assets/audio/little-waltz.mp3`); a.loop = true; a.volume = 0; }
    playing = !playing; show();
    if (playing) { try { await a.play(); level(0.6); } catch { playing = false; show(); } } else level(0, () => a.pause());
  });
  document.addEventListener('visibilitychange', () => { if (!a || !playing) return; if (document.hidden) a.pause(); else a.play().catch(() => { playing = false; show(); }); });
}

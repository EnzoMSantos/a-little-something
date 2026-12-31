import '@fontsource/cormorant-garamond/latin-500.css';
import '@fontsource/cormorant-garamond/latin-500-italic.css';
import '@fontsource/lora/latin-400-italic.css';
import '@fontsource/parisienne/latin-400.css';
import '@fontsource/la-belle-aurore/latin-400.css';
import './styles/global.css';
import './styles/typography.css';
import './styles/scenes.css';
import './styles/animations.css';
import { content, pace } from './data/content.js';
import { calm } from './components/motion.js';
import { el, load, measure, release, url } from './components/stage.js';
import { air, breathe, resize } from './components/particles.js';
import { clearToys, touch } from './components/toys.js';
import { parallax } from './components/parallax.js';
import { music } from './components/audio.js';
import { dissolve, leanIn, turnPage, walkIn } from './components/transitions.js';
import opening from './scenes/opening.js';
import garden from './scenes/garden.js';
import cats from './scenes/cats.js';
import door from './scenes/door.js';
import bakery from './scenes/bakery.js';
import letter from './scenes/letter.js';

const book = [opening, garden, cats, door, bakery, letter];
const page = document.getElementById('page'), turn = document.getElementById('turn'), wait = document.getElementById('wait');
let at = -1, cur = null, busy = false, rest = 0;

const fit = () => { measure(); resize(); };
fit(); addEventListener('resize', fit); window.visualViewport?.addEventListener('resize', fit);

// Each scene gets a context whose timers die with it, so nothing leaks from page to page.
function open(def) {
  const root = el('section', `scene scene-${def.id} live`), timers = new Set(), ctx = {
    root, next: () => go(at + 1),
    alive: true, touched: 0,
    wait: (ms) => new Promise((ok) => { const id = setTimeout(() => { timers.delete(id); if (ctx.alive) ok(); }, ms); timers.add(id); }),
    layer: (d, cls = '') => { const l = el('div', `layer ${cls}`, root); l.dataset.d = d; return el('div', 'world', l); },
    // resolves when she touches the thing the scene is waiting for, or by itself after a while
    until: (ms) => Promise.race([ctx.wait(ms), new Promise((ok) => { ctx.poke = () => ok(); })]),
    touch: () => { ctx.touched = performance.now(); },
    close: () => { ctx.alive = false; timers.forEach(clearTimeout); },
  };
  def.build(ctx); return ctx;
}
const linger = (ms, ctx) => { clearTimeout(rest); if (!ms) return; rest = setTimeout(() => { if (!ctx.alive) return; const idle = performance.now() - ctx.touched; idle < 11000 ? linger(11000 - idle + 500, ctx) : go(at + 1); }, ms); };

async function go(i) {
  if (busy || i <= at && i !== at - 1 || i < 0 || i >= book.length) return;
  busy = true; clearTimeout(rest); turn.classList.remove('show');
  const def = book[i], old = cur, back = i < at, slowNote = setTimeout(() => wait.classList.add('show'), 700);
  await Promise.all([load(def.assets), i ? 0 : document.fonts.ready]);
  clearTimeout(slowNote); wait.classList.remove('show');
  if (old) { air.hush(); old.close(); }
  const how = back ? 'dissolve' : def.enter;
  if (how === 'open') await leanIn(old.root, 50, 62);
  clearToys(); const ctx = open(def); cur = ctx; at = i;
  if (how === 'walk') await walkIn(old.root, ctx.root, ...def.toward); else if (how === 'dissolve') await dissolve(old?.root, ctx.root); else await turnPage(old.root, ctx.root);
  if (old) release(book[i + (back ? 1 : -1)].assets);
  air.start(def.air ?? {}); busy = false;
  if (book[i + 1]) load(book[i + 1].assets);
  if (def.turnable) setTimeout(() => ctx.alive && turn.classList.add('show'), calm ? 1500 : 5000);
  await def.play(ctx);
  if (ctx.alive && book[i + 1] && i) linger(pace[def.id], ctx);
}

const img = el('img', '', turn); img.src = url('leafcorner'); img.alt = '';
turn.addEventListener('click', () => go(at + 1));
turn.setAttribute('aria-label', content.ui.turn); document.getElementById('music').setAttribute('aria-label', content.ui.play);
let sx = 0, sy = 0, free = true;
page.addEventListener('pointerdown', (e) => { sx = e.clientX; sy = e.clientY; free = !e.target.closest('button'); });
page.addEventListener('pointerup', (e) => { if (!free) return; const dx = e.clientX - sx; if (Math.hypot(dx, e.clientY - sy) < 14) { if (!busy && cur) { cur.touch(); touch(e.clientX, e.clientY); } return; } if (Math.abs(dx) < 60 || Math.abs(e.clientY - sy) > Math.abs(dx) * 0.7) return; if (dx < 0 && at > 0) go(at + 1); if (dx > 0 && at > 1) go(at - 1); });
// Focusing a button may scroll a clipped box; the page of a book never scrolls.
page.addEventListener('scroll', (e) => { e.target.scrollTop = 0; e.target.scrollLeft = 0; }, true);
addEventListener('keydown', (e) => { if (e.key === 'ArrowRight' && at > 0) go(at + 1); if (e.key === 'ArrowLeft' && at > 1) go(at - 1); });

music(document.getElementById('music'));
parallax(page);
breathe();
const start = import.meta.env.DEV ? +(new URLSearchParams(location.search).get('scene') || 0) : 0; // dev only: ?scene=3
if (start) { at = start - 1; book[start].enter = 'dissolve'; }
go(start);

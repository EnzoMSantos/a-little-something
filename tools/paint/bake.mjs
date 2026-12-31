// Paints every asset in a headless Chrome and writes trimmed, transparent WebP files.
// usage: npm run paint            (everything)
//        npm run paint -- cat     (only names containing "cat")
//        --sheet out.png          (also save a contact sheet)
import { chromium } from 'playwright-core';
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const here = path.dirname(fileURLToPath(import.meta.url)), root = path.resolve(here, '../..');
const argv = process.argv.slice(2), si = argv.indexOf('--sheet'), sheet = si >= 0 ? argv.splice(si, 2)[1] : null;
const srv = http.createServer((q, s) => { const f = path.join(here, path.basename(q.url === '/' ? 'index.html' : q.url)); if (!fs.existsSync(f)) { s.writeHead(404); return s.end(); } s.setHeader('content-type', f.endsWith('.js') ? 'text/javascript' : 'text/html'); s.end(fs.readFileSync(f)); }).listen(0);
const url = `http://localhost:${srv.address().port}/`;
const br = await chromium.launch({ channel: 'chrome' }), pg = await br.newPage({ viewport: { width: 1600, height: 900 } });
pg.on('console', (m) => m.type() === 'error' && !/404/.test(m.text()) && console.log('!', m.text())); pg.on('pageerror', (e) => console.log('!!', e.message));
await pg.goto(url); await pg.waitForFunction('window.ready');
const mf = path.join(root, 'src/data/art.json'), man = fs.existsSync(mf) ? JSON.parse(fs.readFileSync(mf)) : {};
const all = await pg.evaluate('list()'), names = all.filter((n) => !argv.length || argv.some((a) => n.includes(a)));
if (!argv.length) for (const k of Object.keys(man)) if (!all.includes(k)) delete man[k];
let total = 0; const shots = [], queue = [...names];
const open = async () => { const p = await br.newPage(); await p.goto(url); await p.waitForFunction('window.ready'); return p; };
const pages = [pg, ...await Promise.all(Array.from({ length: Math.min(3, names.length - 1) }, open))]; // paint on up to four easels at once
await Promise.all(pages.map(async (pg) => { for (let n; (n = queue.shift());) {
  const o = await pg.evaluate((n) => bake(n), n), buf = Buffer.from(o.url.split(',')[1], 'base64');
  const f = `${o.dir}/${n}.webp`; fs.mkdirSync(path.join(root, 'public/assets', o.dir), { recursive: true }); fs.writeFileSync(path.join(root, 'public/assets', f), buf);
  man[n] = { src: f, ...o.meta }; total += buf.length; shots.push([n, o.url, buf.length]);
} }));
shots.sort((a, b) => names.indexOf(a[0]) - names.indexOf(b[0]));
fs.writeFileSync(mf, JSON.stringify(man, Object.keys(man).sort().reduce((a, k) => (a.push(k), a), ['src', 'x', 'y', 'w', 'h', 'W', 'H']), 0));
console.log(names.length, 'painted,', (total / 1024 | 0) + 'KB');
if (sheet) {
  await pg.setContent(`<body style="margin:0;background:#e9e2cf;font:12px sans-serif;display:flex;flex-wrap:wrap;gap:10px;align-items:end">` + shots.map(([n, u, b]) => `<div><img src="${u}" style="max-width:${process.env.MAX || 380}px;max-height:${process.env.MAX || 380}px;display:block">${n} ${b / 1024 | 0}K</div>`).join(''));
  await pg.waitForTimeout(400); await pg.screenshot({ path: sheet, fullPage: true });
}
await br.close(); srv.close();

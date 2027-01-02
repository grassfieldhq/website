// Checks the built site the way Cloudflare serves it (src/_headers, src/_redirects, addresses without .html):
// node tools/check.mjs. Pictures of the pages go to preview/pages.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { AxeBuilder } from '@axe-core/playwright';
import { chromium } from '@playwright/test';
const D = path.join(import.meta.dirname, '../dist'), OUT = path.join(import.meta.dirname, '../preview/pages');
const TYPE = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.woff2': 'font/woff2' };
const COMMAND = 'curl -fsSL https://packages.grassfield.site/install/grassfield-install.sh | bash';
const PAGES = { fr: ['', 'decouvrir', 'installer', 'confidentialite', 'a-propos'], en: ['', 'discover', 'install', 'privacy', 'about'] };
const headers = Object.fromEntries(fs.readFileSync(D + '/_headers', 'utf8').split('\n\n')[1].split('\n').filter(l => l.startsWith('  '))
  .map(l => [l.slice(2, l.indexOf(':')), l.slice(l.indexOf(':') + 1).trim()]).filter(([k]) => k !== 'Strict-Transport-Security'));
const moved = new Map(fs.readFileSync(D + '/_redirects', 'utf8').split('\n').filter(l => l.startsWith('/')).map(l => l.split(' ')));

const server = http.createServer((q, r) => {
  const u = decodeURIComponent(q.url.split('?')[0]);
  const to = moved.get(u) ?? (/\/index\.html$/.test(u) ? u.slice(0, -10) : u.endsWith('.html') ? u.slice(0, -5) : /^\/(fr|en)$/.test(u) ? u + '/' : null);
  if (to) return r.writeHead(307, { location: to }).end();
  const f = [u.endsWith('/') ? u + 'index.html' : u, u + '.html'].map(x => path.join(D, x)).find(x => fs.existsSync(x) && fs.statSync(x).isFile());
  r.writeHead(f ? 200 : 404, { ...headers, 'content-type': TYPE[path.extname(f ?? '.html')] ?? 'text/plain' }).end(fs.readFileSync(f ?? D + '/404.html'));
});

let failed = 0, stops = 0;
const ok = (name, yes) => { if (!yes) failed++; console.log(yes ? 'ok  ' : 'FAIL', name); };

(async () => {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const U = `http://127.0.0.1:${server.address().port}`;
  const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
  const open = async (o = {}) => {
    const c = await b.newContext({ viewport: { width: 1280, height: 860 }, locale: 'fr-FR', timezoneId: 'Africa/Douala', ...o });
    const p = await c.newPage(), bad = [];
    p.on('pageerror', e => bad.push(e.message));
    p.on('console', m => m.type() === 'error' && bad.push(m.text()));
    p.on('response', r => r.status() >= 400 && bad.push(r.status() + ' ' + r.url()));
    return { p, c, bad };
  };

  // Every page, at six widths and in both themes: nothing wider than the screen, no error, nothing the policy refuses,
  // and at two widths nothing axe finds against WCAG 2.2 AA.
  const jobs = [];
  for (const l of ['fr', 'en']) for (const n of PAGES[l]) for (const w of [320, 390, 768, 1024, 1366, 1440]) for (const dark of [0, 1]) jobs.push([l, n, w, dark]);
  const count = jobs.length, wrong = [];
  const views = Promise.all([1, 2, 3, 4].map(async () => {
    while (jobs.length) {
      const [l, n, w, dark] = jobs.shift();
      const { p, c, bad } = await open({ viewport: { width: w, height: 860 }, colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' });
      await p.goto(`${U}/${l}/${n}`);
      await p.evaluate(async () => { for (const i of document.images) i.loading = 'eager'; await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready; });
      const over = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (w === 1440 || w === 390) for (const v of (await new AxeBuilder({ page: p }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze()).violations)
        bad.push(`${v.id} ${v.nodes.length}: ${v.nodes.slice(0, 3).map(x => x.target).join(', ')}`);
      if (over > 0 || bad.length) wrong.push([l, n, w, dark, over, ...bad].join(' '));
      if (w === 1440 || w === 390) await p.screenshot({ path: `${OUT}/${l}-${n || 'home'}-${w}${dark ? '-dark' : ''}.png`, fullPage: true });
      await c.close();
    }
  }));

  const { p, bad } = await open({ permissions: ['clipboard-read', 'clipboard-write'] });
  await p.goto(U + '/');
  await p.waitForURL(U + '/fr/');
  ok('the bare address opens French for a browser in French', true);
  await p.addInitScript(() => addEventListener('DOMContentLoaded', () => {
    const b = document.querySelector('.hero h1 b'); window.turns = [];
    if (b) new MutationObserver(() => window.turns.push([b.textContent, performance.now()])).observe(b, { childList: true });
  }));
  await p.reload();
  await p.waitForTimeout(8000);
  const turns = await p.evaluate(() => window.turns);
  ok(`the title changes ${turns.length} times and rests after ${(turns.at(-1)[1] / 1000).toFixed(1)} s, under five`, turns.length === 3 && turns.at(-1)[1] < 4700);
  await p.getByRole('button', { name: 'Nuit' }).click();
  await p.getByRole('button', { name: 'Étagère' }).click();
  ok('the desktop changes', await p.locator('.desk.night').count() === 1 && await p.locator('.dk.shelf').count() === 1);
  const at = () => p.locator('.slide').evaluate(e => e.scrollLeft), before = await at();
  await p.getByRole('button', { name: 'Suivant' }).click();
  await p.waitForTimeout(900);
  ok('the cards move', await at() > before);
  await p.locator('.cmd button').last().click();
  ok('the button copies the command', await p.evaluate(() => navigator.clipboard.readText()) === COMMAND);
  await p.getByRole('link', { name: 'Installer', exact: true }).first().click();
  await p.waitForURL(U + '/fr/installer');
  await p.locator('.lang:visible').first().click();
  await p.waitForURL(U + '/en/install');
  ok('the languages lead to the same page', true);
  await p.setViewportSize({ width: 390, height: 844 });
  await p.locator('.nav summary').click();
  await p.locator('.nav details a', { hasText: 'Discover' }).click();
  await p.waitForURL(U + '/en/discover');
  ok('the menu on a phone', true);
  ok('no error ' + bad.join(' | '), !bad.length);

  // The focus ring, as drawn: each stop of the Tab key, 3:1 against what is around it.
  const faint = [];
  await Promise.all([['fr/', 0], ['fr/', 1], ['fr/installer', 0], ['fr/installer', 1], ['fr/a-propos', 0], ['en/', 0]].map(async ([at, dark]) => {
    const { p: q, c } = await open({ colorScheme: dark ? 'dark' : 'light', reducedMotion: 'reduce' }), look = await b.newPage();
    await q.goto(`${U}/${at}`);
    for (let n = 0; n < 80; n++) {
      await q.keyboard.press('Tab');
      const r = await q.evaluate(() => { const e = document.activeElement, r = e.getBoundingClientRect(); return e === document.body ? null : { x: r.x + r.width / 2, y: r.y, name: (e.getAttribute('aria-label') ?? e.textContent).trim().slice(0, 30) }; });
      if (!r) break;
      if (r.y < 16 || r.y > 850) continue;
      const png = (await q.screenshot({ clip: { x: Math.round(r.x), y: Math.round(r.y) - 14, width: 1, height: 15 } })).toString('base64');
      const ratio = await look.evaluate(async png => {
        const m = await createImageBitmap(await (await fetch('data:image/png;base64,' + png)).blob()), k = new OffscreenCanvas(1, m.height).getContext('2d');
        k.drawImage(m, 0, 0);
        const light = y => { const [r, g, b] = [...k.getImageData(0, y, 1, 1).data].map(v => (v /= 255) <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4); return .2126 * r + .7152 * g + .0722 * b; };
        return Math.max(...Array.from({ length: m.height }, (_, y) => { const a = light(0), b = light(y); return (Math.max(a, b) + .05) / (Math.min(a, b) + .05); }));
      }, png);
      stops++;
      if (ratio < 3) faint.push(`${at}${dark ? ' dark' : ''} "${r.name}" ${ratio.toFixed(2)}`);
    }
    await c.close();
  }));
  ok(`the focus ring is seen on ${stops} stops of the keyboard ${faint.join(' | ')}`, stops > 100 && !faint.length);

  let lost = 0;
  for (const [from, to] of moved) { const r = await p.request.get(U + from); if (!r.ok() || new URL(r.url()).pathname !== to) { lost++; console.log('  lost', from); } }
  for (const l of ['fr', 'en']) for (const f of fs.readdirSync(`${D}/${l}`)) for (const m of fs.readFileSync(`${D}/${l}/${f}`, 'utf8').matchAll(/(?:href|src)="([^"#]+)/g))
    if (!/^(https?:|mailto:)/.test(m[1]) && !fs.existsSync(path.join(D, l, m[1]))) { lost++; console.log('  lost', l, f, m[1]); }
  ok('every link and every earlier address leads to a page', !lost);
  ok('a page that does not exist says so', (await p.request.get(U + '/fr/nothing')).status() === 404);

  // The checksum the page shows is the one of the script that is served today. Not a failure of the site without a network.
  const live = await fetch('https://packages.grassfield.site/install/grassfield-install.sh.sha256').then(r => r.ok ? r.text() : null, () => null);
  if (!live) console.log('--   the checksum of the install script was not compared: no answer');
  else ok('the checksum of the install script is the one served today', fs.readFileSync(D + '/fr/installer.html', 'utf8').includes(live.split(/\s/)[0]));

  await views;
  ok(`${count} views fit, without an error and readable by all ${wrong.join(' | ')}`, !wrong.length);
  await b.close(); server.close();
  process.exit(failed ? 1 : 0);
})();

// Draws the picture a shared link shows (Open Graph, 1200 × 630) from the built site: node site/tools/og.mjs writes dist/img/og-fr.jpg and og-en.jpg.
import fs from 'node:fs';
import { chromium } from '@playwright/test';
import { D, server } from './serve.mjs';
const WORDS = { fr: ['Votre bureau.', 'Plus calme.'], en: ['Your desktop.', 'Calmer.'] };
await new Promise(r => server.listen(0, '127.0.0.1', r));
const b = await chromium.launch({ executablePath: process.env.CHROMIUM });
for (const [l, [one, two]] of Object.entries(WORDS)) {
  const p = await b.newPage({ viewport: { width: 1200, height: 630 }, colorScheme: 'light' });
  await p.goto(`http://127.0.0.1:${server.address().port}/${l}/`);
  const logo = fs.readFileSync(`${D}/${l}/index.html`, 'utf8').match(/<svg role="img" aria-label="Grassfield".*?<\/svg>/s)[0];
  await p.setContent(`<link rel="stylesheet" href="../site.css"><style>
    body{width:1200px;height:630px;overflow:hidden;position:relative;background:url(../img/art-day.svg) center bottom/cover;color:#0C1A15}
    .logo svg{position:absolute;left:64px;top:52px;height:62px;width:auto;fill:#0C1A15}
    h1{position:absolute;left:64px;top:138px;font-size:76px;margin:0}h1 span{color:#0C1A15}h1 b{display:block;font-weight:500;color:#1E5B32}
    img{position:absolute;left:566px;top:96px;width:900px;mask:linear-gradient(90deg,transparent,#000 34px)}</style>
    <div class="logo">${logo}</div><h1><span>${one}</span><b>${two}</b></h1><img src="../img/window-${l}.webp">`);
  await p.evaluate(async () => { await Promise.all([...document.images].map(i => i.decode())); await document.fonts.ready; });
  await p.screenshot({ path: `${D}/img/og-${l}.jpg`, type: 'jpeg', quality: 88 });
}
await b.close();
server.close();

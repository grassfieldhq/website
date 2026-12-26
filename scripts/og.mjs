// Renders public/og.png (1200 × 630) from the built site's hero. Run after `npm run build`: node scripts/og.mjs
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const server = spawn("node", ["scripts/serve.mjs", "4399"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));
try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1, colorScheme: "light", reducedMotion: "reduce" });
  await page.goto("http://localhost:4399/en/", { waitUntil: "networkidle" });
  // the mark and the name, the title and the lead on the left, the whole desktop on the right (its capsule, the hills and the Dock
  // on its horizon line show); no page links, no buttons: the image is about the product, not the site's map
  await page.addStyleTag({
    content: `
      header:has(nav){position:absolute!important;inset:0 0 auto;background:none!important;border:0!important;backdrop-filter:none!important}
      header nav,header [class*=tools]{display:none!important}
      #top{height:630px;display:grid;grid-template-columns:470px 1fr;align-items:center;padding:0!important}
      #top>.wrap{padding:30px 0 0 48px!important}
      #top>.wrap .eyebrow,#top [class*=cta]:not(.cap-note){display:none!important}
      #top h1{font-size:92px!important;line-height:.95!important}
      #top [class*=intro]{display:block!important;margin-top:28px!important;padding-top:24px!important}
      #top .lead{font-size:23px!important}
      #top figure{margin:0!important;padding:0!important;height:630px;display:grid;align-items:center}
      #top figure>.wrap{padding:0 0 0 24px!important;max-width:none}
      #top figure .display{max-width:none;width:682px}
      #top figure>svg{display:none!important}
      #top figure figcaption{display:none!important}`,
  });
  await page.evaluate(() => Promise.all([...document.images].filter((i) => i.getClientRects().length).map((i) => (i.loading = "eager", i.decode().catch(() => {})))));
  await page.waitForTimeout(300);
  await page.screenshot({ path: "public/og.png" });
  await browser.close();
} finally {
  server.kill();
}

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml' };
const distDir = path.resolve('dist');
const outDir = path.resolve('planning/screenshots/finance-dashboard');
fs.mkdirSync(outDir, { recursive: true });

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split('?')[0]);
  let fp = path.join(distDir, p);
  if (p.endsWith('/') || !path.extname(p)) {
    const c = path.join(fp, 'index.html');
    fp = fs.existsSync(c) ? c : `${fp}.html`;
  }
  fs.readFile(fp, (err, data) => {
    if (err) { res.writeHead(404); res.end('nf'); return; }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
    res.end(data);
  });
});

const PAGES = [
  { locale: 'nl', url: '/nl/tools/financieel-dashboard-met-ai/' },
  { locale: 'en', url: '/tools/ai-finance-dashboard/' },
];
const WIDTHS = [360, 768, 1024, 1440];

await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const browser = await chromium.launch();

for (const { locale, url } of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage();
    await page.setViewportSize({ width, height: 900 });
    await page.goto(`http://127.0.0.1:${port}${url}`, { waitUntil: 'load' });

    // Scenario 'verwacht' (standaard).
    const naam1 = `${locale}-${width}-verwacht.png`;
    await page.screenshot({ path: path.join(outDir, naam1), fullPage: true });
    console.log('geschreven:', naam1);

    // Scenario 'vertraagd': klik de knop binnen het cashflowpaneel.
    const knop = page.locator('[data-fd-scenario-knop="vertraagd"]');
    if (await knop.count()) {
      await knop.first().click();
      await page.waitForTimeout(80);
      const naam2 = `${locale}-${width}-vertraagd.png`;
      await page.screenshot({ path: path.join(outDir, naam2), fullPage: true });
      console.log('geschreven:', naam2);
    }

    await page.close();
  }
}

await browser.close();
server.close();
console.log('klaar.');

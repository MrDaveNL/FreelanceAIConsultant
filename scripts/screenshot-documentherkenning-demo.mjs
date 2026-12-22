// Schermafbeeldingen van de AI documentherkenning demo op vaste breedtes (planning/
// briefing-03-ai-documentherkenning-demo.md, harde regel 12 "Maak schermafbeeldingen op 360, 768,
// 1024 en 1440 px"). Zelfde precedent als scripts/screenshot-finance-dashboard.mjs: eigen lichte
// HTTP-server over dist/, Playwright chromium, handmatig gedraaid (geen npm-script, geen CI).
//
// Vier van de zes documenten (1 digitale factuur, 4 pakbon met correctie, 5 factuur met fout, 6
// factuur met vlek) zijn representatief genoeg om layout en statuskleuren te beoordelen (zie
// planning/decisions-documentherkenning-demo.md, Fase 3) - niet alle zes, om het aantal bestanden
// beperkt te houden.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' };
const distDir = path.resolve('dist');
const outDir = path.resolve('planning/screenshots/documentherkenning');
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

const URL_ = '/tools/ai-invoice-data-extraction/';
const DOCUMENTEN = ['factuur-01-digitaal', 'pakbon-04-handschrift', 'factuur-05-fout', 'factuur-06-onleesbaar'];
const WIDTHS = [360, 768, 1024, 1440];

await new Promise((r) => server.listen(0, r));
const port = server.address().port;
const browser = await chromium.launch();

for (const width of WIDTHS) {
  const page = await browser.newPage();
  await page.setViewportSize({ width, height: 900 });
  await page.goto(`http://127.0.0.1:${port}${URL_}`, { waitUntil: 'load' });

  for (const docId of DOCUMENTEN) {
    const knop = page.locator(`[data-dh-doc-knop][data-doc-id="${docId}"]`);
    await knop.click();
    await page.waitForTimeout(60);
    const naam = `${docId}-${width}px.png`;
    await page.screenshot({ path: path.join(outDir, naam), fullPage: true });
    console.log('geschreven:', naam);
  }
  await page.close();
}

await browser.close();
server.close();
console.log('klaar.');

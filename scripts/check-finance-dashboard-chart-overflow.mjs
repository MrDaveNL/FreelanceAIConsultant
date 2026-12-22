// Herstelronde, punt 7: controleert dat geen enkele <text>/<tspan> in een grafiek van het AI
// finance dashboard buiten het tekengebied van zijn eigen <svg> valt. Vergelijkt echte, gerenderde
// getBoundingClientRect()-schermpixels (niet getBBox() in SVG-gebruikersruimte, dat zou schaling en
// transforms negeren) van elk tekstelement tegen die van zijn omsluitende <svg>, op meerdere
// breedtes, voor beide locales, beide cashflowscenario's en elke maand (de afwijkingen-tabel/kosten
// kunnen van maand tot maand verschillen in welke posten gemarkeerd zijn, dus elke maand telt mee).
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const distDir = path.resolve('dist');
const PAGINAS = ['/nl/tools/financieel-dashboard-met-ai/', '/tools/ai-finance-dashboard/'];
const BREEDTES = [360, 768, 1024, 1440];
const SCENARIOS = ['verwacht', 'vertraagd'];
const MARGE = 0.5; // px speling voor sub-pixel afronding

const MIME = { '.html': 'text/html', '.css': 'text/css', '.js': 'application/javascript', '.json': 'application/json' };

function serveer(distDir) {
  return http.createServer((req, res) => {
    const urlPad = decodeURIComponent(req.url.split('?')[0]);
    let bestandsPad = path.join(distDir, urlPad);
    if (urlPad.endsWith('/') || !path.extname(urlPad)) {
      const kandidaat = path.join(bestandsPad, 'index.html');
      bestandsPad = fs.existsSync(kandidaat) ? kandidaat : `${bestandsPad}.html`;
    }
    fs.readFile(bestandsPad, (err, data) => {
      if (err) {
        res.writeHead(404);
        res.end();
        return;
      }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(bestandsPad)] || 'application/octet-stream' });
      res.end(data);
    });
  });
}

async function controleerPagina(page, url, breedte) {
  const fouten = [];
  await page.setViewportSize({ width: breedte, height: 900 });
  await page.goto(url, { waitUntil: 'load' });

  const maandKnopAantal = await page.locator('[data-fd-maand-knop]').count();

  for (let maandIndex = 0; maandIndex < Math.max(1, maandKnopAantal); maandIndex += 1) {
    if (maandKnopAantal > 0) {
      await page.locator('[data-fd-maand-knop]').nth(maandIndex).click();
    }
    for (const scenario of SCENARIOS) {
      const scenarioKnop = page.locator(`[data-fd-scenario-knop="${scenario}"]`);
      if (await scenarioKnop.count()) await scenarioKnop.click();

      const resultaat = await page.evaluate((marge) => {
        const problemen = [];
        document.querySelectorAll('svg[data-fd-chart], svg[data-fd-breakdown]').forEach((svg) => {
          const svgRect = svg.getBoundingClientRect();
          if (svgRect.width === 0 || svgRect.height === 0) return; // niet zichtbaar (bv. verborgen paneel)
          svg.querySelectorAll('text, tspan').forEach((tekstEl) => {
            const r = tekstEl.getBoundingClientRect();
            if (r.width === 0 && r.height === 0) return;
            const buitenLinks = r.left < svgRect.left - marge;
            const buitenRechts = r.right > svgRect.right + marge;
            const buitenBoven = r.top < svgRect.top - marge;
            const buitenOnder = r.bottom > svgRect.bottom + marge;
            if (buitenLinks || buitenRechts || buitenBoven || buitenOnder) {
              const paneel = svg.closest('[data-fd-paneel]');
              problemen.push({
                paneel: paneel ? paneel.getAttribute('data-fd-paneel') : '(onbekend)',
                tekst: tekstEl.textContent.slice(0, 60),
                richting: [buitenLinks && 'links', buitenRechts && 'rechts', buitenBoven && 'boven', buitenOnder && 'onder'].filter(Boolean).join('+'),
              });
            }
          });
        });
        return problemen;
      }, MARGE);

      resultaat.forEach((p) => {
        fouten.push(`${url} @${breedte}px maand=${maandIndex} scenario=${scenario} paneel=${p.paneel}: "${p.tekst}" valt buiten de svg (${p.richting})`);
      });
    }
  }
  return fouten;
}

async function main() {
  const server = serveer(distDir);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  const browser = await chromium.launch();
  const page = await browser.newPage();

  let alleFouten = [];
  for (const pad of PAGINAS) {
    for (const breedte of BREEDTES) {
      const fouten = await controleerPagina(page, `http://127.0.0.1:${port}${pad}`, breedte);
      alleFouten = alleFouten.concat(fouten);
    }
  }

  await browser.close();
  server.close();

  if (alleFouten.length > 0) {
    console.error(`FOUT: ${alleFouten.length} tekstoverloop(en) in grafieken gevonden:\n`);
    alleFouten.forEach((f) => console.error(` - ${f}`));
    process.exitCode = 1;
    return;
  }
  console.log('OK: geen tekst in een grafiek van het finance dashboard valt buiten zijn tekengebied.');
}

main();

// Scant de contentbestanden van de tool-pagina's (src/data/tools/) EN de gebouwde HTML van de
// toolpagina's zelf (dist/.../tools/ai-roi-calculator/index.html) op patronen die elders al
// verboden zijn, maar die planning/check-content.mjs niet ziet: dat script controleert alleen
// src/content/pages, en de toolpagina's leven daarbuiten (zie
// planning/decisions-besparingsdashboard.md, punt 7 "CI-checks"). De gebouwde HTML wordt ook
// gescand omdat tekst die pas op paginaniveau wordt samengesteld (bijvoorbeeld via een
// RAG-blok of interne link) niet in de brontekst zelf zichtbaar is (herstelpunt na Fase 4,
// tekstronde: em dash/en dash als scheidingsteken, met name in "Meer lezen"). Zolang
// src/data/tools/ of dist/ nog niet bestaat geeft dit altijd een lege lijst, geen fout.
//
// Gebruik: node scripts/check-tool-content.mjs (na npm run build, voor de dist-scan)
// Exit 0 = geen treffers, exit 1 = treffer(s) gevonden (zie console-output).
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const TOOL_CONTENT_DIR = path.resolve('src/data/tools');

// Gebouwde toolpagina's die onder de gebouwde-HTML-scan vallen. Expliciet opgesomd (geen hele
// dist/-boom) zodat een dash op een andere, niet-tool-pagina niet meetelt in deze check.
const GEBOUWDE_TOOLPAGINAS = [
  path.resolve('dist/tools/ai-roi-calculator/index.html'),
  path.resolve('dist/nl/tools/ai-roi-calculator/index.html'),
  // AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md, Fase 2).
  path.resolve('dist/tools/ai-finance-dashboard/index.html'),
  path.resolve('dist/nl/tools/financieel-dashboard-met-ai/index.html'),
  // AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md, Fase 3).
  path.resolve('dist/tools/ai-invoice-data-extraction/index.html'),
  path.resolve('dist/nl/tools/factuurherkenning-met-ai/index.html'),
];

// Harde regels 4 en 6 van de briefing: nooit een em dash of en dash als scheidingsteken, nooit
// "20 jaar ervaring" (of de Engelse variant), nooit het woord "gids", en geen btw-nummer op de
// toolpagina's.
export const VERBODEN_PATRONEN = [
  { naam: 'em dash (—)', patroon: /—/ },
  { naam: 'en dash (–)', patroon: /–/ },
  { naam: '"20 jaar"', patroon: /20\s*jaar/i },
  { naam: '"20 years"', patroon: /20\s*years/i },
  { naam: '"gids"', patroon: /\bgids\b/i },
  // NL-btw-nummer (land + 9 cijfers + B + 2 cijfers, bijv. NL123456789B01) of het woord
  // "btw-nummer"/"vat number" letterlijk in de tekst.
  { naam: 'btw-nummer', patroon: /\bNL\d{9}B\d{2}\b|btw-nummer|vat[\s-]?number/i },
];

function walk(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const volledigPad = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(volledigPad) : [volledigPad];
  });
}

// tekst: bestandsinhoud. bestand: pad, alleen gebruikt in de foutmelding.
export function scanTekst(tekst, bestand) {
  return VERBODEN_PATRONEN.filter(({ patroon }) => patroon.test(tekst)).map(({ naam }) => ({ bestand, patroon: naam }));
}

export function scanToolContent(dir = TOOL_CONTENT_DIR) {
  return walk(dir).flatMap((bestand) => scanTekst(fs.readFileSync(bestand, 'utf8'), bestand));
}

export function scanGebouwdeToolpaginas(bestanden = GEBOUWDE_TOOLPAGINAS) {
  return bestanden
    .filter((bestand) => fs.existsSync(bestand))
    .flatMap((bestand) => scanTekst(fs.readFileSync(bestand, 'utf8'), bestand));
}

function main() {
  const treffers = [...scanToolContent(), ...scanGebouwdeToolpaginas()];
  if (!treffers.length) {
    console.log('Geen verboden patronen gevonden in de contentbestanden of de gebouwde HTML van de tool(s) (of ze bestaan nog niet).');
    return;
  }
  for (const t of treffers) console.log(`✗ ${t.bestand}: ${t.patroon}`);
  console.log(`\n${treffers.length} treffer(s) gevonden.`);
  process.exitCode = 1;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();

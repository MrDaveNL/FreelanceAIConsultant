// Rendert de vijf documenten van scripts/generate-documentherkenning-data.mjs met Playwright naar
// een bronafbeelding per document, meet de werkelijke positie van elk veld (getBoundingClientRect,
// na scheefstand/vervorming - geen berekende positie), en tekent ter controle een kopie met de
// rechthoeken eroverheen.
//
// Document 6 (vervolg op Fase 2b) is een schone, verder gewoon leesbare digitale factuur waarop een
// vlek twee velden onleesbaar maakt - zie verwerkOnleesbaarDocument hieronder.
//
// Voor document 2 en 3 worden meerdere beschadigingsvarianten gegenereerd in
// public/images/documentherkenning/varianten/ (plus planning/documentherkenning-kandidaten.json met
// de meetgegevens per variant); dit script kiest zelf een voorlopige standaardvariant zodat de
// overige Fase 1-opleveringen (rechthoeken, checksums, bestandsgrootte) een concreet document hebben
// om te tonen. Dat is NIET de definitieve keuze - Dave kiest, zie
// planning/decisions-documentherkenning-demo.md, Fase 1.
//
// Draait nooit in de build of CI (geen npm-script, alleen handmatig: node
// scripts/generate-documentherkenning-images.mjs, na scripts/generate-documentherkenning-data.mjs).
// Playwright is al een devDependency; er is geen nieuwe dependency voor nodig (CSS/SVG-filters +
// Playwright's eigen JPEG-quality-optie).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';
import { buildHtmlVoorDocument } from './documentherkenning-template.mjs';
import { OUTPUT_PAD } from './generate-documentherkenning-data.mjs';

const DATA_PAD = OUTPUT_PAD;
const AFBEELDINGEN_DIR = 'public/images/documentherkenning';
const VARIANTEN_DIR = path.join(AFBEELDINGEN_DIR, 'varianten');
const KANDIDATEN_PAD = 'planning/documentherkenning-kandidaten.json';
const RECHTHOEKEN_DIR = 'planning/screenshots/documentherkenning';
const ARTBOARD = { width: 900, height: 1272 };

fs.mkdirSync(AFBEELDINGEN_DIR, { recursive: true });
fs.mkdirSync(VARIANTEN_DIR, { recursive: true });
fs.mkdirSync(RECHTHOEKEN_DIR, { recursive: true });

const data = JSON.parse(fs.readFileSync(DATA_PAD, 'utf8'));
const byId = Object.fromEntries(data.documenten.map((d) => [d.id, d]));

// Beschadigingsvarianten voor document 2 (gescande factuur) en document 3 (kassabon): twee of drie
// kandidaten per document met een oplopende mate van scheefstand, ruis en lagere JPEG-kwaliteit
// (briefing-instructie Fase 1). "gekozen: true" is de voorlopige standaardvariant hieronder.
const VARIANTEN = {
  'factuur-02-gescand': [
    { naam: 'licht', opts: { rotate: -1.0, blur: 0.15, contrast: 0.97, brightness: 0.98, ruis: 0.05, soort: 'nietje' }, jpegQuality: 85 },
    { naam: 'matig', opts: { rotate: -1.8, blur: 0.35, contrast: 0.92, brightness: 0.95, ruis: 0.09, soort: 'nietje' }, jpegQuality: 70, gekozen: true },
    { naam: 'sterk', opts: { rotate: -2.6, blur: 0.55, contrast: 0.88, brightness: 0.9, ruis: 0.14, soort: 'nietje' }, jpegQuality: 55 },
  ],
  'bon-03-kassabon': [
    { naam: 'licht', opts: { rotate: -1.6, blur: 0.1, contrast: 0.95, brightness: 0.96, ruis: 0.08, soort: 'vouw' }, jpegQuality: 75, gekozen: true },
    { naam: 'sterk', opts: { rotate: -3.2, blur: 0.3, contrast: 0.88, brightness: 0.9, ruis: 0.16, soort: 'vouw' }, jpegQuality: 58 },
  ],
};

const browser = await chromium.launch();
const page = await browser.newPage();
await page.setViewportSize(ARTBOARD);

async function renderEnMeet(doc, opts, formaat, jpegQuality, bestandspad) {
  const html = buildHtmlVoorDocument(doc, opts);
  await page.setContent(html, { waitUntil: 'load' });
  const rects = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-veld]').forEach((el) => {
      const r = el.getBoundingClientRect();
      out[el.getAttribute('data-veld')] = {
        x: Math.round(r.x),
        y: Math.round(r.y),
        breedte: Math.round(r.width),
        hoogte: Math.round(r.height),
      };
    });
    return out;
  });
  const screenshotOpts = formaat === 'jpeg'
    ? { path: bestandspad, type: 'jpeg', quality: jpegQuality ?? 80 }
    : { path: bestandspad, type: 'png' };
  await page.screenshot(screenshotOpts);
  const buffer = fs.readFileSync(bestandspad);
  return {
    rects,
    info: {
      bestand: bestandspad.replace(/\\/g, '/'),
      formaat,
      breedte: ARTBOARD.width,
      hoogte: ARTBOARD.height,
      bytes: buffer.length,
      sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
    },
  };
}

// Generiek op veldnaam (niet op een vaste enum): de regeldocumenten hebben niet allemaal dezelfde
// velden per regel (factuur/bon: omschrijving/aantal/bedrag; pakbon: omschrijving/besteldAantal/
// geleverdAantal, zonder bedrag), dus elke nieuwe veldnaam werkt vanzelf mee.
function voegRechthoekenToe(doc, rects) {
  for (const [key, rect] of Object.entries(rects)) {
    const correctieMatch = key.match(/^regel-(\d+)-([a-zA-Z]+)-gedrukt$/);
    const regelMatch = key.match(/^regel-(\d+)-([a-zA-Z]+)$/);
    if (correctieMatch) {
      doc.regels[Number(correctieMatch[1])][correctieMatch[2]].correctie.rechthoekGedrukt = rect;
    } else if (regelMatch) {
      doc.regels[Number(regelMatch[1])][regelMatch[2]].rechthoek = rect;
    } else if (key === 'leverancier') {
      doc.leverancier.rechthoek = rect;
    } else {
      doc[key].rechthoek = rect;
    }
  }
}

function alleRechthoeken(doc) {
  const lijst = [];
  if (doc.leverancier.rechthoek) lijst.push(['leverancier', doc.leverancier.rechthoek]);
  for (const key of ['nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal']) {
    if (doc[key]?.rechthoek) lijst.push([key, doc[key].rechthoek]);
  }
  doc.regels.forEach((regel, i) => {
    for (const [veldnaam, veld] of Object.entries(regel)) {
      if (veld?.rechthoek) lijst.push([`regel-${i}-${veldnaam}`, veld.rechthoek]);
      if (veld?.correctie?.rechthoekGedrukt) lijst.push([`regel-${i}-${veldnaam}-gedrukt`, veld.correctie.rechthoekGedrukt]);
    }
  });
  return lijst;
}

async function tekenRechthoeken(doc, afbeeldingPad, uitPad) {
  // Base64 ingebed in plaats van file://: Chromium blokkeert file://-bronnen voor een pagina die
  // via page.setContent() is geladen (zie documentherkenning-template.mjs voor dezelfde reden bij
  // het handschriftlettertype).
  const mime = afbeeldingPad.endsWith('.jpg') ? 'image/jpeg' : 'image/png';
  const dataUrl = `data:${mime};base64,${fs.readFileSync(afbeeldingPad).toString('base64')}`;
  // Label in de linkerbovenhoek BINNEN de rechthoek (niet erboven): bij kort op elkaar gestapelde
  // regels (zoals de factuurregels) zou een label boven de box anders in de rechthoek van de regel
  // erboven vallen.
  const dozen = alleRechthoeken(doc)
    .map(([naam, r]) => `
      <div style="position:absolute;left:${r.x}px;top:${r.y}px;width:${r.breedte}px;height:${r.hoogte}px;border:2px solid #e0405a;background:rgba(224,64,90,.1);box-sizing:border-box;overflow:visible;">
        <span style="position:absolute;top:0;left:0;font:7px/1 Arial,sans-serif;background:#e0405a;color:#fff;padding:1px 2px;white-space:nowrap;">${naam}</span>
      </div>`)
    .join('\n');
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    *{margin:0;padding:0;} body{background:#fff;}
    .wrap{position:relative;width:${ARTBOARD.width}px;height:${ARTBOARD.height}px;}
    .wrap img{position:absolute;top:0;left:0;width:${ARTBOARD.width}px;height:${ARTBOARD.height}px;}
  </style></head><body><div class="wrap"><img src="${dataUrl}">${dozen}</div></body></html>`;
  await page.setContent(html, { waitUntil: 'load' });
  await page.screenshot({ path: uitPad, type: 'png' });
}

async function verwerkEenvoudigDocument(id) {
  const doc = byId[id];
  const bestandspad = path.join(AFBEELDINGEN_DIR, `${id}.png`);
  const { rects, info } = await renderEnMeet(doc, {}, 'png', null, bestandspad);
  voegRechthoekenToe(doc, rects);
  doc.afbeelding = info;
}

// Document 6 (vervolg op Fase 2b, besluit van Dave): een verder gewoon leesbare, schone digitale
// factuur waarop een vlek de opgegeven velden zo bedekt dat ook een mens ze niet kan lezen. Meet
// eerst normaal (dezelfde getBoundingClientRect-techniek als renderEnMeet), voegt de vlekken dan toe
// op die gemeten posities (plus een kleine marge) en maakt pas daarna de schermafdruk - de echte
// veldpositie in de dataset blijft dus de ongewijzigde, gemeten positie.
const VLEK_MARGE = 6;

async function renderEnMeetMetOnleesbareVelden(doc, onleesbareVeldnamen, bestandspad) {
  const html = buildHtmlVoorDocument(doc, {});
  await page.setContent(html, { waitUntil: 'load' });
  const rects = await page.evaluate(() => {
    const out = {};
    document.querySelectorAll('[data-veld]').forEach((el) => {
      const r = el.getBoundingClientRect();
      out[el.getAttribute('data-veld')] = {
        x: Math.round(r.x),
        y: Math.round(r.y),
        breedte: Math.round(r.width),
        hoogte: Math.round(r.height),
      };
    });
    return out;
  });
  await page.evaluate(({ veldnamen, marge }) => {
    veldnamen.forEach((naam) => {
      const el = document.querySelector(`[data-veld="${naam}"]`);
      if (!el) return;
      const r = el.getBoundingClientRect();
      const vlek = document.createElement('div');
      vlek.setAttribute('aria-hidden', 'true');
      Object.assign(vlek.style, {
        position: 'absolute',
        left: `${r.x - marge}px`,
        top: `${r.y - marge}px`,
        width: `${r.width + marge * 2}px`,
        height: `${r.height + marge * 2}px`,
        background:
          'radial-gradient(ellipse at 35% 40%, rgba(20,15,10,0.97) 0%, rgba(20,15,10,0.94) 55%, rgba(20,15,10,0.80) 75%, rgba(20,15,10,0) 100%)',
        borderRadius: '46% 54% 61% 39% / 52% 44% 56% 48%',
        zIndex: '999',
      });
      document.body.appendChild(vlek);
    });
  }, { veldnamen: onleesbareVeldnamen, marge: VLEK_MARGE });
  await page.screenshot({ path: bestandspad, type: 'png' });
  const buffer = fs.readFileSync(bestandspad);
  return {
    rects,
    info: {
      bestand: bestandspad.replace(/\\/g, '/'),
      formaat: 'png',
      breedte: ARTBOARD.width,
      hoogte: ARTBOARD.height,
      bytes: buffer.length,
      sha256: crypto.createHash('sha256').update(buffer).digest('hex'),
    },
  };
}

async function verwerkOnleesbaarDocument(id, onleesbareVeldnamen) {
  const doc = byId[id];
  const bestandspad = path.join(AFBEELDINGEN_DIR, `${id}.png`);
  const { rects, info } = await renderEnMeetMetOnleesbareVelden(doc, onleesbareVeldnamen, bestandspad);
  voegRechthoekenToe(doc, rects);
  doc.afbeelding = info;
}

async function verwerkVariantDocument(id) {
  const doc = byId[id];
  const kandidaten = [];
  let gekozen = null;
  for (const variant of VARIANTEN[id]) {
    const bestandspad = path.join(VARIANTEN_DIR, `${id}-${variant.naam}.jpg`);
    const { rects, info } = await renderEnMeet(doc, variant.opts, 'jpeg', variant.jpegQuality, bestandspad);
    const kandidaat = { naam: variant.naam, opts: variant.opts, jpegQuality: variant.jpegQuality, ...info };
    kandidaten.push(kandidaat);
    if (variant.gekozen) gekozen = { rects, info };
  }
  // Voorlopige bronafbeelding: dezelfde render als de gekozen kandidaat, nu naar de definitieve
  // (niet-variant-)bestandsnaam. Geen nieuwe render nodig; de kandidaat is al exact dezelfde HTML.
  const definitiefPad = path.join(AFBEELDINGEN_DIR, `${id}.jpg`);
  fs.copyFileSync(gekozen.info.bestand, definitiefPad);
  const definitiefInfo = { ...gekozen.info, bestand: definitiefPad.replace(/\\/g, '/') };
  voegRechthoekenToe(doc, gekozen.rects);
  doc.afbeelding = { ...definitiefInfo, voorlopig: true, kandidaatNaam: VARIANTEN[id].find((v) => v.gekozen).naam };
  return { id, kandidaten };
}

const kandidatenRapport = [];
await verwerkEenvoudigDocument('factuur-01-digitaal');
kandidatenRapport.push(await verwerkVariantDocument('factuur-02-gescand'));
kandidatenRapport.push(await verwerkVariantDocument('bon-03-kassabon'));
await verwerkEenvoudigDocument('pakbon-04-handschrift');
await verwerkEenvoudigDocument('factuur-05-fout');
await verwerkOnleesbaarDocument('factuur-06-onleesbaar', ['nummer', 'bedragExclBtw']);

fs.writeFileSync(DATA_PAD, `${JSON.stringify(data, null, 2)}\n`);
console.log(`Bijgewerkt: ${DATA_PAD} (afbeeldingen + rechthoeken toegevoegd).`);

fs.writeFileSync(
  KANDIDATEN_PAD,
  `${JSON.stringify(
    {
      toelichting:
        'Kandidaten voor document 2 en 3, niet definitief. Dave kiest er een per document; ' +
        '"gekozen" in deze lijst is Claude\'s voorlopige keuze, gebruikt om de overige Fase ' +
        '1-opleveringen (rechthoeken, checksum, bestandsgrootte) te kunnen tonen.',
      documenten: kandidatenRapport,
    },
    null,
    2,
  )}\n`,
);
console.log(`Geschreven: ${KANDIDATEN_PAD}.`);

for (const doc of data.documenten) {
  const uitPad = path.join(RECHTHOEKEN_DIR, `${doc.id}-rechthoeken.png`);
  await tekenRechthoeken(doc, doc.afbeelding.bestand, uitPad);
  console.log(`Geschreven: ${uitPad}.`);
}

await browser.close();
console.log('Klaar.');

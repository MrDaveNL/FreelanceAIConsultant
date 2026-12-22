// Bewijst dat de dataLayer-events van de AI documentherkenning demo (planning/
// briefing-03-ai-documentherkenning-demo.md, Fase 5) geen documentwaarde of modeluitvoer
// meesturen, en dat er nergens status in de querystring of het fragment terechtkomt. Scant de
// daadwerkelijke componentbron (geen herimplementatie), zelfde opzet als
// scripts/finance-dashboard-tracking.test.mjs. Zie planning/analytics-events.md voor de event- en
// parameternamen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lezen = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const COMPONENT_PAD = 'src/components/DocumentHerkenning.astro';
const PAGINA_PADEN = ['src/pages/tools/ai-invoice-data-extraction.astro', 'src/pages/nl/tools/factuurherkenning-met-ai.astro'];

const TOEGESTANE_SLEUTELS = new Set(['event', 'language', 'document', 'field']);

// Ruwe dataset-/modeluitvoervelden (src/data/tools/documentherkenning-demo-data.json,
// documentherkenning-model-output.json, src/lib/document-compare.js) die nooit in een event mogen
// staan, ook niet onder een andere naam, plus alles wat op een URL of op status in de adresbalk
// wijst. 'document' en 'field' zelf zijn toegestane sleutels (een documentId/veldnaam, geen
// waarde) en staan dus niet in deze lijst.
const VERBODEN_FRAGMENTEN = [
  'waarde',
  'weergave',
  'gelezen',
  'aiWaarde',
  'aiUitvoer',
  'ruweUitvoer',
  'modelDoc',
  'leverancier',
  'klant',
  'adres',
  'iban',
  'kvk',
  'telefoon',
  'omschrijving',
  'rechthoek',
  'img.src',
  'img.alt',
  'location.',
  'page_location',
  'url:',
  'href',
];

function vindDataLayerPushBlokken(tekst) {
  const regex = /\.dataLayer\.push\(\{([\s\S]*?)\}\);/g;
  const blokken = [];
  let match;
  while ((match = regex.exec(tekst)) !== null) blokken.push(match[1]);
  return blokken;
}

function vindPushEventAanroepen(tekst) {
  const regex = /pushEvent\('([^']+)'(?:,\s*\{([\s\S]*?)\})?\)/g;
  const aanroepen = [];
  let match;
  while ((match = regex.exec(tekst)) !== null) aanroepen.push({ naam: match[1], extra: match[2] ?? '' });
  return aanroepen;
}

function sleutelsIn(blokTekst) {
  const regex = /(^|[{,\s])([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g;
  const sleutels = [];
  let match;
  while ((match = regex.exec(blokTekst)) !== null) sleutels.push(match[2]);
  return sleutels;
}

const COMPONENT_EVENTS = ['dh_viewed', 'dh_document_selected', 'dh_field_selected', 'dh_raw_output_opened', 'dh_zoom_used'];

test('DocumentHerkenning.astro bevat alle vijf demo-events', () => {
  const bron = lezen(COMPONENT_PAD);
  const gevondenEvents = vindPushEventAanroepen(bron).map((a) => a.naam);
  for (const naam of COMPONENT_EVENTS) {
    assert.ok(gevondenEvents.includes(naam), `event '${naam}' ontbreekt in DocumentHerkenning.astro`);
  }
  assert.ok(gevondenEvents.length >= COMPONENT_EVENTS.length, `minder pushEvent(...)-aanroepen (${gevondenEvents.length}) dan verwachte events (${COMPONENT_EVENTS.length})`);
});

test('elk dataLayer.push-blok in DocumentHerkenning.astro gebruikt alleen toegestane sleutels', () => {
  const bron = lezen(COMPONENT_PAD);
  const blokken = vindDataLayerPushBlokken(bron);
  // pushEvent(event, extra) pusht zelf { event, language: locale, ...extra } - dat blok zelf staat
  // hier ook in en moet ook door de sleutelcheck heen (event/language zijn toegestaan).
  assert.ok(blokken.length >= 1, 'geen dataLayer.push-blok gevonden in DocumentHerkenning.astro');
  for (const blok of blokken) {
    for (const sleutel of sleutelsIn(blok)) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `onverwachte sleutel '${sleutel}' in een dataLayer-event van DocumentHerkenning.astro: ${blok.trim()}`);
    }
  }
});

test('elke pushEvent(...)-aanroep in DocumentHerkenning.astro gebruikt alleen toegestane extra-sleutels', () => {
  const bron = lezen(COMPONENT_PAD);
  const aanroepen = vindPushEventAanroepen(bron);
  for (const { naam, extra } of aanroepen) {
    for (const sleutel of sleutelsIn(extra)) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `onverwachte sleutel '${sleutel}' bij pushEvent('${naam}', ...)`);
    }
  }
});

test('geen dataLayer-event in DocumentHerkenning.astro bevat een documentwaarde, modeluitvoer of URL', () => {
  const bron = lezen(COMPONENT_PAD);
  const aanroepen = vindPushEventAanroepen(bron);
  for (const { naam, extra } of aanroepen) {
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(!extra.includes(fragment), `verboden fragment '${fragment}' bij pushEvent('${naam}', ...): ${extra.trim()}`);
    }
  }
  const blokken = vindDataLayerPushBlokken(bron);
  for (const blok of blokken) {
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(!blok.includes(fragment), `verboden fragment '${fragment}' gevonden in een dataLayer-event: ${blok.trim()}`);
    }
  }
});

test('DocumentHerkenning.astro zet nergens status in de querystring of het fragment', () => {
  const bron = lezen(COMPONENT_PAD);
  const VERBODEN_URL_PATRONEN = ['location.search', 'location.hash', 'pushState', 'replaceState', 'URLSearchParams', 'history.'];
  for (const patroon of VERBODEN_URL_PATRONEN) {
    assert.ok(!bron.includes(patroon), `'${patroon}' gevonden in DocumentHerkenning.astro - de documentkeuze mag alleen in het geheugen staan`);
  }
});

test('elke toolpagina bevat het dh_tool_click-event, alleen met taal', () => {
  for (const pad of PAGINA_PADEN) {
    const bron = lezen(pad);
    const blokken = vindDataLayerPushBlokken(bron);
    const toolBlokken = blokken.filter((blok) => blok.includes("event: 'dh_tool_click'"));
    assert.equal(toolBlokken.length, 1, `${pad}: verwacht precies 1 dh_tool_click-blok`);
    for (const sleutel of sleutelsIn(toolBlokken[0])) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `${pad}: onverwachte sleutel '${sleutel}' bij dh_tool_click`);
    }
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(!toolBlokken[0].includes(fragment), `${pad}: verboden fragment '${fragment}' bij dh_tool_click`);
    }
  }
});

test('dh_tool_click zit alleen op de links naar de twee andere tools, niet op de inzicht-links', () => {
  for (const pad of PAGINA_PADEN) {
    const bron = lezen(pad);
    assert.match(bron, /data-dh-tool-link=\{item\.id === 'finance-dashboard-demo' \|\| item\.id === 'roi-calculator' \? '' : undefined\}/, `${pad}: data-dh-tool-link staat niet (meer) exact op de twee toolverwijzingen`);
  }
});

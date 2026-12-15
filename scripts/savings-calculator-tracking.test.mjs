// Bewijst dat de vijf nieuwe dataLayer-events van de AI ROI calculator geen invoerwaarde, geen
// uitkomst en geen URL meesturen. Scant de daadwerkelijke component-bron (geen herimplementatie),
// zodat een latere, per ongeluk toegevoegde parameter dit faalt. Zie planning/analytics-events.md.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const componentPath = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'src/components/SavingsCalculator.astro',
);
const bron = readFileSync(componentPath, 'utf8');

const VERWACHTE_EVENTS = [
  'tool_started',
  'tool_result_shown',
  'tool_scenario_changed',
  'tool_process_added',
  'tool_print_view_opened',
];

const TOEGESTANE_SLEUTELS = new Set(['event', 'language', 'process_count', 'scenario']);

// Invoervelden en uitkomst-sleutels die nooit in een event mogen staan, ook niet onder een
// andere naam - deze lijst dekt zowel de ruwe veldnamen (SavingsCalculator.astro) als de
// berekende resultaatvelden (savings-calculator.js).
const VERBODEN_FRAGMENTEN = [
  'medewerkers',
  'urenPerWeek',
  'kostenPerUur',
  'deelAi',
  'eenmaligeKosten',
  'doorlopendeKostenPerMaand',
  'werkwekenPerJaar',
  'naamId',
  'eigenNaam',
  'bespaardeUren',
  'brutoBesparing',
  'nettoJaar1',
  'netto3Jaar',
  'terugverdientijd',
  'location.',
  'page_location',
  'url:',
  'href',
];

function vindDataLayerPushBlokken(tekst) {
  const regex = /window\.dataLayer\.push\(\{([\s\S]*?)\}\);/g;
  const blokken = [];
  let match;
  while ((match = regex.exec(tekst)) !== null) {
    blokken.push(match[1]);
  }
  return blokken;
}

function sleutelsIn(blokTekst) {
  const regex = /(^|[{,\s])([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g;
  const sleutels = [];
  let match;
  while ((match = regex.exec(blokTekst)) !== null) {
    sleutels.push(match[2]);
  }
  return sleutels;
}

test('SavingsCalculator.astro bevat alle vijf tool-events', () => {
  const blokken = vindDataLayerPushBlokken(bron);
  const gevondenEvents = blokken
    .map((blok) => blok.match(/event:\s*'([^']+)'/)?.[1])
    .filter(Boolean);
  for (const naam of VERWACHTE_EVENTS) {
    assert.ok(gevondenEvents.includes(naam), `event '${naam}' ontbreekt in SavingsCalculator.astro`);
  }
});

test('elk dataLayer.push-blok in SavingsCalculator.astro gebruikt alleen toegestane sleutels', () => {
  const blokken = vindDataLayerPushBlokken(bron);
  assert.ok(blokken.length >= VERWACHTE_EVENTS.length, 'minder push-blokken gevonden dan verwachte events');

  for (const blok of blokken) {
    const sleutels = sleutelsIn(blok);
    for (const sleutel of sleutels) {
      assert.ok(
        TOEGESTANE_SLEUTELS.has(sleutel),
        `onverwachte sleutel '${sleutel}' in een dataLayer-event: ${blok.trim()}`,
      );
    }
  }
});

test('geen dataLayer.push-blok in SavingsCalculator.astro bevat een invoerwaarde, uitkomst of URL', () => {
  const blokken = vindDataLayerPushBlokken(bron);
  for (const blok of blokken) {
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(
        !blok.includes(fragment),
        `verboden fragment '${fragment}' gevonden in een dataLayer-event: ${blok.trim()}`,
      );
    }
  }
});

test('bestaande cta_click/contact_click-events blijven ongewijzigd (geen URL-parameter)', () => {
  const analyticsPath = path.join(
    path.dirname(fileURLToPath(import.meta.url)),
    '..',
    'src/components/AnalyticsEvents.astro',
  );
  const analyticsBron = readFileSync(analyticsPath, 'utf8');
  const blokken = vindDataLayerPushBlokken(analyticsBron);
  assert.equal(blokken.length, 3, 'AnalyticsEvents.astro zou nog steeds drie dataLayer.push-aanroepen moeten hebben');
  for (const blok of blokken) {
    assert.ok(!blok.includes('location.'), `cta_click/contact_click bevat onverwacht een URL: ${blok.trim()}`);
  }
});

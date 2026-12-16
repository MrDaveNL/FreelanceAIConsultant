// Bewijst dat de dataLayer-events van de AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md,
// Fase 4) geen bedrag, klant-/leveranciersnummer of andere waarde uit de dataset meesturen, en dat
// er nergens status in de querystring of het fragment terechtkomt. Scant de daadwerkelijke
// componentbron (geen herimplementatie), zelfde opzet als scripts/savings-calculator-tracking.test.mjs.
// Zie planning/analytics-events.md voor de event- en parameternamen.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const lezen = (rel) => readFileSync(path.join(ROOT, rel), 'utf8');

const DASHBOARD_PAD = 'src/components/FinanceDashboard.astro';
const PAGINA_PADEN = ['src/pages/tools/ai-finance-dashboard.astro', 'src/pages/nl/tools/financieel-dashboard-met-ai.astro'];
const OVERZICHT_PADEN = ['src/pages/tools/index.astro', 'src/pages/nl/tools/index.astro'];

const TOEGESTANE_SLEUTELS = new Set(['event', 'language', 'card', 'period', 'scenario']);

// Ruwe dataset-/configuratievelden (src/lib/finance-dashboard-view.js, finance-dashboard-config.js)
// die nooit in een event mogen staan, ook niet onder een andere naam, plus alles wat op een URL of
// op status in de adresbalk wijst.
const VERBODEN_FRAGMENTEN = [
  'bedrag',
  'leverancierNummer',
  'klantNummer',
  'dagenOpen',
  'totaalOpenstaand',
  'aantalOpenPosten',
  'ouderdomsklassen',
  'saldo',
  'ondergrens',
  'bovengrens',
  'ontvangsten',
  'uitgaven',
  'werkelijk',
  'budget',
  'afwijkingPercentage',
  'omzet',
  'debiteurenOpenstaand',
  'gemiddeldeBetaaltermijnDagen',
  'aandeelAutomatischVerwerkt',
  'uurMaandafsluiting',
  'zonderAiUur',
  'metAiUur',
  'totaalUurZonderAi',
  'totaalUurMetAi',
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

function sleutelsIn(blokTekst) {
  const regex = /(^|[{,\s])([a-zA-Z_][a-zA-Z0-9_]*)\s*:/g;
  const sleutels = [];
  let match;
  while ((match = regex.exec(blokTekst)) !== null) sleutels.push(match[2]);
  return sleutels;
}

const DASHBOARD_EVENTS = [
  'fd_viewed',
  'fd_period_changed',
  'fd_scenario_changed',
  'fd_detail_opened',
  'fd_list_expanded',
  'fd_table_view_opened',
  'fd_print_view_opened',
];

test('FinanceDashboard.astro bevat alle zeven dashboard-events', () => {
  const bron = lezen(DASHBOARD_PAD);
  const gevondenEvents = vindPushEventAanroepen(bron).map((a) => a.naam);
  for (const naam of DASHBOARD_EVENTS) {
    assert.ok(gevondenEvents.includes(naam), `event '${naam}' ontbreekt in FinanceDashboard.astro`);
  }
});

test('elk dataLayer.push-blok in FinanceDashboard.astro gebruikt alleen toegestane sleutels', () => {
  const bron = lezen(DASHBOARD_PAD);
  const blokken = vindDataLayerPushBlokken(bron);
  // pushEvent(event, extra) pusht zelf { event, language, ...extra } - dat blok zelf staat hier ook
  // in en moet ook door de sleutelcheck heen (event/language zijn toegestaan).
  assert.ok(blokken.length >= 1, 'geen dataLayer.push-blok gevonden in FinanceDashboard.astro');
  for (const blok of blokken) {
    for (const sleutel of sleutelsIn(blok)) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `onverwachte sleutel '${sleutel}' in een dataLayer-event van FinanceDashboard.astro: ${blok.trim()}`);
    }
  }
});

function vindPushEventAanroepen(tekst) {
  const regex = /pushEvent\('([^']+)'(?:,\s*\{([\s\S]*?)\})?\)/g;
  const aanroepen = [];
  let match;
  while ((match = regex.exec(tekst)) !== null) aanroepen.push({ naam: match[1], extra: match[2] ?? '' });
  return aanroepen;
}

test('elke pushEvent(...)-aanroep in FinanceDashboard.astro gebruikt alleen toegestane extra-sleutels', () => {
  const bron = lezen(DASHBOARD_PAD);
  const aanroepen = vindPushEventAanroepen(bron);
  for (const { naam, extra } of aanroepen) {
    for (const sleutel of sleutelsIn(extra)) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `onverwachte sleutel '${sleutel}' bij pushEvent('${naam}', ...)`);
    }
  }
  assert.ok(aanroepen.length >= DASHBOARD_EVENTS.length, `minder pushEvent(...)-aanroepen (${aanroepen.length}) dan verwachte events (${DASHBOARD_EVENTS.length})`);
});

test('geen dataLayer-event in FinanceDashboard.astro bevat een dataset-waarde of een URL', () => {
  const bron = lezen(DASHBOARD_PAD);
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

test('FinanceDashboard.astro zet nergens status in de querystring of het fragment', () => {
  const bron = lezen(DASHBOARD_PAD);
  const VERBODEN_URL_PATRONEN = ['location.search', 'location.hash', 'pushState', 'replaceState', 'URLSearchParams', 'history.'];
  for (const patroon of VERBODEN_URL_PATRONEN) {
    assert.ok(!bron.includes(patroon), `'${patroon}' gevonden in FinanceDashboard.astro - periode/scenario mogen alleen in het geheugen staan`);
  }
});

test('elke toolpagina bevat het fd_roi_calculator_click-event, alleen met taal', () => {
  for (const pad of PAGINA_PADEN) {
    const bron = lezen(pad);
    const blokken = vindDataLayerPushBlokken(bron);
    const roiBlokken = blokken.filter((blok) => blok.includes("event: 'fd_roi_calculator_click'"));
    assert.equal(roiBlokken.length, 1, `${pad}: verwacht precies 1 fd_roi_calculator_click-blok`);
    for (const sleutel of sleutelsIn(roiBlokken[0])) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `${pad}: onverwachte sleutel '${sleutel}' bij fd_roi_calculator_click`);
    }
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(!roiBlokken[0].includes(fragment), `${pad}: verboden fragment '${fragment}' bij fd_roi_calculator_click`);
    }
  }
});

test('elke toolsoverzichtspagina bevat tools_overview_card_click met alleen taal en card', () => {
  for (const pad of OVERZICHT_PADEN) {
    const bron = lezen(pad);
    const blokken = vindDataLayerPushBlokken(bron);
    const kaartBlokken = blokken.filter((blok) => blok.includes("event: 'tools_overview_card_click'"));
    assert.equal(kaartBlokken.length, 1, `${pad}: verwacht precies 1 tools_overview_card_click-blok`);
    for (const sleutel of sleutelsIn(kaartBlokken[0])) {
      assert.ok(TOEGESTANE_SLEUTELS.has(sleutel), `${pad}: onverwachte sleutel '${sleutel}' bij tools_overview_card_click`);
    }
    // 'card' hier is een routeId (template-expressie), geen letterlijk dataset-veld - de bron bevat
    // alleen de attribuutlezing, geen van de verboden fragmenten hieronder.
    for (const fragment of VERBODEN_FRAGMENTEN) {
      assert.ok(!kaartBlokken[0].includes(fragment), `${pad}: verboden fragment '${fragment}' bij tools_overview_card_click`);
    }
  }
});

test('bestaande cta_click/contact_click-events blijven ongewijzigd (geen URL-parameter)', () => {
  const analyticsBron = lezen('src/components/AnalyticsEvents.astro');
  const blokken = vindDataLayerPushBlokken(analyticsBron);
  assert.equal(blokken.length, 3, 'AnalyticsEvents.astro zou nog steeds drie dataLayer.push-aanroepen moeten hebben');
  for (const blok of blokken) {
    assert.ok(!blok.includes('location.'), `cta_click/contact_click bevat onverwacht een URL: ${blok.trim()}`);
  }
});

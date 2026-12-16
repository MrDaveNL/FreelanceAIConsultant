// Fase 3, herstelpunt 2: bewijst dat finance-dashboard-format.js voor NL en EN exact dezelfde
// getalnotatie geeft als de bestaande opmaak van de site (src/data/prijzen.ts, formatEur) en van
// de AI ROI calculator (src/lib/savings-calculator.js). De AI ROI calculator wordt hier alleen
// gelezen (geïmporteerd), niet gewijzigd: finance-dashboard-format.js importeert bewust niet uit
// savings-calculator.js of prijzen.ts (zie het eigen bestandscommentaar daar - de calculator mag
// niet wijzigen, en prijzen.ts bevat Dave's eigen tarieven, die nooit in de bundel van deze
// nieuwe tool terecht mogen komen). Dit bestand is dus de enige plek die beide onafhankelijke
// implementaties naast elkaar legt.
//
// src/data/prijzen.ts is TypeScript en wordt hier niet geïmporteerd (geen TS-loader in
// `node --test`); in plaats daarvan volgt deze test hetzelfde precedent als
// scripts/savings-calculator.test.mjs (test "getalnotatie volgt de taal"): letterlijke, met de
// hand nagerekende voorbeelden in de notatie die formatEur daar al vastlegt.
//
// Gebruik: node --test scripts/finance-dashboard-format.test.mjs (of via `npm test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  formatGetal,
  formatEuro,
  formatPercent,
  formatPercentMetTeken,
  formatDagen,
  formatUur,
  formatVerschilGetal,
  formatVerschilEuro,
  formatVerschilPercentpunt,
  formatVerschilDagen,
  formatVerschilUur,
  formatDatum,
} from '../src/lib/finance-dashboard-format.js';
import { formatEuro as calculatorFormatEuro, formatUren as calculatorFormatUren } from '../src/lib/savings-calculator.js';

// --- Kruiscontrole met de AI ROI calculator (zelfde invoer, moet byte-identieke uitvoer geven) --

test('formatEuro geeft voor elke invoer exact dezelfde tekst als savings-calculator.js (formatEuro)', () => {
  for (const bedrag of [0, 1, 12420, 548821, -1590, -1, 999, 1000, 1234567]) {
    for (const locale of ['nl', 'en']) {
      assert.equal(formatEuro(bedrag, locale), calculatorFormatEuro(bedrag, locale), `bedrag=${bedrag} locale=${locale}`);
    }
  }
});

test('formatGetal geeft voor elke invoer exact dezelfde tekst als savings-calculator.js (formatUren)', () => {
  for (const getal of [0, 1, 276, 10000, 93, 47]) {
    for (const locale of ['nl', 'en']) {
      assert.equal(formatGetal(getal, locale), calculatorFormatUren(getal, locale), `getal=${getal} locale=${locale}`);
    }
  }
});

test('afronding op hele getallen gebeurt pas bij het formatteren, net als in de calculator', () => {
  assert.equal(formatEuro(1234.6, 'nl'), '€1.235');
  assert.equal(formatGetal(93.49, 'nl'), '93');
});

// --- Letterlijke notatie, zoals formatEur (src/data/prijzen.ts) en savings-calculator.js hem al
// vastleggen: NL duizendtallen met een punt, EN met een komma, geen spatie na het euroteken ------

test('NL: duizendtallen met een punt, geen spatie na het euroteken (volgt formatEur uit src/data/prijzen.ts)', () => {
  assert.equal(formatEuro(12420, 'nl'), '€12.420');
  assert.equal(formatEuro(548821, 'nl'), '€548.821');
  assert.equal(formatEuro(-1590, 'nl'), '€-1.590');
  assert.equal(formatGetal(1234, 'nl'), '1.234');
});

test('EN: duizendtallen met een komma, geen spatie na het euroteken', () => {
  assert.equal(formatEuro(12420, 'en'), '€12,420');
  assert.equal(formatEuro(548821, 'en'), '€548,821');
  assert.equal(formatEuro(-1590, 'en'), '€-1,590');
  assert.equal(formatGetal(1234, 'en'), '1,234');
});

test('NL: decimaalteken is een komma (percentages), EN een punt', () => {
  assert.equal(formatPercent(0.933, 'nl'), '93,3%');
  assert.equal(formatPercent(0.933, 'en'), '93.3%');
  assert.equal(formatPercentMetTeken(0.152, 'nl'), '+15,2%');
  assert.equal(formatPercentMetTeken(-0.152, 'en'), '-15.2%');
  assert.equal(formatPercentMetTeken(0, 'nl'), '0%');
});

test('verschiltekst krijgt een expliciet teken, zelfde duizendtal-/decimaalnotatie als hierboven', () => {
  assert.equal(formatVerschilGetal(1234, 'nl'), '+1.234');
  assert.equal(formatVerschilGetal(-567, 'en'), '-567');
  assert.equal(formatVerschilGetal(0, 'nl'), '0');
  assert.equal(formatVerschilEuro(1234, 'nl'), '+€1.234');
  assert.equal(formatVerschilEuro(-1234, 'en'), '-€1,234');
  assert.equal(formatVerschilPercentpunt(0.012, 'nl'), '+1,2pp');
  assert.equal(formatVerschilPercentpunt(-0.012, 'en'), '-1.2pp');
});

test('verschilfuncties geven null door als er geen vorige maand is (eerste maand van de dataset)', () => {
  assert.equal(formatVerschilGetal(null, 'nl'), null);
  assert.equal(formatVerschilEuro(undefined, 'en'), null);
  assert.equal(formatVerschilPercentpunt(null, 'nl'), null);
  assert.equal(formatVerschilDagen(null, 'nl'), null);
  assert.equal(formatVerschilUur(null, 'en'), null);
});

test('dagen/uur: enkelvoud/meervoud volgt de taal, los van de duizendtalnotatie hierboven', () => {
  assert.equal(formatDagen(1, 'nl'), '1 dagen');
  assert.equal(formatDagen(1, 'en'), '1 day');
  assert.equal(formatDagen(2, 'en'), '2 days');
  assert.equal(formatUur(1, 'nl'), '1 uur');
  assert.equal(formatUur(1, 'en'), '1 hour');
  assert.equal(formatUur(2, 'en'), '2 hours');
  assert.equal(formatVerschilDagen(1, 'en'), '+1 day');
  assert.equal(formatVerschilDagen(-2, 'nl'), '-2 dagen');
  assert.equal(formatVerschilUur(1, 'en'), '+1 hour');
});

test('formatDatum volgt de taal: NL "8 augustus 2026", EN "August 8, 2026"', () => {
  assert.equal(formatDatum('2026-08-08', 'nl'), '8 augustus 2026');
  assert.equal(formatDatum('2026-08-08', 'en'), 'August 8, 2026');
  assert.equal(formatDatum('2026-01-01', 'nl'), '1 januari 2026');
});

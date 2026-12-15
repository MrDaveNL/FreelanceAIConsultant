// Herstelpunt Fase 4: de gedeelde berekening staat in het URL-fragment, niet in de querystring.
// Dekt scripts/savings-calculator-share.test.mjs's eisen: geen invoer in location.search (hier
// bewezen doordat serialiseerNaarFragment() alleen een fragment-payload teruggeeft, nooit zelf
// een '?'-string bouwt), een kapot of gemanipuleerd fragment valt terug op null (= het
// voorbeeld, geen fout), en waarden uit het fragment lopen door dezelfde valideerInvoer() als
// gewone invoer.
import test from 'node:test';
import assert from 'node:assert/strict';
import { serialiseerNaarFragment, parseerFragment } from '../src/lib/savings-calculator-share.js';
import { valideerInvoer } from '../src/lib/savings-calculator.js';

const BEKENDE_PROCES_IDS = ['factuurverwerking', 'offertes-opstellen', 'eigen-proces'];
const SCENARIO_NAMEN = ['voorzichtig', 'realistisch', 'ambitieus'];

// Zelfde omzetting als leesGetal() in SavingsCalculator.astro: lege string wordt undefined,
// anders Number(raw) - zo doorloopt een fragment-waarde in deze test exact hetzelfde pad als
// een door de bezoeker getypte waarde.
function naarGetal(raw) {
  return raw === '' || raw === undefined ? undefined : Number(raw);
}

function naarInvoer(gegevens) {
  const processenRuw = gegevens.processen;
  return {
    processen: processenRuw.map((p) => ({
      medewerkers: naarGetal(p.medewerkers),
      urenPerWeek: naarGetal(p.urenPerWeek),
      kostenPerUur: naarGetal(p.kostenPerUur),
      deelAi: naarGetal(p.deelAi),
    })),
    werkwekenPerJaar: naarGetal(gegevens.werkwekenPerJaar),
    eenmaligeKosten: naarGetal(gegevens.eenmaligeKosten),
    doorlopendeKostenPerMaand: naarGetal(gegevens.doorlopendeKostenPerMaand),
  };
}

test('serialiseerNaarFragment geeft een kale payload terug, nooit een "?"-string of een URL', () => {
  const payload = serialiseerNaarFragment('realistisch', {
    werkwekenPerJaar: 46,
    eenmaligeKosten: 1000,
    doorlopendeKostenPerMaand: 50,
    processenRuw: [{ naamId: 'factuurverwerking', eigenNaam: '', medewerkers: 3, urenPerWeek: 5, kostenPerUur: 45, deelAi: 40 }],
  });
  assert.ok(!payload.startsWith('?'), 'payload mag geen "?" bevatten, dat hoort niet bij een fragment');
  assert.ok(!payload.includes('#'), 'payload mag zelf geen "#" bevatten');
  assert.ok(!payload.includes('http'), 'payload is geen complete URL');
  assert.match(payload, /(^|&)s=realistisch(&|$)/);
});

test('round-trip: serialiseren en weer parsen geeft dezelfde invoer terug', () => {
  const origineel = {
    scenario: 'ambitieus',
    werkwekenPerJaar: 40,
    eenmaligeKosten: 2500,
    doorlopendeKostenPerMaand: 100,
    processenRuw: [
      { naamId: 'factuurverwerking', eigenNaam: '', medewerkers: 4, urenPerWeek: 6, kostenPerUur: 50, deelAi: 35 },
      { naamId: 'eigen-proces', eigenNaam: 'Voorraadcontrole', medewerkers: 2, urenPerWeek: 3, kostenPerUur: 60, deelAi: 20 },
    ],
  };
  const payload = serialiseerNaarFragment(origineel.scenario, origineel);
  const teruggelezen = parseerFragment(payload, BEKENDE_PROCES_IDS, SCENARIO_NAMEN);

  assert.equal(teruggelezen.scenario, 'ambitieus');
  assert.equal(teruggelezen.werkwekenPerJaar, '40');
  assert.equal(teruggelezen.eenmaligeKosten, '2500');
  assert.equal(teruggelezen.doorlopendeKostenPerMaand, '100');
  assert.equal(teruggelezen.processen.length, 2);
  assert.equal(teruggelezen.processen[0].naamId, 'factuurverwerking');
  assert.equal(teruggelezen.processen[0].kostenPerUur, '50');
  assert.equal(teruggelezen.processen[1].naamId, 'eigen-proces');
  assert.equal(teruggelezen.processen[1].eigenNaam, 'Voorraadcontrole');
  assert.equal(teruggelezen.processen[1].deelAi, '20');
});

test('leeg of ontbrekend fragment geeft null (val terug op het voorbeeld, geen fout)', () => {
  assert.equal(parseerFragment('', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null);
  assert.equal(parseerFragment(undefined, BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null);
  assert.equal(parseerFragment(null, BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null);
});

test('ontbrekend of ongeldig aantal processen (pn) geeft null, geen worp', () => {
  assert.equal(parseerFragment('s=realistisch', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null, 'geen pn aanwezig');
  assert.equal(parseerFragment('pn=0', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null, 'pn onder de ondergrens');
  assert.equal(parseerFragment('pn=9', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null, 'pn boven de bovengrens (max 8)');
  assert.equal(parseerFragment('pn=abc', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null, 'pn is geen getal');
  assert.equal(parseerFragment('pn=2.5', BEKENDE_PROCES_IDS, SCENARIO_NAMEN), null, 'pn is geen geheel getal');
  assert.doesNotThrow(() => parseerFragment('%ZZ', BEKENDE_PROCES_IDS, SCENARIO_NAMEN));
});

test('een onbekend of gemanipuleerd naamId valt terug op het eerste bekende proces, geen fout', () => {
  const gegevens = parseerFragment('pn=1&p0_naam=<script>kwaad</script>&p0_m=3', BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  assert.ok(gegevens);
  assert.equal(gegevens.processen[0].naamId, BEKENDE_PROCES_IDS[0]);
});

test('een onbekend scenario valt terug op undefined (de aanroeper houdt dan het huidige scenario aan)', () => {
  const gegevens = parseerFragment('pn=1&s=onzin&p0_naam=factuurverwerking', BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  assert.ok(gegevens);
  assert.equal(gegevens.scenario, undefined);
});

test('ontbrekende velden worden lege string, niet undefined of een worp', () => {
  const gegevens = parseerFragment('pn=1&p0_naam=factuurverwerking', BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  assert.equal(gegevens.processen[0].medewerkers, '');
  assert.equal(gegevens.processen[0].urenPerWeek, '');
  assert.equal(gegevens.werkwekenPerJaar, '');
});

test('geldige waarden uit het fragment lopen zonder fouten door dezelfde valideerInvoer() als gewone invoer', () => {
  const payload = serialiseerNaarFragment('realistisch', {
    werkwekenPerJaar: 46,
    eenmaligeKosten: 1000,
    doorlopendeKostenPerMaand: 50,
    processenRuw: [{ naamId: 'factuurverwerking', eigenNaam: '', medewerkers: 3, urenPerWeek: 5, kostenPerUur: 45, deelAi: 40 }],
  });
  const gegevens = parseerFragment(payload, BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  const fouten = valideerInvoer(naarInvoer(gegevens));
  assert.deepEqual(fouten, []);
});

test('een gemanipuleerde, ongeldige waarde in het fragment geeft dezelfde foutmelding als gewone invoer', () => {
  // kostenPerUur=abc wordt Number('abc') = NaN, exact zoals wanneer een bezoeker zelf "abc" in
  // dat veld typt - valideerGetal() behandelt NaN als VERPLICHT (zie savings-calculator.js),
  // dus dezelfde foutcode als bij gewone invoer, niet stilzwijgend genegeerd.
  const gegevens = parseerFragment('pn=1&p0_naam=factuurverwerking&p0_m=3&p0_u=5&p0_k=abc&p0_d=40', BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  const fouten = valideerInvoer(naarInvoer(gegevens));
  assert.ok(fouten.some((f) => f.veld === 'kostenPerUur' && f.code === 'VERPLICHT'));
});

test('een negatief of te hoog getal in het fragment geeft dezelfde grensfout als gewone invoer', () => {
  const gegevens = parseerFragment('pn=1&p0_naam=factuurverwerking&p0_m=99999&p0_u=5&p0_k=45&p0_d=40', BEKENDE_PROCES_IDS, SCENARIO_NAMEN);
  const fouten = valideerInvoer(naarInvoer(gegevens));
  assert.ok(fouten.some((f) => f.veld === 'medewerkers' && f.code === 'TE_HOOG'));
});

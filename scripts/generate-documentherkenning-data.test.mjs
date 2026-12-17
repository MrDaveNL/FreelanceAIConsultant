// Gebruik: node --test scripts/generate-documentherkenning-data.test.mjs (of via `npm test`, dat
// alle scripts/*.test.mjs oppakt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genereerDocumenten, OUTPUT_PAD } from './generate-documentherkenning-data.mjs';
import { mulberry32 } from '../src/lib/document-herkenning-config.js';

test('mulberry32 is deterministisch: dezelfde seed geeft dezelfde reeks', () => {
  const a = mulberry32(130626);
  const b = mulberry32(130626);
  const reeksA = Array.from({ length: 5 }, () => a());
  const reeksB = Array.from({ length: 5 }, () => b());
  assert.deepEqual(reeksA, reeksB);
});

test('twee keer genereren geeft dezelfde documenten en dezelfde juiste waarden (JSON-gelijk)', () => {
  const eerste = JSON.stringify(genereerDocumenten());
  const tweede = JSON.stringify(genereerDocumenten());
  assert.equal(eerste, tweede);
});

// De afbeeldingen en de gemeten rechthoeken komen van scripts/generate-documentherkenning-images.mjs
// (vraagt een browser, niet herhaalbaar in een snelle testrun) en worden aan hetzelfde JSON-bestand
// toegevoegd. Deze helper verwijdert die velden weer, zodat de ruwe, tekstuele grondwaarheid van het
// gecommitte bestand nog steeds te vergelijken is met een verse run van alleen de datagenerator.
function zonderBeeldinfo(document) {
  const kopie = structuredClone(document);
  delete kopie.afbeelding;
  delete kopie.leverancier.rechthoek;
  for (const key of ['nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal']) {
    delete kopie[key].rechthoek;
  }
  // Generiek op veldnaam: niet elk document heeft dezelfde regelvelden (pakbon: besteldAantal/
  // geleverdAantal in plaats van aantal/bedrag), dus elk veld in de regel wordt hetzelfde behandeld.
  for (const regel of kopie.regels) {
    for (const veld of Object.values(regel)) {
      delete veld.rechthoek;
      if (veld.correctie) delete veld.correctie.rechthoekGedrukt;
    }
  }
  return kopie;
}

test('het gecommitte bestand bevat (los van afbeelding/rechthoeken) dezelfde grondwaarheid als een verse run', () => {
  const gecommit = JSON.parse(readFileSync(OUTPUT_PAD, 'utf8'));
  const vers = genereerDocumenten();
  assert.equal(gecommit.documenten.length, vers.length);
  gecommit.documenten.forEach((doc, i) => {
    assert.deepEqual(zonderBeeldinfo(doc), vers[i], `document ${doc.id} wijkt af van een verse run`);
  });
});

const documenten = genereerDocumenten();

test('er zijn precies zes documenten, in de vaste volgorde van de briefing (document 6 is de latere toevoeging na Fase 2b)', () => {
  assert.deepEqual(
    documenten.map((d) => d.id),
    ['factuur-01-digitaal', 'factuur-02-gescand', 'bon-03-kassabon', 'pakbon-04-handschrift', 'factuur-05-fout', 'factuur-06-onleesbaar'],
  );
});

function isGeldigVeld(veld) {
  if (veld.nietAanwezig) return veld.waarde === null && veld.weergave === null;
  return veld.waarde !== undefined && veld.waarde !== null && typeof veld.weergave === 'string' && veld.weergave.length > 0;
}

test('elk veld heeft een juiste waarde of de status "niet aanwezig" - nooit allebei leeg of allebei gevuld', () => {
  for (const doc of documenten) {
    for (const naam of ['nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal']) {
      assert.ok(isGeldigVeld(doc[naam]), `${doc.id}.${naam} is geen geldig veld`);
    }
    for (const regel of doc.regels) {
      for (const [veldnaam, veld] of Object.entries(regel)) {
        assert.ok(isGeldigVeld(veld), `${doc.id}: regelveld "${veldnaam}" is geen geldig veld`);
      }
    }
  }
});

test('document 4 (pakbon): heeft geen prijzen - geen bedrag-veld per regel, en bedragExclBtw/btwBedrag/totaal/vervaldatum zijn "niet aanwezig" (correctie op Fase 1)', () => {
  const doc = documenten.find((d) => d.id === 'pakbon-04-handschrift');
  for (const regel of doc.regels) {
    assert.equal('bedrag' in regel, false, 'een pakbonregel mag geen bedrag-veld hebben');
    assert.ok('besteldAantal' in regel && 'geleverdAantal' in regel, 'een pakbonregel heeft een besteld- en een geleverd aantal');
  }
  assert.equal(doc.vervaldatum.nietAanwezig, true);
  assert.equal(doc.bedragExclBtw.nietAanwezig, true);
  assert.equal(doc.btwBedrag.nietAanwezig, true);
  assert.equal(doc.totaal.nietAanwezig, true);
  assert.equal(doc.nummer.nietAanwezig, false, 'het pakbonnummer zelf is wel aanwezig');
});

test('document 3 (kassabon): nummer en vervaldatum zijn "niet aanwezig" (briefing-instructie Fase 1)', () => {
  const doc = documenten.find((d) => d.id === 'bon-03-kassabon');
  assert.equal(doc.nummer.nietAanwezig, true);
  assert.equal(doc.vervaldatum.nietAanwezig, true);
});

test('document 4 (pakbon): precies een regel heeft een handgeschreven correctie op het geleverd aantal, gedrukt (= besteld) hoger dan het gecorrigeerde, werkelijk geleverde aantal', () => {
  const doc = documenten.find((d) => d.id === 'pakbon-04-handschrift');
  const metCorrectie = doc.regels.filter((r) => r.geleverdAantal.correctie);
  assert.equal(metCorrectie.length, 1);
  const [regel] = metCorrectie;
  assert.ok(regel.geleverdAantal.correctie.gedrukt > regel.geleverdAantal.waarde, 'het gedrukte (aangenomen) aantal hoort hoger te zijn dan het werkelijk geleverde aantal');
  assert.equal(regel.geleverdAantal.correctie.gedrukt, regel.besteldAantal.waarde, 'het gedrukte geleverd-aantal was een aanname gelijk aan het bestelde aantal');
});

// Briefing-instructie + Dave's correctie op Fase 1: rekencontrole slaagt op document 1 en 2; is
// "niet van toepassing" op document 3 als de bon geen regels met subtotaal heeft, en anders slaagt
// hij; is "niet van toepassing" op document 4 (geen prijzen); faalt op document 5.
// Bevinding, gemeld zoals gevraagd: document 3 (kassabon) behoudt in deze demo wel bedrag per regel
// en een subtotaal/btw/totaal (een kassabon toont in de praktijk altijd prijzen), dus de
// rekencontrole slaagt hier - "niet van toepassing" is dus niet van toepassing op dit document.
test('de rekencontrole slaagt op document 1, 2 en 3 (kassabon heeft wel bedragen per regel)', () => {
  for (const id of ['factuur-01-digitaal', 'factuur-02-gescand', 'bon-03-kassabon']) {
    const doc = documenten.find((d) => d.id === id);
    assert.equal(doc.rekencontrole.status, 'klopt', `${id} hoort te kloppen`);
    const som = doc.regels.reduce((s, r) => s + r.bedrag.waarde, 0);
    assert.ok(Math.abs(som - doc.bedragExclBtw.waarde) < 0.005, `${id}: som van de regels moet gelijk zijn aan bedragExclBtw`);
    assert.ok(Math.abs(doc.bedragExclBtw.waarde + doc.btwBedrag.waarde - doc.totaal.waarde) < 0.005, `${id}: subtotaal + btw moet gelijk zijn aan totaal`);
  }
});

test('de rekencontrole is "niet van toepassing" op document 4 (pakbon, geen prijzen)', () => {
  const doc = documenten.find((d) => d.id === 'pakbon-04-handschrift');
  assert.equal(doc.rekencontrole.status, 'niet_van_toepassing');
  assert.equal(doc.rekencontrole.subtotaalKlopt, null);
  assert.equal(doc.rekencontrole.eindtotaalKlopt, null);
});

test('de rekencontrole faalt op document 5 (het gedrukte totaal klopt bewust niet)', () => {
  const doc = documenten.find((d) => d.id === 'factuur-05-fout');
  assert.equal(doc.rekencontrole.status, 'fout');
  assert.equal(doc.rekencontrole.subtotaalKlopt, true, 'de regels zelf tellen nog wel correct op tot het subtotaal');
  assert.equal(doc.rekencontrole.eindtotaalKlopt, false);
  const berekendTotaal = doc.bedragExclBtw.waarde + doc.btwBedrag.waarde;
  assert.notEqual(doc.totaal.waarde, Number(berekendTotaal.toFixed(2)));
});

test('document 5: de juiste waarde van "totaal" is wat er gedrukt staat (het foute bedrag), niet de rekenkundig correcte som', () => {
  const doc = documenten.find((d) => d.id === 'factuur-05-fout');
  const correcteSom = Number((doc.bedragExclBtw.waarde + doc.btwBedrag.waarde).toFixed(2));
  assert.notEqual(doc.totaal.waarde, correcteSom);
  assert.equal(doc.totaal.weergave, `€ ${doc.totaal.waarde.toFixed(2).replace('.', ',')}`);
});

// Document 6 (toegevoegd na Fase 2b, besluit van Dave: geen van de vijf documenten wordt verzwaard;
// in plaats daarvan een zesde document met een vooraf vastgelegd juist antwoord "onleesbaar").
test('document 6: nummer en bedragExclBtw zijn onleesbaarOpDocument, de rest is gewoon leesbaar', () => {
  const doc = documenten.find((d) => d.id === 'factuur-06-onleesbaar');
  assert.equal(doc.nummer.onleesbaarOpDocument, true);
  assert.equal(doc.nummer.nietAanwezig, false, 'onleesbaar is iets anders dan niet aanwezig');
  assert.equal(doc.bedragExclBtw.onleesbaarOpDocument, true);
  assert.equal(doc.bedragExclBtw.nietAanwezig, false);
  for (const naam of ['datum', 'vervaldatum', 'btwBedrag', 'totaal']) {
    assert.equal(doc[naam].onleesbaarOpDocument, undefined, `${naam} hoort gewoon leesbaar te zijn`);
    assert.equal(doc[naam].nietAanwezig, false);
  }
  for (const regel of doc.regels) {
    for (const veld of Object.values(regel)) {
      assert.equal(veld.onleesbaarOpDocument, undefined, 'geen enkel regelveld is onleesbaar op document 6');
    }
  }
});

test('document 6: de rekencontrole is "niet van toepassing" (het benodigde bedragExclBtw is onleesbaar), ook al is de onderliggende rekenkunde zelf intern kloppend', () => {
  const doc = documenten.find((d) => d.id === 'factuur-06-onleesbaar');
  assert.equal(doc.rekencontrole.status, 'niet_van_toepassing');
  assert.equal(doc.rekencontrole.subtotaalKlopt, null);
  assert.equal(doc.rekencontrole.eindtotaalKlopt, null);
  // De onderliggende getallen zijn wel degelijk consistent (voor een geloofwaardige afbeelding) -
  // alleen de blootgestelde "juiste waarde" voor de vergelijking is "onleesbaar", niet fout.
  const som = doc.regels.reduce((s, r) => s + r.bedrag.waarde, 0);
  assert.ok(Math.abs(som - doc.bedragExclBtw.waarde) < 0.005);
  assert.ok(Math.abs(doc.bedragExclBtw.waarde + doc.btwBedrag.waarde - doc.totaal.waarde) < 0.005);
});

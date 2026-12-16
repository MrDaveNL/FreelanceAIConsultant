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
  for (const regel of kopie.regels) {
    delete regel.omschrijving.rechthoek;
    delete regel.aantal.rechthoek;
    delete regel.bedrag.rechthoek;
    if (regel.aantal.correctie) delete regel.aantal.correctie.rechthoekGedrukt;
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

test('er zijn precies vijf documenten, in de vaste volgorde van de briefing', () => {
  assert.deepEqual(
    documenten.map((d) => d.id),
    ['factuur-01-digitaal', 'factuur-02-gescand', 'bon-03-kassabon', 'pakbon-04-handschrift', 'factuur-05-fout'],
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
      assert.ok(isGeldigVeld(regel.omschrijving), `${doc.id}: regel zonder geldige omschrijving`);
      assert.ok(isGeldigVeld(regel.aantal), `${doc.id}: regel zonder geldig aantal`);
      assert.ok(isGeldigVeld(regel.bedrag), `${doc.id}: regel zonder geldig bedrag`);
    }
  }
});

test('document 3 (kassabon): nummer en vervaldatum zijn "niet aanwezig" (briefing-instructie Fase 1)', () => {
  const doc = documenten.find((d) => d.id === 'bon-03-kassabon');
  assert.equal(doc.nummer.nietAanwezig, true);
  assert.equal(doc.vervaldatum.nietAanwezig, true);
});

test('document 4 (pakbon): precies een regel heeft een handgeschreven correctie, gedrukt hoger dan het gecorrigeerde aantal', () => {
  const doc = documenten.find((d) => d.id === 'pakbon-04-handschrift');
  const metCorrectie = doc.regels.filter((r) => r.aantal.correctie);
  assert.equal(metCorrectie.length, 1);
  const [regel] = metCorrectie;
  assert.ok(regel.aantal.correctie.gedrukt > regel.aantal.waarde, 'het gedrukte aantal hoort hoger te zijn dan het gecorrigeerde (werkelijke) aantal');
});

test('de rekencontrole (subtotaal + btw = totaal) slaagt op document 1 t/m 4', () => {
  for (const id of ['factuur-01-digitaal', 'factuur-02-gescand', 'bon-03-kassabon', 'pakbon-04-handschrift']) {
    const doc = documenten.find((d) => d.id === id);
    assert.equal(doc.rekencontrole.klopt, true, `${id} hoort te kloppen`);
    const som = doc.regels.reduce((s, r) => s + r.bedrag.waarde, 0);
    assert.ok(Math.abs(som - doc.bedragExclBtw.waarde) < 0.005, `${id}: som van de regels moet gelijk zijn aan bedragExclBtw`);
    assert.ok(Math.abs(doc.bedragExclBtw.waarde + doc.btwBedrag.waarde - doc.totaal.waarde) < 0.005, `${id}: subtotaal + btw moet gelijk zijn aan totaal`);
  }
});

test('de rekencontrole faalt op document 5 (het gedrukte totaal klopt bewust niet)', () => {
  const doc = documenten.find((d) => d.id === 'factuur-05-fout');
  assert.equal(doc.rekencontrole.klopt, false);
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

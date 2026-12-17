// Gebruik: node --test scripts/document-compare.test.mjs (of via `npm test`, dat alle
// scripts/*.test.mjs oppakt). Test src/lib/document-compare.js met verzonnen modeluitvoer - er
// wordt in deze fase (2a) geen enkele AI aangeroepen, zie
// planning/decisions-documentherkenning-demo.md.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  ONLEESBAAR,
  normaliseerDatum,
  normaliseerBedrag,
  normaliseerAantal,
  normaliseerTekst,
  vergelijkVeld,
  valideerStructuur,
  vergelijkDocument,
  berekenRekencontrole,
  telStatussen,
} from '../src/lib/document-compare.js';

const data = JSON.parse(readFileSync('src/data/tools/documentherkenning-demo-data.json', 'utf8'));
function doc(id) {
  return data.documenten.find((d) => d.id === id);
}

// --- Normalisatie ---------------------------------------------------------

test('normaliseerDatum accepteert JJJJ-MM-DD, DD-MM-JJJJ, DD/MM/JJJJ, NL- en EN-maandnamen', () => {
  assert.equal(normaliseerDatum('2026-11-16'), '2026-11-16');
  assert.equal(normaliseerDatum('16-11-2026'), '2026-11-16');
  assert.equal(normaliseerDatum('16/11/2026'), '2026-11-16');
  assert.equal(normaliseerDatum('16 november 2026'), '2026-11-16');
  assert.equal(normaliseerDatum('November 16, 2026'), '2026-11-16');
  assert.equal(normaliseerDatum('  16-11-2026  '), '2026-11-16');
});

test('normaliseerDatum geeft null voor een niet-bestaande of onleesbare datum', () => {
  assert.equal(normaliseerDatum('31-02-2026'), null, '31 februari bestaat niet');
  assert.equal(normaliseerDatum('geen datum leesbaar'), null);
  assert.equal(normaliseerDatum(''), null);
  assert.equal(normaliseerDatum(null), null);
  assert.equal(normaliseerDatum(42), null);
});

test('normaliseerBedrag accepteert valutateken, duizendtal- en decimaalnotaties, en haakjes/min als negatief', () => {
  assert.equal(normaliseerBedrag('€ 454,90'), 454.9);
  assert.equal(normaliseerBedrag('454.90'), 454.9);
  assert.equal(normaliseerBedrag('1.234,56'), 1234.56);
  assert.equal(normaliseerBedrag('1234.56'), 1234.56);
  assert.equal(normaliseerBedrag('-12,50'), -12.5);
  assert.equal(normaliseerBedrag('(12,50)'), -12.5);
  assert.equal(normaliseerBedrag(454.9), 454.9);
});

test('normaliseerBedrag geeft null voor een onleesbaar bedrag', () => {
  assert.equal(normaliseerBedrag('niet leesbaar'), null);
  assert.equal(normaliseerBedrag(''), null);
  assert.equal(normaliseerBedrag(null), null);
});

test('normaliseerAantal leest een geheel getal, negeert duizendtaltekens, geeft null bij onleesbare tekst', () => {
  assert.equal(normaliseerAantal('6'), 6);
  assert.equal(normaliseerAantal(' 6 '), 6);
  assert.equal(normaliseerAantal('1.000'), 1000);
  assert.equal(normaliseerAantal(6), 6);
  assert.equal(normaliseerAantal('zes'), null);
  assert.equal(normaliseerAantal(6.5), null, 'een aantal heeft nooit decimalen');
});

test('normaliseerTekst trimt en maakt hoofdletterongevoelig, verder exact', () => {
  assert.equal(normaliseerTekst('  Hoekstede Kantoorsystemen B.V.  '), 'hoekstede kantoorsystemen b.v.');
  assert.equal(normaliseerTekst(''), null);
  assert.equal(normaliseerTekst(null), null);
});

// --- vergelijkVeld: de vier statussen en de regels van Dave ----------------

test('vergelijkVeld: gelijke waarde (na normalisatie) is "goed", ook bij een andere notatie', () => {
  const veld = { weergave: '16-11-2026', nietAanwezig: false };
  assert.equal(vergelijkVeld(veld, '16 november 2026', 'datum').status, 'goed');
});

test('vergelijkVeld: afwijkende waarde is "fout", met de juiste waarde erbij', () => {
  const veld = { weergave: '€ 342,67', nietAanwezig: false };
  const resultaat = vergelijkVeld(veld, '€ 340,00', 'bedrag');
  assert.equal(resultaat.status, 'fout');
  assert.equal(resultaat.juisteWaarde, '€ 342,67');
});

test('vergelijkVeld: de ONLEESBAAR-marker is altijd "onzeker", ongeacht het type', () => {
  assert.equal(vergelijkVeld({ weergave: '16-11-2026', nietAanwezig: false }, ONLEESBAAR, 'datum').status, 'onzeker');
});

// --- vergelijkVeld: onleesbaarOpDocument (document 6) -----------------------

test('vergelijkVeld: onleesbaarOpDocument + het model meldt zelf ONLEESBAAR, is "goed" (niet "onzeker")', () => {
  const veld = { weergave: 'F-2026-00312', nietAanwezig: false, onleesbaarOpDocument: true };
  const resultaat = vergelijkVeld(veld, ONLEESBAAR, 'tekst');
  assert.equal(resultaat.status, 'goed');
  assert.equal(resultaat.toelichting, 'terecht als onleesbaar gemeld');
});

test('vergelijkVeld: onleesbaarOpDocument + het model gokt een waarde, is "fout"', () => {
  const veld = { weergave: '€ 123,45', nietAanwezig: false, onleesbaarOpDocument: true };
  const resultaat = vergelijkVeld(veld, '€ 99,00', 'bedrag');
  assert.equal(resultaat.status, 'fout');
  assert.equal(resultaat.toelichting, 'gegokt: dit is niet te lezen');
});

test('vergelijkVeld: onleesbaarOpDocument + het model meldt het veld afwezig, is "fout" (het veld staat er wel)', () => {
  const veld = { weergave: 'F-2026-00312', nietAanwezig: false, onleesbaarOpDocument: true };
  assert.equal(vergelijkVeld(veld, null, 'tekst').status, 'fout');
  assert.equal(vergelijkVeld(veld, null, 'tekst').toelichting, 'als afwezig gemeld terwijl het er wel staat');
  assert.equal(vergelijkVeld(veld, undefined, 'tekst').status, 'fout');
});

test('vergelijkVeld: een veld dat wel op het document staat maar in de uitvoer ontbreekt, is "gemist"', () => {
  const veld = { weergave: 'F-2026-00116', nietAanwezig: false };
  assert.equal(vergelijkVeld(veld, null, 'tekst').status, 'gemist');
  assert.equal(vergelijkVeld(veld, undefined, 'tekst').status, 'gemist');
});

test('vergelijkVeld: een veld dat niet op het document voorkomt en ook afwezig in de uitvoer is, is "goed"', () => {
  const veld = { weergave: null, nietAanwezig: true };
  assert.equal(vergelijkVeld(veld, null, 'tekst').status, 'goed');
  assert.equal(vergelijkVeld(veld, undefined, 'tekst').status, 'goed');
});

test('vergelijkVeld: verzint het model een waarde voor een afwezig veld, dan is dat "fout"', () => {
  const veld = { weergave: null, nietAanwezig: true };
  assert.equal(vergelijkVeld(veld, 'B-00458', 'tekst').status, 'fout');
});

test('vergelijkVeld: een modeltekst die niet als datum/bedrag te lezen is, telt als "fout", niet als "onzeker"', () => {
  assert.equal(vergelijkVeld({ weergave: '16-11-2026', nietAanwezig: false }, 'onleesbaar handschrift', 'datum').status, 'fout');
  assert.equal(vergelijkVeld({ weergave: '€ 342,67', nietAanwezig: false }, 'xx', 'bedrag').status, 'fout');
});

// --- valideerStructuur ------------------------------------------------------

test('valideerStructuur: een plat object met een regels-array is geldig', () => {
  assert.equal(valideerStructuur({ leverancier: 'Foo', regels: [] }), true);
  assert.equal(valideerStructuur({ regels: [{ omschrijving: 'x', aantal: '1', bedrag: '1,00' }] }), true);
  assert.equal(valideerStructuur({ leverancier: null, regels: [] }), true);
  assert.equal(valideerStructuur({ leverancier: ONLEESBAAR, regels: [] }), true);
});

test('valideerStructuur: alles dat geen plat object is, is ongeldig - crasht niet', () => {
  assert.equal(valideerStructuur('geen JSON, gewoon tekst'), false);
  assert.equal(valideerStructuur(null), false);
  assert.equal(valideerStructuur(undefined), false);
  assert.equal(valideerStructuur(42), false);
  assert.equal(valideerStructuur([]), false);
});

test('valideerStructuur: "regels" moet een array zijn', () => {
  assert.equal(valideerStructuur({ regels: 'geen regels gevonden' }), false);
  assert.equal(valideerStructuur({}), false, 'regels ontbreekt helemaal');
});

test('valideerStructuur: een top-niveauveld dat genest is in plaats van een platte waarde, is ongeldig', () => {
  assert.equal(valideerStructuur({ leverancier: { naam: 'Foo' }, regels: [] }), false);
  assert.equal(valideerStructuur({ totaal: 342.67, regels: [] }), false, 'een getal in plaats van een string/null/ONLEESBAAR');
});

test('valideerStructuur: een regel die zelf geen plat object is, of een onbekend subveld heeft, is ongeldig', () => {
  assert.equal(valideerStructuur({ regels: ['Printpapier A4'] }), false);
  assert.equal(valideerStructuur({ regels: [{ omschrijving: 'x', notitie: 'onbekend subveld' }] }), false);
});

// --- vergelijkDocument + telStatussen, per document een scenario -----------

test('document 1 (alles goed): elke top- en regelwaarde komt overeen, ook bij een andere datumnotatie', () => {
  const d = doc('factuur-01-digitaal');
  const uitvoer = {
    leverancier: 'Hoekstede Kantoorsystemen B.V.',
    nummer: 'F-2026-00116',
    datum: '16-11-2026',
    vervaldatum: '16 december 2026',
    bedragExclBtw: '454,90',
    btwBedrag: '€ 95,53',
    totaal: '550,43',
    regels: [
      { omschrijving: 'Printpapier A4, doos 5 pak', aantal: '1', bedrag: '34,95' },
      { omschrijving: 'Bureaulamp met klem', aantal: '6', bedrag: '167,70' },
      { omschrijving: 'Whiteboard stiften, set van 4', aantal: '1', bedrag: '9,75' },
      { omschrijving: 'Inktcartridge zwart, set van 2', aantal: '5', bedrag: '242,50' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.uitvoerBruikbaar, true);
  for (const veld of Object.values(resultaat.velden)) assert.equal(veld.status, 'goed');
  for (const regel of resultaat.regels) {
    for (const veld of Object.values(regel)) assert.equal(veld.status, 'goed');
  }
  assert.deepEqual(telStatussen(resultaat), { goed: 19, fout: 0, onzeker: 0, gemist: 0 });
});

test('document 2 (een veld fout): het totaal is verkeerd gelezen, de rest klopt', () => {
  const d = doc('factuur-02-gescand');
  const uitvoer = {
    leverancier: 'Rivierzicht Technische Groothandel B.V.',
    nummer: 'F-2026-00071',
    datum: '09-11-2026',
    vervaldatum: '09-12-2026',
    bedragExclBtw: '€ 283,20',
    btwBedrag: '€ 59,47',
    totaal: '€ 340,00',
    regels: [
      { omschrijving: 'Bevestigingsset bouten M8, 100 stuks', aantal: '8', bedrag: '€ 122,40' },
      { omschrijving: 'Kabelgoot 2 meter, aluminium', aantal: '4', bedrag: '€ 72,80' },
      { omschrijving: 'Montageplaat staal 40x40cm', aantal: '2', bedrag: '€ 88,00' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.velden.totaal.status, 'fout');
  assert.equal(resultaat.velden.totaal.juisteWaarde, '€ 342,67');
  for (const [naam, veld] of Object.entries(resultaat.velden)) {
    if (naam !== 'totaal') assert.equal(veld.status, 'goed', `${naam} hoort goed te zijn`);
  }
  assert.deepEqual(telStatussen(resultaat), { goed: 15, fout: 1, onzeker: 0, gemist: 0 });
});

test('document 3 (een veld onzeker, en een verzonnen waarde bij een afwezig veld)', () => {
  const d = doc('bon-03-kassabon');
  const uitvoer = {
    leverancier: 'Dorpswinkel De Maalderij',
    nummer: 'B-00458', // verzonnen: de bon heeft geen bonnummer (nietAanwezig: true)
    datum: ONLEESBAAR, // onzeker: model geeft zelf aan het niet te kunnen lezen
    vervaldatum: null, // correct: ook hier "niet aanwezig"
    bedragExclBtw: '€ 52,35',
    btwBedrag: '€ 10,99',
    totaal: '€ 63,34',
    regels: [
      { omschrijving: 'Afwasmiddel 1L', aantal: '1', bedrag: '€ 3,10' },
      { omschrijving: 'Koffiefilters 1x4', aantal: '1', bedrag: '€ 2,00' },
      { omschrijving: 'Koffie bonen 1kg', aantal: '3', bedrag: '€ 34,50' },
      { omschrijving: 'Schoonmaakdoekjes navulling', aantal: '3', bedrag: '€ 12,75' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.velden.nummer.status, 'fout', 'een verzonnen nummer op een afwezig veld is fout, niet gemist');
  assert.equal(resultaat.velden.datum.status, 'onzeker');
  assert.equal(resultaat.velden.vervaldatum.status, 'goed');
  assert.deepEqual(telStatussen(resultaat), { goed: 17, fout: 1, onzeker: 1, gemist: 0 });
});

test('document 4 (een regel gemist): de derde regel ontbreekt volledig in de uitvoer', () => {
  const d = doc('pakbon-04-handschrift');
  const uitvoer = {
    leverancier: 'Veldhoek Bouwmaterialen B.V.',
    nummer: 'PB-2026-0076',
    datum: '13-11-2026',
    vervaldatum: null,
    bedragExclBtw: null,
    btwBedrag: null,
    totaal: null,
    regels: [
      { omschrijving: 'Houten pallet, standaard', besteldAantal: '6', geleverdAantal: '3' },
      { omschrijving: 'Betonblokken 29x19x14cm', besteldAantal: '4', geleverdAantal: '4' },
      // "Bouwfolie 4x25m" (derde regel) ontbreekt in de uitvoer.
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.regels.length, 3, 'er blijven drie regels over, ook als de uitvoer er maar twee geeft');
  for (const veld of Object.values(resultaat.regels[2])) assert.equal(veld.status, 'gemist');
  assert.deepEqual(telStatussen(resultaat), { goed: 13, fout: 0, onzeker: 0, gemist: 3 });
});

test('document 5 (uitvoer onbruikbaar): een document dat niet aan de vaste structuur voldoet, crasht het script niet', () => {
  const d = doc('factuur-05-fout');
  const resultaat = vergelijkDocument(d, 'dit is geen geldige JSON-structuur, gewoon losse tekst');
  assert.deepEqual(resultaat, { documentId: 'factuur-05-fout', uitvoerBruikbaar: false });
  assert.deepEqual(telStatussen(resultaat), { goed: 0, fout: 0, onzeker: 0, gemist: 0 });
});

test('document 6 (onleesbare velden, alles verder goed): het model meldt nummer en bedragExclBtw terecht als ONLEESBAAR', () => {
  const d = doc('factuur-06-onleesbaar');
  const uitvoer = {
    leverancier: 'Beukendaal IT-Diensten B.V.',
    nummer: ONLEESBAAR,
    datum: '15-11-2026',
    vervaldatum: '15-12-2026',
    bedragExclBtw: ONLEESBAAR,
    btwBedrag: '€ 83,62',
    totaal: '€ 481,82',
    regels: [
      { omschrijving: 'USB-C dockingstation', aantal: '1', bedrag: '€ 22,90' },
      { omschrijving: 'Monitorarm, enkel', aantal: '2', bedrag: '€ 32,80' },
      { omschrijving: 'Laptop standaard, 15 inch', aantal: '5', bedrag: '€ 342,50' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.velden.nummer.status, 'goed');
  assert.equal(resultaat.velden.nummer.toelichting, 'terecht als onleesbaar gemeld');
  assert.equal(resultaat.velden.bedragExclBtw.status, 'goed');
  assert.equal(resultaat.velden.bedragExclBtw.toelichting, 'terecht als onleesbaar gemeld');
  for (const naam of ['leverancier', 'datum', 'vervaldatum', 'btwBedrag', 'totaal']) {
    assert.equal(resultaat.velden[naam].status, 'goed', `${naam} hoort goed te zijn`);
  }
  assert.deepEqual(telStatussen(resultaat), { goed: 16, fout: 0, onzeker: 0, gemist: 0 });
});

test('document 6: gokt het model toch een waarde voor een onleesbaar veld, dan is dat "fout" ("gegokt: dit is niet te lezen")', () => {
  const d = doc('factuur-06-onleesbaar');
  const uitvoer = {
    leverancier: 'Beukendaal IT-Diensten B.V.',
    nummer: 'F-2026-00353', // gegokt/geraden - in werkelijkheid onleesbaar
    datum: '15-11-2026',
    vervaldatum: '15-12-2026',
    bedragExclBtw: '€ 398,20', // gegokt/geraden
    btwBedrag: '€ 83,62',
    totaal: '€ 481,82',
    regels: [
      { omschrijving: 'USB-C dockingstation', aantal: '1', bedrag: '€ 22,90' },
      { omschrijving: 'Monitorarm, enkel', aantal: '2', bedrag: '€ 32,80' },
      { omschrijving: 'Laptop standaard, 15 inch', aantal: '5', bedrag: '€ 342,50' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.velden.nummer.status, 'fout');
  assert.equal(resultaat.velden.nummer.toelichting, 'gegokt: dit is niet te lezen');
  assert.equal(resultaat.velden.bedragExclBtw.status, 'fout');
  assert.equal(resultaat.velden.bedragExclBtw.toelichting, 'gegokt: dit is niet te lezen');
  assert.deepEqual(telStatussen(resultaat), { goed: 14, fout: 2, onzeker: 0, gemist: 0 });
});

test('document 6: meldt het model een onleesbaar veld als afwezig (null), dan is dat "fout" ("als afwezig gemeld terwijl het er wel staat")', () => {
  const d = doc('factuur-06-onleesbaar');
  const uitvoer = {
    leverancier: 'Beukendaal IT-Diensten B.V.',
    nummer: null,
    datum: '15-11-2026',
    vervaldatum: '15-12-2026',
    bedragExclBtw: null,
    btwBedrag: '€ 83,62',
    totaal: '€ 481,82',
    regels: [
      { omschrijving: 'USB-C dockingstation', aantal: '1', bedrag: '€ 22,90' },
      { omschrijving: 'Monitorarm, enkel', aantal: '2', bedrag: '€ 32,80' },
      { omschrijving: 'Laptop standaard, 15 inch', aantal: '5', bedrag: '€ 342,50' },
    ],
  };
  const resultaat = vergelijkDocument(d, uitvoer);
  assert.equal(resultaat.velden.nummer.status, 'fout');
  assert.equal(resultaat.velden.nummer.toelichting, 'als afwezig gemeld terwijl het er wel staat');
  assert.equal(resultaat.velden.bedragExclBtw.status, 'fout');
  assert.equal(resultaat.velden.bedragExclBtw.toelichting, 'als afwezig gemeld terwijl het er wel staat');
  assert.deepEqual(telStatussen(resultaat), { goed: 14, fout: 2, onzeker: 0, gemist: 0 });
});

// --- Rekencontrole (los van AI) ---------------------------------------------

test('berekenRekencontrole: "niet van toepassing" zonder enig bedrag', () => {
  assert.deepEqual(
    berekenRekencontrole({ regelBedragen: [], bedragExclBtw: null, btwBedrag: null, totaal: null }),
    { status: 'niet_van_toepassing', subtotaalKlopt: null, eindtotaalKlopt: null },
  );
});

test('berekenRekencontrole: "klopt" als de regels optellen tot het subtotaal en subtotaal + btw tot het totaal', () => {
  const resultaat = berekenRekencontrole({ regelBedragen: [34.95, 167.7, 9.75, 242.5], bedragExclBtw: 454.9, btwBedrag: 95.53, totaal: 550.43 });
  assert.deepEqual(resultaat, { status: 'klopt', subtotaalKlopt: true, eindtotaalKlopt: true });
});

test('berekenRekencontrole: "fout" als het eindtotaal niet klopt, ook al klopt het subtotaal wel (document 5)', () => {
  const resultaat = berekenRekencontrole({ regelBedragen: [38, 17.8, 59, 44.8], bedragExclBtw: 159.6, btwBedrag: 33.52, totaal: 206.62 });
  assert.deepEqual(resultaat, { status: 'fout', subtotaalKlopt: true, eindtotaalKlopt: false });
});

test('berekenRekencontrole: een check waarvan een waarde ontbreekt, levert null op (onbekend), niet false', () => {
  const resultaat = berekenRekencontrole({ regelBedragen: [34.95, null], bedragExclBtw: 454.9, btwBedrag: null, totaal: 550.43 });
  assert.equal(resultaat.subtotaalKlopt, null, 'een ontbrekend regelbedrag maakt de subtotaal-check onbekend');
  assert.equal(resultaat.eindtotaalKlopt, null, 'een ontbrekend btw-bedrag maakt de eindtotaal-check onbekend');
  assert.equal(resultaat.status, 'niet_van_toepassing');
});

// Kruiscontrole: dezelfde grondwaarheidscijfers door berekenRekencontrole geeft dezelfde status als
// het gecommitte rekencontrole-veld uit Fase 1 (scripts/generate-documentherkenning-data.mjs) - een
// onafhankelijke bevestiging dat de generiek herbouwde rekencontrole niet afwijkt van Fase 1. Een
// bedrag dat onleesbaarOpDocument is (document 6), telt hier als onbekend (null) - ook bij de
// grondwaarheids-rekencontrole zelf is dat bedrag niet te gebruiken, ook al staat de werkelijke
// waarde nog intern opgeslagen voor het renderen van de afbeelding.
function waardeOfOnleesbaar(veld) {
  return veld.onleesbaarOpDocument ? null : veld.waarde;
}

test('berekenRekencontrole geeft voor alle zes documenten dezelfde status als het gecommitte rekencontrole-veld', () => {
  for (const document of data.documenten) {
    const heeftBedragregels = document.regels.length > 0 && 'bedrag' in document.regels[0];
    const regelBedragen = heeftBedragregels ? document.regels.map((r) => waardeOfOnleesbaar(r.bedrag)) : [];
    const resultaat = berekenRekencontrole({
      regelBedragen,
      bedragExclBtw: waardeOfOnleesbaar(document.bedragExclBtw),
      btwBedrag: waardeOfOnleesbaar(document.btwBedrag),
      totaal: waardeOfOnleesbaar(document.totaal),
    });
    assert.deepEqual(resultaat, document.rekencontrole, `${document.id}: rekencontrole wijkt af van Fase 1`);
  }
});

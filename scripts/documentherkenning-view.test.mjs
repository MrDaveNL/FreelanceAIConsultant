// Tests voor src/lib/documentherkenning-view.js (planning/briefing-03-ai-documentherkenning-demo.md,
// Fase 3). Dekt: procentuele rechthoeken, de datumweergave van de modelrun, het bouwen van
// tabelrijen (inclusief de drie onleesbaarOpDocument-varianten, met de echte dataset/modeluitvoer
// van document 6), de rekencontrole op de uitvoer zelf, de samenvattende zin met beide sjablonen
// (nul fouten en met fouten - verzonnen tellingen, los van de echte run) en dat het aantal
// documenten nergens is vastgezet op een letterlijk getal. Los daarvan: dat het EN-contentbestand
// geen Nederlands interfacewoord bevat (besluit van Dave, "Taal"-paragraaf).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  rechthoekNaarPercent,
  formatRunDatum,
  bouwDocumentRijen,
  bouwRekencontroleOpUitvoer,
  bouwRekencontroleTekst,
  bouwFoutenZin,
  bouwSamenvattingPerDocument,
  altTekstVoorDocument,
  afbeeldingPad,
  bouwRijenHtml,
  bouwRechthoekenHtml,
} from '../src/lib/documentherkenning-view.js';
import { vergelijkDocument, telStatussen } from '../src/lib/document-compare.js';
import { content as contentNl } from '../src/data/tools/documentherkenning-demo.nl.js';
import { content as contentEn } from '../src/data/tools/documentherkenning-demo.en.js';
import ragNl from '../src/data/rag/blokken/tools-documentherkenning-demo.ts';
import ragEn from '../src/data/rag/blokken/tools-documentherkenning-demo-en.ts';

const dataset = JSON.parse(readFileSync('src/data/tools/documentherkenning-demo-data.json', 'utf8'));
const modelOutput = JSON.parse(readFileSync('src/data/tools/documentherkenning-model-output.json', 'utf8'));
const modelPerId = new Map(modelOutput.documenten.map((d) => [d.documentId, d]));

function doc(id) {
  return dataset.documenten.find((d) => d.id === id);
}

test('rechthoekNaarPercent zet pixels om naar procenten van de afbeelding', () => {
  const resultaat = rechthoekNaarPercent({ x: 90, y: 60, breedte: 45, hoogte: 30 }, { breedte: 900, hoogte: 600 });
  assert.deepEqual(resultaat, { links: 10, boven: 10, breedte: 5, hoogte: 5 });
});

test('rechthoekNaarPercent geeft null zonder rechthoek of afbeelding', () => {
  assert.equal(rechthoekNaarPercent(null, { breedte: 900, hoogte: 600 }), null);
  assert.equal(rechthoekNaarPercent({ x: 1, y: 1, breedte: 1, hoogte: 1 }, null), null);
});

test('formatRunDatum geeft de datum in de notatie van de taal, alleen het datumdeel', () => {
  assert.equal(formatRunDatum('2026-12-17T22:01:00.429Z', 'nl'), '17 december 2026');
  assert.equal(formatRunDatum('2026-12-17T22:01:00.429Z', 'en'), 'December 17, 2026');
});

test('bouwDocumentRijen: document 1 (alles goed) heeft 7 topvelden + 3 regels x 3 subvelden = 16 rijen, allemaal "goed"', () => {
  const document = doc('factuur-01-digitaal');
  const aiUitvoer = modelPerId.get('factuur-01-digitaal').ruweUitvoerJson;
  const { uitvoerBruikbaar, rijen } = bouwDocumentRijen(document, aiUitvoer, contentNl);
  assert.equal(uitvoerBruikbaar, true);
  assert.equal(rijen.length, 7 + document.regels.length * 3);
  assert.ok(rijen.every((rij) => rij.status === 'goed'));
  assert.ok(rijen.every((rij) => rij.juisteWaarde === null));
});

test('bouwDocumentRijen: document 6, echte modeluitvoer - nummer en bedragExclBtw krijgen status "onleesbaarGemeld"', () => {
  const document = doc('factuur-06-onleesbaar');
  const aiUitvoer = modelPerId.get('factuur-06-onleesbaar').ruweUitvoerJson;
  const { uitvoerBruikbaar, rijen } = bouwDocumentRijen(document, aiUitvoer, contentNl);
  assert.equal(uitvoerBruikbaar, true);
  const nummer = rijen.find((r) => r.sleutel === 'nummer');
  const bedrag = rijen.find((r) => r.sleutel === 'bedragExclBtw');
  assert.equal(nummer.status, 'onleesbaarGemeld');
  assert.equal(nummer.gelezen, 'ONLEESBAAR');
  assert.equal(nummer.toelichting, contentNl.toelichting.onleesbaarGemeld);
  assert.equal(bedrag.status, 'onleesbaarGemeld');
  // Geen rechthoek-aanklik voor dit veld is niet het geval: het veld staat er wel (alleen bedekt),
  // dus het heeft nog gewoon een rechthoek, anders dan een écht afwezig veld.
  assert.notEqual(nummer.rechthoekPercent, null);
});

test('bouwDocumentRijen: verzonnen uitvoer voor onleesbaarOpDocument dekt de andere twee statussen (gegokt, als afwezig gemeld)', () => {
  const document = doc('factuur-06-onleesbaar');
  const echteJson = modelPerId.get('factuur-06-onleesbaar').ruweUitvoerJson;

  const gegokt = { ...echteJson, nummer: 'F-2026-99999' };
  const rijenGegokt = bouwDocumentRijen(document, gegokt, contentNl).rijen;
  const nummerGegokt = rijenGegokt.find((r) => r.sleutel === 'nummer');
  assert.equal(nummerGegokt.status, 'fout');
  assert.equal(nummerGegokt.toelichting, contentNl.toelichting.gegokt);
  assert.equal(nummerGegokt.juisteWaarde, contentNl.velden.onleesbaarWaarde);

  const alsAfwezig = { ...echteJson, bedragExclBtw: null };
  const rijenAfwezig = bouwDocumentRijen(document, alsAfwezig, contentNl).rijen;
  const bedragAfwezig = rijenAfwezig.find((r) => r.sleutel === 'bedragExclBtw');
  assert.equal(bedragAfwezig.status, 'fout');
  assert.equal(bedragAfwezig.toelichting, contentNl.toelichting.alsAfwezigGemeld);
});

test('bouwDocumentRijen: een veld dat niet op het document voorkomt heeft geen rechthoek (niet aanklikbaar)', () => {
  const document = doc('bon-03-kassabon');
  const aiUitvoer = modelPerId.get('bon-03-kassabon').ruweUitvoerJson;
  const { rijen } = bouwDocumentRijen(document, aiUitvoer, contentNl);
  const nummer = rijen.find((r) => r.sleutel === 'nummer');
  assert.equal(document.nummer.nietAanwezig, true, 'testaanname: kassabon heeft geen nummer');
  assert.equal(nummer.rechthoekPercent, null);
});

test('bouwDocumentRijen: onbruikbare structuur geeft uitvoerBruikbaar false, geen crash', () => {
  const document = doc('factuur-01-digitaal');
  const resultaat = bouwDocumentRijen(document, { nummer: 42, regels: 'geen array' }, contentNl);
  assert.equal(resultaat.uitvoerBruikbaar, false);
  assert.deepEqual(resultaat.rijen, []);
});

test('bouwRekencontroleOpUitvoer: werkt op de modeluitvoer zelf, niet op de grondwaarheid', () => {
  const klopt = bouwRekencontroleOpUitvoer({
    bedragExclBtw: '100,00', btwBedrag: '21,00', totaal: '121,00',
    regels: [{ bedrag: '100,00' }],
  });
  assert.equal(klopt.status, 'klopt');

  const fout = bouwRekencontroleOpUitvoer({
    bedragExclBtw: '100,00', btwBedrag: '21,00', totaal: '999,00',
    regels: [{ bedrag: '100,00' }],
  });
  assert.equal(fout.status, 'fout');

  const nietVanToepassing = bouwRekencontroleOpUitvoer({
    bedragExclBtw: null, btwBedrag: null, totaal: null,
    regels: [{ besteldAantal: '3', geleverdAantal: '3' }],
  });
  assert.equal(nietVanToepassing.status, 'niet_van_toepassing');
});

test('bouwRekencontroleTekst: alleen bij status "fout" komt er een "mens beslist"-zin bij', () => {
  assert.equal(bouwRekencontroleTekst('klopt', contentNl).mensBeslist, null);
  assert.equal(bouwRekencontroleTekst('niet_van_toepassing', contentNl).mensBeslist, null);
  assert.equal(bouwRekencontroleTekst('fout', contentNl).mensBeslist, contentNl.rekencontrole.mensBeslistHier);
});

test('bouwFoutenZin: nul fouten geeft het aparte "geen fout"-sjabloon (verzonnen telling)', () => {
  const zin = bouwFoutenZin({ goed: 20, fout: 0, onzeker: 0, gemist: 0 }, contentNl);
  assert.equal(zin, contentNl.samenvatting.zinGeenFout);
});

test('bouwFoutenZin: met fouten vult het sjabloon de tellingen in (verzonnen telling, ook EN)', () => {
  const zinNl = bouwFoutenZin({ goed: 10, fout: 2, onzeker: 1, gemist: 3 }, contentNl);
  assert.equal(zinNl, 'In deze proef waren 2 velden fout, 1 onzeker en 3 gemist.');
  const zinEn = bouwFoutenZin({ goed: 10, fout: 2, onzeker: 1, gemist: 3 }, contentEn);
  assert.equal(zinEn, 'In this test run, 2 fields were incorrect, 1 uncertain and 3 missing.');
});

test('bouwSamenvattingPerDocument: aantal documenten komt uit de dataset, niet uit een vast getal (fictieve set van 2)', () => {
  const nepDataset = { documenten: [dataset.documenten[0], dataset.documenten[4]] };
  const nepModelOutput = { documenten: [modelPerId.get(dataset.documenten[0].id), modelPerId.get(dataset.documenten[4].id)] };
  const resultaat = bouwSamenvattingPerDocument(nepDataset, nepModelOutput, contentNl);
  assert.equal(resultaat.perDocument.length, 2);
});

test('bouwSamenvattingPerDocument: met de echte dataset/modeluitvoer telt het totaal op uit alle documenten', () => {
  const resultaat = bouwSamenvattingPerDocument(dataset, modelOutput, contentNl);
  assert.equal(resultaat.perDocument.length, dataset.documenten.length);
  const handmatigTotaal = resultaat.perDocument.reduce(
    (acc, d) => ({
      goed: acc.goed + d.telling.goed,
      fout: acc.fout + d.telling.fout,
      onzeker: acc.onzeker + d.telling.onzeker,
      gemist: acc.gemist + d.telling.gemist,
    }),
    { goed: 0, fout: 0, onzeker: 0, gemist: 0 },
  );
  assert.deepEqual(resultaat.totaal, handmatigTotaal);
});

test('altTekstVoorDocument en afbeeldingPad', () => {
  const document = doc('pakbon-04-handschrift');
  assert.equal(
    altTekstVoorDocument('pakbon-04-handschrift', contentNl),
    'Pakbon met correctie. Een handgeschreven correctie over de gedrukte tekst.',
  );
  assert.equal(afbeeldingPad(document), '/images/documentherkenning/pakbon-04-handschrift.png');
});

test('bouwRijenHtml: een rij zonder rechthoek is niet aanklikbaar (geen tabindex)', () => {
  const document = doc('bon-03-kassabon');
  const aiUitvoer = modelPerId.get('bon-03-kassabon').ruweUitvoerJson;
  const { rijen } = bouwDocumentRijen(document, aiUitvoer, contentNl);
  const html = bouwRijenHtml(rijen, contentNl);
  assert.ok(html.includes('data-veld="nummer" aria-disabled="true"'));
  assert.ok(html.includes('data-veld="leverancier" tabindex="0"'));
});

test('bouwRechthoekenHtml: evenveel rechthoeken als rijen mét een rechthoekPercent', () => {
  const document = doc('factuur-01-digitaal');
  const aiUitvoer = modelPerId.get('factuur-01-digitaal').ruweUitvoerJson;
  const { rijen } = bouwDocumentRijen(document, aiUitvoer, contentNl);
  const html = bouwRechthoekenHtml(rijen);
  const aantalRechten = (html.match(/data-dh-rect/g) || []).length;
  assert.equal(aantalRechten, rijen.filter((r) => r.rechthoekPercent !== null).length);
  assert.equal(aantalRechten, rijen.length, 'document 1: elk veld komt voor, dus overal een rechthoek');
});

// Nederlandse interfacewoorden die alleen in de interfacetekst (labels, statussen, sjablonen)
// horen voor te komen, nooit in het EN-contentbestand - dat bestand bevat alleen interfacetekst,
// nooit een documentwaarde (zie het commentaar bovenaan documentherkenning-demo.en.js). Geen
// uitputtende lijst, maar wel elk Nederlands woord dat in het NL-bestand zelf als interfacetekst
// voorkomt.
// 'document' bewust niet in deze lijst: dat is in het Engels hetzelfde woord, dus altijd een
// terechte treffer in content.en.js (bijv. "Summary per document").
const NL_INTERFACEWOORDEN = [
  'onleesbaar', 'afwezig', 'gemist', 'onzeker', 'gegokt', 'terecht', 'klopt', 'fout', 'goed',
  'juiste', 'gelezen', 'rechthoek', 'ruwe', 'uitvoer', 'controle', 'bedekt', 'velden', 'veld',
  'datum', 'leverancier', 'vervaldatum', 'bedrag', 'aantal', 'samenvatting',
  'inzoomen', 'sluiten', 'kies', 'toon', 'bekeken', 'mislukt', 'geslaagd', 'niets',
];

function alleStringWaarden(object) {
  const waarden = [];
  for (const value of Object.values(object)) {
    if (typeof value === 'string') waarden.push(value);
    else if (value && typeof value === 'object') waarden.push(...alleStringWaarden(value));
  }
  return waarden;
}

test('geen Nederlands interfacewoord op de Engelse pagina (content.en.js)', () => {
  // '{sleutel}'-placeholders (bijv. "{gemist}") zijn interne sjabloonsleutels, geen zichtbare tekst
  // (vulSjabloon/bouwFoutenZin vervangt ze vóór weergave) - en delen daarom bewust dezelfde naam in
  // beide talen. Die worden eerst verwijderd, zodat alleen echte, zichtbare tekst wordt getoetst.
  const waarden = alleStringWaarden(contentEn).map((tekst) => tekst.replace(/\{[a-zA-Z]+\}/g, ''));
  for (const woord of NL_INTERFACEWOORDEN) {
    const regex = new RegExp(`\\b${woord}\\b`, 'i');
    const treffer = waarden.find((tekst) => regex.test(tekst));
    assert.equal(treffer, undefined, `Nederlands woord "${woord}" gevonden in content.en.js: "${treffer}"`);
  }
});

// Fase 4, briefing-instructie ("geen aantallen in lopende tekst die bij een wijziging niet meer
// kloppen"; Dave's briefing-03-pasted-content: "geen tekst een vast aantal documenten of velden
// noemt"). Een getal dat de bezoeker ziet komt altijd uit de dataset via een '{sleutel}'-sjabloon
// (zie bouwFoutenZin/bouwSamenvattingPerDocument hierboven), nooit als los getal in content.nl.js
// of content.en.js. Dit test op beide: een telwoord (NL "twee" t/m "twaalf", of "één" met trema
// voor het telwoord 1 - de gewone verbogen vorm "een" is bewust uitgesloten, dat is ook het
// onbepaalde lidwoord en geeft anders valse treffers op elke "een document"/"een veld"; EN "one" t/m
// "twelve") of een cijfer, vlak voor "document(en)"/"veld(en)"/"field(s)".
const GETAL_WOORDEN = [
  'één', 'twee', 'drie', 'vier', 'vijf', 'zes', 'zeven', 'acht', 'negen', 'tien', 'elf', 'twaalf',
  'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve',
];
// Geen \b vóór het telwoord: dat werkt niet betrouwbaar vóór "één" (de é is geen \w-teken, dus \b
// detecteert daar geen grenswissel). In plaats daarvan: start van de tekst, of een teken dat geen
// letter/cijfer is, ervoor.
const VAST_AANTAL_PATROON = new RegExp(
  `(^|[^\\p{L}\\d])(\\d+|${GETAL_WOORDEN.join('|')})\\s+(document(en)?|documents?|veld(en)?|fields?)\\b`,
  'iu',
);

test('geen tekst in content.nl.js of content.en.js noemt een vast aantal documenten of velden', () => {
  for (const [naam, content] of [['content.nl.js', contentNl], ['content.en.js', contentEn]]) {
    const waarden = alleStringWaarden(content).map((tekst) => tekst.replace(/\{[a-zA-Z]+\}/g, ''));
    const treffer = waarden.find((tekst) => VAST_AANTAL_PATROON.test(tekst));
    assert.equal(treffer, undefined, `vast aantal gevonden in ${naam}: "${treffer}"`);
  }
});

// Tekstcorrecties na Fase 4 (Dave, 21 dec 2026, hoofdpunt): geen tekst mag beloven dat de demo
// laat zien "waar het misgaat" of dat een veld fout/onzeker is, als de vastgelegde run daar geen
// voorbeeld van toont. Deze test rekent de echte tellingen na (los van bouwSamenvattingPerDocument,
// dat content.nl.js al importeert - hier met de kale document-compare.js-functies, zodat de test
// ook aanslaat als content.nl.js zelf ooit zo'n belofte-zin terugkrijgt) en slaat alleen aan zolang
// die tellingen nul zijn: komt er ooit een echte fout/onzeker/gemist veld in de vastgelegde run,
// dan mogen deze zinnen weer wel, en faalt de test dus terecht niet meer.
function telFoutenInEchteRun() {
  const totaal = { fout: 0, onzeker: 0, gemist: 0 };
  for (const document of dataset.documenten) {
    const aiUitvoer = modelPerId.get(document.id)?.ruweUitvoerJson;
    const telling = telStatussen(vergelijkDocument(document, aiUitvoer));
    totaal.fout += telling.fout;
    totaal.onzeker += telling.onzeker;
    totaal.gemist += telling.gemist;
  }
  return totaal;
}

const BELOFTE_PATRONEN = [
  /waar het misgaat/i,
  /where it goes wrong/i,
  /fout of onzeker op hetzelfde document/i,
  /incorrectly or uncertainly, on the same\s+document/i,
];

test('geen tekst belooft een fout/onzeker veld zolang de vastgelegde run er geen heeft', () => {
  const totaal = telFoutenInEchteRun();
  assert.equal(totaal.fout + totaal.onzeker + totaal.gemist, 0, 'de vastgelegde run heeft ineens wel fouten - deze test mag dan anders, niet verwijderd worden');

  const bronnen = [
    ['content.nl.js', alleStringWaarden(contentNl)],
    ['content.en.js', alleStringWaarden(contentEn)],
    ['rag/blokken/tools-documentherkenning-demo.ts', alleStringWaarden(ragNl)],
    ['rag/blokken/tools-documentherkenning-demo-en.ts', alleStringWaarden(ragEn)],
  ];
  for (const [naam, waarden] of bronnen) {
    for (const patroon of BELOFTE_PATRONEN) {
      const treffer = waarden.find((tekst) => patroon.test(tekst));
      assert.equal(treffer, undefined, `belofte van een fout/onzeker veld gevonden in ${naam}: "${treffer}" (patroon ${patroon})`);
    }
  }
});

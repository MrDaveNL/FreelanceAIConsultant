// Namencontrole voor de AI documentherkenning demo (briefing-instructie Fase 1: "Voeg deze
// patronen toe aan de namencontrole"). Toetst dat alle fictieve bedrijfsnamen, adressen,
// telefoonnummers, IBAN's, btw- en KvK-nummers in de gegenereerde documenten:
// - exact overeenkomen met de goedgekeurde, vaste patronen uit
//   src/lib/document-herkenning-config.js (geen losse, vrije tekst),
// - herkenbaar ongeldig/voorbeeld zijn,
// - geen van de patronen raken die scripts/check-tool-content.mjs al bewaakt (dat bestand zelf
//   wordt hier alleen gelezen, niet gewijzigd),
// - niet overeenkomen met een echte merknaam die elders in de repo als klantlogo voorkomt, of met
//   Dave's eigen bedrijfsnaam.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { scanTekst } from './check-tool-content.mjs';
import { OUTPUT_PAD, genereerDocumenten } from './generate-documentherkenning-data.mjs';
import { FICTIEF_PATROON, KLANT, LEVERANCIERS } from '../src/lib/document-herkenning-config.js';
import { site } from '../src/data/site.js';

const documenten = genereerDocumenten();
const KANDIDATEN_PAD = 'planning/documentherkenning-kandidaten.json';

test('geen van de verboden patronen van scripts/check-tool-content.mjs komt voor in de gegenereerde data', () => {
  const tekst = JSON.stringify(documenten);
  const treffers = scanTekst(tekst, OUTPUT_PAD);
  assert.deepEqual(treffers, [], `onverwachte treffer(s): ${JSON.stringify(treffers)}`);
});

test('geen van de verboden patronen komt voor in het gecommitte databestand of het kandidatenbestand', () => {
  const bestanden = [OUTPUT_PAD, KANDIDATEN_PAD];
  const treffers = bestanden
    .filter((b) => { try { readFileSync(b); return true; } catch { return false; } })
    .flatMap((b) => scanTekst(readFileSync(b, 'utf8'), b));
  assert.deepEqual(treffers, []);
});

test('elke leverancier- en klantnaam komt letterlijk uit de goedgekeurde lijst in document-herkenning-config.js', () => {
  const toegestaneNamen = new Set([KLANT.naam, ...Object.values(LEVERANCIERS).map((l) => l.naam)]);
  for (const doc of documenten) {
    assert.ok(toegestaneNamen.has(doc.leverancier.naam), `onbekende leveranciersnaam: ${doc.leverancier.naam}`);
    assert.ok(toegestaneNamen.has(doc.klant.naam), `onbekende klantnaam: ${doc.klant.naam}`);
  }
});

test('geen van de namen bevat een persoonsnaam-achtig patroon (geen los voornaam+achternaam, alleen bedrijfsvormen)', () => {
  const bedrijfswoorden = /\b(B\.V\.|Handelsonderneming|Groothandel|Technische|Bouwmaterialen|Logistiek|Kantoorsystemen|Dorpswinkel|De Maalderij)\b/;
  for (const naam of new Set([KLANT.naam, ...Object.values(LEVERANCIERS).map((l) => l.naam)])) {
    assert.ok(bedrijfswoorden.test(naam), `${naam} bevat geen herkenbaar bedrijfswoord`);
  }
});

test('geen van de namen komt overeen met een echte merknaam uit public/logos of met Dave\'s eigen merknaam', () => {
  const logoBestanden = readdirSync('public/logos').map((f) => path.basename(f, path.extname(f)).toLowerCase());
  const namen = [KLANT.naam, ...Object.values(LEVERANCIERS).map((l) => l.naam)];
  for (const naam of namen) {
    const laag = naam.toLowerCase();
    for (const logo of logoBestanden) assert.ok(!laag.includes(logo), `${naam} bevat de merknaam "${logo}"`);
    assert.ok(!laag.includes(site.brand.toLowerCase()), `${naam} bevat Dave's eigen merknaam`);
  }
});

test('adres: postcode begint met een 0 (kan nooit een geldige Nederlandse postcode zijn) en bevat "Voorbeeld"', () => {
  for (const partij of [KLANT, ...Object.values(LEVERANCIERS)]) {
    assert.match(partij.adres.postcode, /^0\d{3} [A-Z]{2}$/);
    assert.match(partij.adres.straat, /Voorbeeld/);
    assert.equal(partij.adres.plaats, 'Voorbeeldstad');
  }
});

test('telefoon: netnummer 085 met een volledig nul-abonneenummer (geen werkend nummer)', () => {
  assert.equal(FICTIEF_PATROON.telefoon, '085-0000000');
});

test('IBAN: bankcode "DEMO" (bestaat niet als Nederlandse bankcode) en controlegetal "00"', () => {
  assert.match(FICTIEF_PATROON.iban, /^NL00DEMO\d{10}$/);
});

test('btw-nummer: herkenbaar als voorbeeld (alleen nullen), en wijkt bewust af van het btw-nummerpatroon dat scripts/check-tool-content.mjs bewaakt', () => {
  assert.match(FICTIEF_PATROON.btwNummer, /^NL0+B00$/);
  assert.equal(/\bNL\d{9}B\d{2}\b/.test(FICTIEF_PATROON.btwNummer), false, 'dit btw-nummer mag het bestaande forbidden-pattern niet raken');
});

test('KvK-nummer: acht nullen (geen bestaand Nederlands KvK-nummer)', () => {
  assert.equal(FICTIEF_PATROON.kvkNummer, '00000000');
});

test('elk document gebruikt exact hetzelfde fictieve IBAN/btw/KvK-patroon (uniform herkenbaar als voorbeeld)', () => {
  for (const doc of documenten) {
    assert.equal(doc.leverancier.iban, FICTIEF_PATROON.iban);
    assert.equal(doc.leverancier.btw, FICTIEF_PATROON.btwNummer);
    assert.equal(doc.leverancier.kvk, FICTIEF_PATROON.kvkNummer);
  }
});

// Gebruik: node --test scripts/run-documentherkenning-model.test.mjs (of via `npm test`).
// Test alleen de zuivere functies van run-documentherkenning-model.mjs (geen netwerkaanroep, geen
// sleutel, geen bestandsschrijfactie): parseDocumentArg, controleerGelijkeInstellingen en vooral
// samenvoegUitvoer - de garantie dat een losse run voor een enkel document (bijv. document 6) de
// al vastgelegde uitvoer van de andere documenten (1 t/m 5) ongewijzigd laat, zoals Dave vroeg.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  parseDocumentArg,
  controleerGelijkeInstellingen,
  samenvoegUitvoer,
} from './run-documentherkenning-model.mjs';

test('parseDocumentArg: herkent zowel "--document x" als "--document=x", en geeft null als de vlag ontbreekt', () => {
  assert.equal(parseDocumentArg(['--document', 'factuur-06-onleesbaar']), 'factuur-06-onleesbaar');
  assert.equal(parseDocumentArg(['--document=factuur-06-onleesbaar']), 'factuur-06-onleesbaar');
  assert.equal(parseDocumentArg(['--dry-run']), null);
  assert.equal(parseDocumentArg([]), null);
});

const BASIS_VELDEN = {
  aanbieder: 'Anthropic',
  model: 'claude-sonnet-5-5',
  apiVersion: '2026-10-21',
  instellingen: { effort: 'high', maxTokens: 8192 },
  instructie: 'de vaste instructie',
  uitvoerSchema: { type: 'object' },
};

test('controleerGelijkeInstellingen: geen fout als alles gelijk is', () => {
  const bestaand = { ...BASIS_VELDEN, documenten: [] };
  assert.doesNotThrow(() => controleerGelijkeInstellingen(bestaand, BASIS_VELDEN));
});

test('controleerGelijkeInstellingen: gooit een fout als de instructie, het model of de instellingen afwijken', () => {
  assert.throws(() => controleerGelijkeInstellingen({ ...BASIS_VELDEN, instructie: 'andere instructie', documenten: [] }, BASIS_VELDEN), /instructie/);
  assert.throws(() => controleerGelijkeInstellingen({ ...BASIS_VELDEN, model: 'ander-model', documenten: [] }, BASIS_VELDEN), /model/);
  assert.throws(() => controleerGelijkeInstellingen({ ...BASIS_VELDEN, instellingen: { effort: 'low', maxTokens: 8192 }, documenten: [] }, BASIS_VELDEN), /instellingen/);
});

test('samenvoegUitvoer: zonder bestaand bestand bevat de uitvoer alleen de nieuwe documenten', () => {
  const nieuw = [{ documentId: 'factuur-06-onleesbaar', ruweUitvoerTekst: '{}' }];
  const resultaat = samenvoegUitvoer(null, BASIS_VELDEN, nieuw);
  assert.deepEqual(resultaat.documenten, nieuw);
  assert.equal(resultaat.model, BASIS_VELDEN.model);
});

test('samenvoegUitvoer: een nieuw document wordt toegevoegd, bestaande documenten blijven byte-voor-byte ongewijzigd (exact hetzelfde object)', () => {
  const bestaandeDocumenten = [
    { documentId: 'factuur-01-digitaal', ruweUitvoerTekst: 'a', usage: { input_tokens: 1 } },
    { documentId: 'factuur-02-gescand', ruweUitvoerTekst: 'b', usage: { input_tokens: 2 } },
    { documentId: 'bon-03-kassabon', ruweUitvoerTekst: 'c', usage: { input_tokens: 3 } },
    { documentId: 'pakbon-04-handschrift', ruweUitvoerTekst: 'd', usage: { input_tokens: 4 } },
    { documentId: 'factuur-05-fout', ruweUitvoerTekst: 'e', usage: { input_tokens: 5 } },
  ];
  const bestaand = { ...BASIS_VELDEN, runDatum: '2026-12-17T00:00:00.000Z', documenten: bestaandeDocumenten };
  const nieuw = [{ documentId: 'factuur-06-onleesbaar', ruweUitvoerTekst: 'f', usage: { input_tokens: 6 } }];

  const resultaat = samenvoegUitvoer(bestaand, BASIS_VELDEN, nieuw);

  assert.equal(resultaat.documenten.length, 6);
  for (let i = 0; i < bestaandeDocumenten.length; i += 1) {
    assert.deepEqual(resultaat.documenten[i], bestaandeDocumenten[i], `document ${bestaandeDocumenten[i].documentId} is gewijzigd`);
    assert.equal(resultaat.documenten[i], bestaandeDocumenten[i], `document ${bestaandeDocumenten[i].documentId} is zelfs een ander object - dat hoort niet`);
  }
  assert.deepEqual(resultaat.documenten[5], nieuw[0]);
});

test('samenvoegUitvoer: het opnieuw aanroepen van een al bestaand document vervangt alleen dat ene document', () => {
  const bestaandeDocumenten = [
    { documentId: 'factuur-01-digitaal', ruweUitvoerTekst: 'oud' },
    { documentId: 'factuur-02-gescand', ruweUitvoerTekst: 'ongewijzigd' },
  ];
  const bestaand = { ...BASIS_VELDEN, documenten: bestaandeDocumenten };
  const nieuw = [{ documentId: 'factuur-01-digitaal', ruweUitvoerTekst: 'nieuw' }];

  const resultaat = samenvoegUitvoer(bestaand, BASIS_VELDEN, nieuw);

  assert.equal(resultaat.documenten.length, 2);
  assert.deepEqual(resultaat.documenten[0], { documentId: 'factuur-01-digitaal', ruweUitvoerTekst: 'nieuw' });
  assert.equal(resultaat.documenten[1], bestaandeDocumenten[1], 'het niet-aangeroepen document moet hetzelfde object blijven');
});

// Kruiscontrole met de echte, gecommitte modeluitvoer (nu zes documenten: de oorspronkelijke vijf
// uit Fase 2b plus de latere, losse run voor document 6). Twee scenario's die samen precies dekken
// wat Dave vroeg: een nieuw document toevoegen zonder de rest aan te raken, en een al bestaand
// document opnieuw aanroepen zonder de ANDERE documenten aan te raken.
test('samenvoegUitvoer op de echte, gecommitte modeluitvoer: een nieuw document-id wordt toegevoegd, alle bestaande documenten (en hun controlegetallen) blijven ongewijzigd', () => {
  const echteUitvoer = JSON.parse(readFileSync('src/data/tools/documentherkenning-model-output.json', 'utf8'));
  const basisVeldenEcht = {
    aanbieder: echteUitvoer.aanbieder,
    model: echteUitvoer.model,
    apiVersion: echteUitvoer.apiVersion,
    instellingen: echteUitvoer.instellingen,
    instructie: echteUitvoer.instructie,
    uitvoerSchema: echteUitvoer.uitvoerSchema,
  };
  assert.doesNotThrow(() => controleerGelijkeInstellingen(echteUitvoer, basisVeldenEcht));

  const nieuwDocument = {
    documentId: 'factuur-99-fictief-voor-deze-test',
    afbeeldingControlegetal: 'fictief-voor-deze-test',
    ruweUitvoerTekst: '{"leverancier":"Fictief"}',
  };
  const resultaat = samenvoegUitvoer(echteUitvoer, basisVeldenEcht, [nieuwDocument]);

  assert.equal(resultaat.documenten.length, echteUitvoer.documenten.length + 1);
  for (const oorspronkelijk of echteUitvoer.documenten) {
    const terug = resultaat.documenten.find((d) => d.documentId === oorspronkelijk.documentId);
    assert.deepEqual(terug, oorspronkelijk, `${oorspronkelijk.documentId} is gewijzigd door het samenvoegen`);
    assert.equal(terug.afbeeldingControlegetal, oorspronkelijk.afbeeldingControlegetal, `${oorspronkelijk.documentId}: controlegetal wijzigde`);
  }
  assert.deepEqual(resultaat.documenten.find((d) => d.documentId === nieuwDocument.documentId), nieuwDocument);
});

test('samenvoegUitvoer op de echte, gecommitte modeluitvoer: een losse documentId-6-run vervangt alleen document 6, de andere vijf (en hun controlegetallen) blijven ongewijzigd', () => {
  const echteUitvoer = JSON.parse(readFileSync('src/data/tools/documentherkenning-model-output.json', 'utf8'));
  const basisVeldenEcht = {
    aanbieder: echteUitvoer.aanbieder,
    model: echteUitvoer.model,
    apiVersion: echteUitvoer.apiVersion,
    instellingen: echteUitvoer.instellingen,
    instructie: echteUitvoer.instructie,
    uitvoerSchema: echteUitvoer.uitvoerSchema,
  };
  const nieuweDoc6Poging = {
    documentId: 'factuur-06-onleesbaar',
    afbeeldingControlegetal: 'fictief-voor-deze-test',
    ruweUitvoerTekst: '{"leverancier":"Beukendaal IT-Diensten B.V."}',
  };
  const resultaat = samenvoegUitvoer(echteUitvoer, basisVeldenEcht, [nieuweDoc6Poging]);

  assert.equal(resultaat.documenten.length, echteUitvoer.documenten.length, 'het aantal documenten verandert niet - alleen vervangen, niet toegevoegd');
  for (const oorspronkelijk of echteUitvoer.documenten) {
    if (oorspronkelijk.documentId === 'factuur-06-onleesbaar') continue;
    const terug = resultaat.documenten.find((d) => d.documentId === oorspronkelijk.documentId);
    assert.deepEqual(terug, oorspronkelijk, `${oorspronkelijk.documentId} is gewijzigd door het samenvoegen`);
    assert.equal(terug.afbeeldingControlegetal, oorspronkelijk.afbeeldingControlegetal, `${oorspronkelijk.documentId}: controlegetal wijzigde`);
  }
  assert.deepEqual(resultaat.documenten.find((d) => d.documentId === 'factuur-06-onleesbaar'), nieuweDoc6Poging);
});

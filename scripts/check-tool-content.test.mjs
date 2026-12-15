// Gebruik: node --test scripts/check-tool-content.test.mjs
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { scanTekst, scanToolContent, scanGebouwdeToolpaginas } from './check-tool-content.mjs';

test('scanTekst geeft niets terug voor schone tekst', () => {
  assert.deepEqual(scanTekst('Gewone, nette tekst zonder rare tekens.', 'test.js'), []);
});

test('scanTekst vindt een em dash', () => {
  const treffers = scanTekst('Dit is een zin — met een em dash.', 'test.js');
  assert.ok(treffers.some((t) => t.patroon === 'em dash (—)'));
});

test('scanTekst vindt een en dash', () => {
  const treffers = scanTekst('Dit is een zin – met een en dash.', 'test.js');
  assert.ok(treffers.some((t) => t.patroon === 'en dash (–)'));
});

test('scanTekst vindt "20 jaar" en "20 years", ook met afwijkende spatiëring en hoofdletters', () => {
  assert.ok(scanTekst('Met 20 jaar ervaring.', 'a.js').some((t) => t.patroon === '"20 jaar"'));
  assert.ok(scanTekst('Met 20  JAAR ervaring.', 'a.js').some((t) => t.patroon === '"20 jaar"'));
  assert.ok(scanTekst('With 20 years of experience.', 'a.js').some((t) => t.patroon === '"20 years"'));
});

test('scanTekst vindt het woord "gids", ook in een samenstelling', () => {
  assert.ok(scanTekst('Lees onze gids over AI.', 'a.js').some((t) => t.patroon === '"gids"'));
  assert.ok(scanTekst('Zie de kennisbank-gids.', 'a.js').some((t) => t.patroon === '"gids"'));
});

test('scanTekst negeert "gids" als deel van een ander woord zonder woordgrens', () => {
  assert.deepEqual(scanTekst('Gidsenland bestaat niet.', 'a.js'), []);
});

test('scanTekst vindt een btw-nummerpatroon en de letterlijke termen', () => {
  assert.ok(scanTekst('Btw: NL123456789B01', 'a.js').some((t) => t.patroon === 'btw-nummer'));
  assert.ok(scanTekst('Vraag ons btw-nummer op.', 'a.js').some((t) => t.patroon === 'btw-nummer'));
  assert.ok(scanTekst('Our VAT number is available on request.', 'a.js').some((t) => t.patroon === 'btw-nummer'));
});

test('scanTekst kan meerdere treffers in een bestand teruggeven', () => {
  const treffers = scanTekst('20 jaar ervaring — lees onze gids.', 'a.js');
  assert.equal(treffers.length, 3);
});

test('scanToolContent geeft een lege lijst als src/data/tools/ nog niet bestaat', () => {
  assert.deepEqual(scanToolContent(path.join(os.tmpdir(), 'dashboard-content-die-niet-bestaat-' + Date.now())), []);
});

test('scanToolContent scant echte bestanden in een map, inclusief submappen', () => {
  const tijdelijkeMap = fs.mkdtempSync(path.join(os.tmpdir(), 'tool-content-test-'));
  try {
    fs.writeFileSync(path.join(tijdelijkeMap, 'schoon.js'), "export const tekst = 'niets aan de hand';\n");
    const subMap = path.join(tijdelijkeMap, 'nl');
    fs.mkdirSync(subMap);
    fs.writeFileSync(path.join(subMap, 'besparingsdashboard.nl.js'), "export const titel = 'Onze gids voor AI-besparing';\n");

    const treffers = scanToolContent(tijdelijkeMap);
    assert.equal(treffers.length, 1);
    assert.match(treffers[0].bestand, /besparingsdashboard\.nl\.js$/);
    assert.equal(treffers[0].patroon, '"gids"');
  } finally {
    fs.rmSync(tijdelijkeMap, { recursive: true, force: true });
  }
});

test('scanToolContent op de echte, huidige src/data/tools/ geeft geen treffers', () => {
  // Fase 1 bewees dit nog op een lege map (er was nog geen content); sinds Fase 2
  // (src/data/tools/ai-roi-calculator.{nl,en}.js) controleert dit de echte inhoud.
  assert.deepEqual(scanToolContent(), []);
});

test('scanGebouwdeToolpaginas geeft een lege lijst als de opgegeven bestanden niet bestaan', () => {
  assert.deepEqual(scanGebouwdeToolpaginas([path.join(os.tmpdir(), 'toolpagina-die-niet-bestaat-' + Date.now() + '.html')]), []);
});

test('scanGebouwdeToolpaginas vindt een treffer in een echt bestand', () => {
  const tijdelijkBestand = path.join(os.tmpdir(), 'tool-html-test-' + Date.now() + '.html');
  fs.writeFileSync(tijdelijkBestand, '<p>Meer lezen — verder kijken</p>');
  try {
    const treffers = scanGebouwdeToolpaginas([tijdelijkBestand]);
    assert.equal(treffers.length, 1);
    assert.equal(treffers[0].patroon, 'em dash (—)');
  } finally {
    fs.rmSync(tijdelijkBestand, { force: true });
  }
});

test('scanGebouwdeToolpaginas op de echte, gebouwde toolpagina\'s geeft geen treffers (na npm run build)', () => {
  // Als dist/ nog niet gebouwd is, levert dit een lege lijst op (geen fout) - zie scanGebouwdeToolpaginas.
  assert.deepEqual(scanGebouwdeToolpaginas(), []);
});

// Bewijst de Fase 2-eis van Dave: geen los cijfer in de vaste teksten van de AI finance dashboard
// demo. Elk getal dat de bezoeker ziet moet uit de dataset komen, ingevuld via '{token}'-sjablonen
// (src/lib/finance-dashboard-format.js, vulSjabloon), niet hardcoded in
// src/data/tools/finance-dashboard-demo.{nl,en}.js. Scant de geïmporteerde 'content'-objecten
// zelf (niet de ruwe bestandstekst, die bevat code-comments als "Fase 2" die hier niet aan
// meedoen).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { content as nl } from '../src/data/tools/finance-dashboard-demo.nl.js';
import { content as en } from '../src/data/tools/finance-dashboard-demo.en.js';

// Verzamelt elke tekstwaarde in het object, met een 'pad' (bijv. "panelen.facturen.watDoetAi")
// voor een bruikbare foutmelding.
function vlakkeTeksten(waarde, pad = []) {
  if (typeof waarde === 'string') return [[pad.join('.'), waarde]];
  if (Array.isArray(waarde)) return waarde.flatMap((item, i) => vlakkeTeksten(item, [...pad, String(i)]));
  if (waarde && typeof waarde === 'object') return Object.entries(waarde).flatMap(([k, v]) => vlakkeTeksten(v, [...pad, k]));
  return [];
}

for (const [taal, content] of [['nl', nl], ['en', en]]) {
  test(`${taal}: geen enkele tekst in finance-dashboard-demo.${taal}.js bevat een los cijfer`, () => {
    const treffers = vlakkeTeksten(content).filter(([, tekst]) => /\d/.test(tekst));
    assert.deepEqual(treffers, [], `verwacht geen cijfers, gevonden in: ${treffers.map(([pad]) => pad).join(', ')}`);
  });
}

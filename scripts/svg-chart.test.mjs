// Herstelronde, punt c: de hulplijnen van de cashflowgrafiek (buildBandLine) stonden op
// afgeleide waarden (bijv. 165.524), niet op ronde bedragen (bijv. 150.000). Dit bestand bewijst
// dat netteHulplijnStap altijd een 1-2-5-stap teruggeeft, en dat buildBandLine zijn hulplijnen
// daadwerkelijk op exacte veelvouden van die stap plaatst.
// Gebruik: node --test scripts/svg-chart.test.mjs (of via `npm test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildBandLine, netteHulplijnStap } from '../src/lib/svg-chart.js';

test('netteHulplijnStap rondt elke ruwe stap af naar de dichtstbijzijnde 1-2-5-stap', () => {
  const gevallen = [
    [45_375, 50_000], // ongeveer het bereik/4 van de echte "verwacht"-cashflow
    [28_680, 50_000], // ongeveer het bereik/4 van de echte "vertraagd"-cashflow
    [64_000, 100_000],
    [120, 200],
    [3, 5],
    [0.04, 0.05],
    [1, 1],
    [2, 2],
    [5, 5],
    [9.9, 10],
  ];
  for (const [ruw, verwacht] of gevallen) {
    assert.equal(netteHulplijnStap(ruw), verwacht, `ruweStap ${ruw} verwacht stap ${verwacht}`);
  }
});

// Verzamelt de hulplijnwaarden door waardeLabel zelf de ruwe waarde te laten doorgeven. Binnen
// buildBandLine wordt waardeLabel eerst voor elke hulplijn aangeroepen (in volgorde), en daarna
// precies twee keer extra: voor het laagste punt en voor de bufferlijn - de hulplijnwaarden zijn
// dus alle aanroepen behalve die laatste twee.
function hulplijnWaarden({ punten, buffer }) {
  const waarden = [];
  buildBandLine({ punten, buffer, bufferLabel: 'buffer', waardeLabel: (v) => { waarden.push(v); return String(v); } });
  return waarden.slice(0, -2);
}

test('buildBandLine (bereik van de echte cashflowdata): hulplijnen staan op exacte veelvouden van 50.000', () => {
  const punten = [
    { label: 'W1', saldo: 120_148, ondergrens: 110_000, bovengrens: 130_000 },
    { label: 'W13', saldo: 301_650, ondergrens: 290_000, bovengrens: 310_000 },
  ];
  const waarden = hulplijnWaarden({ punten, buffer: 150_000 });
  assert.ok(waarden.length >= 2, 'verwacht minstens 2 hulplijnen');
  for (const w of waarden) assert.equal(w % 50_000, 0, `${w} is geen veelvoud van 50.000`);
});

test('buildBandLine: opeenvolgende hulplijnen liggen altijd exact één stap uit elkaar', () => {
  const punten = Array.from({ length: 13 }, (_, i) => ({
    label: `W${i + 1}`,
    saldo: 185_000 + i * 4_321,
    ondergrens: 185_000 + i * 4_321 - 12_000,
    bovengrens: 185_000 + i * 4_321 + 12_000,
  }));
  const waarden = hulplijnWaarden({ punten, buffer: 140_000 });
  assert.ok(waarden.length >= 2);
  const stappen = new Set(waarden.slice(1).map((w, i) => Math.round((w - waarden[i]) * 1_000_000) / 1_000_000));
  assert.equal(stappen.size, 1, `verwacht één vaste stap tussen opeenvolgende hulplijnen, kreeg: ${[...stappen]}`);
});

test('randgeval: vlakke lijn (alle saldi gelijk) geeft geen crash en blijft op een vaste stap', () => {
  const punten = Array.from({ length: 5 }, (_, i) => ({ label: `W${i + 1}`, saldo: 100_000, ondergrens: 100_000, bovengrens: 100_000 }));
  const waarden = hulplijnWaarden({ punten, buffer: 100_000 });
  assert.ok(waarden.length >= 1);
  assert.ok(waarden.every(Number.isFinite), 'verwacht alleen eindige getallen, geen NaN/Infinity');
  if (waarden.length > 1) {
    const stappen = new Set(waarden.slice(1).map((w, i) => Math.round((w - waarden[i]) * 1_000_000) / 1_000_000));
    assert.equal(stappen.size, 1, `verwacht één vaste stap, kreeg: ${[...stappen]}`);
  }
});

test('hulplijnen blijven binnen (of nagenoeg binnen) het weergegeven bereik', () => {
  const punten = Array.from({ length: 13 }, (_, i) => ({
    label: `W${i + 1}`,
    saldo: 185_000 + i * 4_321,
    ondergrens: 185_000 + i * 4_321 - 12_000,
    bovengrens: 185_000 + i * 4_321 + 12_000,
  }));
  const alleY = [...punten.flatMap((p) => [p.saldo, p.ondergrens, p.bovengrens]), 140_000];
  const marge = (Math.max(...alleY) - Math.min(...alleY)) * 0.14;
  const minY = Math.min(...alleY) - marge;
  const maxY = Math.max(...alleY) + marge;
  const waarden = hulplijnWaarden({ punten, buffer: 140_000 });
  for (const w of waarden) {
    assert.ok(w >= minY - 1e-6 && w <= maxY + 1e-6, `${w} valt buiten [${minY}, ${maxY}]`);
  }
});

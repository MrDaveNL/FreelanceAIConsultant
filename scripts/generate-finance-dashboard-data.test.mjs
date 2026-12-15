// Gebruik: node --test scripts/generate-finance-dashboard-data.test.mjs (of via
// `npm test`, dat alle scripts/*.test.mjs oppakt).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { genereerDataset, mulberry32, OUTPUT_PAD } from './generate-finance-dashboard-data.mjs';
import { scanToolContent } from './check-tool-content.mjs';
import { MAANDAFSLUITING_STAPPEN, DEBITEUREN, AANTAL_PROGNOSEWEKEN, CASHFLOW } from '../src/lib/finance-dashboard-config.js';

test('mulberry32 is deterministisch: dezelfde seed geeft dezelfde reeks', () => {
  const a = mulberry32(424242);
  const b = mulberry32(424242);
  const reeksA = Array.from({ length: 5 }, () => a());
  const reeksB = Array.from({ length: 5 }, () => b());
  assert.deepEqual(reeksA, reeksB);
});

test('mulberry32 geeft een andere reeks voor een andere seed', () => {
  const a = mulberry32(1);
  const b = mulberry32(2);
  assert.notEqual(a(), b());
});

test('twee keer genereren geeft een identiek resultaat (JSON.stringify-gelijk)', () => {
  const eerste = JSON.stringify(genereerDataset());
  const tweede = JSON.stringify(genereerDataset());
  assert.equal(eerste, tweede);
});

test('het gecommitte bestand is byte-voor-byte gelijk aan een verse run van de generator', () => {
  const gecommit = readFileSync(OUTPUT_PAD, 'utf8');
  const vers = `${JSON.stringify(genereerDataset(), null, 2)}\n`;
  assert.equal(vers, gecommit);
});

test('maandafsluiting-stappen uit de config tellen op tot het afgesproken totaal (47 zonder, 26 met AI)', () => {
  const zonder = MAANDAFSLUITING_STAPPEN.reduce((s, stap) => s + stap.zonderAiUur, 0);
  const met = MAANDAFSLUITING_STAPPEN.reduce((s, stap) => s + stap.metAiUur, 0);
  assert.equal(zonder, 47);
  assert.equal(met, 26);
});

test('maandafsluiting: de stap "interne controle en akkoord" wordt niet korter met AI-ondersteuning', () => {
  const stap = MAANDAFSLUITING_STAPPEN.find((s) => s.id === 'interne-controle');
  assert.equal(stap.zonderAiUur, stap.metAiUur);
});

const dataset = genereerDataset();

test('de dataset bevat precies 3 afgesloten maanden, oplopend geordend', () => {
  assert.equal(dataset.maanden.length, 3);
  const ids = dataset.maanden.map((m) => m.id);
  assert.deepEqual(ids, ['2026-09', '2026-10', '2026-11']);
});

for (const maand of dataset.maanden) {
  test(`${maand.id}: automatisch verwerkt plus ter controle is gelijk aan het aantal facturen`, () => {
    assert.equal(maand.facturen.aantalAutomatisch + maand.facturen.aantalTerControle, maand.facturen.aantalTotaal);
  });

  test(`${maand.id}: het aantal gegenereerde uitzonderingsregels is gelijk aan 'aantalTerControle'`, () => {
    assert.equal(maand.facturen.uitzonderingen.length, maand.facturen.aantalTerControle);
  });

  test(`${maand.id}: elke factuuruitzondering heeft een type, een reden (NL+EN) en een beslissing (NL+EN)`, () => {
    for (const u of maand.facturen.uitzonderingen) {
      assert.ok(u.type && u.redenNl && u.redenEn && u.beslissingNl && u.beslissingEn);
    }
  });

  test(`${maand.id}: de ouderdomsklassen van de debiteuren tellen op tot het totaal openstaand`, () => {
    const somBedrag = maand.debiteuren.ouderdomsklassen.reduce((s, k) => s + k.bedrag, 0);
    const somAantal = maand.debiteuren.ouderdomsklassen.reduce((s, k) => s + k.aantal, 0);
    assert.equal(somBedrag, maand.debiteuren.totaalOpenstaand);
    assert.equal(somAantal, maand.debiteuren.aantalOpenPosten);
  });

  test(`${maand.id}: er zijn precies vier ouderdomsklassen, in de volgorde van de config`, () => {
    assert.deepEqual(
      maand.debiteuren.ouderdomsklassen.map((k) => k.id),
      DEBITEUREN.ouderdomsklassen.map((k) => k.id)
    );
  });

  test(`${maand.id}: elk item in de prioriteitenlijst heeft een voorgestelde opvolging (NL+EN) en een beslissing (NL+EN)`, () => {
    for (const item of maand.debiteuren.prioriteitenlijst) {
      assert.ok(item.voorgesteldeOpvolgingNl && item.voorgesteldeOpvolgingEn && item.beslissingNl && item.beslissingEn);
    }
  });

  test(`${maand.id}: debiteurenOpenstaand is in verhouding tot omzet en betaaltermijn (DSO-formule)`, () => {
    const verwacht = Math.round(maand.kerncijfers.omzet * (maand.kerncijfers.gemiddeldeBetaaltermijnDagen / 30));
    assert.equal(maand.debiteuren.totaalOpenstaand, verwacht);
  });

  test(`${maand.id}: aandeelAutomatischVerwerkt komt uit de facturen van dezelfde maand, niet uit een losse waarde`, () => {
    const verwacht = Math.round((maand.facturen.aantalAutomatisch / maand.facturen.aantalTotaal) * 1000) / 1000;
    assert.equal(maand.kerncijfers.aandeelAutomatischVerwerkt, verwacht);
  });

  test(`${maand.id}: uurMaandafsluiting in de kerncijfers komt uit maandafsluiting.totaalUurMetAi`, () => {
    assert.equal(maand.kerncijfers.uurMaandafsluiting, dataset.maandafsluiting.totaalUurMetAi);
  });

  test(`${maand.id}: elke gemarkeerde kostenpost heeft een type, een mogelijke verklaring (NL+EN) en een beslissing (NL+EN)`, () => {
    for (const kostenpost of maand.kosten.filter((k) => k.gemarkeerd)) {
      assert.ok(kostenpost.type && kostenpost.mogelijkeVerklaringNl && kostenpost.mogelijkeVerklaringEn && kostenpost.beslissingNl && kostenpost.beslissingEn);
    }
  });

  test(`${maand.id}: een niet-gemarkeerde kostenpost heeft geen type/verklaring/beslissing-velden`, () => {
    for (const kostenpost of maand.kosten.filter((k) => !k.gemarkeerd)) {
      assert.equal(kostenpost.type, undefined);
      assert.equal(kostenpost.mogelijkeVerklaringNl, undefined);
    }
  });

  test(`${maand.id}: elke kostenpost telt als gemarkeerd dan en slechts dan als de afwijking boven de drempel ligt`, () => {
    for (const kostenpost of maand.kosten) {
      const verwacht = Math.abs(kostenpost.afwijkingPercentage) > 0.1;
      assert.equal(kostenpost.gemarkeerd, verwacht);
    }
  });
}

test('geen naam in de dataset komt voor op de lijst met verboden patronen (check-tool-content.mjs)', () => {
  assert.deepEqual(scanToolContent(), []);
});

test('elk leverancierslabel volgt het vaste, neutrale formaat "Leverancier NN"', () => {
  for (const maand of dataset.maanden) {
    for (const u of maand.facturen.uitzonderingen) {
      assert.match(u.leverancier, /^Leverancier \d{2}$/);
    }
  }
});

test('elk klantlabel volgt het vaste, neutrale formaat "Klant NNN"', () => {
  for (const maand of dataset.maanden) {
    for (const item of maand.debiteuren.prioriteitenlijst) {
      assert.match(item.klant, /^Klant \d{3}$/);
    }
  }
});

test('het demobedrijf heeft geen naam, alleen "het demobedrijf" / "the demo company"', () => {
  assert.equal(dataset.bedrijf.naam.nl, 'het demobedrijf');
  assert.equal(dataset.bedrijf.naam.en, 'the demo company');
});

for (const scenario of ['verwacht', 'vertraagd']) {
  test(`cashflow (${scenario}): er zijn precies ${AANTAL_PROGNOSEWEKEN} weken, oplopend genummerd vanaf 0`, () => {
    const weken = dataset.cashflow.scenarios[scenario].weken;
    assert.equal(weken.length, AANTAL_PROGNOSEWEKEN);
    assert.deepEqual(weken.map((w) => w.weekIndex), Array.from({ length: AANTAL_PROGNOSEWEKEN }, (_, i) => i));
  });

  test(`cashflow (${scenario}): het saldo van elke week is het saldo van de week ervoor plus ontvangsten min uitgaven`, () => {
    const weken = dataset.cashflow.scenarios[scenario].weken;
    let vorigSaldo = CASHFLOW.startSaldo;
    for (const w of weken) {
      assert.equal(w.saldo, vorigSaldo + w.ontvangsten - w.uitgaven);
      vorigSaldo = w.saldo;
    }
  });

  test(`cashflow (${scenario}): de ondergrens ligt nooit boven en de bovengrens nooit onder de prognose`, () => {
    for (const w of dataset.cashflow.scenarios[scenario].weken) {
      assert.ok(w.ondergrens <= w.saldo);
      assert.ok(w.saldo <= w.bovengrens);
    }
  });
}

test('cashflow: uitgaven zijn gelijk in beide scenarios (betaalgedrag van klanten raakt alleen ontvangsten)', () => {
  const verwacht = dataset.cashflow.scenarios.verwacht.weken;
  const vertraagd = dataset.cashflow.scenarios.vertraagd.weken;
  for (let i = 0; i < verwacht.length; i++) {
    assert.equal(verwacht[i].uitgaven, vertraagd[i].uitgaven);
  }
});

test('de eerste maand in de dataset heeft geen kerncijfer-verschil (geen vorige maand binnen de dataset)', () => {
  const eerste = dataset.maanden[0].kerncijfers;
  assert.equal(eerste.omzetVerschil, null);
  assert.equal(eerste.debiteurenOpenstaandVerschil, null);
  assert.equal(eerste.gemiddeldeBetaaltermijnDagenVerschil, null);
  assert.equal(eerste.aandeelAutomatischVerwerktVerschil, null);
  assert.equal(eerste.uurMaandafsluitingVerschil, null);
});

test('de tweede en derde maand hebben wel een kerncijfer-verschil, gelijk aan het eigen verschil met de vorige maand', () => {
  for (let i = 1; i < dataset.maanden.length; i++) {
    const huidig = dataset.maanden[i].kerncijfers;
    const vorig = dataset.maanden[i - 1].kerncijfers;
    assert.equal(huidig.omzetVerschil, huidig.omzet - vorig.omzet);
    assert.equal(huidig.debiteurenOpenstaandVerschil, huidig.debiteurenOpenstaand - vorig.debiteurenOpenstaand);
  }
});

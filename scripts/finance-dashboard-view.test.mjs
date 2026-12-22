// Herstelronde, punt a: op de Engelse pagina stonden Nederlandse entiteitslabels ("Leverancier
// 26", "Klant 051") en omgekeerd, omdat de dataset het volledige label (inclusief het Nederlandse
// woord) al vastlegde. Dit bestand bewijst dat elk paneel, voor elke maand, in elke taal alleen
// het label van die taal toont - nooit het woord van de andere taal.
//
// Fase 3, herstelpunt 2 breidt dit bestand uit met: de kerncijfers en hun verschil met de vorige
// maand (voor alle drie de maanden, en specifiek dat de eerste maand geen vergelijking toont),
// tellingen per paneel gelijk aan de dataset, en dat een periodewissel (maand) en scenariowissel
// (cashflow) elk de bijbehorende, eigen cijfers teruggeven - zonder dat een eerdere aanroep met
// een andere maand/scenario blijft "hangen" (geen gedeelde, muteerbare state tussen aanroepen).
//
// Gebruik: node --test scripts/finance-dashboard-view.test.mjs (of via `npm test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genereerDataset } from './generate-finance-dashboard-data.mjs';
import {
  bouwKerncijfers,
  bouwFactuurPaneel,
  bouwDebiteurenPaneel,
  bouwCashflowPaneel,
  bouwAfwijkingenPaneel,
  bouwMaandafsluitingPaneel,
} from '../src/lib/finance-dashboard-view.js';
import {
  formatEuro,
  formatDagen,
  formatPercent,
  formatUur,
  formatVerschilEuro,
  formatVerschilDagen,
  formatVerschilPercentpunt,
  formatVerschilUur,
} from '../src/lib/finance-dashboard-format.js';
import { AANTAL_PROGNOSEWEKEN } from '../src/lib/finance-dashboard-config.js';
import { content as nl } from '../src/data/tools/finance-dashboard-demo.nl.js';
import { content as en } from '../src/data/tools/finance-dashboard-demo.en.js';

const dataset = genereerDataset();
const CONTENT = { nl, en };

// Het label in de andere taal mag nergens voorkomen; het label in de eigen taal moet (als er
// uitzonderingen/prioriteiten zijn) juist wel voorkomen - anders zou deze test ook slagen als de
// labels per ongeluk helemaal verdwenen.
const VERKEERDE_TAAL = { nl: /\bSupplier \d{2}\b|\bCustomer \d{3}\b/, en: /\bLeverancier \d{2}\b|\bKlant \d{3}\b/ };
const EIGEN_TAAL_LEVERANCIER = { nl: /\bLeverancier \d{2}\b/, en: /\bSupplier \d{2}\b/ };
const EIGEN_TAAL_KLANT = { nl: /\bKlant \d{3}\b/, en: /\bCustomer \d{3}\b/ };

for (const locale of ['nl', 'en']) {
  const content = CONTENT[locale];
  for (const maand of dataset.maanden) {
    const facturenPaneel = bouwFactuurPaneel(maand, content, locale);
    const debiteurenPaneel = bouwDebiteurenPaneel(maand, content, locale);

    test(`${locale} ${maand.id}: factuurpaneel toont nergens een leverancierslabel in de andere taal`, () => {
      assert.doesNotMatch(facturenPaneel.lijst.rijenHtml, VERKEERDE_TAAL[locale]);
    });

    if (maand.facturen.uitzonderingen.length > 0) {
      test(`${locale} ${maand.id}: factuurpaneel toont het leverancierslabel in de eigen taal`, () => {
        assert.match(facturenPaneel.lijst.rijenHtml, EIGEN_TAAL_LEVERANCIER[locale]);
      });
    }

    test(`${locale} ${maand.id}: debiteurenpaneel toont nergens een klantlabel in de andere taal`, () => {
      assert.doesNotMatch(debiteurenPaneel.lijst.rijenHtml, VERKEERDE_TAAL[locale]);
    });

    if (maand.debiteuren.prioriteitenlijst.length > 0) {
      test(`${locale} ${maand.id}: debiteurenpaneel toont het klantlabel in de eigen taal`, () => {
        assert.match(debiteurenPaneel.lijst.rijenHtml, EIGEN_TAAL_KLANT[locale]);
      });
    }
  }
}

// --- Kerncijfers: waarde + verschil met de vorige maand ----------------------------------------

// Volgorde en format-/verschilfunctie per kerncijfer, zoals bouwKerncijfers ze opbouwt
// (src/lib/finance-dashboard-view.js, bouwKerncijfers). 'veld'/'verschilVeld' zijn de sleutels in
// maand.kerncijfers (scripts/generate-finance-dashboard-data.mjs).
const KERNCIJFER_VELDEN = [
  { veld: 'omzet', verschilVeld: 'omzetVerschil', format: formatEuro, formatVerschil: formatVerschilEuro },
  { veld: 'debiteurenOpenstaand', verschilVeld: 'debiteurenOpenstaandVerschil', format: formatEuro, formatVerschil: formatVerschilEuro },
  { veld: 'gemiddeldeBetaaltermijnDagen', verschilVeld: 'gemiddeldeBetaaltermijnDagenVerschil', format: formatDagen, formatVerschil: formatVerschilDagen },
  { veld: 'aandeelAutomatischVerwerkt', verschilVeld: 'aandeelAutomatischVerwerktVerschil', format: formatPercent, formatVerschil: formatVerschilPercentpunt },
  { veld: 'uurMaandafsluiting', verschilVeld: 'uurMaandafsluitingVerschil', format: formatUur, formatVerschil: formatVerschilUur },
];

for (const locale of ['nl', 'en']) {
  const content = CONTENT[locale];
  dataset.maanden.forEach((maand, maandIndex) => {
    const kerncijfers = bouwKerncijfers(maand, content, locale);

    test(`${locale} ${maand.id}: elk kerncijfer toont de waarde van déze maand, correct geformatteerd`, () => {
      assert.equal(kerncijfers.length, KERNCIJFER_VELDEN.length);
      KERNCIJFER_VELDEN.forEach(({ veld, format }, i) => {
        assert.equal(kerncijfers[i].waarde, format(maand.kerncijfers[veld], locale), `kerncijfer ${i} (${veld})`);
      });
    });

    if (maandIndex === 0) {
      test(`${locale} ${maand.id}: de eerste maand toont voor elk kerncijfer "geen vergelijking", geen (foutief) verschil`, () => {
        for (const item of kerncijfers) {
          assert.equal(item.verschilTekst, content.kerncijfers.geenVorigeMaand);
        }
      });
    } else {
      test(`${locale} ${maand.id}: elk kerncijfer toont het echte verschil met de vorige maand, correct geformatteerd`, () => {
        KERNCIJFER_VELDEN.forEach(({ verschilVeld, formatVerschil }, i) => {
          const verwacht = `${formatVerschil(maand.kerncijfers[verschilVeld], locale)} ${content.kerncijfers.tovVorigeMaand}`;
          assert.notEqual(maand.kerncijfers[verschilVeld], null, `${verschilVeld} zou voor maand ${maandIndex} niet null moeten zijn`);
          assert.equal(kerncijfers[i].verschilTekst, verwacht, `kerncijfer ${i} (${verschilVeld})`);
        });
      });
    }
  });
}

// --- Tellingen per paneel gelijk aan de dataset -------------------------------------------------

for (const locale of ['nl', 'en']) {
  const content = CONTENT[locale];
  for (const maand of dataset.maanden) {
    test(`${locale} ${maand.id}: factuurpaneel toont evenveel rijen als er uitzonderingen in de dataset zijn`, () => {
      const paneel = bouwFactuurPaneel(maand, content, locale);
      assert.equal(paneel.lijst.aantalTotaal, maand.facturen.uitzonderingen.length);
      assert.equal(paneel.lijst.aantalTotaal, maand.facturen.aantalTerControle);
    });

    test(`${locale} ${maand.id}: debiteurenpaneel toont evenveel rijen als de prioriteitenlijst in de dataset`, () => {
      const paneel = bouwDebiteurenPaneel(maand, content, locale);
      assert.equal(paneel.lijst.aantalTotaal, maand.debiteuren.prioriteitenlijst.length);
    });

    test(`${locale} ${maand.id}: afwijkingenpaneel toont evenveel rijen als er kostensoorten in de dataset zijn`, () => {
      const paneel = bouwAfwijkingenPaneel(maand, content, locale);
      assert.equal(paneel.lijst.aantalTotaal, maand.kosten.length);
    });
  }

  test(`${locale}: maandafsluitingspaneel toont evenveel tabelrijen als er stappen in de dataset zijn`, () => {
    const paneel = bouwMaandafsluitingPaneel(dataset, content, locale);
    assert.equal(paneel.tabel.rijen.length, dataset.maandafsluiting.stappen.length);
  });

  for (const scenario of ['verwacht', 'vertraagd']) {
    test(`${locale} cashflow (${scenario}): tabel toont evenveel rijen als er prognoseweken zijn`, () => {
      const paneel = bouwCashflowPaneel(dataset, content, locale, scenario);
      assert.equal(paneel.tabel.rijen.length, AANTAL_PROGNOSEWEKEN);
      assert.equal(paneel.tabel.rijen.length, dataset.cashflow.scenarios[scenario].weken.length);
    });
  }
}

// --- Periodewissel: elke maand geeft zijn eigen cijfers terug, zonder "hangen" -------------------

for (const locale of ['nl', 'en']) {
  const content = CONTENT[locale];

  test(`${locale}: een periodewissel (andere maand) geeft andere, bij die maand horende paneelcijfers`, () => {
    const paneelPerMaand = dataset.maanden.map((maand) => bouwFactuurPaneel(maand, content, locale));
    // Niet elk paar hoeft te verschillen (puur toeval kan gelijke aantallen geven), maar de
    // aantallen moeten in elk geval exact overeenkomen met de eigen maand - dat bewijst dat er
    // geen gedeelde/vaste staat is die aan een eerdere maand blijft hangen.
    paneelPerMaand.forEach((paneel, i) => {
      assert.equal(paneel.lijst.aantalTotaal, dataset.maanden[i].facturen.uitzonderingen.length);
    });
    const aantallen = paneelPerMaand.map((p) => p.lijst.aantalTotaal);
    assert.ok(new Set(aantallen).size > 1, 'verwacht dat niet alle maanden toevallig evenveel uitzonderingen hebben (anders bewijst dit niets)');
  });

  test(`${locale}: na het bouwen van een latere maand geeft de eerste maand bij hernieuwde opvraging nog steeds zijn eigen cijfers`, () => {
    const eersteKeer = bouwDebiteurenPaneel(dataset.maanden[0], content, locale);
    bouwDebiteurenPaneel(dataset.maanden[2], content, locale); // simuleert doorklikken naar een andere maand
    const tweedeKeer = bouwDebiteurenPaneel(dataset.maanden[0], content, locale);
    assert.deepEqual(tweedeKeer.lijst, eersteKeer.lijst);
  });
}

// --- Scenariowissel: cashflowpaneel geeft per scenario eigen, consistente cijfers ----------------

for (const locale of ['nl', 'en']) {
  const content = CONTENT[locale];
  const verwacht = bouwCashflowPaneel(dataset, content, locale, 'verwacht');
  const vertraagd = bouwCashflowPaneel(dataset, content, locale, 'vertraagd');

  test(`${locale}: scenario "verwacht" blijft in elke week boven de buffer (geen signaal)`, () => {
    assert.equal(verwacht.aantalWekenOnderBuffer, 0);
    assert.equal(verwacht.signaal, null);
  });

  test(`${locale}: scenario "vertraagd" zakt in minstens één week onder de buffer (wél een signaal)`, () => {
    assert.ok(vertraagd.aantalWekenOnderBuffer > 0);
    assert.notEqual(vertraagd.signaal, null);
  });

  test(`${locale}: beide scenario's tonen de eigen saldi uit de dataset, niet die van elkaar`, () => {
    assert.deepEqual(
      verwacht.tabel.rijen.map((r) => r[3]),
      dataset.cashflow.scenarios.verwacht.weken.map((w) => formatEuro(w.saldo, locale))
    );
    assert.deepEqual(
      vertraagd.tabel.rijen.map((r) => r[3]),
      dataset.cashflow.scenarios.vertraagd.weken.map((w) => formatEuro(w.saldo, locale))
    );
  });
}

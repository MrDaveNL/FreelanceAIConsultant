// Herstelronde, punt a: op de Engelse pagina stonden Nederlandse entiteitslabels ("Leverancier
// 26", "Klant 051") en omgekeerd, omdat de dataset het volledige label (inclusief het Nederlandse
// woord) al vastlegde. Dit bestand bewijst dat elk paneel, voor elke maand, in elke taal alleen
// het label van die taal toont - nooit het woord van de andere taal.
// Gebruik: node --test scripts/finance-dashboard-view.test.mjs (of via `npm test`).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { genereerDataset } from './generate-finance-dashboard-data.mjs';
import { bouwFactuurPaneel, bouwDebiteurenPaneel } from '../src/lib/finance-dashboard-view.js';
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

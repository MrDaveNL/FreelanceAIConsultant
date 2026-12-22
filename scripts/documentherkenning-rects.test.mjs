// Controleert de door Playwright GEMETEN veldposities (scripts/generate-documentherkenning-images.mjs)
// in het gecommitte bestand src/data/tools/documentherkenning-demo-data.json: elke rechthoek valt
// binnen de bijbehorende afbeelding, en elk veld dat niet "niet aanwezig" is, heeft ook echt een
// gemeten rechthoek (anders zou de demo straks niets kunnen aanwijzen).
//
// Vraagt geen browser: leest alleen het al gegenereerde, gecommitte JSON-bestand.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OUTPUT_PAD } from './generate-documentherkenning-data.mjs';

const data = JSON.parse(readFileSync(OUTPUT_PAD, 'utf8'));

function valtBinnenBeeld(rect, breedte, hoogte) {
  return (
    rect.x >= 0 &&
    rect.y >= 0 &&
    rect.x + rect.breedte <= breedte &&
    rect.y + rect.hoogte <= hoogte &&
    rect.breedte > 0 &&
    rect.hoogte > 0
  );
}

for (const doc of data.documenten) {
  test(`${doc.id}: elke gemeten rechthoek valt binnen de afbeelding (${doc.afbeelding.breedte}x${doc.afbeelding.hoogte})`, () => {
    const { breedte, hoogte } = doc.afbeelding;
    assert.ok(valtBinnenBeeld(doc.leverancier.rechthoek, breedte, hoogte), `${doc.id}.leverancier`);
    for (const naam of ['nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal']) {
      const veld = doc[naam];
      if (veld.nietAanwezig) {
        assert.equal(veld.rechthoek, undefined, `${doc.id}.${naam} is niet aanwezig en hoort geen rechthoek te hebben`);
      } else {
        assert.ok(valtBinnenBeeld(veld.rechthoek, breedte, hoogte), `${doc.id}.${naam}`);
      }
    }
    // Generiek op veldnaam: niet elk document heeft dezelfde regelvelden (pakbon: besteldAantal/
    // geleverdAantal in plaats van aantal/bedrag), dus elk veld dat in de regel voorkomt wordt
    // hetzelfde gecontroleerd, ongeacht zijn naam.
    doc.regels.forEach((regel, i) => {
      for (const [veldnaam, veld] of Object.entries(regel)) {
        assert.ok(valtBinnenBeeld(veld.rechthoek, breedte, hoogte), `${doc.id}.regel-${i}.${veldnaam}`);
        if (veld.correctie) {
          assert.ok(valtBinnenBeeld(veld.correctie.rechthoekGedrukt, breedte, hoogte), `${doc.id}.regel-${i}.${veldnaam}-gedrukt`);
        }
      }
    });
  });
}

test('elke afbeelding heeft een sha256-controlegetal en een bestandsgrootte groter dan 0 bytes', () => {
  for (const doc of data.documenten) {
    assert.match(doc.afbeelding.sha256, /^[0-9a-f]{64}$/, `${doc.id}: geen geldig sha256-controlegetal`);
    assert.ok(doc.afbeelding.bytes > 0, `${doc.id}: bestandsgrootte is 0`);
  }
});

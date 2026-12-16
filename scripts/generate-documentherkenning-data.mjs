// Genereert de vaste, fictieve inhoud en juiste waarden voor de vijf documenten van de AI
// documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md,
// planning/decisions-documentherkenning-demo.md, Fase 1) en schrijft ze naar
// src/data/tools/documentherkenning-demo-data.json.
//
// Alle namen, adressen, bedragen en productregels komen uit src/lib/document-herkenning-config.js
// of worden hier met de seeded PRNG gekozen - dit script verzint geen eigen vrije tekst. De
// afbeeldingen (en de werkelijk gemeten veldposities) komen pas in
// scripts/generate-documentherkenning-images.mjs; dit script levert alleen de tekstuele
// grondwaarheid die de images-generator vervolgens rendert.
//
// Determinisme: dezelfde SEED geeft bij elke run exact dezelfde JSON - zie
// scripts/generate-documentherkenning-data.test.mjs (twee keer genereren, diepe vergelijking).
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  SEED,
  PEILDATUM,
  BTW_PERCENTAGE,
  FICTIEF_PATROON,
  KLANT,
  LEVERANCIERS,
  PRODUCTPOOLS,
  mulberry32,
  randInt,
} from '../src/lib/document-herkenning-config.js';

export const OUTPUT_PAD = 'src/data/tools/documentherkenning-demo-data.json';

function toDate(iso) {
  return new Date(`${iso}T00:00:00Z`);
}
function addDays(iso, dagen) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + dagen);
  return d.toISOString().slice(0, 10);
}
function formatDatumWeergave(iso) {
  const [j, m, d] = iso.split('-');
  return `${d}-${m}-${j}`;
}
function formatBedragWeergave(n) {
  return `€ ${n.toFixed(2).replace('.', ',')}`;
}
function formatBedragWaarde(n) {
  return Number(n.toFixed(2));
}
function veld(waarde, weergave, extra = {}) {
  return { waarde, weergave, nietAanwezig: false, ...extra };
}
function nietAanwezig() {
  return { waarde: null, weergave: null, nietAanwezig: true };
}
function leverancierVoorDocument(id) {
  const basis = LEVERANCIERS[id];
  return {
    naam: basis.naam,
    adres: basis.adres,
    iban: FICTIEF_PATROON.iban,
    kvk: FICTIEF_PATROON.kvkNummer,
    btw: FICTIEF_PATROON.btwNummer,
    telefoon: FICTIEF_PATROON.telefoon,
  };
}

// Kiest 'aantal' producten uit de pool, zonder herhaling, in een door de seed bepaalde volgorde.
function kiesRegels(rng, pool, aantal) {
  const indexen = pool.map((_, i) => i);
  for (let i = indexen.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [indexen[i], indexen[j]] = [indexen[j], indexen[i]];
  }
  return indexen.slice(0, aantal).map((i) => pool[i]);
}

function bouwRegels(rng, pool, aantalRegels, { correctieOpIndex = null, minAantal = 1, maxAantal = 9 } = {}) {
  const gekozen = kiesRegels(rng, pool, aantalRegels);
  return gekozen.map((product, i) => {
    const echtAantal = randInt(rng, minAantal, maxAantal);
    if (correctieOpIndex === i) {
      // Gedrukt aantal ligt hoger dan het werkelijk afgeleverde (corrigeerde) aantal - een
      // tekort bij levering, met een handgeschreven correctie op de pakbon.
      const gedrukt = echtAantal + randInt(rng, 2, 5);
      const bedrag = formatBedragWaarde(product.prijs * echtAantal);
      return {
        omschrijving: veld(product.omschrijving, product.omschrijving),
        aantal: veld(echtAantal, String(echtAantal), {
          correctie: { gedrukt, weergaveGedrukt: String(gedrukt) },
        }),
        bedrag: veld(bedrag, formatBedragWeergave(bedrag)),
      };
    }
    const bedrag = formatBedragWaarde(product.prijs * echtAantal);
    return {
      omschrijving: veld(product.omschrijving, product.omschrijving),
      aantal: veld(echtAantal, String(echtAantal)),
      bedrag: veld(bedrag, formatBedragWeergave(bedrag)),
    };
  });
}

function rekenRegelsOp(regels) {
  return formatBedragWaarde(regels.reduce((som, r) => som + r.bedrag.waarde, 0));
}

// Bouwt een document met correcte, sluitende rekenkunde (subtotaal = som van de regels, totaal =
// subtotaal + btw). Gebruikt voor documenten 1, 2, 3 en 4.
function bouwKloppendDocument({ id, sjabloon, rng, datumOffset, nummerFormaat, heeftNummer, heeftVervaldatum, aantalRegels, correctieOpIndex, minAantal, maxAantal }) {
  const pool = PRODUCTPOOLS[id];
  const regels = bouwRegels(rng, pool, aantalRegels, { correctieOpIndex, minAantal, maxAantal });
  const bedragExclBtw = rekenRegelsOp(regels);
  const btwBedrag = formatBedragWaarde(bedragExclBtw * (BTW_PERCENTAGE / 100));
  const totaal = formatBedragWaarde(bedragExclBtw + btwBedrag);
  const datumIso = addDays(PEILDATUM, datumOffset);

  return {
    id,
    sjabloon,
    leverancier: leverancierVoorDocument(id),
    klant: KLANT,
    btwPercentage: BTW_PERCENTAGE,
    nummer: heeftNummer ? veld(nummerFormaat, nummerFormaat) : nietAanwezig(),
    datum: veld(datumIso, formatDatumWeergave(datumIso)),
    vervaldatum: heeftVervaldatum ? veld(addDays(datumIso, 30), formatDatumWeergave(addDays(datumIso, 30))) : nietAanwezig(),
    regels,
    bedragExclBtw: veld(bedragExclBtw, formatBedragWeergave(bedragExclBtw)),
    btwBedrag: veld(btwBedrag, formatBedragWeergave(btwBedrag)),
    totaal: veld(totaal, formatBedragWeergave(totaal)),
    rekencontrole: {
      subtotaalKlopt: true,
      eindtotaalKlopt: true,
      klopt: true,
    },
  };
}

function genereerFactuur01(rng) {
  const nummer = `F-2026-${String(randInt(rng, 100, 199)).padStart(5, '0')}`;
  return bouwKloppendDocument({
    id: 'factuur-01-digitaal',
    sjabloon: 'factuur',
    rng,
    datumOffset: -2,
    nummerFormaat: nummer,
    heeftNummer: true,
    heeftVervaldatum: true,
    aantalRegels: 4,
    minAantal: 1,
    maxAantal: 6,
  });
}

function genereerFactuur02(rng) {
  const nummer = `F-2026-${String(randInt(rng, 60, 99)).padStart(5, '0')}`;
  return bouwKloppendDocument({
    id: 'factuur-02-gescand',
    sjabloon: 'factuur',
    rng,
    datumOffset: -9,
    nummerFormaat: nummer,
    heeftNummer: true,
    heeftVervaldatum: true,
    aantalRegels: 3,
    minAantal: 2,
    maxAantal: 10,
  });
}

function genereerBon03(rng) {
  return bouwKloppendDocument({
    id: 'bon-03-kassabon',
    sjabloon: 'bon',
    rng,
    datumOffset: -1,
    nummerFormaat: null,
    heeftNummer: false, // briefing-instructie Fase 1: "niet aanwezig"
    heeftVervaldatum: false, // briefing-instructie Fase 1: "niet aanwezig"
    aantalRegels: 4,
    minAantal: 1,
    maxAantal: 3,
  });
}

function genereerPakbon04(rng) {
  const nummer = `PB-2026-${String(randInt(rng, 1, 99)).padStart(4, '0')}`;
  return bouwKloppendDocument({
    id: 'pakbon-04-handschrift',
    sjabloon: 'pakbon',
    rng,
    datumOffset: -5,
    nummerFormaat: nummer,
    heeftNummer: true,
    // Eigen, niet met Dave afgestemde keuze (planning/decisions-documentherkenning-demo.md, Fase 1,
    // open punt): een pakbon heeft realistisch gezien geen betalingsvervaldatum.
    heeftVervaldatum: false,
    aantalRegels: 3,
    correctieOpIndex: 0,
    minAantal: 4,
    maxAantal: 9,
  });
}

function genereerFactuur05(rng) {
  const nummer = `F-2026-${String(randInt(rng, 200, 299)).padStart(5, '0')}`;
  const doc = bouwKloppendDocument({
    id: 'factuur-05-fout',
    sjabloon: 'factuur',
    rng,
    datumOffset: -14,
    nummerFormaat: nummer,
    heeftNummer: true,
    heeftVervaldatum: true,
    aantalRegels: 4,
    minAantal: 1,
    maxAantal: 8,
  });
  // Harde regel van de briefing (document 5): de regels tellen niet op tot het vermelde totaal.
  // De juiste waarde van het veld "totaal" is wat er gedrukt staat - dus de foute waarde, niet de
  // rekenkundig correcte som. De rekencontrole (los van AI) moet dit zelf signaleren.
  const afwijking = formatBedragWaarde(randInt(rng, 8, 24) + 0.5);
  const gedruktTotaal = formatBedragWaarde(doc.totaal.waarde + afwijking);
  doc.totaal = veld(gedruktTotaal, formatBedragWeergave(gedruktTotaal));
  doc.rekencontrole = { subtotaalKlopt: true, eindtotaalKlopt: false, klopt: false };
  return doc;
}

export function genereerDocumenten() {
  const rng = mulberry32(SEED);
  // Vaste volgorde: elke genereerfunctie trekt getallen uit dezelfde rng-stroom, dus de volgorde
  // van de aanroepen hieronder is zelf onderdeel van het determinisme-contract (niet wijzigen
  // zonder de vastgelegde dataset opnieuw te genereren).
  return [
    genereerFactuur01(rng),
    genereerFactuur02(rng),
    genereerBon03(rng),
    genereerPakbon04(rng),
    genereerFactuur05(rng),
  ];
}

function main() {
  const documenten = genereerDocumenten();
  writeFileSync(OUTPUT_PAD, `${JSON.stringify({ seed: SEED, peildatum: PEILDATUM, documenten }, null, 2)}\n`);
  console.log(`Geschreven: ${OUTPUT_PAD} (${documenten.length} documenten).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();

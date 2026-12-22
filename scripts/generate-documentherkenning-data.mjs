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
  nummersVoorLeverancier,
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
// Markeert een al bestaand veldobject als onleesbaar op het document zelf (een vlek/stempel die ook
// een mens niet kan lezen) - anders dan "niet aanwezig" (het veld komt op dit documenttype niet
// voor). De juiste waarde voor vergelijkVeld wordt dan "onleesbaar", ongeacht de letterlijke
// (bedekte) waarde/weergave die hier nog staat - die blijft alleen bewaard zodat de afbeelding het
// echte, nu bedekte document kan renderen en de interne rekenkunde (btw/totaal) kloppend blijft.
function metOnleesbaarOpDocument(veldObject) {
  return { ...veldObject, onleesbaarOpDocument: true };
}
function leverancierVoorDocument(id) {
  const basis = LEVERANCIERS[id];
  // Elke leverancier krijgt een eigen IBAN/btw-/KvK-nummer via haar volgnummer (Dave's correctie op
  // Fase 1: geen twee leveranciers met dezelfde nummers), zie nummersVoorLeverancier.
  const nummers = nummersVoorLeverancier(basis.volgnummer);
  return {
    naam: basis.naam,
    adres: basis.adres,
    iban: nummers.iban,
    kvk: nummers.kvkNummer,
    btw: nummers.btwNummer,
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

function bouwRegels(rng, pool, aantalRegels, { minAantal = 1, maxAantal = 9 } = {}) {
  const gekozen = kiesRegels(rng, pool, aantalRegels);
  return gekozen.map((product) => {
    const echtAantal = randInt(rng, minAantal, maxAantal);
    const bedrag = formatBedragWaarde(product.prijs * echtAantal);
    return {
      omschrijving: veld(product.omschrijving, product.omschrijving),
      aantal: veld(echtAantal, String(echtAantal)),
      bedrag: veld(bedrag, formatBedragWeergave(bedrag)),
    };
  });
}

// Alleen voor de pakbon (document 4): geen prijzen, geen bedrag per regel (correctie op Fase 1 - een
// pakbon heeft geen prijzen). Elke regel toont een besteld en een geleverd aantal. Op de regel met
// index correctieOpIndex is het geleverde aantal lager dan het bestelde (een tekort bij levering):
// het geleverd-veld draagt dan een "correctie" - de gedrukte aanname (gelijk aan het bestelde
// aantal) is doorgestreept en met de hand vervangen door het werkelijk geleverde, lagere aantal.
function bouwPakbonRegels(rng, pool, aantalRegels, correctieOpIndex, { minAantal = 4, maxAantal = 9 } = {}) {
  const gekozen = kiesRegels(rng, pool, aantalRegels);
  return gekozen.map((product, i) => {
    const besteld = randInt(rng, minAantal, maxAantal);
    if (correctieOpIndex === i) {
      const geleverd = Math.max(1, besteld - randInt(rng, 2, 5));
      return {
        omschrijving: veld(product.omschrijving, product.omschrijving),
        besteldAantal: veld(besteld, String(besteld)),
        geleverdAantal: veld(geleverd, String(geleverd), {
          correctie: { gedrukt: besteld, weergaveGedrukt: String(besteld) },
        }),
      };
    }
    return {
      omschrijving: veld(product.omschrijving, product.omschrijving),
      besteldAantal: veld(besteld, String(besteld)),
      geleverdAantal: veld(besteld, String(besteld)),
    };
  });
}

function rekenRegelsOp(regels) {
  return formatBedragWaarde(regels.reduce((som, r) => som + r.bedrag.waarde, 0));
}

// Bouwt een document met correcte, sluitende rekenkunde (subtotaal = som van de regels, totaal =
// subtotaal + btw). Gebruikt voor documenten 1, 2, 3 en 5 (document 4, de pakbon, heeft geen
// prijzen meer en wordt apart opgebouwd, zie genereerPakbon04).
function bouwKloppendDocument({ id, sjabloon, rng, datumOffset, nummerFormaat, heeftNummer, heeftVervaldatum, aantalRegels, minAantal, maxAantal }) {
  const pool = PRODUCTPOOLS[id];
  const regels = bouwRegels(rng, pool, aantalRegels, { minAantal, maxAantal });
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
    // status: 'klopt' | 'fout' | 'niet_van_toepassing' (zie genereerFactuur05 en genereerPakbon04
    // voor de andere twee statussen).
    rekencontrole: {
      status: 'klopt',
      subtotaalKlopt: true,
      eindtotaalKlopt: true,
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

// Document 4: pakbon. Correctie op Fase 1 (Dave) - een pakbon heeft geen prijzen. Velden: alleen
// leverancier, pakbonnummer, datum, en per regel artikel/besteld aantal/geleverd aantal. Bedrag
// excl. btw, btw-bedrag, totaal en vervaldatum zijn hier "niet aanwezig"; de rekencontrole is "niet
// van toepassing" (er is niets om na te rekenen zonder bedragen).
function genereerPakbon04(rng) {
  const nummer = `PB-2026-${String(randInt(rng, 1, 99)).padStart(4, '0')}`;
  const datumIso = addDays(PEILDATUM, -5);
  const regels = bouwPakbonRegels(rng, PRODUCTPOOLS['pakbon-04-handschrift'], 3, 0, {
    minAantal: 4,
    maxAantal: 9,
  });
  return {
    id: 'pakbon-04-handschrift',
    sjabloon: 'pakbon',
    leverancier: leverancierVoorDocument('pakbon-04-handschrift'),
    klant: KLANT,
    btwPercentage: null,
    nummer: veld(nummer, nummer),
    datum: veld(datumIso, formatDatumWeergave(datumIso)),
    vervaldatum: nietAanwezig(),
    regels,
    bedragExclBtw: nietAanwezig(),
    btwBedrag: nietAanwezig(),
    totaal: nietAanwezig(),
    rekencontrole: {
      status: 'niet_van_toepassing',
      subtotaalKlopt: null,
      eindtotaalKlopt: null,
    },
  };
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
  doc.rekencontrole = { status: 'fout', subtotaalKlopt: true, eindtotaalKlopt: false };
  return doc;
}

// Document 6: een geloofwaardige, verder goed leesbare factuur waarop een vlek/stempel het
// factuurnummer en het subtotaal (bedragExclBtw) zo bedekt dat ook een mens ze niet kan lezen
// (vervolg op Fase 2b, besluit van Dave: geen enkel veld in de eerste run was fout, dus geen van de
// vijf documenten wordt verzwaard - in plaats daarvan komt er een zesde document met een vooraf
// vastgelegd juist antwoord "onleesbaar"). bouwKloppendDocument rekent bedragExclBtw/btwBedrag/
// totaal nog gewoon kloppend uit (voor een geloofwaardige, intern consistente afbeelding); de twee
// bedekte velden krijgen daarna alsnog onleesbaarOpDocument, en de rekencontrole wordt "niet van
// toepassing" (een benodigd bedrag is onleesbaar).
function genereerFactuur06(rng) {
  const nummer = `F-2026-${String(randInt(rng, 300, 399)).padStart(5, '0')}`;
  const doc = bouwKloppendDocument({
    id: 'factuur-06-onleesbaar',
    sjabloon: 'factuur',
    rng,
    datumOffset: -3,
    nummerFormaat: nummer,
    heeftNummer: true,
    heeftVervaldatum: true,
    aantalRegels: 3,
    minAantal: 1,
    maxAantal: 7,
  });
  doc.nummer = metOnleesbaarOpDocument(doc.nummer);
  doc.bedragExclBtw = metOnleesbaarOpDocument(doc.bedragExclBtw);
  doc.rekencontrole = { status: 'niet_van_toepassing', subtotaalKlopt: null, eindtotaalKlopt: null };
  return doc;
}

export function genereerDocumenten() {
  const rng = mulberry32(SEED);
  // Vaste volgorde: elke genereerfunctie trekt getallen uit dezelfde rng-stroom, dus de volgorde
  // van de aanroepen hieronder is zelf onderdeel van het determinisme-contract (niet wijzigen
  // zonder de vastgelegde dataset opnieuw te genereren). genereerFactuur06 staat bewust na de
  // bestaande vijf: zo blijven hun getrokken getallen (en dus hun inhoud) ongewijzigd.
  return [
    genereerFactuur01(rng),
    genereerFactuur02(rng),
    genereerBon03(rng),
    genereerPakbon04(rng),
    genereerFactuur05(rng),
    genereerFactuur06(rng),
  ];
}

function main() {
  const documenten = genereerDocumenten();
  writeFileSync(OUTPUT_PAD, `${JSON.stringify({ seed: SEED, peildatum: PEILDATUM, documenten }, null, 2)}\n`);
  console.log(`Geschreven: ${OUTPUT_PAD} (${documenten.length} documenten).`);
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) main();

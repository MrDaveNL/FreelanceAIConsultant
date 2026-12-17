// Toont, per document, de vergelijking tussen de grondwaarheid en de echte modeluitvoer van Fase 2b
// (planning/briefing-03-ai-documentherkenning-demo.md, planning/decisions-documentherkenning-demo.md):
// elk veld met de juiste waarde, de gelezen waarde en de status, de rekencontrole op de AI-uitvoer
// zelf, en de telling goed/fout/onzeker/gemist. Leest alleen, wijzigt niets, doet geen aanroep.
//
// Draait nooit in de build of CI (geen npm-script, alleen handmatig:
// node scripts/toon-documentherkenning-vergelijking.mjs).
import fs from 'node:fs';
import { vergelijkDocument, telStatussen, berekenRekencontrole, normaliseerBedrag } from '../src/lib/document-compare.js';

const DATA_PAD = 'src/data/tools/documentherkenning-demo-data.json';
const UITVOER_PAD = 'src/data/tools/documentherkenning-model-output.json';

const data = JSON.parse(fs.readFileSync(DATA_PAD, 'utf8'));
const modelOutput = JSON.parse(fs.readFileSync(UITVOER_PAD, 'utf8'));
const uitvoerPerDocument = Object.fromEntries(modelOutput.documenten.map((d) => [d.documentId, d]));

const TOP_VELD_LABELS = {
  leverancier: 'Leverancier',
  nummer: 'Nummer',
  datum: 'Datum',
  vervaldatum: 'Vervaldatum',
  bedragExclBtw: 'Bedrag excl. btw',
  btwBedrag: 'Btw-bedrag',
  totaal: 'Totaal',
};

function kolom(tekst, breedte) {
  const t = tekst === null || tekst === undefined ? '' : String(tekst);
  return t.length >= breedte ? `${t.slice(0, breedte - 1)}…` : t.padEnd(breedte);
}

function toonRij(veld, juist, gelezen, status) {
  console.log(`  ${kolom(veld, 20)}${kolom(juist, 28)}${kolom(gelezen, 28)}${status}`);
}

let totaalTelling = { goed: 0, fout: 0, onzeker: 0, gemist: 0 };
let documentenOnbruikbaar = 0;
let allesGoedOveral = true;

for (const doc of data.documenten) {
  console.log(`\n=== ${doc.id} ===`);
  const entry = uitvoerPerDocument[doc.id];
  if (!entry) {
    console.log('  Geen modeluitvoer gevonden voor dit document.');
    allesGoedOveral = false;
    continue;
  }
  if (entry.technischeFout || entry.httpStatus !== 200 || entry.ruweUitvoerJson === null) {
    console.log(`  Geen bruikbare uitvoer: technischeFout=${entry.technischeFout}, httpStatus=${entry.httpStatus}, ruweUitvoerJson=${entry.ruweUitvoerJson}`);
    documentenOnbruikbaar += 1;
    allesGoedOveral = false;
    continue;
  }

  const resultaat = vergelijkDocument(doc, entry.ruweUitvoerJson);
  if (!resultaat.uitvoerBruikbaar) {
    console.log('  Status: uitvoer onbruikbaar (voldoet niet aan de vaste structuur).');
    documentenOnbruikbaar += 1;
    allesGoedOveral = false;
    continue;
  }

  toonRij('Veld', 'Juiste waarde', 'Gelezen', 'Status');
  for (const [key, label] of Object.entries(TOP_VELD_LABELS)) {
    const juist = key === 'leverancier'
      ? doc.leverancier.naam
      : (doc[key].onleesbaarOpDocument ? '(onleesbaar)' : (doc[key].nietAanwezig ? '(niet aanwezig)' : doc[key].weergave));
    const gelezenRaw = entry.ruweUitvoerJson[key];
    const gelezen = gelezenRaw === undefined ? '(afwezig)' : gelezenRaw;
    const veldResultaat = resultaat.velden[key];
    const status = veldResultaat.toelichting ? `${veldResultaat.status} (${veldResultaat.toelichting})` : veldResultaat.status;
    toonRij(label, juist, gelezen, status);
  }

  doc.regels.forEach((regel, i) => {
    const aiRegel = entry.ruweUitvoerJson.regels[i];
    for (const veldnaam of Object.keys(regel)) {
      const juist = regel[veldnaam].nietAanwezig ? '(niet aanwezig)' : regel[veldnaam].weergave;
      const gelezenRaw = aiRegel ? aiRegel[veldnaam] : undefined;
      const gelezen = gelezenRaw === undefined ? '(afwezig)' : gelezenRaw;
      toonRij(`regel ${i}.${veldnaam}`, juist, gelezen, resultaat.regels[i][veldnaam].status);
    }
  });

  const heeftBedragRegels = entry.ruweUitvoerJson.regels.some((r) => 'bedrag' in r);
  const regelBedragen = heeftBedragRegels ? entry.ruweUitvoerJson.regels.map((r) => normaliseerBedrag(r.bedrag)) : [];
  const rekencontrole = berekenRekencontrole({
    regelBedragen,
    bedragExclBtw: normaliseerBedrag(entry.ruweUitvoerJson.bedragExclBtw),
    btwBedrag: normaliseerBedrag(entry.ruweUitvoerJson.btwBedrag),
    totaal: normaliseerBedrag(entry.ruweUitvoerJson.totaal),
  });
  console.log(`\n  Rekencontrole (op de AI-uitvoer zelf): status=${rekencontrole.status}, subtotaalKlopt=${rekencontrole.subtotaalKlopt}, eindtotaalKlopt=${rekencontrole.eindtotaalKlopt}`);

  const telling = telStatussen(resultaat);
  console.log(`  Telling: goed=${telling.goed}, fout=${telling.fout}, onzeker=${telling.onzeker}, gemist=${telling.gemist}`);
  for (const key of Object.keys(totaalTelling)) totaalTelling[key] += telling[key];
  if (telling.fout > 0 || telling.onzeker > 0 || telling.gemist > 0) allesGoedOveral = false;
}

console.log('\n=== Totaal over alle documenten ===');
console.log(`goed=${totaalTelling.goed}, fout=${totaalTelling.fout}, onzeker=${totaalTelling.onzeker}, gemist=${totaalTelling.gemist}`);
console.log(`Documenten met onbruikbare uitvoer: ${documentenOnbruikbaar}`);
if (allesGoedOveral && documentenOnbruikbaar === 0) {
  // Open beslissing 5 uit de briefing is vervallen (besluit van Dave na Fase 2b): documenten worden
  // niet verzwaard tot er fouten ontstaan, dus dit is geen stopmoment meer - alleen een feitelijke
  // constatering.
  console.log('\nAlle velden op alle documenten zijn "goed" (uitvoer niet aangepast of opnieuw gedraaid).');
}

// Vaste aannames voor de AI documentherkenning demo
// (planning/briefing-03-ai-documentherkenning-demo.md, planning/decisions-documentherkenning-demo.md,
// Fase 1). Vijf fictieve documenten, een Nederlandse set die voor beide taalversies van de pagina
// wordt gebruikt (de documenten zelf zijn taalonafhankelijk, alleen de veldnamen in de demo-UI
// worden per taal vertaald, zie Fase 3/4).
//
// Platte JavaScript, geen Astro- of DOM-afhankelijkheid: leesbaar door zowel
// scripts/generate-documentherkenning-data.mjs (buiten Astro's build) als later door de
// toolcomponent (Fase 3).

// Vast startgetal voor de seeded PRNG (mulberry32, zie scripts/generate-documentherkenning-data.mjs).
// Dezelfde seed geeft bij elke run exact dezelfde inhoud en juiste waarden.
export const SEED = 130626;

// Vaste peildatum: nooit de systeemdatum, anders kloppen "datum"/"vervaldatum" niet meer na verloop
// van tijd en is de dataset niet meer herhaalbaar te verifiëren.
export const PEILDATUM = '2026-11-18';

// BTW-tarief voor alle vijf documenten (standaardtarief).
export const BTW_PERCENTAGE = 21;

// Fictieve patronen voor adres, telefoon, IBAN, btw- en KvK-nummer (briefing-instructie: herkenbaar
// een voorbeeld, niet geldig). Vastgelegd hier zodat scripts/check-documentherkenning-names.test.mjs
// er direct tegen kan toetsen in plaats van de waarden opnieuw te verzinnen in de test zelf.
//
// - Adres: straatnaam bevat letterlijk "Voorbeeld", plaatsnaam "Voorbeeldstad" (bestaat niet),
//   postcode begint met een 0 - Nederlandse postcodes beginnen nooit met een 0, dus dit kan nooit
//   een geldige postcode zijn.
// - Telefoon: netnummer 085 (bedrijfsnummer), abonneenummer volledig 0 - geen werkend nummer.
export const FICTIEF_PATROON = {
  adres: { straat: 'Voorbeeldlaan 1', postcode: '0000 AA', plaats: 'Voorbeeldstad' },
  telefoon: '085-0000000',
};

// IBAN, btw- en KvK-nummer: per leverancier een eigen nummer (Dave's correctie op Fase 1 - geen
// twee leveranciers met dezelfde nummers), met het volgnummer (1 t/m 5, de documentvolgorde) in het
// patroon verwerkt, maar nog steeds hetzelfde herkenbaar-ongeldige patroon:
// - IBAN: bankcode "DEMO" (geen bestaande Nederlandse bankcode zoals INGB/RABO/ABNA), controlegetal
//   "00" (kan nooit een geldig IBAN-controlegetal zijn), rekeningnummer alleen nullen op het
//   volgnummer na.
// - Btw-nummer: alle nullen EN een extra cijfer (10 in plaats van 9 cijfers voor het burgerservice-/
//   rsin-deel) - zowel inhoudelijk ongeldig (rsin bestaat niet) als een andere vorm dan een echt
//   Nederlands btw-nummer, met opzet zodat dit niet samenvalt met het btw-nummerpatroon dat
//   scripts/check-tool-content.mjs al scant (dat patroon bewaakt Dave's eigen, echte btw-nummer en
//   moet dus niet per ongeluk ook op deze bewust ongeldige voorbeeldwaarde reageren). Het volgnummer
//   staat op de plek van het tweecijferige vestigingsvolgnummer dat een echt btw-nummer ook kent
//   (...B01, ...B02), wat toevallig ook de bedoeling hier dient.
// - KvK-nummer: alle nullen op het volgnummer na - geen bestaand Nederlands KvK-nummer is dat.
export function nummersVoorLeverancier(volgnummer) {
  const tweeCijfers = String(volgnummer).padStart(2, '0');
  return {
    iban: `NL00DEMO${'0'.repeat(8)}${tweeCijfers}`,
    btwNummer: `NL${'0'.repeat(10)}B${tweeCijfers}`,
    kvkNummer: `${'0'.repeat(7)}${volgnummer}`,
  };
}

// De kopende partij (het fictieve demobedrijf dat alle vijf documenten ontvangt). Verzonnen
// plaatsnaam + bedrijfstype, geen bestaand bedrijf, geen persoonsnaam.
export const KLANT = {
  naam: 'Kastanjehof Handelsonderneming B.V.',
  adres: FICTIEF_PATROON.adres,
};

// Vijf verzonnen leveranciers, een per document, elk met een eigen, consistent fictief adres (altijd
// hetzelfde "Voorbeeldstad"-patroon, andere straatnaam zodat ze niet identiek ogen). Geen van deze
// namen is tegen een bedrijvenregister gecontroleerd; dat blijft, net als bij de vorige twee tools,
// Dave's eigen controle (planning/decisions-besparingsdashboard.md, punt 5).
export const LEVERANCIERS = {
  'factuur-01-digitaal': {
    naam: 'Hoekstede Kantoorsystemen B.V.',
    adres: { straat: 'Voorbeeldweg 12', postcode: '0000 AB', plaats: 'Voorbeeldstad' },
    volgnummer: 1,
  },
  'factuur-02-gescand': {
    naam: 'Rivierzicht Technische Groothandel B.V.',
    adres: { straat: 'Voorbeeldkade 45', postcode: '0000 AC', plaats: 'Voorbeeldstad' },
    volgnummer: 2,
  },
  'bon-03-kassabon': {
    naam: 'Dorpswinkel De Maalderij',
    adres: { straat: 'Voorbeeldplein 3', postcode: '0000 AD', plaats: 'Voorbeeldstad' },
    volgnummer: 3,
  },
  'pakbon-04-handschrift': {
    naam: 'Veldhoek Bouwmaterialen B.V.',
    adres: { straat: 'Voorbeeldstraat 78', postcode: '0000 AE', plaats: 'Voorbeeldstad' },
    volgnummer: 4,
  },
  'factuur-05-fout': {
    naam: 'Hooglanden Logistiek B.V.',
    adres: { straat: 'Voorbeeldsingel 9', postcode: '0000 AF', plaats: 'Voorbeeldstad' },
    volgnummer: 5,
  },
  'factuur-06-onleesbaar': {
    naam: 'Beukendaal IT-Diensten B.V.',
    adres: { straat: 'Voorbeeldhof 21', postcode: '0000 AG', plaats: 'Voorbeeldstad' },
    volgnummer: 6,
  },
};

// Productpools per document, waaruit de generator (met de seed) een vast aantal regels kiest. Prijzen
// in euro's exclusief btw, per stuk. Geen echte merknamen.
export const PRODUCTPOOLS = {
  'factuur-01-digitaal': [
    { omschrijving: 'Printpapier A4, doos 5 pak', prijs: 34.95 },
    { omschrijving: 'Inktcartridge zwart, set van 2', prijs: 48.5 },
    { omschrijving: 'Archiefdozen, per 10 stuks', prijs: 22.4 },
    { omschrijving: 'Whiteboard stiften, set van 4', prijs: 9.75 },
    { omschrijving: 'Bureaulamp met klem', prijs: 27.95 },
  ],
  'factuur-02-gescand': [
    { omschrijving: 'Kabelgoot 2 meter, aluminium', prijs: 18.2 },
    { omschrijving: 'Schakelaar inbouw, set van 5', prijs: 31.6 },
    { omschrijving: 'Montageplaat staal 40x40cm', prijs: 44.0 },
    { omschrijving: 'Bevestigingsset bouten M8, 100 stuks', prijs: 15.3 },
  ],
  'bon-03-kassabon': [
    { omschrijving: 'Koffie bonen 1kg', prijs: 11.5 },
    { omschrijving: 'Schoonmaakdoekjes navulling', prijs: 4.25 },
    { omschrijving: 'Afwasmiddel 1L', prijs: 3.1 },
    { omschrijving: 'Koffiefilters 1x4', prijs: 2.0 },
  ],
  'pakbon-04-handschrift': [
    { omschrijving: 'Betonblokken 29x19x14cm', prijs: 2.85 },
    { omschrijving: 'Houten pallet, standaard', prijs: 12.0 },
    { omschrijving: 'Bouwfolie 4x25m', prijs: 19.9 },
  ],
  'factuur-05-fout': [
    { omschrijving: 'Pallet transportverpakking, 20 stuks', prijs: 6.4 },
    { omschrijving: 'Stretchfolie machinaal, rol', prijs: 14.75 },
    { omschrijving: 'Hoekbeschermers karton, 200 stuks', prijs: 8.9 },
    { omschrijving: 'Laadborden kunststof, per 5', prijs: 38.0 },
  ],
  'factuur-06-onleesbaar': [
    { omschrijving: 'Laptop standaard, 15 inch', prijs: 68.5 },
    { omschrijving: 'USB-C dockingstation', prijs: 22.9 },
    { omschrijving: 'Draadloze muis, set van 3', prijs: 11.25 },
    { omschrijving: 'Monitorarm, enkel', prijs: 16.4 },
  ],
};

// mulberry32: kleine, deterministische PRNG - alleen voor voorbeeldcijfers in deze demo, geen
// cryptografische toepassing. Dezelfde seed geeft altijd exact dezelfde reeks getallen.
export function mulberry32(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randInt(rng, min, max) {
  return Math.floor(min + rng() * (max - min + 1));
}

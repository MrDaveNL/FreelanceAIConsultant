// Genereert de vaste, fictieve dataset voor de AI finance dashboard demo
// (planning/briefing-02-ai-finance-dashboard-demo.md, planning/decisions-finance-dashboard-demo.md,
// Fase 1) en schrijft hem naar src/data/tools/finance-dashboard-demo.json.
//
// Alle aannames (seed, peildatum, omvang, percentages) komen uit
// src/lib/finance-dashboard-config.js - dit script rekent alleen, het verzint geen eigen getallen.
// Geen Astro-/DOM-afhankelijkheid, draait buiten de build om met `node
// scripts/generate-finance-dashboard-data.mjs` (en straks ook als npm-script, zie package.json).
//
// Determinisme: een eigen, kleine seeded PRNG (mulberry32). Dezelfde SEED geeft bij elke run
// exact dezelfde dataset - zie scripts/generate-finance-dashboard-data.test.mjs voor de test die
// dit bewijst (twee keer genereren, byte-voor-byte gelijk).
import { writeFileSync } from 'node:fs';
import {
  PEILDATUM,
  SEED,
  BEDRIJF,
  SEIZOENSFACTOR,
  AANTAL_AFGESLOTEN_MAANDEN,
  AANTAL_PROGNOSEWEKEN,
  FACTUREN,
  DEBITEUREN,
  KOSTEN,
  KOSTEN_VERKLARING,
  CASHFLOW,
  MAANDAFSLUITING_STAPPEN,
} from '../src/lib/finance-dashboard-config.js';

export const OUTPUT_PAD = 'src/data/tools/finance-dashboard-demo.json';

const MAAND_NAMEN_NL = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];
const MAAND_NAMEN_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

const UITZONDERING_REDEN = {
  bedragWijktAf: {
    typeId: 'bedrag-wijkt-af',
    redenNl: 'Het factuurbedrag wijkt af van het bedrag op de order.',
    redenEn: 'The invoice amount differs from the amount on the order.',
    beslissingNl: 'Keurt de factuur goed voor het afwijkende bedrag of stuurt hem terug.',
    beslissingEn: 'Approves the invoice for the different amount or sends it back.',
  },
  mogelijkDubbel: {
    typeId: 'mogelijk-dubbel',
    redenNl: 'Deze factuur lijkt al eerder binnengekomen te zijn.',
    redenEn: 'This invoice appears to have already been received once.',
    beslissingNl: 'Bevestigt of dit inderdaad een dubbele factuur is.',
    beslissingEn: 'Confirms whether this is indeed a duplicate invoice.',
  },
  onbekendeLeverancier: {
    typeId: 'onbekende-leverancier',
    redenNl: 'Deze leverancier staat nog niet in het systeem.',
    redenEn: 'This supplier is not yet known in the system.',
    beslissingNl: 'Beoordeelt of dit een nieuwe, legitieme leverancier is.',
    beslissingEn: 'Assesses whether this is a new, legitimate supplier.',
  },
  btwKloptNiet: {
    typeId: 'btw-klopt-niet',
    redenNl: 'Het btw-bedrag op de factuur klopt niet met het factuurbedrag.',
    redenEn: 'The VAT amount on the invoice does not match the invoice total.',
    beslissingNl: 'Controleert en corrigeert het btw-bedrag indien nodig.',
    beslissingEn: 'Checks and corrects the VAT amount if needed.',
  },
};

const OPVOLGING_PER_KLASSE = {
  '0-30': {
    nl: 'Nog geen actie nodig.',
    en: 'No action needed yet.',
  },
  '31-60': {
    nl: 'Stuur een betalingsherinnering.',
    en: 'Send a payment reminder.',
  },
  '61-90': {
    nl: 'Neem telefonisch contact op met de klant.',
    en: 'Contact the customer by phone.',
  },
  '91-plus': {
    nl: 'Bespreek escalatie naar een incassotraject.',
    en: 'Discuss escalation to a collections process.',
  },
};
const DEBITEUREN_BESLISSING = {
  nl: 'Bepaalt toon en moment van contact.',
  en: 'Decides the tone and timing of contact.',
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

function randFloat(rng, min, max) {
  return min + rng() * (max - min);
}
function randInt(rng, min, max) {
  return Math.floor(randFloat(rng, min, max + 1));
}

// Verdeelt 'totaal' (een geheel getal) over de sleutels van 'aandelen' (moet optellen tot 1),
// afgerond, met het afrondingsverschil op de laatste sleutel - zodat de som altijd exact 'totaal'
// blijft (nodig voor de consistentie-eisen uit de briefing).
function verdeel(totaal, aandelen) {
  const keys = Object.keys(aandelen);
  const ruw = keys.map((k) => totaal * aandelen[k]);
  const afgerond = ruw.map(Math.round);
  const verschil = totaal - afgerond.reduce((a, b) => a + b, 0);
  afgerond[afgerond.length - 1] += verschil;
  return Object.fromEntries(keys.map((k, i) => [k, afgerond[i]]));
}

function toDate(iso) {
  return new Date(`${iso}T00:00:00Z`);
}
function addDays(iso, dagen) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + dagen);
  return d.toISOString().slice(0, 10);
}
function eindeVanMaand(jaar, maandIndex0) {
  return new Date(Date.UTC(jaar, maandIndex0 + 1, 0)).toISOString().slice(0, 10);
}
function maandIndexVanDatum(iso) {
  return toDate(iso).getUTCMonth();
}

// De 'aantal' meest recente afgesloten maanden, eindigend bij de maand van PEILDATUM (de
// peildatum is zelf de laatste dag van de laatste afgesloten maand), oplopend geordend.
function maandenEindigendBij(peildatumIso, aantal) {
  const jaarPeil = Number(peildatumIso.slice(0, 4));
  const maand0Peil = Number(peildatumIso.slice(5, 7)) - 1;
  const out = [];
  for (let i = aantal - 1; i >= 0; i--) {
    let maand0 = maand0Peil - i;
    let jaar = jaarPeil;
    while (maand0 < 0) {
      maand0 += 12;
      jaar -= 1;
    }
    out.push({ jaar, maandIndex0: maand0 });
  }
  return out;
}

// Trekt het uitzonderingspercentage per maand, en breekt een toevallige stijgende of dalende
// lijn over de maanden doelbewust open: het aandeel automatisch verwerkte facturen (1 -
// uitzonderingPercentage) moet schommelen, niet trenden (Herstelpunt Fase 1, punt 4).
function genereerUitzonderingPercentages(rng, aantalMaanden) {
  const percentages = Array.from({ length: aantalMaanden }, () =>
    randFloat(rng, FACTUREN.uitzonderingPercentageMin, FACTUREN.uitzonderingPercentageMax)
  );
  const stijgend = percentages.every((p, i) => i === 0 || p >= percentages[i - 1]);
  const dalend = percentages.every((p, i) => i === 0 || p <= percentages[i - 1]);
  if (aantalMaanden > 2 && (stijgend || dalend)) {
    [percentages[0], percentages[1]] = [percentages[1], percentages[0]];
  }
  return percentages;
}

function genereerFacturen(rng, omzet, uitzonderingPercentage) {
  const aantalTotaal = Math.round(FACTUREN.gemiddeldPerMaand * (1 + randFloat(rng, -0.05, 0.05)));
  const aantalUitzonderingen = Math.round(aantalTotaal * uitzonderingPercentage);
  const aantalAutomatisch = aantalTotaal - aantalUitzonderingen;

  const aantalPerType = verdeel(aantalUitzonderingen, FACTUREN.uitzonderingTypeAandeel);
  const uitzonderingen = [];
  for (const [typeKey, aantal] of Object.entries(aantalPerType)) {
    const info = UITZONDERING_REDEN[typeKey];
    for (let i = 0; i < aantal; i++) {
      const bedrag = Math.round(randFloat(rng, 150, 8200));
      // Voor 'btw klopt niet' is het btw-bedrag zelf de aanleiding voor de uitzondering: het
      // wijkt bewust af van de gebruikelijke 21 procent, anders zou de dataset een signalering
      // tonen die bij de eigen cijfers niet klopt. De overige types krijgen een correct btw-bedrag.
      const btwFactor = typeKey === 'btwKloptNiet' ? (rng() < 0.5 ? randFloat(rng, 0.3, 0.75) : randFloat(rng, 1.25, 1.6)) : 1;
      uitzonderingen.push({
        // Alleen het nummer, geen taalgebonden woord: de label-tekst ("Leverancier NN" /
        // "Supplier NN") wordt pas per taal opgebouwd in finance-dashboard-view.js, met de al
        // vertaalde kolomkop uit het contentbestand (Herstelronde, punt a - anders stond het
        // Nederlandse woord ook op de Engelse pagina).
        leverancierNummer: String(randInt(rng, 1, 60)).padStart(2, '0'),
        bedrag,
        btw: Math.round(bedrag * 0.21 * btwFactor * 100) / 100,
        type: info.typeId,
        redenNl: info.redenNl,
        redenEn: info.redenEn,
        beslissingNl: info.beslissingNl,
        beslissingEn: info.beslissingEn,
      });
    }
  }
  // Vaste volgorde nodig voor determinisme (Object.entries/verdeel geeft al een vaste volgorde,
  // maar expliciet sorteren maakt dat niet afhankelijk van object-key-order-garanties).
  uitzonderingen.sort((a, b) => a.type.localeCompare(b.type) || a.bedrag - b.bedrag);

  return {
    aantalTotaal,
    aantalAutomatisch,
    aantalTerControle: aantalUitzonderingen,
    uitzonderingen,
  };
}

function genereerDebiteuren(rng, omzet, maandEinde) {
  const betaaltermijnDagen = randInt(rng, DEBITEUREN.betaaltermijnDagenMin, DEBITEUREN.betaaltermijnDagenMax);
  const totaalOpenstaand = Math.round(omzet * (betaaltermijnDagen / 30));
  const aantalOpenPosten = Math.round(DEBITEUREN.aantalOpenPostenGemiddeld * (1 + randFloat(rng, -0.08, 0.08)));

  // Kleine schommeling (+/- 0,015) rond de basisgewichten uit de config. De afstand tussen de
  // basisgewichten is bewust groter dan twee keer deze schommeling, zodat de volgorde (elke klasse
  // kleiner dan de vorige) ook na afronding op hele euro's altijd intact blijft.
  const gewichtenRuw = Object.fromEntries(
    Object.entries(DEBITEUREN.ouderdomGewicht).map(([k, w]) => [k, Math.max(0.01, w + randFloat(rng, -0.015, 0.015))])
  );
  const som = Object.values(gewichtenRuw).reduce((a, b) => a + b, 0);
  const gewichten = Object.fromEntries(Object.entries(gewichtenRuw).map(([k, w]) => [k, w / som]));

  const bedragPerKlasse = verdeel(totaalOpenstaand, gewichten);
  const aantalPerKlasse = verdeel(aantalOpenPosten, gewichten);

  const ouderdomsklassen = DEBITEUREN.ouderdomsklassen.map((klasse) => ({
    id: klasse.id,
    vanafDagen: klasse.vanafDagen,
    totDagen: klasse.totDagen,
    aantal: aantalPerKlasse[klasse.id],
    bedrag: bedragPerKlasse[klasse.id],
  }));

  // Prioriteitenlijst: een vaste, kleine selectie uit de twee oudste klassen (91-plus het
  // zwaarst), niet alle ~120 open posten - dat is ook wat het paneel laat zien (briefing,
  // kolom "Wat de bezoeker ziet": "prioriteitenlijst", geen volledige lijst).
  const prioriteitenlijst = [];
  for (let i = 0; i < DEBITEUREN.prioriteitenlijstLengte; i++) {
    const klasseId = i % 3 === 2 ? '61-90' : '91-plus';
    const klasse = DEBITEUREN.ouderdomsklassen.find((k) => k.id === klasseId);
    const dagenOpen = randInt(rng, klasse.vanafDagen, (klasse.totDagen ?? klasse.vanafDagen + 45));
    const aantalInKlasse = Math.max(1, aantalPerKlasse[klasseId]);
    const gemiddeldBedragInKlasse = bedragPerKlasse[klasseId] / aantalInKlasse;
    const bedrag = Math.round(gemiddeldBedragInKlasse * randFloat(rng, 0.6, 2.2));
    const opvolging = OPVOLGING_PER_KLASSE[klasseId];
    prioriteitenlijst.push({
      // Zelfde reden als leverancierNummer hierboven: alleen het nummer, taalafhankelijk label
      // pas opgebouwd in finance-dashboard-view.js.
      klantNummer: String(randInt(rng, 1, 250)).padStart(3, '0'),
      bedrag,
      vervaldatum: addDays(maandEinde, -dagenOpen),
      dagenOpen,
      klasse: klasseId,
      voorgesteldeOpvolgingNl: opvolging.nl,
      voorgesteldeOpvolgingEn: opvolging.en,
      beslissingNl: DEBITEUREN_BESLISSING.nl,
      beslissingEn: DEBITEUREN_BESLISSING.en,
    });
  }
  prioriteitenlijst.sort((a, b) => b.dagenOpen - a.dagenOpen);

  return { aantalOpenPosten, totaalOpenstaand, betaaltermijnDagen, ouderdomsklassen, prioriteitenlijst };
}

// Fisher-Yates met de seeded rng: kiest 'aantal' unieke indices uit [0, n) om te markeren.
// Deterministisch (zelfde rng-reeks geeft altijd dezelfde selectie).
function kiesGemarkeerdeIndices(rng, n, aantal) {
  const indices = Array.from({ length: n }, (_, i) => i);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = randInt(rng, 0, i);
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices.slice(0, aantal);
}

// Herstelronde (dashboardlay-out, punt 6): de drempel (10%) blijft de maatstaf voor wat als
// "gemarkeerd" telt, maar de afwijking per kostensoort wordt bewust zo getrokken dat elke maand
// tussen KOSTEN.aantalGemarkeerdMin en -Max posten markeert, met zowel hogere als lagere
// afwijkingen in die selectie - in plaats van te hopen dat een losse +/-15%-schommeling daar
// toevallig op uitkomt (wat bij deze seed soms 5 markeringen gaf, of alleen hogere).
function genereerKosten(rng) {
  const soorten = KOSTEN.kostensoorten;
  const aantalGemarkeerd = randInt(rng, KOSTEN.aantalGemarkeerdMin, KOSTEN.aantalGemarkeerdMax);
  const gemarkeerdeIndices = kiesGemarkeerdeIndices(rng, soorten.length, aantalGemarkeerd);

  const richtingen = gemarkeerdeIndices.map(() => (rng() < 0.5 ? 'hoger' : 'lager'));
  if (aantalGemarkeerd >= 2 && richtingen.every((r) => r === richtingen[0])) {
    richtingen[1] = richtingen[0] === 'hoger' ? 'lager' : 'hoger';
  }
  const richtingPerIndex = new Map(gemarkeerdeIndices.map((idx, i) => [idx, richtingen[i]]));

  return soorten.map((soort, i) => {
    const budget = Math.round(KOSTEN.budgetTotaalMaand * soort.budgetAandeel);
    const richting = richtingPerIndex.get(i);
    // Buiten de drempel met een duidelijke marge (gemarkeerd) of ruim eronder (niet-gemarkeerd),
    // zodat afronding op hele euro's de markering nooit per ongeluk omslaat.
    let afwijking = richting
      ? randFloat(rng, KOSTEN.afwijkingDrempelPercentage + 0.01, KOSTEN.afwijkingDrempelPercentage + 0.1)
      : randFloat(rng, -(KOSTEN.afwijkingDrempelPercentage - 0.01), KOSTEN.afwijkingDrempelPercentage - 0.01);
    if (richting === 'lager') afwijking = -afwijking;

    const werkelijk = Math.round(budget * (1 + afwijking));
    const vorigJaar = Math.round(werkelijk / (1 + KOSTEN.groeiTovVorigJaarPercentage));
    const afwijkingPercentage = Math.round(((werkelijk - budget) / budget) * 1000) / 1000;
    const gemarkeerd = Math.abs(afwijkingPercentage) > KOSTEN.afwijkingDrempelPercentage;

    const basis = { id: soort.id, labelNl: soort.nl, labelEn: soort.en, budget, werkelijk, vorigJaar, afwijkingPercentage, gemarkeerd };
    if (!gemarkeerd) return basis;

    const hoger = werkelijk > budget;
    const verklaring = KOSTEN_VERKLARING[soort.id][hoger ? 'hoger' : 'lager'];
    return {
      ...basis,
      type: hoger ? 'hogere-kosten-dan-begroot' : 'lagere-kosten-dan-begroot',
      mogelijkeVerklaringNl: verklaring.nl,
      mogelijkeVerklaringEn: verklaring.en,
      beslissingNl: 'Beoordeelt of deze verklaring klopt.',
      beslissingEn: 'Reviews whether this explanation is correct.',
    };
  });
}

function genereerMaandafsluiting() {
  const stappen = MAANDAFSLUITING_STAPPEN.map((stap) => ({ ...stap }));
  return {
    stappen,
    totaalUurZonderAi: stappen.reduce((s, stap) => s + stap.zonderAiUur, 0),
    totaalUurMetAi: stappen.reduce((s, stap) => s + stap.metAiUur, 0),
  };
}

// Een loonweek is de week waarin de laatste dag van een kalendermaand valt (vaste, uitlegbare
// keuze: loon wordt aan het einde van de kalendermaand betaald).
function isLoonweek(startDatumIso) {
  for (let d = 0; d < 7; d++) {
    const dagIso = addDays(startDatumIso, d);
    const volgendeDagIso = addDays(dagIso, 1);
    if (maandIndexVanDatum(volgendeDagIso) !== maandIndexVanDatum(dagIso)) return true;
  }
  return false;
}

function genereerCashflow(rng) {
  const weekOmzetBasis = (datumIso) => (BEDRIJF.omzetJaar / 52) * SEIZOENSFACTOR[maandIndexVanDatum(datumIso)];
  const weekDatum = (weekIndex) => addDays(PEILDATUM, 1 + 7 * weekIndex);

  const weken = [];
  const uitgaven = [];
  const ontvangstenVerwacht = [];
  for (let i = 0; i < AANTAL_PROGNOSEWEKEN; i++) {
    const datum = weekDatum(i);
    weken.push({ weekIndex: i, startDatum: datum });
    const basis = weekOmzetBasis(datum);
    ontvangstenVerwacht.push(Math.round(basis * (1 + randFloat(rng, -0.1, 0.1))));

    const inkoop = Math.round(basis * CASHFLOW.wekelijkseInkoopAandeel * (1 + randFloat(rng, -0.05, 0.05)));
    const loon = isLoonweek(datum) ? CASHFLOW.loonbetalingPerMaand : 0;
    const btw = i === CASHFLOW.btwAfdrachtWeekIndex ? CASHFLOW.btwAfdrachtBedrag : 0;
    uitgaven.push(inkoop + loon + btw);
  }

  // Vertraagd scenario: een echte verschuiving. De ontvangsten die in 'verwacht' in week t
  // binnenkomen, komen in 'vertraagd' pas in week t + vertragingWeken binnen. Week 0 (en elke
  // week vóór vertragingWeken) heeft dus geen verschoven ontvangsten: dat geld is nog niet binnen
  // dit venster van 13 weken terechtgekomen. Omdat de cumulatieve ontvangst in het vertraagde
  // scenario tot en met week t daarmee per definitie gelijk is aan de cumulatieve ontvangst in het
  // verwachte scenario tot en met week t - vertragingWeken (dus altijd <= de cumulatieve ontvangst
  // tot en met week t zelf, aangezien ontvangsten nooit negatief zijn), is de ontvangst - en dus
  // het saldo - in het vertraagde scenario in elke week lager dan of gelijk aan het verwachte
  // scenario, nooit hoger.
  const ontvangstenVertraagd = ontvangstenVerwacht.map((_, i) =>
    i < CASHFLOW.vertragingWeken ? 0 : ontvangstenVerwacht[i - CASHFLOW.vertragingWeken]
  );

  function bouwScenario(ontvangstenReeks) {
    const regels = [];
    let saldoVorig = CASHFLOW.startSaldo;
    for (let i = 0; i < AANTAL_PROGNOSEWEKEN; i++) {
      const ontvangsten = ontvangstenReeks[i];
      const uitgavenWeek = uitgaven[i];
      const saldo = saldoVorig + ontvangsten - uitgavenWeek;
      const bandbreedteBedrag = Math.round(
        ((ontvangsten + uitgavenWeek) / 2) * (CASHFLOW.bandbreedteBasisPercentage + CASHFLOW.bandbreedteGroeiPerWeek * i)
      );
      regels.push({
        weekIndex: i,
        ontvangsten,
        uitgaven: uitgavenWeek,
        saldo,
        ondergrens: saldo - bandbreedteBedrag,
        bovengrens: saldo + bandbreedteBedrag,
      });
      saldoVorig = saldo;
    }
    return { weken: regels };
  }

  return {
    weken,
    minimaleBuffer: CASHFLOW.minimaleBuffer,
    scenarios: {
      verwacht: { labelNl: CASHFLOW.scenarioLabels.verwacht.nl, labelEn: CASHFLOW.scenarioLabels.verwacht.en, ...bouwScenario(ontvangstenVerwacht) },
      vertraagd: { labelNl: CASHFLOW.scenarioLabels.vertraagd.nl, labelEn: CASHFLOW.scenarioLabels.vertraagd.en, ...bouwScenario(ontvangstenVertraagd) },
    },
  };
}

export function genereerDataset() {
  const rng = mulberry32(SEED);
  const maandafsluiting = genereerMaandafsluiting();
  const uitzonderingPercentages = genereerUitzonderingPercentages(rng, AANTAL_AFGESLOTEN_MAANDEN);

  const maanden = maandenEindigendBij(PEILDATUM, AANTAL_AFGESLOTEN_MAANDEN).map(({ jaar, maandIndex0 }, i) => {
    const maandEinde = eindeVanMaand(jaar, maandIndex0);
    const omzetBasis = (BEDRIJF.omzetJaar / 12) * SEIZOENSFACTOR[maandIndex0];
    const omzet = Math.round(omzetBasis * (1 + randFloat(rng, -0.03, 0.03)));
    const facturen = genereerFacturen(rng, omzet, uitzonderingPercentages[i]);
    const debiteuren = genereerDebiteuren(rng, omzet, maandEinde);
    const kosten = genereerKosten(rng);

    return {
      id: `${jaar}-${String(maandIndex0 + 1).padStart(2, '0')}`,
      labelNl: `${MAAND_NAMEN_NL[maandIndex0]} ${jaar}`,
      labelEn: `${MAAND_NAMEN_EN[maandIndex0]} ${jaar}`,
      kerncijfers: {
        omzet,
        debiteurenOpenstaand: debiteuren.totaalOpenstaand,
        gemiddeldeBetaaltermijnDagen: debiteuren.betaaltermijnDagen,
        aandeelAutomatischVerwerkt: Math.round((facturen.aantalAutomatisch / facturen.aantalTotaal) * 1000) / 1000,
        uurMaandafsluiting: maandafsluiting.totaalUurMetAi,
      },
      facturen,
      debiteuren,
      kosten,
    };
  });

  // Verschil t.o.v. de vorige maand per kerncijfer. De eerste maand in de dataset heeft geen
  // voorganger binnen deze dataset, dus 'null' (geen verzonnen vierde maand) in plaats van 0.
  maanden.forEach((maand, i) => {
    const vorige = i > 0 ? maanden[i - 1].kerncijfers : null;
    maand.kerncijfers.omzetVerschil = vorige ? maand.kerncijfers.omzet - vorige.omzet : null;
    maand.kerncijfers.debiteurenOpenstaandVerschil = vorige ? maand.kerncijfers.debiteurenOpenstaand - vorige.debiteurenOpenstaand : null;
    maand.kerncijfers.gemiddeldeBetaaltermijnDagenVerschil = vorige
      ? maand.kerncijfers.gemiddeldeBetaaltermijnDagen - vorige.gemiddeldeBetaaltermijnDagen
      : null;
    maand.kerncijfers.aandeelAutomatischVerwerktVerschil = vorige
      ? Math.round((maand.kerncijfers.aandeelAutomatischVerwerkt - vorige.aandeelAutomatischVerwerkt) * 1000) / 1000
      : null;
    maand.kerncijfers.uurMaandafsluitingVerschil = vorige ? maand.kerncijfers.uurMaandafsluiting - vorige.uurMaandafsluiting : null;
  });

  return {
    metaData: {
      seed: SEED,
      peildatum: PEILDATUM,
      gegenereerdDoor: 'scripts/generate-finance-dashboard-data.mjs',
    },
    bedrijf: BEDRIJF,
    maandafsluiting,
    maanden,
    cashflow: genereerCashflow(rng),
  };
}

export function schrijfDataset(pad = OUTPUT_PAD) {
  const data = genereerDataset();
  const json = `${JSON.stringify(data, null, 2)}\n`;
  writeFileSync(pad, json, 'utf8');
  return json;
}

function main() {
  const json = schrijfDataset();
  console.log(`${OUTPUT_PAD} geschreven (${json.length} bytes).`);
}

import { pathToFileURL } from 'node:url';
if (import.meta.url === pathToFileURL(process.argv[1]).href) main();

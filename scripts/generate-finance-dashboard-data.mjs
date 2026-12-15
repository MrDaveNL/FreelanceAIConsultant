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

function genereerFacturen(rng, omzet) {
  const aantalTotaal = Math.round(FACTUREN.gemiddeldPerMaand * (1 + randFloat(rng, -0.05, 0.05)));
  const uitzonderingPercentage = randFloat(rng, FACTUREN.uitzonderingPercentageMin, FACTUREN.uitzonderingPercentageMax);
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
        leverancier: `Leverancier ${String(randInt(rng, 1, 60)).padStart(2, '0')}`,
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
  const betaaltermijnDagen = Math.round(DEBITEUREN.betaaltermijnDagen * (1 + randFloat(rng, -0.1, 0.12)));
  const totaalOpenstaand = Math.round(omzet * (betaaltermijnDagen / 30));
  const aantalOpenPosten = Math.round(DEBITEUREN.aantalOpenPostenGemiddeld * (1 + randFloat(rng, -0.08, 0.08)));

  const basisGewichten = { '0-30': 0.55, '31-60': 0.25, '61-90': 0.12, '91-plus': 0.08 };
  const gewichtenRuw = Object.fromEntries(
    Object.entries(basisGewichten).map(([k, w]) => [k, Math.max(0.02, w + randFloat(rng, -0.03, 0.03))])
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
      klant: `Klant ${String(randInt(rng, 1, 250)).padStart(3, '0')}`,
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

function genereerKosten(rng) {
  return KOSTEN.kostensoorten.map((soort) => {
    const budget = Math.round(KOSTEN.budgetTotaalMaand * soort.budgetAandeel);
    const werkelijk = Math.round(budget * (1 + randFloat(rng, -0.15, 0.15)));
    const vorigJaar = Math.round(werkelijk / (1 + KOSTEN.groeiTovVorigJaarPercentage));
    const afwijkingPercentage = Math.round(((werkelijk - budget) / budget) * 1000) / 1000;
    const gemarkeerd = Math.abs(afwijkingPercentage) > KOSTEN.afwijkingDrempelPercentage;

    const basis = { id: soort.id, labelNl: soort.nl, labelEn: soort.en, budget, werkelijk, vorigJaar, afwijkingPercentage, gemarkeerd };
    if (!gemarkeerd) return basis;

    const hoger = werkelijk > budget;
    return {
      ...basis,
      type: hoger ? 'hogere-kosten-dan-begroot' : 'lagere-kosten-dan-begroot',
      mogelijkeVerklaringNl: hoger
        ? 'Hogere kosten dan begroot, mogelijk door een incidentele post.'
        : 'Lagere kosten dan begroot, mogelijk door een post die naar een andere maand is verschoven.',
      mogelijkeVerklaringEn: hoger
        ? 'Higher costs than budgeted, possibly due to a one-off item.'
        : 'Lower costs than budgeted, possibly because an item shifted to another month.',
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

function genereerCashflow(rng) {
  const weekOmzetBasis = (datumIso) => (BEDRIJF.omzetJaar / 52) * SEIZOENSFACTOR[maandIndexVanDatum(datumIso)];

  // 'gepland[idx]' is het bedrag dat op dat moment zou binnenkomen als de klant op tijd betaalt.
  // idx 0 en 1 liggen vóór het prognosevenster (nodig om scenario 'vertraagd' in de eerste twee
  // weken te kunnen vullen); idx 2..14 zijn de 13 prognoseweken zelf (idx - 2 = weekIndex).
  const weekDatum = (idx) => addDays(PEILDATUM, 1 + 7 * (idx - 2));
  const gepland = [];
  for (let idx = 0; idx < AANTAL_PROGNOSEWEKEN + CASHFLOW.vertragingWeken; idx++) {
    gepland.push(Math.round(weekOmzetBasis(weekDatum(idx)) * (1 + randFloat(rng, -0.1, 0.1))));
  }

  const weken = [];
  const uitgaven = [];
  for (let i = 0; i < AANTAL_PROGNOSEWEKEN; i++) {
    const datum = weekDatum(i + 2);
    weken.push({ weekIndex: i, startDatum: datum });
    uitgaven.push(Math.round(weekOmzetBasis(datum) * 0.85 * (1 + randFloat(rng, -0.08, 0.08))));
  }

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

  const ontvangstenVerwacht = gepland.slice(2);
  const ontvangstenVertraagd = gepland.slice(0, AANTAL_PROGNOSEWEKEN);

  return {
    weken,
    scenarios: {
      verwacht: bouwScenario(ontvangstenVerwacht),
      vertraagd: bouwScenario(ontvangstenVertraagd),
    },
  };
}

export function genereerDataset() {
  const rng = mulberry32(SEED);
  const maandafsluiting = genereerMaandafsluiting();

  const maanden = maandenEindigendBij(PEILDATUM, AANTAL_AFGESLOTEN_MAANDEN).map(({ jaar, maandIndex0 }) => {
    const maandEinde = eindeVanMaand(jaar, maandIndex0);
    const omzetBasis = (BEDRIJF.omzetJaar / 12) * SEIZOENSFACTOR[maandIndex0];
    const omzet = Math.round(omzetBasis * (1 + randFloat(rng, -0.03, 0.03)));
    const facturen = genereerFacturen(rng, omzet);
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

// Rekenlogica voor het AI-besparingsdashboard (planning/Claude Code briefing 01 -
// AI-besparingsdashboard.md, secties "Rekenmodel" en "Pagina en UX"). Pure functies, geen UI- of
// Astro-afhankelijkheid: draait zowel in de browser (Vite bundelt dit mee vanuit de toolpagina)
// als onder `node --test` (zie scripts/savings-calculator.test.mjs).
//
// Alle berekeningen gebeuren met de onafgeronde waarden; alleen de format*-functies onderaan
// ronden af voor weergave (briefing, "Randgevallen": "Reken intern met de onafgeronde waarden.").
import { SCENARIO_FACTOREN, LIMIETEN, TERUGVERDIENTIJD_MAX_MAANDEN } from './savings-calculator-config.js';

// Eén proces: { medewerkers, urenPerWeek, kostenPerUur, deelAi }. 'naam' is vrije tekst en doet
// niet mee in de berekening.
function berekenProces(proces, werkwekenPerJaar, scenarioFactor) {
  const deelAiScenario = Math.min(proces.deelAi * scenarioFactor, LIMIETEN.deelAi.max);
  const urenPerJaar = proces.medewerkers * proces.urenPerWeek * werkwekenPerJaar;
  const bespaardeUren = urenPerJaar * (deelAiScenario / 100);
  const besparingBruto = bespaardeUren * proces.kostenPerUur;
  return { deelAiScenario, urenPerJaar, bespaardeUren, besparingBruto };
}

// invoer: { processen: [proces, ...], werkwekenPerJaar, eenmaligeKosten?, doorlopendeKostenPerMaand? }
// scenario: 'voorzichtig' | 'realistisch' | 'ambitieus'
//
// eenmaligeKosten/doorlopendeKostenPerMaand zijn optioneel (briefing: "Eenmalige kosten
// (optioneel)"); undefined/null betekent "niet ingevuld", niet "nul euro". heeftKosten geeft aan
// of minstens een van de twee is ingevuld. Zonder kosten verbergt de UI terugverdientijd en netto
// (briefing, "Randgevallen": "Geen kosten ingevuld").
export function berekenScenario(invoer, scenario) {
  const scenarioFactor = SCENARIO_FACTOREN[scenario];
  if (scenarioFactor === undefined) throw new Error(`Onbekend scenario: ${scenario}`);

  const werkwekenPerJaar = invoer.werkwekenPerJaar;
  const perProces = invoer.processen.map((proces) => berekenProces(proces, werkwekenPerJaar, scenarioFactor));

  const bespaardeUrenTotaal = perProces.reduce((som, p) => som + p.bespaardeUren, 0);
  const besparingBrutoTotaal = perProces.reduce((som, p) => som + p.besparingBruto, 0);

  const heeftKosten = invoer.eenmaligeKosten != null || invoer.doorlopendeKostenPerMaand != null;
  const eenmaligeKosten = invoer.eenmaligeKosten ?? 0;
  const doorlopendPerJaar = (invoer.doorlopendeKostenPerMaand ?? 0) * 12;

  if (!heeftKosten) {
    return { perProces, bespaardeUrenTotaal, besparingBrutoTotaal, heeftKosten, eenmaligeKosten: null, nettoJaar1: null, nettoPerMaand: null, netto3Jaar: null, terugverdientijd: null };
  }

  const nettoJaar1 = besparingBrutoTotaal - eenmaligeKosten - doorlopendPerJaar;
  const nettoPerMaand = (besparingBrutoTotaal - doorlopendPerJaar) / 12;
  const netto3Jaar = 3 * besparingBrutoTotaal - eenmaligeKosten - 3 * doorlopendPerJaar;

  let terugverdientijd;
  if (nettoPerMaand <= 0) {
    terugverdientijd = { status: 'verdient-zich-niet-terug', maanden: null };
  } else {
    const maanden = eenmaligeKosten / nettoPerMaand;
    terugverdientijd = maanden > TERUGVERDIENTIJD_MAX_MAANDEN ? { status: 'langer-dan-max', maanden: null } : { status: 'ok', maanden };
  }

  return { perProces, bespaardeUrenTotaal, besparingBrutoTotaal, heeftKosten, eenmaligeKosten, nettoJaar1, nettoPerMaand, netto3Jaar, terugverdientijd };
}

// Cumulatief netto resultaat per maand, voor de SVG-grafiek (briefing, "Pagina en UX": "cumulatief
// netto resultaat per maand over 36 maanden, zodat het omslagpunt zichtbaar is"). null als er geen
// kosten zijn ingevuld: zonder investering is er geen omslagpunt om te tonen (zelfde randgeval als
// nettoJaar1/terugverdientijd hierboven). cumulatief(maanden) komt uit op dezelfde waarde als
// netto3Jaar wanneer maanden === 36, want netto3Jaar = 36 * nettoPerMaand - eenmaligeKosten.
export function berekenCumulatieveReeks(resultaatScenario, maanden = TERUGVERDIENTIJD_MAX_MAANDEN) {
  if (!resultaatScenario.heeftKosten) return null;
  const reeks = [];
  for (let maand = 0; maand <= maanden; maand++) {
    reeks.push({ maand, cumulatief: resultaatScenario.nettoPerMaand * maand - resultaatScenario.eenmaligeKosten });
  }
  return reeks;
}

// Alle drie de scenario's in een keer, voor de schakelaar in de uitkomst (briefing, "Pagina en
// UX": "Resultaatweergave met drie scenario's").
export function berekenAlleScenarios(invoer) {
  return {
    voorzichtig: berekenScenario(invoer, 'voorzichtig'),
    realistisch: berekenScenario(invoer, 'realistisch'),
    ambitieus: berekenScenario(invoer, 'ambitieus'),
  };
}

// --- Validatie ---------------------------------------------------------------------------

// Eén foutmelding: { veld, index?, code, min?, max? }. 'index' is de positie van het proces (0-
// based) bij een veld per proces; ontbreekt bij een veld voor het geheel. 'code' is een
// taalneutrale foutcode; de uiteindelijke, taalafhankelijke tekst hoort bij de content van de
// pagina (Fase 3), niet in deze rekenmodule.
function valideerGetal(waarde, veld, limiet, index) {
  const fouten = [];
  if (waarde === undefined || waarde === null || waarde === '' || Number.isNaN(waarde)) {
    fouten.push({ veld, index, code: 'VERPLICHT' });
    return fouten;
  }
  if (typeof waarde !== 'number' || !Number.isFinite(waarde)) {
    fouten.push({ veld, index, code: 'ONGELDIG_GETAL' });
    return fouten;
  }
  if (limiet.min !== undefined && waarde < limiet.min) fouten.push({ veld, index, code: 'TE_LAAG', min: limiet.min });
  if (limiet.max !== undefined && waarde > limiet.max) fouten.push({ veld, index, code: 'TE_HOOG', max: limiet.max });
  return fouten;
}

// Optioneel veld (eenmaligeKosten/doorlopendeKostenPerMaand): alleen valideren als het is
// ingevuld, "leeg" is geen fout (briefing: "optioneel").
function valideerOptioneelGetal(waarde, veld, limiet) {
  if (waarde === undefined || waarde === null || waarde === '') return [];
  return valideerGetal(waarde, veld, limiet, undefined);
}

export function valideerProces(proces, index) {
  return [
    ...valideerGetal(proces.medewerkers, 'medewerkers', LIMIETEN.medewerkers, index),
    ...valideerGetal(proces.urenPerWeek, 'urenPerWeek', LIMIETEN.urenPerWeek, index),
    ...valideerGetal(proces.kostenPerUur, 'kostenPerUur', LIMIETEN.kostenPerUur, index),
    ...valideerGetal(proces.deelAi, 'deelAi', LIMIETEN.deelAi, index),
  ];
}

// invoer: zie berekenScenario hierboven. Geeft een platte lijst foutmeldingen; leeg = geldige
// invoer (briefing, "Randgevallen": "Ongeldige of lege verplichte invoer: geen uitkomst, wel een
// duidelijke melding bij het veld.").
export function valideerInvoer(invoer) {
  const fouten = [];
  const aantal = invoer.processen?.length ?? 0;
  if (aantal < LIMIETEN.aantalProcessen.min || aantal > LIMIETEN.aantalProcessen.max) {
    fouten.push({ veld: 'aantalProcessen', code: aantal < LIMIETEN.aantalProcessen.min ? 'TE_LAAG' : 'TE_HOOG', min: LIMIETEN.aantalProcessen.min, max: LIMIETEN.aantalProcessen.max });
  }
  invoer.processen?.forEach((proces, index) => fouten.push(...valideerProces(proces, index)));
  fouten.push(...valideerGetal(invoer.werkwekenPerJaar, 'werkwekenPerJaar', LIMIETEN.werkwekenPerJaar, undefined));
  fouten.push(...valideerOptioneelGetal(invoer.eenmaligeKosten, 'eenmaligeKosten', LIMIETEN.eenmaligeKosten));
  fouten.push(...valideerOptioneelGetal(invoer.doorlopendeKostenPerMaand, 'doorlopendeKostenPerMaand', LIMIETEN.doorlopendeKostenPerMaand));
  return fouten;
}

// --- Formattering --------------------------------------------------------------------------

// Getalnotatie volgt de taal (briefing, "Gedrag"): NL duizendtallen met een punt, EN met een
// komma. Werkt op het geheel getal; rond vooraf af met Math.round.
function formatGeheelGetal(geheelGetal, locale) {
  const scheidingsteken = locale === 'en' ? ',' : '.';
  const absoluut = Math.abs(geheelGetal);
  const metScheiding = String(absoluut).replace(/\B(?=(\d{3})+(?!\d))/g, scheidingsteken);
  return geheelGetal < 0 ? `-${metScheiding}` : metScheiding;
}

// Uren per jaar, afgerond op een heel getal (briefing, "Randgevallen": "Afronding: uren en
// euro's op hele getallen.").
export function formatUren(uren, locale = 'nl') {
  return formatGeheelGetal(Math.round(uren), locale);
}

// Euro, afgerond op een heel getal. Volgt dezelfde notatie als de bestaande formatEur in
// src/data/prijzen.ts (geen spatie na €, NL met een punt als duizendtalscheiding, EN met een
// komma) - Fase 2-beslissing van Dave: "volg de bestaande notatie van de site". Geen directe
// import van prijzen.ts: dat bestand bevat ook Dave's interne dagtarieven, en die mogen nooit in
// de publieke, client-side bundel van deze tool terechtkomen (harde regel 2 van de briefing).
export function formatEuro(bedrag, locale = 'nl') {
  return `€${formatGeheelGetal(Math.round(bedrag), locale)}`;
}

// Terugverdientijd, 1 decimaal (briefing: "terugverdientijd op 1 decimaal"). NL met een komma,
// EN met een punt. Geeft null als er geen getal getoond moet worden (zie
// terugverdientijd.status in berekenScenario): de tekst daarbij ("in dit scenario verdient de
// investering zich niet terug" / "langer dan 3 jaar") hoort bij de content van de pagina, niet
// bij deze rekenmodule.
export function formatMaanden(maanden, locale = 'nl') {
  if (maanden === null || maanden === undefined) return null;
  const vastePrecisie = maanden.toFixed(1);
  return locale === 'en' ? vastePrecisie : vastePrecisie.replace('.', ',');
}

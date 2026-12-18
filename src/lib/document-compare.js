// Normalisatie en vergelijking voor de AI documentherkenning demo
// (planning/briefing-03-ai-documentherkenning-demo.md, planning/decisions-documentherkenning-demo.md,
// Fase 2a). Vergelijkt de grondwaarheid uit documentherkenning-demo-data.json met de (nog
// uit te voeren) echte modeluitvoer. Pure functies, geen Astro-/DOM-afhankelijkheid: draaien zowel
// in de browser als onder `node --test`. Geen aanroep naar een AI-model hier (Fase 2b).
//
// Vaste structuur van de modeluitvoer per document (providerneutraal, zie het beslislog voor de
// volledige toelichting):
// - Een plat object met dezelfde veldnamen als de grondwaarheid (leverancier, nummer, datum,
//   vervaldatum, bedragExclBtw, btwBedrag, totaal) plus "regels": een array van objecten met de
//   subvelden die bij het sjabloon van dit document horen (aantal + bedrag voor factuur/bon,
//   besteldAantal + geleverdAantal voor de pakbon).
// - Elke waarde is een string (de letterlijke, ongewijzigde tekst die het model heeft gelezen),
//   null (het veld komt niet op het document voor) of de vaste letterlijke tekst "ONLEESBAAR" (het
//   veld staat er wel, maar het model kan het niet goed lezen - zie ONLEESBAAR hieronder).
// - Een ontbrekende sleutel wordt hetzelfde behandeld als null (afwezig), geen structuurfout.
// - Alles wat geen geldige waarde is op het juiste niveau (bijv. een getal, een geneste array/
//   object, "regels" dat geen array is, of een regel die zelf geen plat object is) maakt de hele
//   uitvoer van dat document "onbruikbaar" - zie valideerStructuur/vergelijkDocument.

// Letterlijke marker die het model gebruikt om aan te geven dat een veld onleesbaar is. Een taalmodel
// weet niet betrouwbaar hoe zeker het is (briefing), dus dit is een simpele ja/nee-vlag, geen
// percentage.
export const ONLEESBAAR = 'ONLEESBAAR';

const NL_MAANDEN = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];
const EN_MAANDEN = [
  'january', 'february', 'march', 'april', 'may', 'june',
  'july', 'august', 'september', 'october', 'november', 'december',
];

function geldigeIso(jaarTekst, maandTekst, dagTekst) {
  const jaar = Number(jaarTekst);
  const maand = Number(maandTekst);
  const dag = Number(dagTekst);
  if (!Number.isInteger(jaar) || !Number.isInteger(maand) || !Number.isInteger(dag)) return null;
  if (maand < 1 || maand > 12 || dag < 1 || dag > 31) return null;
  const iso = `${String(jaar).padStart(4, '0')}-${String(maand).padStart(2, '0')}-${String(dag).padStart(2, '0')}`;
  // Bevestig dat de datum ook echt bestaat (geen 31 februari e.d.) door hem terug te lezen.
  const gecontroleerd = new Date(`${iso}T00:00:00Z`);
  if (
    gecontroleerd.getUTCFullYear() !== jaar
    || gecontroleerd.getUTCMonth() + 1 !== maand
    || gecontroleerd.getUTCDate() !== dag
  ) {
    return null;
  }
  return iso;
}

// Normaliseert een datumtekst naar ISO 8601 (JJJJ-MM-DD), of null als de tekst niet als datum te
// lezen is. Geaccepteerde notaties (besluit van Dave, zie het beslislog): JJJJ-MM-DD, DD-MM-JJJJ,
// DD/MM/JJJJ, "D maand JJJJ" (NL) en "Month D, JJJJ" (EN).
export function normaliseerDatum(tekst) {
  if (typeof tekst !== 'string') return null;
  const schoon = tekst.trim();
  if (schoon === '') return null;

  let match = schoon.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (match) return geldigeIso(match[1], match[2], match[3]);

  match = schoon.match(/^(\d{1,2})[-/](\d{1,2})[-/](\d{4})$/);
  if (match) return geldigeIso(match[3], match[2], match[1]);

  const laag = schoon.toLowerCase();

  match = laag.match(/^(\d{1,2})\s+([a-zà-ÿ]+)\s+(\d{4})$/);
  if (match) {
    const maandIndex = NL_MAANDEN.indexOf(match[2]);
    if (maandIndex !== -1) return geldigeIso(match[3], String(maandIndex + 1), match[1]);
  }

  match = laag.replace(',', '').match(/^([a-z]+)\s+(\d{1,2})\s+(\d{4})$/);
  if (match) {
    const maandIndex = EN_MAANDEN.indexOf(match[1]);
    if (maandIndex !== -1) return geldigeIso(match[3], String(maandIndex + 1), match[2]);
  }

  return null;
}

// Normaliseert een geldbedrag (tekst of getal) naar een getal met twee decimalen, of null als de
// tekst niet als bedrag te lezen is. Valutatekens, "EUR" en spaties worden genegeerd; het laatste
// komma- of puntteken in de tekst telt als decimaalteken als het gevolgd wordt door 1 of 2 cijfers,
// de rest zijn duizendtaltekens. Haakjes of een voorloop-min geven een negatief bedrag.
export function normaliseerBedrag(invoer) {
  if (typeof invoer === 'number') {
    return Number.isFinite(invoer) ? Number(invoer.toFixed(2)) : null;
  }
  if (typeof invoer !== 'string') return null;
  let schoon = invoer.trim();
  if (schoon === '') return null;
  schoon = schoon.replace(/[€$]/g, '').replace(/eur/gi, '').replace(/\s/g, '');

  let negatief = false;
  if (/^\(.*\)$/.test(schoon)) {
    negatief = true;
    schoon = schoon.slice(1, -1);
  }
  if (schoon.startsWith('-')) {
    negatief = true;
    schoon = schoon.slice(1);
  }
  if (schoon === '') return null;

  const laatsteKomma = schoon.lastIndexOf(',');
  const laatstePunt = schoon.lastIndexOf('.');
  const laatsteScheider = Math.max(laatsteKomma, laatstePunt);

  let geheelDeel = schoon;
  let decimaalDeel = '00';
  if (laatsteScheider !== -1) {
    const naScheider = schoon.slice(laatsteScheider + 1);
    if (/^\d{1,2}$/.test(naScheider)) {
      decimaalDeel = naScheider.padEnd(2, '0');
      geheelDeel = schoon.slice(0, laatsteScheider);
    }
  }
  geheelDeel = geheelDeel.replace(/[.,]/g, '');
  if (!/^\d+$/.test(geheelDeel) || !/^\d{2}$/.test(decimaalDeel)) return null;

  const getal = Number(`${geheelDeel}.${decimaalDeel}`);
  if (!Number.isFinite(getal)) return null;
  return Number((negatief ? -getal : getal).toFixed(2));
}

// Normaliseert een aantal (geheel getal, bijv. een regelaantal) naar een number, of null als de
// tekst niet als geheel getal te lezen is. Punten/komma's/spaties worden als duizendtalteken
// genegeerd - een aantal heeft in deze demo nooit decimalen.
export function normaliseerAantal(invoer) {
  if (typeof invoer === 'number') {
    return Number.isInteger(invoer) ? invoer : null;
  }
  if (typeof invoer !== 'string') return null;
  const schoon = invoer.trim().replace(/[.,\s]/g, '');
  if (!/^-?\d+$/.test(schoon)) return null;
  return Number(schoon);
}

// Normaliseert vrije tekst (omschrijving, leveranciersnaam, nummer): trimmen en hoofdletterongevoelig,
// verder exact - geen vage overeenkomst (besluit van Dave).
export function normaliseerTekst(invoer) {
  if (typeof invoer !== 'string') return null;
  const schoon = invoer.trim().toLowerCase();
  return schoon === '' ? null : schoon;
}

function normaliseerPerType(waarde, type) {
  if (type === 'datum') return normaliseerDatum(waarde);
  if (type === 'bedrag') return normaliseerBedrag(waarde);
  if (type === 'aantal') return normaliseerAantal(waarde);
  return normaliseerTekst(waarde);
}

// Vergelijkt één veld. grondwaarheidVeld is het objectuit documentherkenning-demo-data.json
// ({ weergave, nietAanwezig, onleesbaarOpDocument?, ... }); aiWaarde is wat de modeluitvoer voor dit
// veld geeft (string, null/undefined voor "komt niet voor in de uitvoer", of ONLEESBAAR).
//
// Regels (besluit van Dave): een veld dat op het document niet voorkomt en in de uitvoer ook als
// afwezig terugkomt, is "goed". Verzint het model daar een waarde, dan is dat "fout". Een veld dat
// wel op het document staat maar in de uitvoer ontbreekt, is "gemist". Een modeltekst die niet als
// datum/bedrag/aantal te lezen is, telt als "fout", niet als "onzeker" - "onzeker" is uitsluitend
// voor de letterlijke ONLEESBAAR-marker op een voor de rest wel leesbaar veld.
//
// onleesbaarOpDocument (document 6, vervolg op Fase 2b): het veld staat er wel, maar is op het
// document zelf (een vlek/stempel) zo bedekt dat ook een mens het niet kan lezen. Hier is de juiste
// waarde dus letterlijk "onleesbaar", niet de (bedekte) weergave in de grondwaarheid - drie statussen,
// met een toelichting (besluit van Dave):
// - het model meldt ONLEESBAAR: "goed", "terecht als onleesbaar gemeld".
// - het model geeft toch een waarde (gegokt): "fout", "gegokt: dit is niet te lezen".
// - het model laat het veld weg (meldt afwezig): "fout", "als afwezig gemeld terwijl het er wel staat".
export function vergelijkVeld(grondwaarheidVeld, aiWaarde, type) {
  if (grondwaarheidVeld.onleesbaarOpDocument) {
    // 'toelichtingSleutel': stabiele, taalonafhankelijke sleutel naast de (Nederlandse) 'toelichting'
    // hierboven - de pagina (Fase 3, src/lib/documentherkenning-view.js) vertaalt op deze sleutel in
    // plaats van op de letterlijke Nederlandse tekst, zodat de Engelse pagina geen Nederlands woord
    // toont. Bestaande tests op 'toelichting' blijven ongewijzigd werken (losse property, geen
    // deepEqual op het hele object).
    if (aiWaarde === ONLEESBAAR) {
      return { status: 'goed', juisteWaarde: ONLEESBAAR, toelichting: 'terecht als onleesbaar gemeld', toelichtingSleutel: 'onleesbaarGemeld' };
    }
    if (aiWaarde === null || aiWaarde === undefined) {
      return { status: 'fout', juisteWaarde: ONLEESBAAR, toelichting: 'als afwezig gemeld terwijl het er wel staat', toelichtingSleutel: 'alsAfwezigGemeld' };
    }
    return { status: 'fout', juisteWaarde: ONLEESBAAR, toelichting: 'gegokt: dit is niet te lezen', toelichtingSleutel: 'gegokt' };
  }

  if (aiWaarde === ONLEESBAAR) {
    return { status: 'onzeker' };
  }

  const afwezigInUitvoer = aiWaarde === null || aiWaarde === undefined;

  if (grondwaarheidVeld.nietAanwezig) {
    return afwezigInUitvoer ? { status: 'goed' } : { status: 'fout', juisteWaarde: null };
  }

  if (afwezigInUitvoer) {
    return { status: 'gemist', juisteWaarde: grondwaarheidVeld.weergave };
  }

  const grondNorm = normaliseerPerType(grondwaarheidVeld.weergave, type);
  const aiNorm = normaliseerPerType(aiWaarde, type);
  if (grondNorm === null || aiNorm === null || grondNorm !== aiNorm) {
    return { status: 'fout', juisteWaarde: grondwaarheidVeld.weergave };
  }
  return { status: 'goed' };
}

// Veldtypes per top-niveau-veldnaam en per regelsubveld - bepaalt welke normalisatie vergelijkVeld
// gebruikt. "leverancier" heeft in de grondwaarheid geen { weergave, nietAanwezig }-vorm (het is
// altijd aanwezig, zie document.leverancier.naam); vergelijkDocument bouwt dat veld hieronder zelf.
const TOP_VELD_TYPES = {
  leverancier: 'tekst',
  nummer: 'tekst',
  datum: 'datum',
  vervaldatum: 'datum',
  bedragExclBtw: 'bedrag',
  btwBedrag: 'bedrag',
  totaal: 'bedrag',
};

const REGEL_VELD_TYPES = {
  omschrijving: 'tekst',
  aantal: 'aantal',
  bedrag: 'bedrag',
  besteldAantal: 'aantal',
  geleverdAantal: 'aantal',
};

function isScalaireWaarde(waarde) {
  return waarde === null || waarde === undefined || typeof waarde === 'string';
}

// Controleert of aiUitvoer aan de vaste structuur voldoet, zonder ooit te crashen op onverwachte
// invoer (bijv. een string, array, getal, of geneste objecten in plaats van platte waarden). Een
// ontbrekende sleutel is toegestaan (telt als afwezig); een verkeerd type op een bestaande sleutel
// maakt de hele uitvoer ongeldig.
export function valideerStructuur(aiUitvoer) {
  if (typeof aiUitvoer !== 'object' || aiUitvoer === null || Array.isArray(aiUitvoer)) return false;

  for (const naam of Object.keys(TOP_VELD_TYPES)) {
    if (naam in aiUitvoer && !isScalaireWaarde(aiUitvoer[naam])) return false;
  }

  if (!('regels' in aiUitvoer) || !Array.isArray(aiUitvoer.regels)) return false;
  for (const regel of aiUitvoer.regels) {
    if (typeof regel !== 'object' || regel === null || Array.isArray(regel)) return false;
    for (const [sleutel, waarde] of Object.entries(regel)) {
      if (!(sleutel in REGEL_VELD_TYPES) || !isScalaireWaarde(waarde)) return false;
    }
  }
  return true;
}

// Vergelijkt een volledig document (uit documentherkenning-demo-data.json) met de modeluitvoer.
// Voldoet aiUitvoer niet aan de vaste structuur, dan krijgt het hele document de status
// "uitvoerBruikbaar: false" in plaats van dat het script crasht.
export function vergelijkDocument(document, aiUitvoer) {
  if (!valideerStructuur(aiUitvoer)) {
    return { documentId: document.id, uitvoerBruikbaar: false };
  }

  const velden = {};
  velden.leverancier = vergelijkVeld(
    { weergave: document.leverancier.naam, nietAanwezig: false },
    aiUitvoer.leverancier ?? null,
    'tekst',
  );
  for (const naam of ['nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal']) {
    velden[naam] = vergelijkVeld(document[naam], aiUitvoer[naam] ?? null, TOP_VELD_TYPES[naam]);
  }

  // Regels worden in volgorde vergeleken (besluit van Dave); een regel die in de uitvoer ontbreekt,
  // geeft elk van haar subvelden de status "gemist" (aiRegel is dan undefined, dus elke aiWaarde
  // hieronder wordt null).
  const regels = document.regels.map((grondRegel, i) => {
    const aiRegel = aiUitvoer.regels[i];
    const resultaat = {};
    for (const sleutel of Object.keys(grondRegel)) {
      const aiWaarde = aiRegel ? (aiRegel[sleutel] ?? null) : null;
      resultaat[sleutel] = vergelijkVeld(grondRegel[sleutel], aiWaarde, REGEL_VELD_TYPES[sleutel]);
    }
    return resultaat;
  });

  return { documentId: document.id, uitvoerBruikbaar: true, velden, regels };
}

const TOLERANTIE_CENTEN = 0.01;

// Rekencontrole zonder AI, los toepasbaar op elke set bedragen (grondwaarheid of modeluitvoer):
// tellen de regelbedragen op tot bedragExclBtw, en is bedragExclBtw + btwBedrag gelijk aan totaal.
// regelBedragen is een array van genormaliseerde bedragen (number) of null (ontbrekend/onleesbaar).
// Een check waarvan een van de benodigde waarden ontbreekt, levert null op (onbekend) in plaats van
// false. "niet_van_toepassing" is voor een document zonder enig bedrag (bijv. de pakbon).
export function berekenRekencontrole({ regelBedragen, bedragExclBtw, btwBedrag, totaal }) {
  const bedragenAanwezig = regelBedragen.some((bedrag) => bedrag !== null)
    || bedragExclBtw !== null
    || btwBedrag !== null
    || totaal !== null;
  if (!bedragenAanwezig) {
    return { status: 'niet_van_toepassing', subtotaalKlopt: null, eindtotaalKlopt: null };
  }

  let subtotaalKlopt = null;
  if (bedragExclBtw !== null && regelBedragen.length > 0 && regelBedragen.every((bedrag) => bedrag !== null)) {
    const som = Number(regelBedragen.reduce((totaalSom, bedrag) => totaalSom + bedrag, 0).toFixed(2));
    subtotaalKlopt = Math.abs(som - bedragExclBtw) <= TOLERANTIE_CENTEN;
  }

  let eindtotaalKlopt = null;
  if (bedragExclBtw !== null && btwBedrag !== null && totaal !== null) {
    eindtotaalKlopt = Math.abs(bedragExclBtw + btwBedrag - totaal) <= TOLERANTIE_CENTEN;
  }

  const checks = [subtotaalKlopt, eindtotaalKlopt].filter((check) => check !== null);
  const status = checks.length === 0 ? 'niet_van_toepassing' : (checks.every(Boolean) ? 'klopt' : 'fout');
  return { status, subtotaalKlopt, eindtotaalKlopt };
}

// Telt, uit het resultaat van vergelijkDocument, hoeveel velden goed/fout/onzeker/gemist zijn. Een
// document waarvan de uitvoer onbruikbaar is, telt nergens in mee (alle tellingen blijven 0).
export function telStatussen(vergelijkResultaat) {
  const telling = { goed: 0, fout: 0, onzeker: 0, gemist: 0 };
  if (!vergelijkResultaat.uitvoerBruikbaar) return telling;

  for (const veld of Object.values(vergelijkResultaat.velden)) {
    telling[veld.status] += 1;
  }
  for (const regel of vergelijkResultaat.regels) {
    for (const veld of Object.values(regel)) {
      telling[veld.status] += 1;
    }
  }
  return telling;
}

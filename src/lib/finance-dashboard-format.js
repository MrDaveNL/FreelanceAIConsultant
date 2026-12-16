// Getalformattering voor de AI finance dashboard demo. Eigen, kleine module (geen import van
// src/lib/savings-calculator.js of src/data/prijzen.ts): de AI ROI calculator mag niet wijzigen
// (Fase 1-besluit van Dave) en prijzen.ts bevat Dave's eigen tarieven, die nooit in de bundel van
// deze tool terecht mogen komen. De twee tools delen daarom geen code, ook niet voor iets kleins
// als dit. Pure functies, geen Astro-/DOM-afhankelijkheid: draaien zowel in de browser als onder
// `node --test`.

// Duizendtallen: NL met een punt, EN met een komma (zelfde notatie als de rest van de site).
function formatGeheelGetal(geheelGetal, locale) {
  const scheidingsteken = locale === 'en' ? ',' : '.';
  const absoluut = Math.abs(geheelGetal);
  const metScheiding = String(absoluut).replace(/\B(?=(\d{3})+(?!\d))/g, scheidingsteken);
  return geheelGetal < 0 ? `-${metScheiding}` : metScheiding;
}

export function formatGetal(getal, locale = 'nl') {
  return formatGeheelGetal(Math.round(getal), locale);
}

export function formatEuro(bedrag, locale = 'nl') {
  return `€${formatGeheelGetal(Math.round(bedrag), locale)}`;
}

// 'fractie' is 0-1 (zoals aandeelAutomatischVerwerkt in de dataset), niet 0-100.
export function formatPercent(fractie, locale = 'nl') {
  const getal = Math.round(fractie * 1000) / 10;
  const tekst = locale === 'en' ? String(getal) : String(getal).replace('.', ',');
  return `${tekst}%`;
}

// Een relatief percentage (bijv. afwijkingPercentage van een kostenpost t.o.v. budget) met een
// expliciet teken: "+14,2%" / "-8,3%" / "0%". Anders dan formatVerschilPercentpunt (hieronder) is
// dit geen percentage-PUNT-verschil tussen twee percentages, maar het percentage zelf - vandaar
// geen "pp"-achtervoegsel.
export function formatPercentMetTeken(fractie, locale = 'nl') {
  const teken = fractie > 0 ? '+' : fractie < 0 ? '-' : '';
  return `${teken}${formatPercent(Math.abs(fractie), locale)}`;
}

export function formatDagen(dagen, locale = 'nl') {
  return `${formatGetal(dagen, locale)} ${locale === 'en' ? (dagen === 1 ? 'day' : 'days') : 'dagen'}`;
}

export function formatUur(uren, locale = 'nl') {
  return `${formatGetal(uren, locale)} ${locale === 'en' ? (uren === 1 ? 'hour' : 'hours') : 'uur'}`;
}

// Verschil t.o.v. vorige maand, met teken: "+1.234" / "-567" / "0". 'null' (eerste maand in de
// dataset, geen vorige maand) geeft 'null' terug, niet "0" - de aanroeper beslist dan om niets of
// een "geen vergelijking"-tekst te tonen.
export function formatVerschilGetal(verschil, locale = 'nl') {
  if (verschil === null || verschil === undefined) return null;
  const teken = verschil > 0 ? '+' : verschil < 0 ? '-' : '';
  return `${teken}${formatGeheelGetal(Math.round(Math.abs(verschil)), locale)}`;
}

export function formatVerschilEuro(verschil, locale = 'nl') {
  if (verschil === null || verschil === undefined) return null;
  const teken = verschil > 0 ? '+' : verschil < 0 ? '-' : '';
  return `${teken}€${formatGeheelGetal(Math.round(Math.abs(verschil)), locale)}`;
}

export function formatVerschilPercentpunt(verschil, locale = 'nl') {
  if (verschil === null || verschil === undefined) return null;
  const getal = Math.round(verschil * 1000) / 10;
  const teken = getal > 0 ? '+' : '';
  const tekst = locale === 'en' ? String(getal) : String(getal).replace('.', ',');
  return `${teken}${tekst}pp`;
}

export function formatVerschilDagen(verschil, locale = 'nl') {
  const getal = formatVerschilGetal(verschil, locale);
  if (getal === null) return null;
  const enkelvoud = Math.abs(verschil) === 1;
  const eenheid = locale === 'en' ? (enkelvoud ? 'day' : 'days') : 'dag' + (enkelvoud ? '' : 'en');
  return `${getal} ${eenheid}`;
}

export function formatVerschilUur(verschil, locale = 'nl') {
  const getal = formatVerschilGetal(verschil, locale);
  if (getal === null) return null;
  const eenheid = locale === 'en' ? (Math.abs(verschil) === 1 ? 'hour' : 'hours') : 'uur';
  return `${getal} ${eenheid}`;
}

// Vult '{sleutel}'-tokens in een sjabloontekst in met waarden die al ergens anders (altijd uit de
// dataset of een format*-functie hierboven) zijn opgehaald. De sjablonen zelf staan in
// src/data/tools/finance-dashboard-demo.{nl,en}.js en bevatten daarom nooit een los cijfer: elk
// getal in de uiteindelijke tekst komt hier, bij het invullen, uit de dataset.
export function vulSjabloon(sjabloon, vervangingen) {
  return Object.entries(vervangingen).reduce((tekst, [sleutel, waarde]) => tekst.replaceAll(`{${sleutel}}`, String(waarde)), sjabloon);
}

// Labeltekst voor een ouderdomsklasse ("0-30 dagen" / "91+ dagen"), opgebouwd uit de
// vanafDagen/totDagen-velden van de dataset (scripts/generate-finance-dashboard-data.mjs),
// nooit uit een letterlijk cijfer in een contentbestand.
export function formatOuderdomsklasseLabel(klasse, eenheid) {
  const bereik = klasse.totDagen === null ? `${klasse.vanafDagen}+` : `${klasse.vanafDagen}-${klasse.totDagen}`;
  return `${bereik} ${eenheid}`;
}

const MAAND_NAMEN_NL = [
  'januari', 'februari', 'maart', 'april', 'mei', 'juni',
  'juli', 'augustus', 'september', 'oktober', 'november', 'december',
];
const MAAND_NAMEN_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

// Herstelronde (dashboardlay-out, punt 2): datums in de notatie van de taal ("8 augustus 2026" /
// "August 8, 2026"), nooit als ruwe ISO-datum ("2026-08-08"). 'iso' = "JJJJ-MM-DD", zoals de
// dataset ze opslaat (scripts/generate-finance-dashboard-data.mjs, addDays).
export function formatDatum(iso, locale = 'nl') {
  const [jaar, maand, dag] = iso.split('-').map(Number);
  const dagGetal = String(dag).replace(/^0/, '');
  if (locale === 'en') return `${MAAND_NAMEN_EN[maand - 1]} ${dagGetal}, ${jaar}`;
  return `${dagGetal} ${MAAND_NAMEN_NL[maand - 1]} ${jaar}`;
}

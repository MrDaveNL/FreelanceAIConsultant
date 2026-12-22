// Weergavelogica voor de AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md,
// Fase 3). Pure functies, geen Astro-/DOM-afhankelijkheid: draaien zowel in de browser als onder
// `node --test`. Alle rekenlogica (normalisatie, status per veld, rekencontrole) staat al in
// src/lib/document-compare.js; dit bestand zet die uitkomst om in wat de pagina toont (labels,
// posities in procenten, sjablonen) en telt nergens zelf een vast aantal documenten - alles komt uit
// de meegegeven dataset (document.id, dataset.documenten.length), zoals Dave vroeg bij het besluit
// na Fase 2b: nergens in tekst of code een vast aantal.
import { vergelijkDocument, telStatussen, berekenRekencontrole, normaliseerBedrag, ONLEESBAAR } from './document-compare.js';

// Eigen, kleine escape-functie (geen import van src/lib/svg-chart.js: deze tool deelt geen code met
// de finance dashboard demo, ook niet voor iets kleins als dit - zelfde afweging als
// src/lib/finance-dashboard-format.js maakt voor de AI ROI calculator).
function escapeHtml(tekst) {
  return String(tekst).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const NL_MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
const EN_MAANDEN = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// Datum van de modelrun in de notatie van de taal ("17 december 2026" / "December 17, 2026"), voor
// de demo-melding bovenaan - gelezen uit modelOutput.runDatum (een ISO-tijdstempel), nooit
// handmatig ingetypt. Alleen de datum telt hier, niet het tijdstip van de dag.
export function formatRunDatum(isoTijdstempel, locale = 'nl') {
  const [jaar, maand, dag] = isoTijdstempel.slice(0, 10).split('-').map(Number);
  if (locale === 'en') return `${EN_MAANDEN[maand - 1]} ${dag}, ${jaar}`;
  return `${dag} ${NL_MAANDEN[maand - 1]} ${jaar}`;
}

// Veldnamen in de vaste weergavevolgorde (zelfde volgorde als document-compare.js en het
// vergelijkingsrapport uit Fase 2b). "leverancier" staat niet in de TOP_VELD_TYPES van die module
// omdat het geen {weergave,nietAanwezig}-vorm heeft in de grondwaarheid (zie vergelijkDocument).
const TOP_VELD_VOLGORDE = ['leverancier', 'nummer', 'datum', 'vervaldatum', 'bedragExclBtw', 'btwBedrag', 'totaal'];

// Zet een rechthoek in afbeeldingspixels (document.<veld>.rechthoek) om naar procenten van de
// afbeelding, zodat de markering op elke weergavegrootte op de juiste plek staat (geen vaste pixels).
export function rechthoekNaarPercent(rechthoek, afbeelding) {
  if (!rechthoek || !afbeelding) return null;
  return {
    links: (rechthoek.x / afbeelding.breedte) * 100,
    boven: (rechthoek.y / afbeelding.hoogte) * 100,
    breedte: (rechthoek.breedte / afbeelding.breedte) * 100,
    hoogte: (rechthoek.hoogte / afbeelding.hoogte) * 100,
  };
}

// Wat in de "Gelezen"-kolom staat: de letterlijke tekst uit de modeluitvoer, ongewijzigd (harde
// regel 1: AI-uitvoer is echt en onbewerkt, ook in de weergave) - of de content-tekst voor "niet in
// de uitvoer" als het veld ontbreekt/null is.
function gelezenTekst(aiWaarde, content) {
  if (aiWaarde === null || aiWaarde === undefined) return content.velden.gelezenAfwezig;
  return String(aiWaarde);
}

// Wat er als "juiste waarde" bij een fout of gemist veld staat. 'resultaat.juisteWaarde' is al
// ONLEESBAAR, null of de letterlijke weergave-tekst (zie vergelijkVeld in document-compare.js).
function juisteWaardeTekst(resultaat, content) {
  if (!('juisteWaarde' in resultaat)) return null;
  if (resultaat.juisteWaarde === ONLEESBAAR) return content.velden.onleesbaarWaarde;
  if (resultaat.juisteWaarde === null) return content.velden.afwezig;
  return resultaat.juisteWaarde;
}

// Status zoals die op de pagina getoond wordt: de vier statussen uit document-compare.js, plus een
// apart zichtbaar type voor "terecht als onleesbaar gemeld" (nog steeds status 'goed' in de
// vergelijking zelf, maar Dave vroeg een status die zichtbaar anders is dan een gewoon goed veld).
function weergaveStatus(resultaat) {
  if (resultaat.status === 'goed' && resultaat.toelichtingSleutel === 'onleesbaarGemeld') return 'onleesbaarGemeld';
  return resultaat.status;
}

function toelichtingTekst(resultaat, content) {
  if (!resultaat.toelichtingSleutel) return null;
  return content.toelichting[resultaat.toelichtingSleutel] ?? null;
}

// Eén rij voor de tabel: veldlabel, wat AI las, de status (met label/pictogram uit content) en, bij
// fout/gemist/onleesbaarGemeld-varianten, de juiste waarde en een toelichting. 'rechthoekPercent' is
// null voor een veld dat op het document niet voorkomt (nietAanwezig) - zo'n rij heeft dan ook geen
// aanklikbare plek in het document.
function bouwRij({ sleutel, label, grondVeld, aiWaarde, resultaat, afbeelding, content }) {
  const status = weergaveStatus(resultaat);
  return {
    sleutel,
    label,
    gelezen: gelezenTekst(aiWaarde, content),
    status,
    statusLabel: content.status[status]?.label ?? status,
    statusIcoon: content.status[status]?.icoon ?? '',
    toelichting: toelichtingTekst(resultaat, content),
    juisteWaarde: juisteWaardeTekst(resultaat, content),
    rechthoekPercent: grondVeld.nietAanwezig ? null : rechthoekNaarPercent(grondVeld.rechthoek, afbeelding),
  };
}

// Bouwt alle rijen van de tabel voor één document: de vaste top-velden, gevolgd door de regels (in
// documentvolgorde), elke regel met zijn eigen subvelden - generiek op veldnaam, niet op een vaste
// lijst, zodat de pakbon (besteldAantal/geleverdAantal, geen bedrag) vanzelf meewerkt, net als
// scripts/document-compare.js dat al doet.
export function bouwDocumentRijen(document, aiUitvoer, content) {
  const vergelijking = vergelijkDocument(document, aiUitvoer);
  if (!vergelijking.uitvoerBruikbaar) return { uitvoerBruikbaar: false, rijen: [] };

  const afbeelding = document.afbeelding;
  const rijen = [];

  for (const naam of TOP_VELD_VOLGORDE) {
    const grondVeld = naam === 'leverancier' ? { weergave: document.leverancier.naam, nietAanwezig: false, rechthoek: document.leverancier.rechthoek } : document[naam];
    rijen.push(bouwRij({
      sleutel: naam,
      label: content.velden.labels[naam],
      grondVeld,
      aiWaarde: aiUitvoer[naam] ?? null,
      resultaat: vergelijking.velden[naam],
      afbeelding,
      content,
    }));
  }

  document.regels.forEach((grondRegel, i) => {
    const aiRegel = aiUitvoer.regels[i];
    for (const subveld of Object.keys(grondRegel)) {
      const aiWaarde = aiRegel ? (aiRegel[subveld] ?? null) : null;
      rijen.push(bouwRij({
        sleutel: `regel-${i}-${subveld}`,
        label: content.velden.regelLabelSjabloon
          .replace('{n}', String(i + 1))
          .replace('{veld}', content.velden.labels[subveld]),
        grondVeld: grondRegel[subveld],
        aiWaarde,
        resultaat: vergelijking.regels[i][subveld],
        afbeelding,
        content,
      }));
    }
  });

  return { uitvoerBruikbaar: true, rijen };
}

// De rekencontrole draait op de AI-uitvoer zelf (briefing: "een vaste set controles zonder AI op de
// uitvoer"), niet op de grondwaarheid - zelfde logica als scripts/toon-documentherkenning-vergelijking.mjs.
// 'heeftBedragRegels' onderscheidt de pakbon (besteldAantal/geleverdAantal, geen bedrag per regel)
// van factuur/bon, generiek op veldnaam.
export function bouwRekencontroleOpUitvoer(aiUitvoer) {
  const heeftBedragRegels = aiUitvoer.regels.some((regel) => 'bedrag' in regel);
  const regelBedragen = heeftBedragRegels ? aiUitvoer.regels.map((regel) => normaliseerBedrag(regel.bedrag)) : [];
  return berekenRekencontrole({
    regelBedragen,
    bedragExclBtw: normaliseerBedrag(aiUitvoer.bedragExclBtw),
    btwBedrag: normaliseerBedrag(aiUitvoer.btwBedrag),
    totaal: normaliseerBedrag(aiUitvoer.totaal),
  });
}

// De zin boven/onder de tabel die de rekencontrole zonder AI samenvat. 'status' komt uit
// document.rekencontrole (de grondwaarheid) of, voor de werkelijke modeluitvoer, uit een losse
// berekenRekencontrole-aanroep door de aanroeper - deze functie zet alleen de tekst om. Bij status
// 'fout' komt er een extra zin bij dat een mens hier beslist (niet gekoppeld aan een vast
// documentnummer: elk document waarvan de rekencontrole zelf faalt, krijgt die zin).
export function bouwRekencontroleTekst(status, content) {
  const basis = content.rekencontrole[status] ?? content.rekencontrole.niet_van_toepassing;
  return { tekst: basis, mensBeslist: status === 'fout' ? content.rekencontrole.mensBeslistHier : null };
}

// De samenvattende zin over fouten/onzekere/gemiste velden in een run - sjabloon uit de tellingen,
// met een apart sjabloon voor "geen enkele keer" (besluit van Dave: de zin moet ook kloppen als een
// latere run wel fouten bevat, dus twee losse sjablonen i.p.v. een die bij 0 raar leest).
export function bouwFoutenZin(telling, content) {
  const problematisch = telling.fout + telling.onzeker + telling.gemist;
  if (problematisch === 0) return content.samenvatting.zinGeenFout;
  return content.samenvatting.zinMetFout
    .replace('{fout}', String(telling.fout))
    .replace('{onzeker}', String(telling.onzeker))
    .replace('{gemist}', String(telling.gemist));
}

// Telling en documentId/naam voor elk document, plus het totaal over alle documenten samen - voor de
// statische samenvattingstabel onder het werkscherm. Werkt met elk aantal documenten (geen vast
// getal): 'dataset.documenten' en 'modelOutput.documenten' bepalen de lengte.
export function bouwSamenvattingPerDocument(dataset, modelOutput, content) {
  const modelPerId = new Map(modelOutput.documenten.map((d) => [d.documentId, d]));
  const totaal = { goed: 0, fout: 0, onzeker: 0, gemist: 0 };
  let onbruikbaar = 0;

  const perDocument = dataset.documenten.map((document) => {
    const modelDoc = modelPerId.get(document.id);
    const aiUitvoer = modelDoc?.ruweUitvoerJson;
    const vergelijking = aiUitvoer ? vergelijkDocument(document, aiUitvoer) : { uitvoerBruikbaar: false };
    const telling = telStatussen(vergelijking);
    if (!vergelijking.uitvoerBruikbaar) onbruikbaar += 1;
    for (const sleutel of Object.keys(totaal)) totaal[sleutel] += telling[sleutel];
    return {
      id: document.id,
      naam: content.keuze.perDocument[document.id]?.naam ?? document.id,
      telling,
      rekencontroleStatus: vergelijking.uitvoerBruikbaar ? bouwRekencontroleOpUitvoer(aiUitvoer).status : 'niet_van_toepassing',
    };
  });

  return { perDocument, totaal, onbruikbaar };
}

// Tekstalternatief voor de documentafbeelding: naam van het documenttype plus wat het lastig maakt
// (briefing: "Elk document heeft een tekstalternatief dat beschrijft wat voor document het is en
// wat het lastig maakt"), en het pad onder public/ waar de afbeelding van dit document staat.
export function altTekstVoorDocument(documentId, content) {
  const info = content.keuze.perDocument[documentId];
  if (!info) return documentId;
  return `${info.naam}. ${info.lastig}.`;
}

export function afbeeldingPad(document) {
  return `/${document.afbeelding.bestand.replace(/^public\//, '')}`;
}

// HTML van de tabelrijen voor één document, uit bouwDocumentRijen - hetzelfde patroon als
// bouwLijstRijenHtml in src/lib/finance-dashboard-view.js: één keer geschreven, gebruikt met
// 'set:html' bij de eerste weergave (werkt zonder JavaScript) en met '.innerHTML =' in het
// script-blok bij het wisselen van document. Elke rij is met het toetsenbord te bedienen
// (tabindex, role="button") als er een plek in het document bij hoort; een rij zonder rechthoek
// (het veld komt niet op het document voor) is niet aanklikbaar.
export function bouwRijenHtml(rijen, content) {
  return rijen.map((rij) => {
    const aanklikbaar = rij.rechthoekPercent !== null;
    const extraAttr = aanklikbaar ? ' tabindex="0" role="button" aria-pressed="false"' : ' aria-disabled="true"';
    const toelichtingHtml = rij.toelichting ? `<br /><span class="dh-toelichting">${escapeHtml(rij.toelichting)}</span>` : '';
    const juisteWaardeHtml = rij.juisteWaarde !== null
      ? `<br /><span class="dh-juiste-waarde">${escapeHtml(content.juisteWaardeLabel)}: ${escapeHtml(rij.juisteWaarde)}</span>`
      : '';
    return `<tr data-dh-rij data-veld="${escapeHtml(rij.sleutel)}"${extraAttr}>`
      + `<th scope="row">${escapeHtml(rij.label)}</th>`
      + `<td>${escapeHtml(rij.gelezen)}</td>`
      + `<td class="dh-status dh-status--${rij.status}"><span aria-hidden="true">${escapeHtml(rij.statusIcoon)}</span> ${escapeHtml(rij.statusLabel)}${juisteWaardeHtml}${toelichtingHtml}</td>`
      + `</tr>`;
  }).join('');
}

// HTML van de markeringen over het document, in procenten van de afbeelding - zelfde volgorde en
// sleutels als de tabelrijen, zodat een klik op een rij (via data-veld) en een klik op een
// markering (ook via data-veld) elkaar altijd vinden. Een veld zonder rechthoek (nietAanwezig)
// krijgt geen markering.
export function bouwRechthoekenHtml(rijen) {
  return rijen
    .filter((rij) => rij.rechthoekPercent !== null)
    .map((rij) => {
      const r = rij.rechthoekPercent;
      const style = `left:${r.links}%;top:${r.boven}%;width:${r.breedte}%;height:${r.hoogte}%`;
      return `<div class="dh-rect" data-dh-rect data-veld="${escapeHtml(rij.sleutel)}" style="${style}"></div>`;
    })
    .join('');
}

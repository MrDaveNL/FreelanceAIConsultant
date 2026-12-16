// Bouwt de standalone HTML (inline CSS, geen Astro/clientafhankelijkheid) voor een van de vijf
// documenten uit scripts/generate-documentherkenning-data.mjs, uitsluitend op basis van de al
// gegenereerde data (geen nieuwe waarden verzonnen in dit bestand). Gebruikt door
// scripts/generate-documentherkenning-images.mjs om met Playwright te renderen en te
// screenshotten.
//
// Elk veld dat de demo straks moet kunnen aanwijzen, krijgt een data-veld-attribuut, zodat de
// images-generator de werkelijke, gerenderde positie (na scheefstand/transform) kan opvragen met
// getBoundingClientRect() in plaats van die positie zelf uit te rekenen
// (planning/decisions-documentherkenning-demo.md, Fase 1, eis "meet in plaats van bereken").
import fs from 'node:fs';
import path from 'node:path';

// Base64 ingebed in plaats van een file://-pad: Chromium blokkeert file://-bronnen (ook lokale
// fonts) voor een pagina die via page.setContent() is geladen (origin "about:blank"), dus een
// @font-face met een file://-url laadt niet. Base64 werkt wel, ongeacht origin.
const CAVEAT_BESTAND = path.resolve('node_modules/@fontsource/caveat/files/caveat-latin-700-normal.woff2');
export const CAVEAT_FONT_DATA_URL = `data:font/woff2;base64,${fs.readFileSync(CAVEAT_BESTAND).toString('base64')}`;

function esc(tekst) {
  return String(tekst).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Een stempel ("ONTVANGEN" + datum), volledig CSS: geen afbeelding, geen extern lettertype, dus
// geen licentievraag (planning/decisions-documentherkenning-demo.md, Fase 0, punt 3).
// Positie bewust zo gekozen dat de stempel deels over de regeltabel/totalen valt (briefing,
// document 4: "een stempel dat deels over tekst valt"), onafhankelijk van het exacte aantal regels.
function stempelHtml(datumWeergave) {
  return `
    <div class="stempel" aria-hidden="true" style="top: 260px; left: 460px;">
      <span>ONTVANGEN</span>
      <span class="stempel-datum">${esc(datumWeergave)}</span>
    </div>`;
}

function regelRijenHtml(regels, { metAantalCorrectie = false } = {}) {
  return regels
    .map((regel, i) => {
      const aantalCel = metAantalCorrectie && regel.aantal.correctie
        ? `<span class="correctie-wrap">
             <span class="aantal-gedrukt" data-veld="regel-${i}-aantal-gedrukt">${esc(regel.aantal.correctie.weergaveGedrukt)}</span>
             <span class="aantal-handschrift" data-veld="regel-${i}-aantal">${esc(regel.aantal.weergave)}</span>
           </span>`
        : `<span data-veld="regel-${i}-aantal">${esc(regel.aantal.weergave)}</span>`;
      const bedragCel = regel.bedrag.nietAanwezig
        ? ''
        : `<td class="num" data-veld="regel-${i}-bedrag">${esc(regel.bedrag.weergave)}</td>`;
      return `<tr>
        <td data-veld="regel-${i}-omschrijving">${esc(regel.omschrijving.weergave)}</td>
        <td class="num">${aantalCel}</td>
        ${bedragCel}
      </tr>`;
    })
    .join('\n');
}

const BASIS_CSS = `
  * { box-sizing: border-box; }
  html, body { margin: 0; padding: 0; }
  body { background: #e7e4df; }
  .artboard { position: relative; width: 900px; height: 1272px; overflow: hidden; background: #e7e4df; }
  .pagina { font-family: Arial, Helvetica, sans-serif; color: #1a1a1a; background: #fff; }
  table { border-collapse: collapse; width: 100%; }
  td { padding: 4px 2px; vertical-align: top; }
  td.num { text-align: right; white-space: nowrap; }
`;

function filterCss({ rotate = 0, blur = 0, contrast = 1, brightness = 1 } = {}) {
  const filters = [];
  if (blur) filters.push(`blur(${blur}px)`);
  if (contrast !== 1) filters.push(`contrast(${contrast})`);
  if (brightness !== 1) filters.push(`brightness(${brightness})`);
  return `transform: translate(-50%, -50%) rotate(${rotate}deg); filter: ${filters.join(' ') || 'none'};`;
}

// SVG-ruislaag (feTurbulence) als repeterende achtergrond, voor het korrelige scan-/foto-gevoel.
// Geen nieuwe dependency: dit is een inline SVG-filter die Chromium zelf rendert.
function ruisOverlayHtml(opacity) {
  if (!opacity) return '';
  const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='120' height='120'>
    <filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/></filter>
    <rect width='100%' height='100%' filter='url(%23n)'/>
  </svg>`;
  const url = `data:image/svg+xml,${encodeURIComponent(svg)}`;
  return `<div class="ruis" style="position:absolute;inset:0;background-image:url('${url}');opacity:${opacity};mix-blend-mode:multiply;pointer-events:none;"></div>`;
}

function schaduwOverlayHtml({ soort } = {}) {
  if (soort === 'nietje') {
    return `<div class="schaduw" aria-hidden="true" style="position:absolute;top:0;left:38px;width:10px;height:40px;background:radial-gradient(ellipse at center, rgba(0,0,0,.35), rgba(0,0,0,0) 70%);"></div>`;
  }
  if (soort === 'vouw') {
    return `<div class="schaduw" aria-hidden="true" style="position:absolute;inset:0;background:linear-gradient(100deg, rgba(0,0,0,0) 40%, rgba(0,0,0,.14) 50%, rgba(0,0,0,0) 60%);"></div>`;
  }
  return '';
}

export function buildFactuurHtml(doc, opts = {}) {
  const { leverancier, klant, nummer, datum, vervaldatum, bedragExclBtw, btwBedrag, totaal, regels } = doc;
  const stijl = filterCss(opts);
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><style>${BASIS_CSS}
  .pagina { position: absolute; top: 50%; left: 50%; width: 780px; min-height: 1100px; padding: 56px 60px; ${stijl} }
  .kop { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 36px; }
  .van h1 { font-size: 20px; margin: 0 0 6px; } .van p { margin: 1px 0; font-size: 12.5px; color: #333; }
  .meta { text-align: right; font-size: 12.5px; }
  .meta .titel { font-size: 22px; font-weight: 700; margin-bottom: 10px; }
  .meta div { margin: 2px 0; }
  .aan { margin: 22px 0 28px; font-size: 13px; }
  .aan .label { font-size: 10.5px; text-transform: uppercase; letter-spacing: .04em; color: #777; }
  table { font-size: 12.5px; margin-top: 10px; }
  thead td { border-bottom: 2px solid #1a1a1a; font-weight: 700; font-size: 11px; text-transform: uppercase; }
  tbody tr { border-bottom: 1px solid #ddd; }
  .totalen { margin-top: 18px; width: 260px; margin-left: auto; font-size: 13px; }
  .totalen div { display: flex; justify-content: space-between; padding: 3px 0; }
  .totalen .eindtotaal { border-top: 2px solid #1a1a1a; font-weight: 700; font-size: 15px; margin-top: 4px; padding-top: 6px; }
  </style></head>
  <body><div class="artboard">
    ${ruisOverlayHtml(opts.ruis)}
    ${schaduwOverlayHtml(opts)}
    <div class="pagina">
      <div class="kop">
        <div class="van">
          <h1 data-veld="leverancier">${esc(leverancier.naam)}</h1>
          <p>${esc(leverancier.adres.straat)}</p>
          <p>${esc(leverancier.adres.postcode)} ${esc(leverancier.adres.plaats)}</p>
          <p>IBAN ${esc(leverancier.iban)} &middot; KvK ${esc(leverancier.kvk)}</p>
          <p>Btw-nummer ${esc(leverancier.btw)}</p>
        </div>
        <div class="meta">
          <div class="titel">FACTUUR</div>
          ${nummer.nietAanwezig ? '' : `<div>Factuurnummer: <span data-veld="nummer">${esc(nummer.weergave)}</span></div>`}
          <div>Factuurdatum: <span data-veld="datum">${esc(datum.weergave)}</span></div>
          ${vervaldatum.nietAanwezig ? '' : `<div>Vervaldatum: <span data-veld="vervaldatum">${esc(vervaldatum.weergave)}</span></div>`}
        </div>
      </div>
      <div class="aan">
        <div class="label">Factuuradres</div>
        <div>${esc(klant.naam)}</div>
        <div>${esc(klant.adres.straat)}</div>
        <div>${esc(klant.adres.postcode)} ${esc(klant.adres.plaats)}</div>
      </div>
      <table>
        <thead><tr><td>Omschrijving</td><td class="num">Aantal</td><td class="num">Bedrag</td></tr></thead>
        <tbody>${regelRijenHtml(regels)}</tbody>
      </table>
      <div class="totalen">
        <div><span>Subtotaal excl. btw</span><span data-veld="bedragExclBtw">${esc(bedragExclBtw.weergave)}</span></div>
        <div><span>Btw (${doc.btwPercentage}%)</span><span data-veld="btwBedrag">${esc(btwBedrag.weergave)}</span></div>
        <div class="eindtotaal"><span>Totaal</span><span data-veld="totaal">${esc(totaal.weergave)}</span></div>
      </div>
    </div>
  </div></body></html>`;
}

export function buildBonHtml(doc, opts = {}) {
  const { leverancier, nummer, datum, vervaldatum, bedragExclBtw, btwBedrag, totaal, regels } = doc;
  const { rotate = -2.4, blur = 0, contrast = 1, brightness = 1, ruis = 0.1, soort = 'vouw' } = opts;
  const filters = [];
  if (blur) filters.push(`blur(${blur}px)`);
  if (contrast !== 1) filters.push(`contrast(${contrast})`);
  if (brightness !== 1) filters.push(`brightness(${brightness})`);
  const filterCssStr = filters.length ? `filter: ${filters.join(' ')};` : '';
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8"><style>${BASIS_CSS}
  .pagina { position: absolute; top: 50%; left: 50%; width: 320px; min-height: 620px; padding: 26px 20px; transform: translate(-50%, -50%) rotate(${rotate}deg); ${filterCssStr} font-family: 'Courier New', Courier, monospace; box-shadow: 0 0 0 1px #ddd; }
  .kop { text-align: center; margin-bottom: 14px; }
  .kop h1 { font-size: 14px; margin: 0 0 4px; letter-spacing: .03em; }
  .kop p { margin: 1px 0; font-size: 9.5px; }
  .streep { border-top: 1px dashed #333; margin: 10px 0; }
  table { font-size: 10px; }
  td.num { white-space: nowrap; }
  .totalen { margin-top: 10px; font-size: 10.5px; }
  .totalen div { display: flex; justify-content: space-between; padding: 1.5px 0; }
  .totalen .eindtotaal { font-weight: 700; font-size: 12.5px; border-top: 1px dashed #333; margin-top: 4px; padding-top: 4px; }
  .slot { text-align: center; margin-top: 16px; font-size: 9px; color: #444; }
  </style></head>
  <body><div class="artboard" style="background:#d8d4cc;">
    ${ruisOverlayHtml(ruis)}
    ${schaduwOverlayHtml({ soort })}
    <div class="pagina">
      <div class="kop">
        <h1 data-veld="leverancier">${esc(leverancier.naam)}</h1>
        <p>${esc(leverancier.adres.straat)}, ${esc(leverancier.adres.postcode)} ${esc(leverancier.adres.plaats)}</p>
        <p>Btw-nummer ${esc(leverancier.btw)}</p>
      </div>
      <div class="streep"></div>
      <div>Datum: <span data-veld="datum">${esc(datum.weergave)}</span></div>
      ${nummer.nietAanwezig ? '' : `<div>Bon: <span data-veld="nummer">${esc(nummer.weergave)}</span></div>`}
      ${vervaldatum.nietAanwezig ? '' : `<div>Vervaldatum: <span data-veld="vervaldatum">${esc(vervaldatum.weergave)}</span></div>`}
      <div class="streep"></div>
      <table><tbody>${regelRijenHtml(regels)}</tbody></table>
      <div class="streep"></div>
      <div class="totalen">
        <div><span>Subtotaal</span><span data-veld="bedragExclBtw">${esc(bedragExclBtw.weergave)}</span></div>
        <div><span>Btw ${doc.btwPercentage}%</span><span data-veld="btwBedrag">${esc(btwBedrag.weergave)}</span></div>
        <div class="eindtotaal"><span>TOTAAL</span><span data-veld="totaal">${esc(totaal.weergave)}</span></div>
      </div>
      <div class="slot">Bedankt voor uw bezoek</div>
    </div>
  </div></body></html>`;
}

export function buildPakbonHtml(doc) {
  const { leverancier, klant, nummer, datum, vervaldatum, bedragExclBtw, btwBedrag, totaal, regels } = doc;
  return `<!DOCTYPE html>
<html lang="nl"><head><meta charset="utf-8">
  <style>
  @font-face { font-family: 'Caveat'; src: url('${CAVEAT_FONT_DATA_URL}') format('woff2'); font-weight: 700; }
  ${BASIS_CSS}
  .pagina { position: absolute; top: 50%; left: 50%; width: 780px; min-height: 760px; padding: 56px 60px; transform: translate(-50%, -50%) rotate(-0.6deg); }
  .kop { display: flex; justify-content: space-between; align-items: flex-start; margin-bottom: 30px; }
  .van h1 { font-size: 20px; margin: 0 0 6px; } .van p { margin: 1px 0; font-size: 12.5px; color: #333; }
  .meta { text-align: right; font-size: 12.5px; }
  .meta .titel { font-size: 22px; font-weight: 700; margin-bottom: 10px; }
  .meta div { margin: 2px 0; }
  .aan { margin: 20px 0 26px; font-size: 13px; }
  .aan .label { font-size: 10.5px; text-transform: uppercase; letter-spacing: .04em; color: #777; }
  table { font-size: 12.5px; margin-top: 10px; }
  thead td { border-bottom: 2px solid #1a1a1a; font-weight: 700; font-size: 11px; text-transform: uppercase; }
  tbody tr { border-bottom: 1px solid #ddd; }
  .correctie-wrap { position: relative; display: inline-block; min-width: 46px; }
  .aantal-gedrukt { text-decoration: line-through; text-decoration-thickness: 2px; color: #333; margin-right: 6px; }
  .aantal-handschrift { font-family: 'Caveat', cursive; font-weight: 700; font-size: 22px; color: #1c3f91; }
  .totalen { margin-top: 18px; width: 260px; margin-left: auto; font-size: 13px; }
  .totalen div { display: flex; justify-content: space-between; padding: 3px 0; }
  .totalen .eindtotaal { border-top: 2px solid #1a1a1a; font-weight: 700; font-size: 15px; margin-top: 4px; padding-top: 6px; }
  .stempel { position: absolute; border: 3px solid rgba(160,20,20,.55); border-radius: 50%; width: 148px; height: 148px; display: flex; flex-direction: column; align-items: center; justify-content: center; color: rgba(160,20,20,.6); font-weight: 700; text-transform: uppercase; letter-spacing: .05em; transform: rotate(-14deg); font-family: Arial, Helvetica, sans-serif; }
  .stempel span { font-size: 13px; }
  .stempel .stempel-datum { font-size: 10.5px; letter-spacing: .03em; margin-top: 3px; }
  </style></head>
  <body><div class="artboard">
    <div class="pagina">
      <div class="kop">
        <div class="van">
          <h1 data-veld="leverancier">${esc(leverancier.naam)}</h1>
          <p>${esc(leverancier.adres.straat)}</p>
          <p>${esc(leverancier.adres.postcode)} ${esc(leverancier.adres.plaats)}</p>
          <p>KvK ${esc(leverancier.kvk)}</p>
        </div>
        <div class="meta">
          <div class="titel">PAKBON</div>
          ${nummer.nietAanwezig ? '' : `<div>Pakbonnummer: <span data-veld="nummer">${esc(nummer.weergave)}</span></div>`}
          <div>Afleverdatum: <span data-veld="datum">${esc(datum.weergave)}</span></div>
          ${vervaldatum.nietAanwezig ? '' : `<div>Vervaldatum: <span data-veld="vervaldatum">${esc(vervaldatum.weergave)}</span></div>`}
        </div>
      </div>
      <div class="aan">
        <div class="label">Afleveradres</div>
        <div>${esc(klant.naam)}</div>
        <div>${esc(klant.adres.straat)}</div>
        <div>${esc(klant.adres.postcode)} ${esc(klant.adres.plaats)}</div>
      </div>
      <table style="position:relative;">
        <thead><tr><td>Omschrijving</td><td class="num">Aantal</td><td class="num">Bedrag</td></tr></thead>
        <tbody>${regelRijenHtml(regels, { metAantalCorrectie: true })}</tbody>
      </table>
      <div class="totalen">
        <div><span>Subtotaal excl. btw</span><span data-veld="bedragExclBtw">${esc(bedragExclBtw.weergave)}</span></div>
        <div><span>Btw (${doc.btwPercentage}%)</span><span data-veld="btwBedrag">${esc(btwBedrag.weergave)}</span></div>
        <div class="eindtotaal"><span>Totaal</span><span data-veld="totaal">${esc(totaal.weergave)}</span></div>
      </div>
      ${stempelHtml(datum.weergave)}
    </div>
  </div></body></html>`;
}

export function buildHtmlVoorDocument(doc, opts = {}) {
  if (doc.sjabloon === 'bon') return buildBonHtml(doc, opts);
  if (doc.sjabloon === 'pakbon') return buildPakbonHtml(doc);
  return buildFactuurHtml(doc, opts);
}

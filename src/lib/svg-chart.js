// Gedeelde, handgebouwde SVG-grafieken voor de AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md,
// Fase 2; herzien in de herstelronde op lay-out en grafieken, zie planning/decisions-finance-dashboard-demo.md).
//
// Pure functies: nemen data en afmetingen, geven { svgInner, breedte, hoogte, ... } terug. Geen
// DOM-toegang hier - de component plaatst de svg zelf en roept deze functies aan. 'breedte'/'hoogte'
// komen terug omdat ze per paneel verschillen (aantal rijen, lengte van labels) en de aanroeper ze
// nodig heeft voor de viewBox.
//
// Toegankelijkheid: kleur draagt nooit als enige de betekenis. Elke staaf krijgt een getallabel, en
// bij meerdere reeksen ook een eigen vulpatroon (naast de kleur). Gemarkeerde/afwijkende elementen
// krijgen daarnaast een eigen tekstlabel (niet alleen een andere kleur of arcering).
//
// ID-voorzichtigheid: SVG-fragmentreferenties (url(#id)) zoeken het eerste element met die id in
// het hele document, niet alleen binnen de eigen <svg>. Meerdere panelen op dezelfde pagina
// gebruiken daarom bewust consistente, identieke <defs> voor dezelfde betekenis (patroonId/patroonDef
// hieronder), en een eigen patroon met een unieke, vaste id zodra de betekenis per paneel verschilt
// (zie PATROON_AFWIJKEND_ID in buildDivergingBars) - anders zou het paneel dat later in de DOM
// staat de kleur/arcering van een eerder paneel overschrijven.

const KLEUREN = ['#7a2638', '#c77b4a', '#2f6f6a'];
const KLEUR_ONDER_BUFFER = '#a3433a';
const KLEUR_LAAGSTE_PUNT = '#35131c';

function patroonId(i) {
  return `fd-patroon-${i}`;
}

// Vlak, diagonale strepen, stippen: drie duidelijk verschillende patronen voor tot drie reeksen.
function patroonDef(i, kleur) {
  const varianten = [
    `<pattern id="${patroonId(i)}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${kleur}" /></pattern>`,
    `<pattern id="${patroonId(i)}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${kleur}" /><line x1="0" y1="0" x2="0" y2="8" style="stroke:rgba(255,255,255,.55);stroke-width:3" /></pattern>`,
    `<pattern id="${patroonId(i)}" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="${kleur}" /><circle cx="4" cy="4" r="1.5" fill="rgba(255,255,255,.7)" /></pattern>`,
  ];
  return varianten[i % varianten.length];
}

const PATROON_AFWIJKEND_ID = 'fd-patroon-afwijkend';
function patroonAfwijkendDef() {
  return `<pattern id="${PATROON_AFWIJKEND_ID}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="${KLEUREN[0]}" /><line x1="0" y1="0" x2="0" y2="8" style="stroke:rgba(255,255,255,.6);stroke-width:3" /></pattern>`;
}

export function escapeXml(tekst) {
  return String(tekst).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

// Rondt 'ruweStap' naar boven af naar de dichtstbijzijnde "nette" stap op een 1-2-5-schaal
// (1, 2, 5, 10, 20, 50, ... op elke orde van grootte) - hetzelfde principe als de hulplijnen van
// gangbare grafiekbibliotheken. Voorkomt hulplijnen op afgeleide, lelijke bedragen (bijv.
// 165.524) in plaats van ronde bedragen (bijv. 150.000) (Herstelronde, punt c).
export function netteHulplijnStap(ruweStap) {
  const exponent = Math.floor(Math.log10(ruweStap));
  const basis = 10 ** exponent;
  const fractie = ruweStap / basis;
  const genormaliseerd = fractie <= 1 ? 1 : fractie <= 2 ? 2 : fractie <= 5 ? 5 : 10;
  return genormaliseerd * basis;
}

export function scaleLinear([d0, d1], [r0, r1]) {
  if (d1 === d0) return () => (r0 + r1) / 2;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Woordgebaseerde regelafbreking voor een lange categorienaam (bijv. een maandafsluitingsstap) in
// een vaste labelkolom. Benadering op karakteraantal, niet op echte lettertypemetingen (SVG-tekst
// kent geen native wrap) - bewust ruim gekozen (zie aanroepen hieronder) en vervolgens gecontroleerd
// met echte screenshots en scripts/check-finance-dashboard-chart-overflow.mjs (getBoundingClientRect
// van elke <text>/<tspan> tegen de svg-viewBox), niet alleen met deze schatting.
function wrapText(tekst, maxTekens) {
  const woorden = tekst.split(' ');
  const regels = [];
  let huidig = '';
  for (const woord of woorden) {
    const kandidaat = huidig ? `${huidig} ${woord}` : woord;
    if (kandidaat.length > maxTekens && huidig) {
      regels.push(huidig);
      huidig = woord;
    } else {
      huidig = kandidaat;
    }
  }
  if (huidig) regels.push(huidig);
  return regels;
}

function multilineTspans(regels, x, regelHoogte) {
  return regels.map((regel, i) => `<tspan x="${x.toFixed(1)}" dy="${i === 0 ? 0 : regelHoogte}">${escapeXml(regel)}</tspan>`).join('');
}

// Gegroepeerde staafdiagram (verticaal). 'categorieen' = labels op de x-as. 'reeksen' =
// [{ naam, waarden }], elke 'waarden' even lang als 'categorieen'. 'waardeLabel(v)' formatteert de
// tekst boven elke staaf (bijv. een euro- of percentageweergave, al afgerond door de aanroeper).
export function buildGroupedBars({ categorieen, reeksen, waardeLabel = (v) => String(v), breedte = 340, hoogte = 150, padding = 24 }) {
  const alleWaarden = reeksen.flatMap((r) => r.waarden);
  const maxY = Math.max(0, ...alleWaarden);
  const schaalY = scaleLinear([0, maxY || 1], [hoogte - padding, padding]);
  const basisY = schaalY(0);

  const groepBreedte = (breedte - 2 * padding) / Math.max(1, categorieen.length);
  const staafBreedte = (groepBreedte * 0.72) / Math.max(1, reeksen.length);

  let staven = '';
  let asLabels = '';
  categorieen.forEach((cat, ci) => {
    const groepX = padding + ci * groepBreedte + groepBreedte * 0.14;
    reeksen.forEach((reeks, ri) => {
      const waarde = reeks.waarden[ci];
      const x = groepX + ri * staafBreedte;
      const y = schaalY(waarde);
      const h = basisY - y;
      staven += `<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(staafBreedte * 0.86).toFixed(1)}" height="${Math.max(0, h).toFixed(1)}" fill="url(#${patroonId(ri)})" />`;
      staven += `<text x="${(x + staafBreedte * 0.43).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" style="font-size:9.5px;font-weight:700;fill:var(--burgundy,#7a2638)">${escapeXml(waardeLabel(waarde))}</text>`;
    });
    const labelX = groepX + (groepBreedte * 0.72) / 2;
    asLabels += `<text x="${labelX.toFixed(1)}" y="${(hoogte - padding + 16).toFixed(1)}" text-anchor="middle" style="font-size:9.5px;fill:#51423f">${escapeXml(cat)}</text>`;
  });

  const defs = reeksen.map((_, i) => patroonDef(i, KLEUREN[i % KLEUREN.length])).join('');
  const basislijn = `<line x1="${padding}" y1="${basisY.toFixed(1)}" x2="${breedte - padding}" y2="${basisY.toFixed(1)}" style="stroke:var(--line,#ddd);stroke-width:1" />`;

  return { svgInner: `<defs>${defs}</defs>${basislijn}${staven}${asLabels}`, breedte, hoogte };
}

// Legenda-markup (tekst + patroonvlakje) bij een reeksgebaseerde grafiek, zodat een reeksnaam nooit
// alleen via kleur herkenbaar hoeft te zijn.
export function buildLegenda(reeksen) {
  return reeksen
    .map(
      (r, i) =>
        `<span class="fd-legenda-item"><svg width="14" height="14" aria-hidden="true"><defs>${patroonDef(i, KLEUREN[i % KLEUREN.length])}</defs><rect width="14" height="14" fill="url(#${patroonId(i)})" /></svg>${escapeXml(r.naam)}</span>`
    )
    .join('');
}

// Eén liggende, verdeelde staaf (bijv. aandeel automatisch verwerkt tegenover ter controle).
// 'segmenten' = [{ aandeel (0-1), labelBoven (al geformatteerde tekst) }], moet optellen tot <= 1.
export function buildHorizontalShareBar({ segmenten, breedte = 340, padding = 14 }) {
  const barY = 24;
  const barH = 18;
  const hoogte = barY + barH + 10;
  const breedteBar = breedte - padding * 2;

  let x = padding;
  let staven = '';
  let labels = '';
  segmenten.forEach((seg, i) => {
    const w = breedteBar * seg.aandeel;
    staven += `<rect x="${x.toFixed(1)}" y="${barY}" width="${Math.max(0, w).toFixed(1)}" height="${barH}" fill="url(#${patroonId(i)})" />`;
    const midden = x + w / 2;
    labels += `<text x="${midden.toFixed(1)}" y="${(barY - 10).toFixed(1)}" text-anchor="middle" style="font-size:10.5px;font-weight:800;fill:var(--burgundy,#7a2638)">${escapeXml(seg.labelBoven)}</text>`;
    x += w;
  });
  const defs = segmenten.map((_, i) => patroonDef(i, KLEUREN[i % KLEUREN.length])).join('');
  const kader = `<rect x="${padding}" y="${barY}" width="${breedteBar.toFixed(1)}" height="${barH}" fill="none" style="stroke:var(--line,#ddd);stroke-width:1" />`;

  return { svgInner: `<defs>${defs}</defs>${staven}${kader}${labels}`, breedte, hoogte };
}

// Kleine, liggende staven voor een verdeling over een paar categorieën (bijv. uitzonderingen per
// type). 'items' = [{ label, aandeel (0-1 van de langste staaf), waardeLabel (al geformatteerde
// tekst, bijv. "4 (36%)") }].
export function buildHorizontalMiniBars({ items, breedte = 340, padding = 6, rowHoogte = 16, labelBreedte = 140 }) {
  const hoogte = padding * 2 + items.length * rowHoogte;
  const barX = padding + labelBreedte;
  const barBreedteMax = breedte - barX - padding - 54;

  let inner = '';
  items.forEach((item, i) => {
    const y = padding + i * rowHoogte;
    const midY = y + rowHoogte * 0.5;
    const w = barBreedteMax * item.aandeel;
    inner += `<text x="${padding.toFixed(1)}" y="${(midY + 3.2).toFixed(1)}" style="font-size:9.5px;fill:#51423f">${escapeXml(item.label)}</text>`;
    inner += `<rect x="${barX.toFixed(1)}" y="${(midY - 6).toFixed(1)}" width="${Math.max(0, w).toFixed(1)}" height="12" fill="url(#${patroonId(0)})" />`;
    inner += `<text x="${(barX + w + 7).toFixed(1)}" y="${(midY + 3.2).toFixed(1)}" style="font-size:9.5px;font-weight:700;fill:var(--burgundy,#7a2638)">${escapeXml(item.waardeLabel)}</text>`;
  });
  const defs = patroonDef(0, KLEUREN[0]);

  return { svgInner: `<defs>${defs}</defs>${inner}`, breedte, hoogte };
}

// Liggende staven die van een middellijn (0%) naar links (lager dan budget) of rechts (hoger dan
// budget) uitslaan. 'items' = [{ label, percentage, gemarkeerd, waardeLabel }], al gesorteerd door
// de aanroeper (op grootte, groot naar klein). Gemarkeerde items krijgen een eigen arcering ÉN een
// toegevoegd tekstlabel ('afwijkendLabel'), nooit alleen een andere kleur.
export function buildDivergingBars({ items, afwijkendLabel, breedte = 440, padding = 8, rowHoogte = 18, labelBreedte = 150 }) {
  const hoogte = padding * 2 + items.length * rowHoogte;
  const maxAbs = Math.max(0.12, ...items.map((it) => Math.abs(it.percentage))) * 1.15;
  const barAreaX0 = labelBreedte;
  const barAreaX1 = breedte - padding;
  const nulX = barAreaX0 + (barAreaX1 - barAreaX0) / 2;
  const schaal = scaleLinear([-maxAbs, maxAbs], [barAreaX0, barAreaX1]);

  let inner = `<line x1="${nulX.toFixed(1)}" y1="${(padding - 6).toFixed(1)}" x2="${nulX.toFixed(1)}" y2="${(hoogte - padding + 6).toFixed(1)}" style="stroke:var(--line,#ddd);stroke-width:1" />`;
  items.forEach((item, i) => {
    const y = padding + i * rowHoogte;
    const midY = y + rowHoogte * 0.5;
    const x = schaal(item.percentage);
    const van = Math.min(x, nulX);
    const staafBreedte = Math.abs(x - nulX);
    const vulling = item.gemarkeerd ? `url(#${PATROON_AFWIJKEND_ID})` : 'rgba(74,31,42,.32)';
    const rand = item.gemarkeerd ? ` style="stroke:var(--burgundy,#7a2638);stroke-width:1"` : '';
    inner += `<text x="${(labelBreedte - 10).toFixed(1)}" y="${(midY + 3.2).toFixed(1)}" text-anchor="end" style="font-size:9.5px;fill:#51423f">${escapeXml(item.label)}</text>`;
    inner += `<rect x="${van.toFixed(1)}" y="${(midY - 8).toFixed(1)}" width="${Math.max(0.6, staafBreedte).toFixed(1)}" height="16"${rand} fill="${vulling}" />`;

    const positief = item.percentage >= 0;
    const labelTekst = item.gemarkeerd && afwijkendLabel ? `${item.waardeLabel} (${afwijkendLabel})` : item.waardeLabel;
    // Ruimte buiten de staaf (naar de buitenkant van het paneel, weg van de nullijn) versus de
    // geschatte tekstbreedte: een lange staaf dicht bij de labelkolom of de paneelrand zou het
    // waardelabel anders over die kolom heen laten vallen (zie de herstelronde-screenshot waarin
    // "Transport en verzending" zo overlapte). Past het label niet buiten de staaf, dan komt het
    // -naar binnen gericht, in wit voor contrast tegen de gevulde staaf- net binnen de tip, maar
    // alleen als de staaf zelf breed genoeg is om die tekst te bevatten: anders zou wit-op-wit
    // (de tekst die over de staaf heen op de lichte kaartachtergrond valt) onleesbaar worden.
    // Past het nergens netjes, dan toch maar buiten (donkere tekst is nooit onzichtbaar, hoogstens
    // wat krap tegen de labelkolom aan).
    // font-weight:700 (vet) rendert merkbaar breder dan het 0.56-0.6 per teken dat voor gewone
    // tekst zou volstaan - vandaar de ruime 0.82-schatting en nog eens een marge erbovenop; beter
    // een paar pixels te veel speling dan tekst die (zoals eerder bij "ICT en software"/EN
    // "flagged" bleek) net over de rand van de staaf of de svg heen valt.
    const geschatteTekstBreedte = labelTekst.length * 9.5 * 0.82;
    const ruimteBuiten = positief ? barAreaX1 - x : x - barAreaX0;
    const pastBuiten = ruimteBuiten >= geschatteTekstBreedte + 10;
    const pastBinnen = staafBreedte >= geschatteTekstBreedte + 18;
    const gebruikBinnen = !pastBuiten && pastBinnen;
    const anchor = gebruikBinnen === positief ? 'start' : 'end';
    const labelKleur = gebruikBinnen ? 'var(--white,#fffdf8)' : 'var(--burgundy,#7a2638)';
    const labelX = gebruikBinnen ? x + (positief ? -6 : 6) : x + (positief ? 6 : -6);
    inner += `<text x="${labelX.toFixed(1)}" y="${(midY + 3.2).toFixed(1)}" text-anchor="${anchor}" style="font-size:9.5px;font-weight:700;fill:${labelKleur}">${escapeXml(labelTekst)}</text>`;
  });
  const defs = patroonAfwijkendDef();

  return { svgInner: `<defs>${defs}</defs>${inner}`, breedte, hoogte };
}

// Gegroepeerde staafdiagram, liggend, met de volledige (eventueel over meerdere regels
// afgebroken) categorienaam in een vaste labelkolom - voor categorieën met een te lange naam voor
// een x-as-label (bijv. de stappen van de maandafsluiting). 'reeksen' = [{ naam, waarden }].
export function buildHorizontalGroupedBars({ categorieen, reeksen, waardeLabel = (v) => String(v), breedte = 400, labelBreedte = 260, padding = 10, rowHoogte = 34, maxTekensPerRegel = 36 }) {
  const n = categorieen.length;
  const hoogte = padding * 2 + n * rowHoogte;
  const maxWaarde = Math.max(1, ...reeksen.flatMap((r) => r.waarden));
  const barAreaX0 = labelBreedte;
  const barAreaX1 = breedte - padding - 46;
  const schaal = scaleLinear([0, maxWaarde], [barAreaX0, barAreaX1]);
  const barH = 13;
  const gapTussenReeksen = 4;
  const blokHoogte = reeksen.length * barH + (reeksen.length - 1) * gapTussenReeksen;

  let inner = '';
  categorieen.forEach((cat, ci) => {
    const yTop = padding + ci * rowHoogte;
    const midY = yTop + rowHoogte / 2;
    const regels = wrapText(cat, maxTekensPerRegel);
    const regelHoogte = 11;
    const eersteRegelY = midY - ((regels.length - 1) * regelHoogte) / 2 + 3.2;
    inner += `<text x="${(labelBreedte - 10).toFixed(1)}" y="${eersteRegelY.toFixed(1)}" text-anchor="end" style="font-size:9.5px;fill:#51423f">${multilineTspans(regels, labelBreedte - 10, regelHoogte)}</text>`;

    reeksen.forEach((reeks, ri) => {
      const waarde = reeks.waarden[ci];
      const y = midY - blokHoogte / 2 + ri * (barH + gapTussenReeksen);
      const x = schaal(waarde);
      inner += `<rect x="${barAreaX0.toFixed(1)}" y="${y.toFixed(1)}" width="${Math.max(0, x - barAreaX0).toFixed(1)}" height="${barH}" fill="url(#${patroonId(ri)})" />`;
      inner += `<text x="${(x + 6).toFixed(1)}" y="${(y + barH / 2 + 3.2).toFixed(1)}" style="font-size:9px;font-weight:700;fill:var(--burgundy,#7a2638)">${escapeXml(waardeLabel(waarde))}</text>`;
    });
  });
  const defs = reeksen.map((_, i) => patroonDef(i, KLEUREN[i % KLEUREN.length])).join('');
  const basislijn = `<line x1="${barAreaX0.toFixed(1)}" y1="${(padding - 6).toFixed(1)}" x2="${barAreaX0.toFixed(1)}" y2="${(hoogte - padding + 6).toFixed(1)}" style="stroke:var(--line,#ddd);stroke-width:1" />`;

  return { svgInner: `<defs>${defs}</defs>${basislijn}${inner}`, breedte, hoogte };
}

// Kleine legenda-items (buiten het reeksgebaseerde buildLegenda om) voor de twee grafieken die
// een eigen, betekenisvolle arcering/kleur gebruiken die niet uit 'reeksen' komt: de afwijkende
// kostenpost (buildDivergingBars) en de week-onder-buffer-markering (buildBandLine).
export function buildAfwijkendLegenda(label) {
  return `<span class="fd-legenda-item"><svg width="14" height="14" aria-hidden="true"><defs>${patroonAfwijkendDef()}</defs><rect width="14" height="14" fill="url(#${PATROON_AFWIJKEND_ID})" /></svg>${escapeXml(label)}</span>`;
}

export function buildOnderBufferLegenda(label) {
  return `<span class="fd-legenda-item"><svg width="14" height="14" aria-hidden="true"><rect width="14" height="14" fill="${KLEUR_ONDER_BUFFER}" /></svg>${escapeXml(label)}</span>`;
}

// Lijn met bandbreedte en een horizontale bufferlijn (cashflowpaneel), met verticale hulplijnen
// (met bedrag), het laagste punt gemarkeerd met bedrag + week, en elke week onder de buffer
// gemarkeerd met een ander vormicoon (vierkant i.p.v. rond) plus een eigen tekstlabel (de weeknaam)
// - nooit alleen een andere kleur. 'punten' = [{ label, saldo, ondergrens, bovengrens }].
export function buildBandLine({ punten, buffer, bufferLabel, waardeLabel = (v) => String(v), breedte = 960, hoogte = 240, padding = 56 }) {
  const alleY = [...punten.flatMap((p) => [p.saldo, p.ondergrens, p.bovengrens]), buffer];
  const ruweMin = Math.min(...alleY);
  const ruweMax = Math.max(...alleY);
  const marge = (ruweMax - ruweMin) * 0.14 || Math.max(1, ruweMax * 0.1);
  const minY = ruweMin - marge;
  const maxY = ruweMax + marge;

  const schaalX = scaleLinear([0, Math.max(1, punten.length - 1)], [padding, breedte - padding]);
  const schaalY = scaleLinear([minY, maxY], [hoogte - padding, padding]);

  // Richtgetal van 4 hulplijnen over het bereik bepaalt de stapgrootte, niet het exacte aantal:
  // de nette stap (bijv. 50.000) deelt [minY, maxY] zelden in precies 5 punten, en dat is de
  // bedoeling - de hulplijnen staan zo altijd op ronde bedragen, nooit op een afgeleide waarde.
  const AANTAL_HULPLIJNEN = 4;
  const stap = netteHulplijnStap((maxY - minY) / AANTAL_HULPLIJNEN);
  const eersteIndex = Math.ceil(minY / stap);
  const laatsteIndex = Math.floor(maxY / stap);
  let hulplijnen = '';
  for (let idx = eersteIndex; idx <= laatsteIndex; idx++) {
    const waarde = idx * stap;
    const y = schaalY(waarde);
    hulplijnen += `<line x1="${padding}" y1="${y.toFixed(1)}" x2="${breedte - padding}" y2="${y.toFixed(1)}" style="stroke:var(--line,#ddd);stroke-width:1" />`;
    hulplijnen += `<text x="${(padding - 8).toFixed(1)}" y="${(y + 3.2).toFixed(1)}" text-anchor="end" style="font-size:9px;fill:#51423f">${escapeXml(waardeLabel(waarde))}</text>`;
  }

  const bandPunten = [
    ...punten.map((p, i) => `${schaalX(i).toFixed(1)},${schaalY(p.bovengrens).toFixed(1)}`),
    ...[...punten].reverse().map((p, j) => `${schaalX(punten.length - 1 - j).toFixed(1)},${schaalY(p.ondergrens).toFixed(1)}`),
  ].join(' ');

  const lijn = punten.map((p, i) => `${i === 0 ? 'M' : 'L'}${schaalX(i).toFixed(1)},${schaalY(p.saldo).toFixed(1)}`).join(' ');
  const bufferY = schaalY(buffer);

  const laagsteIndex = punten.reduce((besteI, p, i) => (p.saldo < punten[besteI].saldo ? i : besteI), 0);

  let markeringen = '';
  let asLabels = '';
  punten.forEach((p, i) => {
    const cx = schaalX(i);
    const cy = schaalY(p.saldo);
    const bovenLabel = i % 2 === 0;

    if (i === laagsteIndex) {
      const labelY = bovenLabel ? cy - 13 : cy + 19;
      markeringen += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="5" style="fill:${KLEUR_LAAGSTE_PUNT};stroke:var(--white,#fffdf8);stroke-width:1.5" />`;
      markeringen += `<text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" style="font-size:9.5px;font-weight:800;fill:${KLEUR_LAAGSTE_PUNT}">${escapeXml(waardeLabel(p.saldo))} · ${escapeXml(p.label)}</text>`;
    } else if (p.saldo < buffer) {
      const labelY = bovenLabel ? cy - 11 : cy + 17;
      markeringen += `<rect x="${(cx - 3.6).toFixed(1)}" y="${(cy - 3.6).toFixed(1)}" width="7.2" height="7.2" style="fill:${KLEUR_ONDER_BUFFER};stroke:var(--white,#fffdf8);stroke-width:1" />`;
      markeringen += `<text x="${cx.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="middle" style="font-size:8.5px;font-weight:700;fill:${KLEUR_ONDER_BUFFER}">${escapeXml(p.label)}</text>`;
    } else {
      markeringen += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="3.2" fill="var(--burgundy,#7a2638)" />`;
    }

    if (i % 2 === 0) asLabels += `<text x="${cx.toFixed(1)}" y="${(hoogte - padding + 16).toFixed(1)}" text-anchor="middle" style="font-size:9px;fill:#51423f">${escapeXml(p.label)}</text>`;
  });

  const svgInner = `
    ${hulplijnen}
    <polygon points="${bandPunten}" fill="rgba(122,38,56,.12)" />
    <line x1="${padding}" y1="${bufferY.toFixed(1)}" x2="${breedte - padding}" y2="${bufferY.toFixed(1)}" stroke-dasharray="5 4" style="stroke:#2f6f6a;stroke-width:1.5" />
    <text x="${breedte - padding}" y="${(bufferY - 6).toFixed(1)}" text-anchor="end" style="font-size:9.5px;font-weight:700;fill:#2f6f6a">${escapeXml(bufferLabel)}: ${escapeXml(waardeLabel(buffer))}</text>
    <path d="${lijn}" style="fill:none;stroke:var(--burgundy,#7a2638);stroke-width:2.5" />
    ${markeringen}
    ${asLabels}
  `;

  return {
    svgInner,
    breedte,
    hoogte,
    laagstePunt: { saldo: punten[laagsteIndex].saldo, label: punten[laagsteIndex].label },
  };
}

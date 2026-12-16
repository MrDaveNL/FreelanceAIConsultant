// Gedeelde, handgebouwde SVG-grafieken voor de AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md,
// Fase 2). Geen chart-library, geen externe verzoeken: zelfde aanpak als de inline grafiek in
// SavingsCalculator.astro, maar hier gedeeld tussen de vijf panelen van FinanceDashboard.astro
// (zie planning/decisions-finance-dashboard-demo.md, Fase 0, punt 1: "Grafiekcode" -> nieuw,
// gedeeld bestand i.p.v. opnieuw inline per paneel).
//
// Pure functies: nemen data en afmetingen, geven een stuk SVG-markup (string) terug. Geen
// DOM-toegang hier - de component plaatst de svg zelf en roept deze functies aan.
//
// Toegankelijkheid: kleur draagt nooit als enige de betekenis. Elke staaf krijgt een getallabel,
// en bij meerdere reeksen ook een eigen vulpatroon (naast de kleur), zodat de reeksen ook in
// grijstinten of met kleurenblindheid te onderscheiden zijn.

const KLEUREN = ['#7a2638', '#c77b4a', '#2f6f6a'];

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

export function escapeXml(tekst) {
  return String(tekst).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

export function scaleLinear([d0, d1], [r0, r1]) {
  if (d1 === d0) return () => (r0 + r1) / 2;
  return (v) => r0 + ((v - d0) / (d1 - d0)) * (r1 - r0);
}

// Gegroepeerde staafdiagram. 'categorieen' = labels op de x-as. 'reeksen' = [{ naam, waarden }],
// elke 'waarden' even lang als 'categorieen'. 'waardeLabel(v)' formatteert de tekst boven elke
// staaf (bijv. een euro- of percentageweergave, al afgerond door de aanroeper).
export function buildGroupedBars({ categorieen, reeksen, waardeLabel = (v) => String(v), breedte = 640, hoogte = 280, padding = 42, labelRotatie = false }) {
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
      staven += `<text x="${(x + staafBreedte * 0.43).toFixed(1)}" y="${(y - 5).toFixed(1)}" text-anchor="middle" style="font-size:9px;font-weight:700;fill:var(--burgundy,#7a2638)">${escapeXml(waardeLabel(waarde))}</text>`;
    });
    const labelX = groepX + (groepBreedte * 0.72) / 2;
    const labelY = hoogte - padding + (labelRotatie ? 10 : 16);
    const transform = labelRotatie ? ` transform="rotate(-32 ${labelX.toFixed(1)} ${labelY.toFixed(1)})"` : '';
    const anchor = labelRotatie ? 'end' : 'middle';
    asLabels += `<text x="${labelX.toFixed(1)}" y="${labelY.toFixed(1)}" text-anchor="${anchor}"${transform} style="font-size:9.5px;fill:#51423f">${escapeXml(cat)}</text>`;
  });

  const defs = reeksen.map((_, i) => patroonDef(i, KLEUREN[i % KLEUREN.length])).join('');
  const basislijn = `<line x1="${padding}" y1="${basisY.toFixed(1)}" x2="${breedte - padding}" y2="${basisY.toFixed(1)}" style="stroke:var(--line,#ddd);stroke-width:1" />`;

  return `<defs>${defs}</defs>${basislijn}${staven}${asLabels}`;
}

// Legenda-markup (tekst + patroonvlakje) bij 'buildGroupedBars', zodat een reeksnaam nooit alleen
// via kleur herkenbaar hoeft te zijn.
export function buildLegenda(reeksen) {
  return reeksen
    .map(
      (r, i) =>
        `<span class="fd-legenda-item"><svg width="14" height="14" aria-hidden="true"><defs>${patroonDef(i, KLEUREN[i % KLEUREN.length])}</defs><rect width="14" height="14" fill="url(#${patroonId(i)})" /></svg>${escapeXml(r.naam)}</span>`
    )
    .join('');
}

// Lijn met bandbreedte en een horizontale bufferlijn (cashflowpaneel). 'punten' =
// [{ label, saldo, ondergrens, bovengrens }]. 'buffer' = de minimale bufferwaarde.
export function buildBandLine({ punten, buffer, bufferLabel, waardeLabel = (v) => String(v), breedte = 640, hoogte = 280, padding = 46 }) {
  const alleY = [...punten.flatMap((p) => [p.saldo, p.ondergrens, p.bovengrens]), buffer];
  const minY = Math.min(...alleY);
  const maxY = Math.max(...alleY);
  const schaalX = scaleLinear([0, Math.max(1, punten.length - 1)], [padding, breedte - padding]);
  const schaalY = scaleLinear([minY, maxY], [hoogte - padding, padding]);

  const bandPunten = [
    ...punten.map((p, i) => `${schaalX(i).toFixed(1)},${schaalY(p.bovengrens).toFixed(1)}`),
    ...[...punten].reverse().map((p, j) => `${schaalX(punten.length - 1 - j).toFixed(1)},${schaalY(p.ondergrens).toFixed(1)}`),
  ].join(' ');

  const lijn = punten.map((p, i) => `${i === 0 ? 'M' : 'L'}${schaalX(i).toFixed(1)},${schaalY(p.saldo).toFixed(1)}`).join(' ');
  const bufferY = schaalY(buffer).toFixed(1);

  const stippen = punten
    .map((p, i) => `<circle cx="${schaalX(i).toFixed(1)}" cy="${schaalY(p.saldo).toFixed(1)}" r="3.2" fill="var(--burgundy,#7a2638)" />`)
    .join('');
  const asLabels = punten
    .map((p, i) =>
      i % 2 === 0
        ? `<text x="${schaalX(i).toFixed(1)}" y="${(hoogte - padding + 16).toFixed(1)}" text-anchor="middle" style="font-size:9px;fill:#51423f">${escapeXml(p.label)}</text>`
        : ''
    )
    .join('');

  return `
    <polygon points="${bandPunten}" fill="rgba(122,38,56,.12)" />
    <line x1="${padding}" y1="${bufferY}" x2="${breedte - padding}" y2="${bufferY}" stroke-dasharray="5 4" style="stroke:#2f6f6a;stroke-width:1.5" />
    <text x="${breedte - padding}" y="${(Number(bufferY) - 6).toFixed(1)}" text-anchor="end" style="font-size:9.5px;font-weight:700;fill:#2f6f6a">${escapeXml(bufferLabel)}: ${escapeXml(waardeLabel(buffer))}</text>
    <path d="${lijn}" style="fill:none;stroke:var(--burgundy,#7a2638);stroke-width:2.5" />
    ${stippen}
    ${asLabels}
  `;
}

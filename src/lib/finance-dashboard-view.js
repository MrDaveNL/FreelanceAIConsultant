// Bouwt de weergave (grafiek-SVG, tekstalternatief, lijst/tabel-markup, samenvattende zin) van elk
// paneel van de AI finance dashboard demo uit de dataset. Pure functies, geen DOM-/Astro-
// afhankelijkheid: hetzelfde bestand wordt aangeroepen vanuit FinanceDashboard.astro (op de
// server, voor de eerste weergave - ook zonder JavaScript te zien) EN vanuit het script-blok van
// dat component (in de browser, bij het wisselen van maand of scenario). Zo bestaat elke regel
// weergavelogica, inclusief de HTML van een lijst-als-tabel-rij, precies één keer
// (planning/decisions-finance-dashboard-demo.md, Fase 0, punt 1; herbevestigd in de herstelronde
// op lay-out: zie bouwLijstRijenHtml hieronder).
//
// Elk getal dat hieruit komt is al geformatteerd (src/lib/finance-dashboard-format.js) op basis
// van een waarde uit de dataset of de configuratie - nooit een los cijfer uit een contentbestand
// (zie scripts/finance-dashboard-content.test.mjs).
import {
  buildGroupedBars,
  buildLegenda,
  buildHorizontalShareBar,
  buildHorizontalMiniBars,
  buildDivergingBars,
  buildHorizontalGroupedBars,
  buildBandLine,
  buildAfwijkendLegenda,
  buildOnderBufferLegenda,
  escapeXml as escapeHtml,
} from './svg-chart.js';
import {
  formatEuro,
  formatGetal,
  formatPercent,
  formatPercentMetTeken,
  formatDagen,
  formatUur,
  formatDatum,
  formatVerschilEuro,
  formatVerschilPercentpunt,
  formatVerschilDagen,
  formatVerschilUur,
  formatOuderdomsklasseLabel,
  vulSjabloon,
} from './finance-dashboard-format.js';

function veld(obj, naam, locale) {
  return obj[`${naam}${locale === 'en' ? 'En' : 'Nl'}`];
}

// Bouwt de <tr>-markup van een lijst-als-tabel (facturen, debiteuren, afwijkingen): de eerste 5
// rijen direct zichtbaar, de rest met 'hidden' + 'data-fd-extra' (door de "Toon alle N"-knop in
// FinanceDashboard.astro zichtbaar gemaakt). Een rij met 'detail' krijgt een eigen, toetsenbord-
// bedienbare detailrij erna (ook met 'hidden', tot de rij wordt geactiveerd); een rij zonder
// 'detail' (bijv. een niet-gemarkeerde kostenpost) is platte, niet-interactieve tekst.
// 'items' = [{ cellen: [tekst,...], detail: { gesignaleerd, waarom, beslissing } | null }].
export function bouwLijstRijenHtml(items, prefix, labels) {
  return items
    .map((item, i) => {
      const extraAttr = i >= 5 ? ' hidden data-fd-extra' : '';
      const cellenHtml = item.cellen.map((c) => `<td>${escapeHtml(c)}</td>`).join('');
      if (!item.detail) {
        return `<tr${extraAttr}>${cellenHtml}</tr>`;
      }
      const detailId = `fd-detail-${prefix}-${i}`;
      const rijHoofd = `<tr data-fd-rij tabindex="0" role="button" aria-expanded="false" aria-controls="${detailId}"${extraAttr}>${cellenHtml}</tr>`;
      const detailInhoud =
        `<p><strong>${escapeHtml(labels.detailKopGesignaleerd)}:</strong> ${escapeHtml(item.detail.gesignaleerd)}</p>` +
        `<p><strong>${escapeHtml(labels.detailKopWaarom)}:</strong> ${escapeHtml(item.detail.waarom)}</p>` +
        `<p><strong>${escapeHtml(labels.detailKopBeslissing)}:</strong> ${escapeHtml(item.detail.beslissing)}</p>`;
      const rijDetail = `<tr id="${detailId}" class="fd-detail-rij" hidden><td colspan="${item.cellen.length}">${detailInhoud}</td></tr>`;
      return rijHoofd + rijDetail;
    })
    .join('');
}

// --- Kerncijfers -----------------------------------------------------------------------------

export function bouwKerncijfers(maand, content, locale) {
  const t = content.kerncijfers;
  const k = maand.kerncijfers;
  const item = (label, waarde, verschil, formatVerschil) => ({
    label,
    waarde,
    verschilTekst: verschil === null ? t.geenVorigeMaand : `${formatVerschil(verschil, locale)} ${t.tovVorigeMaand}`,
  });
  return [
    item(t.omzet, formatEuro(k.omzet, locale), k.omzetVerschil, formatVerschilEuro),
    item(t.debiteurenOpenstaand, formatEuro(k.debiteurenOpenstaand, locale), k.debiteurenOpenstaandVerschil, formatVerschilEuro),
    item(t.betaaltermijn, formatDagen(k.gemiddeldeBetaaltermijnDagen, locale), k.gemiddeldeBetaaltermijnDagenVerschil, formatVerschilDagen),
    item(t.automatisch, formatPercent(k.aandeelAutomatischVerwerkt, locale), k.aandeelAutomatischVerwerktVerschil, formatVerschilPercentpunt),
    item(t.uurMaandafsluiting, formatUur(k.uurMaandafsluiting, locale), k.uurMaandafsluitingVerschil, formatVerschilUur),
  ];
}

// --- Factuurverwerking -------------------------------------------------------------------------

const UITZONDERING_TYPE_VOLGORDE = ['bedrag-wijkt-af', 'mogelijk-dubbel', 'onbekende-leverancier', 'btw-klopt-niet'];

export function bouwFactuurPaneel(maand, content, locale) {
  const t = content.panelen.facturen;
  const f = maand.facturen;
  const maandLabel = veld(maand, 'label', locale);
  const aandeelAutomatisch = f.aantalAutomatisch / f.aantalTotaal;
  const aandeelControle = f.aantalTerControle / f.aantalTotaal;

  const { svgInner: shareSvg, breedte: shareBreedte, hoogte: shareHoogte } = buildHorizontalShareBar({
    segmenten: [
      { aandeel: aandeelAutomatisch, labelBoven: formatPercent(aandeelAutomatisch, locale) },
      { aandeel: aandeelControle, labelBoven: formatPercent(aandeelControle, locale) },
    ],
  });

  const perType = UITZONDERING_TYPE_VOLGORDE.map((typeId) => ({
    typeId,
    aantal: f.uitzonderingen.filter((u) => u.type === typeId).length,
  }));
  const maxAantal = Math.max(1, ...perType.map((p) => p.aantal));
  const { svgInner: breakdownSvg, breedte: breakdownBreedte, hoogte: breakdownHoogte } = buildHorizontalMiniBars({
    items: perType.map((p) => ({
      label: t.typeLabels[p.typeId],
      aandeel: p.aantal / maxAantal,
      waardeLabel: f.aantalTerControle > 0 ? `${formatGetal(p.aantal, locale)} (${formatPercent(p.aantal / f.aantalTerControle, locale)})` : formatGetal(p.aantal, locale),
    })),
  });

  const alt = vulSjabloon(t.grafiekAltSjabloon, {
    maand: maandLabel,
    automatisch: formatGetal(f.aantalAutomatisch, locale),
    percentageAutomatisch: formatPercent(aandeelAutomatisch, locale),
    controle: formatGetal(f.aantalTerControle, locale),
    percentageControle: formatPercent(aandeelControle, locale),
    totaal: formatGetal(f.aantalTotaal, locale),
  });

  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    maand: maandLabel,
    totaal: formatGetal(f.aantalTotaal, locale),
    automatisch: formatGetal(f.aantalAutomatisch, locale),
    percentage: formatPercent(aandeelAutomatisch, locale),
    controle: formatGetal(f.aantalTerControle, locale),
  });

  // Taalafhankelijk label ("Leverancier 26" / "Supplier 26"): de dataset bevat alleen het
  // nummer, de al vertaalde kolomkop (t.tabelKopLeverancier) levert het woord (Herstelronde,
  // punt a).
  const lijstItems = f.uitzonderingen.map((u) => {
    const leverancierLabel = `${t.tabelKopLeverancier} ${u.leverancierNummer}`;
    return {
      cellen: [leverancierLabel, formatEuro(u.bedrag, locale), t.typeLabels[u.type] ?? u.type],
      detail: {
        gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { leverancier: leverancierLabel, bedrag: formatEuro(u.bedrag, locale), type: t.typeLabels[u.type] ?? u.type }),
        waarom: veld(u, 'reden', locale),
        beslissing: veld(u, 'beslissing', locale),
      },
    };
  });
  const rijenHtml = bouwLijstRijenHtml(lijstItems, 'facturen', t);

  return {
    samenvatting,
    chart: { svgInner: shareSvg, breedte: shareBreedte, hoogte: shareHoogte, alt },
    breakdown: { svgInner: breakdownSvg, breedte: breakdownBreedte, hoogte: breakdownHoogte },
    lijst: { koppen: [t.tabelKopLeverancier, t.tabelKopBedrag, t.tabelKopType], rijenHtml, aantalTotaal: lijstItems.length },
    geenRijen: lijstItems.length === 0 ? t.geenUitzonderingen : null,
  };
}

// --- Debiteuren ----------------------------------------------------------------------------

export function bouwDebiteurenPaneel(maand, content, locale) {
  const t = content.panelen.debiteuren;
  const d = maand.debiteuren;
  const maandLabel = veld(maand, 'label', locale);
  const klasseLabels = d.ouderdomsklassen.map((k) => formatOuderdomsklasseLabel(k, content.dagenEenheid));

  const { svgInner, breedte, hoogte } = buildGroupedBars({
    categorieen: klasseLabels,
    reeksen: [{ naam: t.labelBedrag, waarden: d.ouderdomsklassen.map((k) => k.bedrag) }],
    waardeLabel: (v) => formatEuro(v, locale),
  });

  const alt = vulSjabloon(t.grafiekAltSjabloon, { maand: maandLabel, jongsteKlasse: klasseLabels[0], oudsteKlasse: klasseLabels.at(-1) });

  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    maand: maandLabel,
    totaal: formatEuro(d.totaalOpenstaand, locale),
    aantalOpenPosten: formatGetal(d.aantalOpenPosten, locale),
    percentageJongsteKlasse: formatPercent(d.ouderdomsklassen[0].bedrag / d.totaalOpenstaand, locale),
    jongsteKlasse: klasseLabels[0],
  });

  // Taalafhankelijk label ("Klant 051" / "Customer 051"), zelfde opzet als leverancierLabel
  // hierboven (Herstelronde, punt a).
  const lijstItems = d.prioriteitenlijst.map((item) => {
    const klantLabel = `${t.tabelKopKlant} ${item.klantNummer}`;
    return {
      cellen: [klantLabel, formatEuro(item.bedrag, locale), formatDagen(item.dagenOpen, locale), veld(item, 'voorgesteldeOpvolging', locale)],
      detail: {
        gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { klant: klantLabel, bedrag: formatEuro(item.bedrag, locale) }),
        waarom: vulSjabloon(t.itemWaaromSjabloon, {
          dagenOpen: formatDagen(item.dagenOpen, locale),
          klasse: formatOuderdomsklasseLabel(d.ouderdomsklassen.find((k) => k.id === item.klasse), content.dagenEenheid),
          vervaldatum: formatDatum(item.vervaldatum, locale),
        }),
        beslissing: vulSjabloon(t.itemBeslissingSjabloon, { beslissing: veld(item, 'beslissing', locale), voorgesteldeOpvolging: veld(item, 'voorgesteldeOpvolging', locale) }),
      },
    };
  });
  const rijenHtml = bouwLijstRijenHtml(lijstItems, 'debiteuren', t);

  return {
    samenvatting,
    chart: { svgInner, breedte, hoogte, alt },
    lijst: { koppen: [t.tabelKopKlant, t.tabelKopBedrag, t.tabelKopDagenOpen, t.tabelKopVoorgesteldeOpvolging], rijenHtml, aantalTotaal: lijstItems.length },
    geenRijen: lijstItems.length === 0 ? t.geenPrioriteiten : null,
  };
}

// --- Cashflow --------------------------------------------------------------------------------

export function bouwCashflowPaneel(dataset, content, locale, scenarioKey) {
  const t = content.panelen.cashflow;
  const cf = dataset.cashflow;
  const scenario = cf.scenarios[scenarioKey];
  const scenarioLabel = veld(scenario, 'label', locale);
  const buffer = cf.minimaleBuffer;

  const punten = scenario.weken.map((w, i) => ({
    label: `${t.tabelKopWeek} ${i + 1}`,
    saldo: w.saldo,
    ondergrens: w.ondergrens,
    bovengrens: w.bovengrens,
  }));

  const { svgInner, breedte, hoogte, laagstePunt } = buildBandLine({
    punten,
    buffer,
    bufferLabel: t.bufferLabel,
    waardeLabel: (v) => formatEuro(v, locale),
  });

  const aantalWekenOnderBuffer = scenario.weken.filter((w) => w.saldo < buffer).length;

  const alt = vulSjabloon(t.grafiekAltSjabloon, {
    aantalWeken: formatGetal(scenario.weken.length, locale),
    scenario: scenarioLabel,
    startSaldo: formatEuro(scenario.weken[0].saldo, locale),
    eersteWeek: formatGetal(1, locale),
    eindSaldo: formatEuro(scenario.weken.at(-1).saldo, locale),
    laatsteWeek: formatGetal(scenario.weken.length, locale),
    buffer: formatEuro(buffer, locale),
    laagsteSaldo: formatEuro(laagstePunt.saldo, locale),
    laagsteWeek: laagstePunt.label,
  });

  const samenvattingSjabloon = scenarioKey === 'vertraagd' ? t.samenvattingVertraagdSjabloon : t.samenvattingVerwachtSjabloon;
  const samenvatting = vulSjabloon(samenvattingSjabloon, {
    aantalWeken: formatGetal(scenario.weken.length, locale),
    aantalWekenOnderBuffer: formatGetal(aantalWekenOnderBuffer, locale),
    buffer: formatEuro(buffer, locale),
  });

  const tabel = {
    koppen: [t.tabelKopWeek, t.tabelKopOntvangsten, t.tabelKopUitgaven, t.tabelKopSaldo, t.tabelKopOndergrens, t.tabelKopBovengrens],
    rijen: scenario.weken.map((w, i) => [
      formatGetal(i + 1, locale),
      formatEuro(w.ontvangsten, locale),
      formatEuro(w.uitgaven, locale),
      formatEuro(w.saldo, locale),
      formatEuro(w.ondergrens, locale),
      formatEuro(w.bovengrens, locale),
    ]),
  };

  const signaal =
    aantalWekenOnderBuffer > 0
      ? {
          gesignaleerd: vulSjabloon(t.signaalGesignaleerdSjabloon, {
            scenario: scenarioLabel,
            aantalWekenOnderBuffer: formatGetal(aantalWekenOnderBuffer, locale),
            aantalWeken: formatGetal(scenario.weken.length, locale),
            buffer: formatEuro(buffer, locale),
          }),
          waarom: t.signaalWaarom,
          beslissing: t.signaalBeslissing,
        }
      : null;

  return {
    samenvatting,
    chart: { svgInner, breedte, hoogte, alt },
    legendaInner: aantalWekenOnderBuffer > 0 ? buildOnderBufferLegenda(t.onderBufferLegendaLabel) : null,
    tabel,
    signaal,
    geenSignaal: vulSjabloon(t.geenSignaalSjabloon, { scenario: scenarioLabel, aantalWeken: formatGetal(scenario.weken.length, locale), buffer: formatEuro(buffer, locale) }),
    aantalWekenOnderBuffer,
  };
}

// --- Afwijkingen in kosten -------------------------------------------------------------------

export function bouwAfwijkingenPaneel(maand, content, locale) {
  const t = content.panelen.afwijkingen;
  const maandLabel = veld(maand, 'label', locale);
  const gesorteerd = [...maand.kosten].sort((a, b) => Math.abs(b.afwijkingPercentage) - Math.abs(a.afwijkingPercentage));

  const { svgInner, breedte, hoogte } = buildDivergingBars({
    items: gesorteerd.map((k) => ({
      label: veld(k, 'label', locale),
      percentage: k.afwijkingPercentage,
      gemarkeerd: k.gemarkeerd,
      waardeLabel: formatPercentMetTeken(k.afwijkingPercentage, locale),
    })),
    afwijkendLabel: t.afwijkendLabel,
  });

  const alt = vulSjabloon(t.grafiekAltSjabloon, { maand: maandLabel });

  const aantalGemarkeerd = maand.kosten.filter((k) => k.gemarkeerd).length;
  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    maand: maandLabel,
    aantalGemarkeerd: formatGetal(aantalGemarkeerd, locale),
    aantalKostensoorten: formatGetal(maand.kosten.length, locale),
  });

  const lijstItems = gesorteerd.map((k) => ({
    cellen: [veld(k, 'label', locale), formatEuro(k.werkelijk, locale), formatEuro(k.budget, locale), formatPercentMetTeken(k.afwijkingPercentage, locale)],
    detail: k.gemarkeerd
      ? {
          gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { kostensoort: veld(k, 'label', locale), werkelijk: formatEuro(k.werkelijk, locale), budget: formatEuro(k.budget, locale) }),
          waarom: veld(k, 'mogelijkeVerklaring', locale),
          beslissing: veld(k, 'beslissing', locale),
        }
      : null,
  }));
  const rijenHtml = bouwLijstRijenHtml(lijstItems, 'afwijkingen', t);

  return {
    samenvatting,
    chart: { svgInner, breedte, hoogte, alt },
    legendaInner: aantalGemarkeerd > 0 ? buildAfwijkendLegenda(t.afwijkendLabel) : null,
    lijst: { koppen: [t.tabelKopKostensoort, t.tabelKopWerkelijk, t.tabelKopBudget, t.tabelKopVerschil], rijenHtml, aantalTotaal: lijstItems.length },
    geenRijen: null,
  };
}

// --- Maandafsluiting ---------------------------------------------------------------------------

export function bouwMaandafsluitingPaneel(dataset, content, locale) {
  const t = content.panelen.maandafsluiting;
  const stappen = dataset.maandafsluiting.stappen;
  const stapLabels = stappen.map((s) => veld(s, 'label', locale));

  const reeksen = [
    { naam: t.labelZonderAi, waarden: stappen.map((s) => s.zonderAiUur) },
    { naam: t.labelMetAi, waarden: stappen.map((s) => s.metAiUur) },
  ];
  const { svgInner, breedte, hoogte } = buildHorizontalGroupedBars({ categorieen: stapLabels, reeksen, waardeLabel: (v) => formatUur(v, locale) });
  const legendaInner = buildLegenda(reeksen);

  const alt = t.grafiekAltSjabloon;

  const totaalZonderAi = dataset.maandafsluiting.totaalUurZonderAi;
  const totaalMetAi = dataset.maandafsluiting.totaalUurMetAi;
  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    totaalZonderAi: formatUur(totaalZonderAi, locale),
    totaalMetAi: formatUur(totaalMetAi, locale),
    aantalStappen: formatGetal(stappen.length, locale),
  });

  const tabel = {
    koppen: [t.tabelKopStap, t.tabelKopZonderAi, t.tabelKopMetAi, t.tabelKopMens],
    rijen: stappen.map((s) => [veld(s, 'label', locale), formatUur(s.zonderAiUur, locale), formatUur(s.metAiUur, locale), veld(s, 'mens', locale)]),
  };

  return {
    samenvatting,
    chart: { svgInner, breedte, hoogte, alt },
    legendaInner,
    tabel,
    totalen: {
      zonderAi: formatUur(totaalZonderAi, locale),
      metAi: formatUur(totaalMetAi, locale),
      verschil: formatUur(totaalZonderAi - totaalMetAi, locale),
    },
  };
}

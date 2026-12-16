// Bouwt de weergave (grafiek-SVG, tekstalternatief, tabel, detailregels, samenvattende zin) van
// elk paneel van de AI finance dashboard demo uit de dataset. Pure functies, geen DOM-/Astro-
// afhankelijkheid: hetzelfde bestand wordt aangeroepen vanuit FinanceDashboard.astro (op de
// server, voor de eerste weergave - ook zonder JavaScript te zien) EN vanuit het script-blok van
// dat component (in de browser, bij het wisselen van maand of scenario). Zo bestaat elke regel
// weergavelogica precies één keer (planning/decisions-finance-dashboard-demo.md, Fase 0, punt 1).
//
// Elk getal dat hieruit komt is al geformatteerd (src/lib/finance-dashboard-format.js) op basis
// van een waarde uit de dataset of de configuratie - nooit een los cijfer uit een contentbestand
// (zie scripts/finance-dashboard-content.test.mjs).
import { buildGroupedBars, buildLegenda, buildBandLine } from './svg-chart.js';
import {
  formatEuro,
  formatGetal,
  formatPercent,
  formatDagen,
  formatUur,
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

export function bouwFactuurPaneel(maand, content, locale) {
  const t = content.panelen.facturen;
  const f = maand.facturen;
  const maandLabel = veld(maand, 'label', locale);

  const svgInner = buildGroupedBars({
    categorieen: [t.labelAutomatisch, t.labelControle],
    reeksen: [{ naam: t.labelAutomatisch, waarden: [f.aantalAutomatisch, f.aantalTerControle] }],
    waardeLabel: (v) => formatGetal(v, locale),
  });

  const alt = vulSjabloon(t.grafiekAltSjabloon, {
    maand: maandLabel,
    automatisch: formatGetal(f.aantalAutomatisch, locale),
    controle: formatGetal(f.aantalTerControle, locale),
    totaal: formatGetal(f.aantalTotaal, locale),
  });

  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    maand: maandLabel,
    totaal: formatGetal(f.aantalTotaal, locale),
    automatisch: formatGetal(f.aantalAutomatisch, locale),
    percentage: formatPercent(maand.kerncijfers.aandeelAutomatischVerwerkt, locale),
    controle: formatGetal(f.aantalTerControle, locale),
  });

  const tabel = {
    koppen: [t.tabelKopType, t.tabelKopAantal],
    rijen: [
      [t.labelAutomatisch, formatGetal(f.aantalAutomatisch, locale)],
      [t.labelControle, formatGetal(f.aantalTerControle, locale)],
    ],
  };

  const details = f.uitzonderingen.map((u) => ({
    gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { leverancier: u.leverancier, bedrag: formatEuro(u.bedrag, locale), type: t.typeLabels[u.type] ?? u.type }),
    waarom: veld(u, 'reden', locale),
    beslissing: veld(u, 'beslissing', locale),
  }));

  return { svgInner, alt, samenvatting, tabel, details, geenDetails: t.geenUitzonderingen, legendaInner: null };
}

// --- Debiteuren ----------------------------------------------------------------------------

export function bouwDebiteurenPaneel(maand, content, locale) {
  const t = content.panelen.debiteuren;
  const d = maand.debiteuren;
  const maandLabel = veld(maand, 'label', locale);
  const klasseLabels = d.ouderdomsklassen.map((k) => formatOuderdomsklasseLabel(k, content.dagenEenheid));

  const svgInner = buildGroupedBars({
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

  const tabel = {
    koppen: [t.tabelKopKlasse, t.tabelKopBedrag, t.tabelKopAantal],
    rijen: d.ouderdomsklassen.map((k, i) => [klasseLabels[i], formatEuro(k.bedrag, locale), formatGetal(k.aantal, locale)]),
  };

  const details = d.prioriteitenlijst.map((item) => ({
    gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { klant: item.klant, bedrag: formatEuro(item.bedrag, locale) }),
    waarom: vulSjabloon(t.itemWaaromSjabloon, {
      dagenOpen: formatDagen(item.dagenOpen, locale),
      klasse: formatOuderdomsklasseLabel(d.ouderdomsklassen.find((k) => k.id === item.klasse), content.dagenEenheid),
      vervaldatum: item.vervaldatum,
    }),
    beslissing: vulSjabloon(t.itemBeslissingSjabloon, { beslissing: veld(item, 'beslissing', locale), voorgesteldeOpvolging: veld(item, 'voorgesteldeOpvolging', locale) }),
  }));

  return { svgInner, alt, samenvatting, tabel, details, geenDetails: t.geenPrioriteiten, legendaInner: null };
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

  const svgInner = buildBandLine({
    punten,
    buffer,
    bufferLabel: t.bufferLabel,
    waardeLabel: (v) => formatEuro(v, locale),
  });

  const alt = vulSjabloon(t.grafiekAltSjabloon, {
    aantalWeken: formatGetal(scenario.weken.length, locale),
    scenario: scenarioLabel,
    startSaldo: formatEuro(scenario.weken[0].saldo, locale),
    eersteWeek: formatGetal(1, locale),
    eindSaldo: formatEuro(scenario.weken.at(-1).saldo, locale),
    laatsteWeek: formatGetal(scenario.weken.length, locale),
    buffer: formatEuro(buffer, locale),
  });

  const aantalWekenOnderBuffer = scenario.weken.filter((w) => w.saldo < buffer).length;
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

  const details = [
    {
      gesignaleerd:
        aantalWekenOnderBuffer > 0
          ? vulSjabloon(t.signaalGesignaleerdSjabloon, {
              scenario: scenarioLabel,
              aantalWekenOnderBuffer: formatGetal(aantalWekenOnderBuffer, locale),
              aantalWeken: formatGetal(scenario.weken.length, locale),
              buffer: formatEuro(buffer, locale),
            })
          : vulSjabloon(t.geenSignaalSjabloon, { scenario: scenarioLabel, aantalWeken: formatGetal(scenario.weken.length, locale), buffer: formatEuro(buffer, locale) }),
      waarom: aantalWekenOnderBuffer > 0 ? t.signaalWaarom : '',
      beslissing: aantalWekenOnderBuffer > 0 ? t.signaalBeslissing : '',
    },
  ];

  return { svgInner, alt, samenvatting, tabel, details: aantalWekenOnderBuffer > 0 ? details : [], geenDetails: details[0].gesignaleerd, legendaInner: null, aantalWekenOnderBuffer };
}

// --- Afwijkingen in kosten -------------------------------------------------------------------

export function bouwAfwijkingenPaneel(maand, content, locale) {
  const t = content.panelen.afwijkingen;
  const maandLabel = veld(maand, 'label', locale);
  const kostenLabels = maand.kosten.map((k) => veld(k, 'label', locale));

  const reeksen = [
    { naam: t.labelWerkelijk, waarden: maand.kosten.map((k) => k.werkelijk) },
    { naam: t.labelBudget, waarden: maand.kosten.map((k) => k.budget) },
    { naam: t.labelVorigJaar, waarden: maand.kosten.map((k) => k.vorigJaar) },
  ];
  const svgInner = buildGroupedBars({ categorieen: kostenLabels, reeksen, waardeLabel: (v) => formatGetal(v, locale), labelRotatie: true, breedte: 760 });
  const legendaInner = buildLegenda(reeksen);

  const alt = vulSjabloon(t.grafiekAltSjabloon, { maand: maandLabel });

  const aantalGemarkeerd = maand.kosten.filter((k) => k.gemarkeerd).length;
  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    maand: maandLabel,
    aantalGemarkeerd: formatGetal(aantalGemarkeerd, locale),
    aantalKostensoorten: formatGetal(maand.kosten.length, locale),
  });

  const tabel = {
    koppen: [t.tabelKopKostensoort, t.tabelKopWerkelijk, t.tabelKopBudget, t.tabelKopVorigJaar],
    rijen: maand.kosten.map((k) => [veld(k, 'label', locale), formatEuro(k.werkelijk, locale), formatEuro(k.budget, locale), formatEuro(k.vorigJaar, locale)]),
  };

  const details = maand.kosten
    .filter((k) => k.gemarkeerd)
    .map((k) => ({
      gesignaleerd: vulSjabloon(t.itemGesignaleerdSjabloon, { kostensoort: veld(k, 'label', locale), werkelijk: formatEuro(k.werkelijk, locale), budget: formatEuro(k.budget, locale) }),
      waarom: veld(k, 'mogelijkeVerklaring', locale),
      beslissing: veld(k, 'beslissing', locale),
    }));

  return { svgInner, alt, samenvatting, tabel, details, geenDetails: t.geenAfwijkingen, legendaInner };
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
  const svgInner = buildGroupedBars({ categorieen: stapLabels, reeksen, waardeLabel: (v) => formatGetal(v, locale), labelRotatie: true, breedte: 760 });
  const legendaInner = buildLegenda(reeksen);

  const alt = t.grafiekAltSjabloon;

  const samenvatting = vulSjabloon(t.samenvattingSjabloon, {
    totaalZonderAi: formatUur(dataset.maandafsluiting.totaalUurZonderAi, locale),
    totaalMetAi: formatUur(dataset.maandafsluiting.totaalUurMetAi, locale),
    aantalStappen: formatGetal(stappen.length, locale),
  });

  const tabel = {
    koppen: [t.tabelKopStap, t.tabelKopZonderAi, t.tabelKopMetAi, t.tabelKopMens],
    rijen: stappen.map((s) => [veld(s, 'label', locale), formatUur(s.zonderAiUur, locale), formatUur(s.metAiUur, locale), veld(s, 'mens', locale)]),
  };

  return { svgInner, alt, samenvatting, tabel, details: [], geenDetails: null, legendaInner };
}

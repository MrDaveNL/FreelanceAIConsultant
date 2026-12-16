// Content for the EN version of the AI finance dashboard demo (/tools/ai-finance-dashboard).
// planning/briefing-02-ai-finance-dashboard-demo.md, Phase 2 (provisional copy, finalized only in
// Phase 3 - see planning/decisions-finance-dashboard-demo.md).
//
// Hard requirement (Dave's Phase 2 instruction): no bare digit in this copy. Every number the
// visitor sees comes from src/data/tools/finance-dashboard-demo.json, filled in through
// '{token}' templates (src/lib/finance-dashboard-format.js, vulSjabloon) in
// FinanceDashboard.astro. This rule is tested by scripts/finance-dashboard-content.test.mjs.
//
// All copy lives here, not in the component, so scripts/check-tool-content.mjs scans it.
export const content = {
  meta: {
    title: 'AI finance dashboard: interactive demo',
    description:
      'See a demo of an AI-supported finance dashboard: invoices, receivables, cash flow and the month-end close of a fictional company, with pre-computed signals.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'AI finance dashboard: interactive demo',
    intro:
      'This demo shows what an AI-supported finance dashboard looks like for a fictional demo company. You see invoices, receivables, cash flow, cost variances and the month-end close, each with a signal, the reason behind it, and the decision that stays with a human.',
  },
  melding: {
    titel: 'This is a demo',
    tekst:
      'Every figure on this page is fictional, from a made-up demo company. The signals are pre-computed, not generated live by AI. Nothing you do here is stored: this page does not read or send any input, and uses no external services.',
  },
  periode: {
    label: 'Month',
    groepAria: 'Choose a month',
  },
  kerncijfers: {
    omzet: 'Revenue',
    debiteurenOpenstaand: 'Outstanding receivables',
    betaaltermijn: 'Average payment term',
    automatisch: 'Automatically processed invoices',
    uurMaandafsluiting: 'Month-end close hours, with AI support',
    tovVorigeMaand: 'versus the previous month',
    geenVorigeMaand: 'first month in this demo, no comparison',
  },
  tabelAlsTabel: 'Show the same figures as a table',
  dagenEenheid: 'days',
  panelen: {
    facturen: {
      titel: 'Invoice processing',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI reads every incoming invoice, compares the amount with the order, and flags a possible duplicate or an unknown supplier. If everything matches, the invoice is processed automatically. If something is off, the invoice goes to a human, with the reason attached right away.',
      grafiekTitel: 'Automatically processed versus flagged for review',
      grafiekAltSjabloon:
        'Bar chart for {maand}: {automatisch} invoices processed automatically versus {controle} invoices flagged for review, out of {totaal} invoices in total.',
      labelAutomatisch: 'Processed automatically',
      labelControle: 'Flagged for review',
      samenvattingSjabloon:
        '{totaal} invoices came in during {maand}. AI processed {automatisch} of them automatically ({percentage}); the remaining {controle} went to a human, with a reason.',
      tabelKopType: 'Type',
      tabelKopAantal: 'Count',
      detailKopGesignaleerd: 'What was flagged',
      detailKopWaarom: 'Why',
      detailKopBeslissing: 'What the human decides',
      geenUitzonderingen: 'No invoice was flagged for review this month, in this demo.',
      typeLabels: {
        'bedrag-wijkt-af': 'Amount differs',
        'mogelijk-dubbel': 'Possible duplicate',
        'onbekende-leverancier': 'Unknown supplier',
        'btw-klopt-niet': 'VAT does not match',
      },
      itemGesignaleerdSjabloon: '{leverancier}: invoice for {bedrag} ({type}).',
    },
    debiteuren: {
      titel: 'Receivables',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI tracks the age of every outstanding item and builds a priority list of the items that have been open longest. For each item on that list, AI suggests a next step, from a reminder to a phone call. Whether, and how, contact is actually made is decided by a human.',
      grafiekTitel: 'Outstanding amount by age class',
      grafiekAltSjabloon: 'Bar chart for {maand}: the outstanding amount by age class, from {jongsteKlasse} to {oudsteKlasse}.',
      labelBedrag: 'Outstanding amount',
      samenvattingSjabloon:
        'In {maand}, a total of {totaal} is outstanding in receivables, spread over {aantalOpenPosten} items. The largest share, {percentageJongsteKlasse}, has only been open {jongsteKlasse}.',
      tabelKopKlasse: 'Age class',
      tabelKopBedrag: 'Amount',
      tabelKopAantal: 'Number of items',
      detailKopGesignaleerd: 'What was flagged',
      detailKopWaarom: 'Why',
      detailKopBeslissing: 'What the human decides',
      geenPrioriteiten: 'No item has been open long enough this month to reach the priority list, in this demo.',
      itemGesignaleerdSjabloon: '{klant}: {bedrag} outstanding.',
      itemWaaromSjabloon: 'Open for {dagenOpen}, in class {klasse}. Original due date: {vervaldatum}.',
      itemBeslissingSjabloon: '{beslissing} AI-suggested next step: {voorgesteldeOpvolging}',
    },
    cashflow: {
      titel: 'Cash flow',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI turns expected receipts and expenses into a balance forecast for the coming weeks, with a band for the uncertainty in that forecast. If customers pay slower on average, AI immediately shows the effect on the balance. Whether, and how, to act on that is decided by a human.',
      scenarioGroepAria: 'Choose a scenario',
      grafiekTitel: 'Balance forecast for the coming weeks',
      grafiekAltSjabloon:
        'Line chart of the balance over {aantalWeken} weeks in the "{scenario}" scenario: from {startSaldo} in week {eersteWeek} to {eindSaldo} in week {laatsteWeek}, with a band around the line and a fixed buffer line at {buffer}.',
      bufferLabel: 'Minimum buffer',
      samenvattingVerwachtSjabloon:
        'If customers pay on time, the balance stays above the buffer of {buffer} in all {aantalWeken} forecast weeks.',
      samenvattingVertraagdSjabloon:
        'If customers pay one week later on average, the balance drops below the buffer of {buffer} in {aantalWekenOnderBuffer} of the {aantalWeken} weeks.',
      tabelKopWeek: 'Week',
      tabelKopOntvangsten: 'Receipts',
      tabelKopUitgaven: 'Expenses',
      tabelKopSaldo: 'Balance',
      tabelKopOndergrens: 'Lower bound',
      tabelKopBovengrens: 'Upper bound',
      detailKopGesignaleerd: 'What was flagged',
      detailKopWaarom: 'Why',
      detailKopBeslissing: 'What the human decides',
      signaalGesignaleerdSjabloon: 'In the "{scenario}" scenario, the balance drops below the buffer of {buffer} in {aantalWekenOnderBuffer} of the {aantalWeken} weeks.',
      signaalWaarom: 'Customers pay later on average, while expenses (purchasing, payroll, VAT remittance) continue unchanged.',
      signaalBeslissing: 'Decides whether, and how, to act on this: for example collecting faster, shifting a payment, or discussing the buffer arrangement with the bank.',
      geenSignaalSjabloon: 'In the "{scenario}" scenario, the balance stays above the buffer of {buffer} in all {aantalWeken} weeks.',
      onafhankelijkVanPeriode: 'This forecast covers the coming weeks, independent of the month you choose above.',
    },
    afwijkingen: {
      titel: 'Cost variances',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI compares every cost category with the budget and with the same month last year, and flags a cost item as soon as it deviates more than a fixed threshold. When flagged, AI suggests a possible explanation. Whether that explanation holds, and what happens next, is assessed by a human.',
      grafiekTitel: 'Actual versus budget and last year',
      grafiekAltSjabloon: 'Grouped bar chart for {maand}: actual costs, budget and the same month last year, per cost category.',
      labelWerkelijk: 'Actual',
      labelBudget: 'Budget',
      labelVorigJaar: 'Last year',
      samenvattingSjabloon: 'In {maand}, {aantalGemarkeerd} of the {aantalKostensoorten} cost categories were flagged as deviating from budget.',
      tabelKopKostensoort: 'Cost category',
      tabelKopWerkelijk: 'Actual',
      tabelKopBudget: 'Budget',
      tabelKopVorigJaar: 'Last year',
      detailKopGesignaleerd: 'What was flagged',
      detailKopWaarom: 'Why',
      detailKopBeslissing: 'What the human decides',
      geenAfwijkingen: 'No cost category deviated enough from budget this month, in this demo.',
      itemGesignaleerdSjabloon: '{kostensoort}: actual {werkelijk} versus budget {budget}.',
    },
    maandafsluiting: {
      titel: 'Month-end close',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI speeds up the steps that are mostly about collecting and comparing: matching bank statements, coding purchase invoices, reconciling lists with the general ledger. For steps where a human assesses, approves or signs off, such as the VAT return and the internal control, little to nothing changes: that decision stays with the human.',
      grafiekTitel: 'Hours per step, without and with AI support',
      grafiekAltSjabloon: 'Grouped bar chart of the hours per month-end close step, without and with AI support.',
      labelZonderAi: 'Without AI support',
      labelMetAi: 'With AI support',
      samenvattingSjabloon:
        'In this demo, the month-end close takes {totaalZonderAi} without AI support and {totaalMetAi} with AI support, across {aantalStappen} steps.',
      tabelKopStap: 'Step',
      tabelKopZonderAi: 'Without AI',
      tabelKopMetAi: 'With AI',
      tabelKopMens: 'What the human keeps doing',
      onafhankelijkVanPeriode: 'These hours apply to the month-end close in general, independent of the month you choose above.',
    },
  },
  print: {
    knopLabel: 'Print view',
    titel: 'AI finance dashboard, demo',
  },
  noscript:
    'You see the latest month in this demo below, even without JavaScript. Choosing a different month or the delayed cash flow scenario needs JavaScript.',
};

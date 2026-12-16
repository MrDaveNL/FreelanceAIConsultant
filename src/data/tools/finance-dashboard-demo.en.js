// Content for the EN version of the AI finance dashboard demo (/tools/ai-finance-dashboard).
// planning/briefing-02-ai-finance-dashboard-demo.md, Phase 3 (finalized copy, see
// planning/decisions-finance-dashboard-demo.md for the decisions and the reasoning per choice).
// Revised in the layout/charts repair round: shorter "What does AI do here?" copy (max two lines
// per card), new table headers for the interactive lists (point 2) and new labels on the revised
// charts (points 3-5). The cards themselves (titles, "What does AI do here?") are deliberately
// left unchanged and compact in Phase 3: only the sections below the dashboard (uitleg, faq,
// meerLezen, cta) and the meta/keywords were added here.
//
// Keywords (finalized, supplied by Dave, 2026-12-16):
// - main term: AI finance dashboard
// - supporting: finance dashboard, AI in finance, finance automation, invoice processing
//   automation
//
// Meta title (38 characters): see meta.title below.
// Meta description (137 characters): see meta.description below.
//
// Hard requirement (briefing, Phase 2 and Phase 3): no bare digit in this copy. Every number the
// visitor sees comes from src/data/tools/finance-dashboard-demo.json, filled in through
// '{token}' templates (src/lib/finance-dashboard-format.js, vulSjabloon) in
// FinanceDashboard.astro. This rule is tested by scripts/finance-dashboard-content.test.mjs, also
// for the new sections below (uitleg, faq, meerLezen, cta).
//
// All copy lives here, not in the component, so scripts/check-tool-content.mjs scans it.
export const content = {
  meta: {
    title: 'AI finance dashboard: interactive demo',
    description:
      'Demo of an AI finance dashboard: invoices, receivables, cash flow and month-end close for a fictional company, with pre-computed signals.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'AI finance dashboard: interactive demo',
    intro:
      'This demo shows what an AI-supported finance dashboard looks like for a fictional demo company. You see invoices, receivables, cash flow, cost variances and the month-end close, each with a signal, the reason behind it, and the decision that stays with a human. It shows what AI in finance can do today, and what stays human work by design.',
  },
  melding: {
    titel: 'This is a demo',
    tekst:
      'Every figure on this page is fictional, from a made-up demo company. The signals are pre-computed, not generated live by AI. The demo asks for no input and stores nothing of yours. If you give consent for statistics, the site measures how the demo is used, for example which card, period or scenario you view, never the figures themselves.',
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
  lijst: {
    toonAlleSjabloon: 'Show all {n}',
  },
  panelen: {
    facturen: {
      titel: 'Invoice processing',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI reads every invoice, compares the amount with the order, and flags duplicates or unknown suppliers. If something is off, the invoice goes to a human.',
      grafiekTitel: 'Automatically processed versus flagged for review',
      grafiekAltSjabloon:
        'Horizontal bar for {maand}: {automatisch} invoices ({percentageAutomatisch}) processed automatically versus {controle} invoices ({percentageControle}) flagged for review, out of {totaal} invoices in total.',
      labelAutomatisch: 'Processed automatically',
      labelControle: 'Flagged for review',
      samenvattingSjabloon:
        '{totaal} invoices came in during {maand}. AI processed {automatisch} of them automatically ({percentage}); the remaining {controle} went to a human, with a reason.',
      verdelingTitel: 'Flagged invoices by type',
      tabelKopLeverancier: 'Supplier',
      tabelKopBedrag: 'Amount',
      tabelKopType: 'Type',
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
        'AI tracks the age of every outstanding item and builds a priority list with a suggested next step for each one. Whether, and how, contact is made is decided by a human.',
      grafiekTitel: 'Outstanding amount by age class',
      grafiekAltSjabloon: 'Bar chart for {maand}: the outstanding amount by age class, from {jongsteKlasse} to {oudsteKlasse}.',
      labelBedrag: 'Outstanding amount',
      samenvattingSjabloon:
        'In {maand}, a total of {totaal} is outstanding in receivables, spread over {aantalOpenPosten} items. The largest share, {percentageJongsteKlasse}, has only been open {jongsteKlasse}.',
      tabelKopKlant: 'Customer',
      tabelKopBedrag: 'Amount',
      tabelKopDagenOpen: 'Days open',
      tabelKopVoorgesteldeOpvolging: 'Suggested follow-up',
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
        'AI turns receipts and expenses into a balance forecast, with a band for the uncertainty in it. If customers pay slower, AI shows the effect right away; acting on it is a human decision.',
      scenarioGroepAria: 'Choose a scenario',
      grafiekTitel: 'Balance forecast for the coming weeks',
      grafiekAltSjabloon:
        'Line chart of the balance over {aantalWeken} weeks in the "{scenario}" scenario: from {startSaldo} in week {eersteWeek} to {eindSaldo} in week {laatsteWeek}, with gridlines, a band around the line, a fixed buffer line at {buffer}, and the lowest point of {laagsteSaldo} in {laagsteWeek}.',
      bufferLabel: 'Minimum buffer',
      onderBufferLegendaLabel: 'Below the buffer',
      samenvattingVerwachtSjabloon:
        'If customers pay as they do now, the balance stays above the buffer of {buffer} in all {aantalWeken} forecast weeks.',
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
        'AI compares every cost category with the budget and flags a variance above a fixed threshold, with a possible explanation. A human assesses whether it holds.',
      grafiekTitel: 'Variance versus budget',
      grafiekAltSjabloon: 'Horizontal bar chart for {maand}: the variance of every cost category versus budget, in percent, sorted from largest to smallest.',
      samenvattingSjabloon: 'In {maand}, {aantalGemarkeerd} of the {aantalKostensoorten} cost categories were flagged as deviating from budget.',
      afwijkendLabel: 'flagged',
      tabelKopKostensoort: 'Cost category',
      tabelKopWerkelijk: 'Actual',
      tabelKopBudget: 'Budget',
      tabelKopVerschil: 'Variance',
      detailKopGesignaleerd: 'What was flagged',
      detailKopWaarom: 'Why',
      detailKopBeslissing: 'What the human decides',
      itemGesignaleerdSjabloon: '{kostensoort}: actual {werkelijk} versus budget {budget}.',
    },
    maandafsluiting: {
      titel: 'Month-end close',
      watDoetAiTitel: 'What does AI do here?',
      watDoetAi:
        'AI speeds up steps that are mostly collecting and comparing. For steps where a human assesses or signs off, such as the VAT return, little changes.',
      grafiekTitel: 'Hours per step, without and with AI support',
      grafiekAltSjabloon: 'Horizontal bar chart of the hours per month-end close step, without and with AI support.',
      labelZonderAi: 'Without AI support',
      labelMetAi: 'With AI support',
      verschilLabel: 'Time saved',
      samenvattingSjabloon:
        'In this demo, the month-end close takes {totaalZonderAi} without AI support and {totaalMetAi} with AI support, across {aantalStappen} steps.',
      tabelKopStap: 'Step',
      tabelKopZonderAi: 'Without AI',
      tabelKopMetAi: 'With AI',
      tabelKopMens: 'What the human keeps doing',
      onafhankelijkVanPeriode: 'These hours apply to the month-end close in general, independent of the month you choose above.',
    },
  },
  uitleg: {
    titel: 'What this demo shows, and what it leaves out',
    paragrafen: [
      'This demo shows five parts of a finance dashboard with AI support: invoice processing, receivables, a cash flow forecast, cost variances and the month-end close. The signals are pre-computed for a fictional demo company, not generated live, and the hours in the month-end close are an assumption for this demo, not an average from practice.',
      'A real situation involves more than this demo shows. Automating invoice processing, or finance automation more broadly, depends on the quality of the underlying data, the integration with your existing accounting system, and clear agreements on who makes which decision. This demo is not financial, tax or accounting advice, carries no guarantees, and uses no market figures.',
      'An AI Strategy Sprint helps determine which signals add value for your organization, what data and connections that needs, and who takes which role in the resulting way of working.',
    ],
  },
  faq: {
    titel: 'Frequently asked questions about this demo',
    items: [
      [
        'Are the figures in this dashboard real?',
        'No. Every figure comes from a fictional demo company and is fixed in advance in the dataset behind this page, not from a real set of books.',
      ],
      [
        'Does live AI run here?',
        'No. The signals you see were pre-computed when this demo was built. The demo asks for no input and stores nothing of yours, and no AI model runs while you look at the page.',
      ],
      [
        'Which systems can this work with?',
        'AI-supported bookkeeping happens alongside your existing accounting software and invoicing system, not instead of it: AI reads and compares data that already lives in those systems. Whether that works with your systems depends on the exports and integrations they offer.',
      ],
      [
        'What stays human work?',
        'Every decision named in the cards above: whether an invoice is correct, whether and how a receivable is followed up, whether to act on the cash flow forecast, and whether a cost variance is justified. AI flags and explains; a human decides.',
      ],
      [
        'Where do the month-end close hours come from?',
        'The hours without and with AI support are an assumption for this demo, meant to show the effect of AI support per step. They are not averages from practice and not a benchmark for your organization.',
      ],
      [
        'How is the payment term calculated?',
        'The average payment term above is derived from the outstanding receivables balance and revenue, not from a payment term agreed with customers.',
      ],
      [
        'What does the delayed cash flow scenario mean?',
        'In that scenario, customers pay later on average. The money does arrive, just later, and sits in outstanding invoices in the meantime. That can temporarily push the balance below the minimum buffer.',
      ],
    ],
  },
  meerLezen: {
    titel: 'Read more and take it further',
    intro: 'Want to look beyond this demo?',
    items: [
      {
        id: 'roi-calculator',
        anchor: 'The AI ROI calculator',
        zin: 'shows what automation means for your own numbers, instead of this fictional example.',
      },
      {
        id: 'datafundament',
        anchor: 'The data foundation under AI',
        zin: 'covers the data quality this kind of dashboard needs in practice.',
      },
      {
        id: 'governance',
        anchor: 'AI governance without bureaucracy',
        zin: 'describes how to arrange roles and controls without the red tape.',
      },
      {
        id: 'business-case',
        anchor: 'The business case for AI',
        zin: 'shows how to honestly calculate the time saved by this kind of dashboard.',
      },
    ],
  },
  cta: {
    eyebrow: 'Next step',
    title: 'Want to know if this works for your organization too?',
    body: 'An AI Strategy Sprint turns this kind of signal into a strategy and roadmap for your own finance function, with the decision-makers at the table.',
    label: 'See the AI Strategy Sprint',
    note: 'No obligation',
    contactPrompt: 'Rather talk it through first?',
    contactLabel: 'Get in touch',
  },
  print: {
    knopLabel: 'Print view',
    titel: 'AI finance dashboard, demo',
  },
  noscript:
    'You see the latest month in this demo below, even without JavaScript. Choosing a different month, the delayed cash flow scenario, or a detail in a list needs JavaScript.',
};

// Content for the EN version of the AI ROI calculator (/tools/ai-roi-calculator).
// planning/Claude Code briefing 01 - AI-besparingsdashboard.md, Fase 3 (final text; full
// translation of ai-roi-calculator.nl.js, not a summary - see
// planning/decisions-besparingsdashboard.md for the decisions and reasoning behind each choice).
// All text lives here, not in the component or the page, so scripts/check-tool-content.mjs scans
// it and a later CMS migration needs no code change.
//
// Keywords (final, supplied by Dave, Dec 15 2026):
// - primary: AI ROI calculator
// - supporting: AI ROI, AI cost savings, automation ROI calculator
//
// Meta title (44 characters): "AI ROI calculator: calculate your AI savings"
// Meta description (142 characters): see meta.description below.
export const content = {
  meta: {
    title: 'AI ROI calculator: calculate your AI savings',
    description:
      'Calculate your AI ROI with this free calculator: hours and money saved from AI automation, shown in three scenarios based on your own numbers.',
  },
  hero: {
    eyebrow: 'Tool',
    title: 'AI ROI calculator: see what AI saves your business',
    intro:
      'This AI ROI calculator lets you enter your own processes and shows the saved hours, the savings in euros and the payback time right away. Everything runs in your browser: your input and your results are never stored or sent anywhere. That gives you a first AI ROI in a few minutes, based on your own numbers instead of a general average.',
  },
  processen: [
    { id: 'factuurverwerking', label: 'Invoice processing' },
    { id: 'offertes-opstellen', label: 'Preparing quotes' },
    { id: 'klantvragen-beantwoorden', label: 'Answering customer questions' },
    { id: 'rapportages-maken', label: 'Creating reports' },
    { id: 'gegevens-invoeren-overtypen', label: 'Data entry and re-keying' },
    { id: 'emails-sorteren-beantwoorden', label: 'Sorting and answering emails' },
    { id: 'planning-roosters-maken', label: 'Creating schedules and rosters' },
    { id: 'productteksten-schrijven', label: 'Writing product descriptions' },
    { id: 'notulen-gespreksverslagen', label: 'Writing minutes and meeting notes' },
    { id: 'eigen-proces', label: 'Custom process' },
  ],
  labels: {
    globaleInvoerTitel: 'For the whole business',
    procesTitelPrefix: 'Process',
    procesLabel: 'Process',
    eigenProcesPlaceholder: 'Name of your process',
    medewerkersLabel: 'Number of employees',
    urenPerWeekLabel: 'Time per employee (hours per week)',
    kostenPerUurLabel: 'Cost per hour (fully loaded)',
    deelAiLabel: 'Share AI can take over (%)',
    verwijderProcesLabel: 'Remove',
    procesToevoegenLabel: 'Add process',
    maxProcessenMelding: 'You can add up to 8 processes.',
    werkwekenLabel: 'Working weeks per year',
    eenmaligeKostenLabel: 'One-time costs (optional)',
    doorlopendeKostenLabel: 'Ongoing costs per month (optional)',
    optioneelPlaceholder: 'optional',
    voorbeeldBadge: 'Example',
    voorbeeldWissenLabel: 'Clear example',
    deelKnopLabel: 'Copy shareable link',
    deelGekopieerd: 'Link copied.',
    deelMislukt: "Couldn't copy automatically. Link: ",
  },
  veldLabels: {
    medewerkers: 'Number of employees',
    urenPerWeek: 'Time per employee',
    kostenPerUur: 'Cost per hour',
    deelAi: 'Share AI can take over',
    werkwekenPerJaar: 'Working weeks per year',
    eenmaligeKosten: 'One-time costs',
    doorlopendeKostenPerMaand: 'Ongoing costs per month',
    aantalProcessen: 'Number of processes',
  },
  fouten: {
    VERPLICHT: 'is required.',
    TE_LAAG: 'must be at least {min}.',
    TE_HOOG: 'must be at most {max}.',
    ONGELDIG_GETAL: 'must be a valid number.',
  },
  scenarios: {
    groepLabel: 'Scenario',
    voorzichtig: 'Conservative',
    realistisch: 'Realistic',
    ambitieus: 'Ambitious',
  },
  resultaten: {
    bespaardeUren: 'Saved hours per year',
    brutoBesparing: 'Gross savings per year',
    nettoJaar1: 'Net result year 1',
    terugverdientijd: 'Payback time',
    netto3Jaar: 'Net result over 3 years',
    geenKostenNotitie: 'Enter your costs to also see the payback time and net result.',
    maandenEenheid: 'months',
    verdientZichNietTerug: 'In this scenario, the investment does not pay for itself.',
    langerDanMax: 'Longer than 3 years.',
  },
  grafiek: {
    titel: 'Cumulative net result (36 months)',
    omslagpuntLabel: 'Break-even point',
    asX: 'Months',
    asY: 'Cumulative net result',
    verbergenNotitie: 'Enter your costs to see this chart.',
    tekstalternatiefSjabloon:
      'Line chart of the cumulative net result over 36 months: from {start} at month 0 to {eind} at month 36.',
  },
  berekend: {
    titel: 'How the AI ROI calculator works out your savings',
    inleiding:
      'For each process, the tool first works out the hours per year, the share AI could take over, and what that is worth in euros. That shows you how much you can save with AI, added up across every process and weighed against the costs you enter yourself.',
    stappen: [
      'Hours per year = number of employees x hours per week x working weeks per year.',
      'Saved hours = hours per year x the share AI can take over.',
      'Gross savings = saved hours x cost per hour.',
      'Net result year 1 = gross savings minus one-time costs minus ongoing costs per year.',
      'Payback time = one-time costs divided by the net amount per month (gross savings minus ongoing costs, divided by 12).',
    ],
    aannames: [
      'Working weeks per year defaults to 46, and can be changed.',
      'The conservative scenario uses half of the entered percentage, the ambitious scenario uses one and a half times that percentage, capped at 90 percent.',
      'Cost per hour and the share AI can take over are example values you adjust yourself, not an average or benchmark.',
      'Saved hours only turn into money once you actually use that time differently or need to hire less. The calculator converts the hours into euros; what you do with that time is up to you.',
      'The outcome is an indication based on your own input, not a guarantee.',
    ],
  },
  uitleg: {
    titel: 'How to use the AI ROI calculator',
    paragrafen: [
      'Choose a process from the list or enter your own name. For each process, add the number of employees, the time they spend on it per week on average, the cost per hour, and the share AI could take over.',
      'The tool adds up saved hours and euros across every process you add, and weighs that against any costs you enter. What it does not include: implementation costs you have not entered yourself, the cost of change and training, and risks around quality or compliance.',
      'An AI Readiness Assessment goes a step further: it looks at your whole organization, tests which processes are genuinely promising, and maps out what is needed to get there.',
    ],
  },
  faq: {
    titel: 'Frequently asked questions about the AI ROI calculator',
    items: [
      [
        'Is my input stored anywhere?',
        'No. All calculations happen in your browser. Your input and your results are not stored and not sent to a server. The tool itself uses no cookies or local storage for that. If you give consent for analytics, the site only measures that the tool was used, not your numbers.',
      ],
      [
        'Where do the example values come from?',
        'Those are example values to show how the tool works: {medewerkers} employees, {uren} hours per week, {kosten} euros per hour and {deel} percent AI can take over. Enter your own numbers for a calculation that fits your situation.',
      ],
      [
        'Is the outcome of the AI ROI calculator a promise of savings?',
        'No. The outcome is an indication based on the input you provide, not a guarantee or a market figure.',
      ],
      [
        'What does an AI Readiness Assessment add that this tool does not?',
        'This tool gives a first indication per process. An AI Readiness Assessment looks at your whole organization: which processes are genuinely promising, what they require, and in what order to tackle them.',
      ],
      [
        'Can I save or share my calculation?',
        'Yes. Click "Copy shareable link": that puts your processes and scenario into a link you can save or send on. The link contains the numbers you entered, so only share it with people who should see them.',
      ],
      [
        'How many processes can I calculate at once in the AI ROI calculator?',
        'You can add up to eight processes at once. For each process you enter the number of employees, the time per week, the cost per hour and the share AI can take over, and the outcome adds that up into one overall picture.',
      ],
      [
        'Is the AI ROI calculator a substitute for tailored advice?',
        'No. The calculator is a tool that gives a first indication based on your own input, not tailored advice. For a substantiated next step, look at the AI Readiness Assessment.',
      ],
    ],
  },
  meerLezen: {
    titel: 'More on AI and savings',
    intro: 'Want to look beyond this first indication?',
    items: [
      {
        id: 'business-case',
        anchor: 'The business case for AI',
        zin: 'shows how to expand this outcome into a substantiated proposal.',
      },
      {
        id: 'use-cases',
        anchor: 'Which AI use cases deliver results',
        zin: 'helps you choose the processes you enter above.',
      },
      {
        id: 'pilots',
        anchor: 'Why AI pilots stall',
        zin: 'lists the risks that are not part of this calculation.',
      },
    ],
  },
  cta: {
    eyebrow: 'Next step',
    title: 'Want to know what this means for your whole organization?',
    body: 'An AI Readiness Assessment looks beyond a single process: which applications are genuinely promising, what they require, and in what order.',
    label: 'View the AI Readiness Assessment',
    note: 'No obligations',
    contactPrompt: 'Prefer to talk it through first?',
    contactLabel: 'Get in touch',
  },
  print: {
    titel: 'Overview of your AI ROI calculation',
    datumLabel: 'Date',
    knopLabel: 'Print view',
  },
  noscript:
    'This calculator needs JavaScript to work. Turn on JavaScript to see your own calculation, or read on below to learn how the tool works.',
};

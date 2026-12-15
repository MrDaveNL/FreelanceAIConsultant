// Vaste aannames voor de AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md,
// planning/decisions-finance-dashboard-demo.md, Fase 1). Niets hier is een echt bedrijf, een
// marktbenchmark of een belofte: dit zijn voorbeeldwaarden voor een fictief demobedrijf, die Dave
// heeft goedgekeurd of zelf aangeleverd.
//
// Platte JavaScript, geen Astro- of DOM-afhankelijkheid: leesbaar door zowel
// scripts/generate-finance-dashboard-data.mjs (buiten Astro's build) als door een eventuele
// toolcomponent in Fase 2.

// Vaste peildatum: nooit de systeemdatum. De drie afgesloten maanden en de 13-weekse
// cashflowprognose zijn hierop gebaseerd, niet op de dag van de build. Peildatum = de laatste dag
// van de laatste afgesloten maand (november 2026): de drie afgesloten maanden zijn dus september,
// oktober en november 2026, en de prognose begint in de week na 30 november 2026.
export const PEILDATUM = '2026-11-30';

// Vast startgetal voor de seeded PRNG (mulberry32, zie scripts/generate-finance-dashboard-data.mjs).
// Dezelfde seed geeft bij elke run exact dezelfde dataset.
export const SEED = 424242;

export const BEDRIJF = {
  // Briefing-beslissing: geen naam. Overal "het demobedrijf" / "the demo company".
  naam: { nl: 'het demobedrijf', en: 'the demo company' },
  sector: { nl: 'groothandel', en: 'wholesale distribution' },
  omzetJaar: 4_000_000,
  fteAdministratie: 3,
};

// Seizoensfactor per kalendermaand (index 0 = januari .. 11 = december). Som = 12,00, zodat de
// jaaromzet exact klopt als je alle twaalf maanden zou optellen. Vaste, uitlegbare curve voor een
// groothandel: rustiger in de zomer, drukker richting het einde van het jaar.
export const SEIZOENSFACTOR = [1.0, 0.92, 0.98, 1.0, 1.02, 0.95, 0.85, 0.85, 1.0, 1.08, 1.15, 1.2];

export const AANTAL_AFGESLOTEN_MAANDEN = 3;
export const AANTAL_PROGNOSEWEKEN = 13;

export const FACTUREN = {
  gemiddeldPerMaand: 400,
  // Briefing: 5 tot 10 procent van de facturen is een uitzondering.
  uitzonderingPercentageMin: 0.05,
  uitzonderingPercentageMax: 0.1,
  // Verdeling van de uitzonderingen over de vier types uit de briefing (moet optellen tot 1).
  uitzonderingTypeAandeel: {
    bedragWijktAf: 0.45,
    mogelijkDubbel: 0.2,
    onbekendeLeverancier: 0.2,
    btwKloptNiet: 0.15,
  },
};

export const DEBITEUREN = {
  aantalOpenPostenGemiddeld: 120,
  betaaltermijnDagen: 30,
  // Vier ouderdomsklassen, zoals de briefing vraagt. 'tot' = null betekent "en hoger".
  ouderdomsklassen: [
    { id: '0-30', vanafDagen: 0, totDagen: 30 },
    { id: '31-60', vanafDagen: 31, totDagen: 60 },
    { id: '61-90', vanafDagen: 61, totDagen: 90 },
    { id: '91-plus', vanafDagen: 91, totDagen: null },
  ],
  // Grootte van de prioriteitenlijst die het debiteurenpaneel toont (de oudste/grootste posten),
  // niet alle ~120 open posten.
  prioriteitenlijstLengte: 10,
};

export const KOSTEN = {
  aantalKostensoortenMin: 8,
  aantalKostensoortenMax: 10,
  // Totaal maandbudget voor alle kostensoorten samen (overheadkosten, los van de inkoopwaarde van
  // de omzet). Overheadkosten lopen minder op en neer dan de omzet, dus dit bedrag is bewust niet
  // gekoppeld aan de seizoensfactor van de omzet.
  budgetTotaalMaand: 95_000,
  // Verwachte groei van de werkelijke kosten t.o.v. dezelfde maand vorig jaar.
  groeiTovVorigJaarPercentage: 0.04,
  // Een kostenpost wordt gemarkeerd als de afwijking t.o.v. budget groter is dan dit percentage.
  afwijkingDrempelPercentage: 0.1,
  kostensoorten: [
    { id: 'personeel', nl: 'Personeelskosten', en: 'Personnel costs', budgetAandeel: 0.38 },
    { id: 'inkoop-logistiek', nl: 'Inkoop en logistiek', en: 'Procurement and logistics', budgetAandeel: 0.22 },
    { id: 'huisvesting', nl: 'Huisvesting', en: 'Facilities', budgetAandeel: 0.09 },
    { id: 'marketing', nl: 'Marketing en verkoop', en: 'Marketing and sales', budgetAandeel: 0.08 },
    { id: 'ict', nl: 'ICT en software', en: 'IT and software', budgetAandeel: 0.07 },
    { id: 'transport', nl: 'Transport en verzending', en: 'Transport and shipping', budgetAandeel: 0.06 },
    { id: 'verzekeringen', nl: 'Verzekeringen', en: 'Insurance', budgetAandeel: 0.04 },
    { id: 'advies', nl: 'Advies en accountant', en: 'Advisory and accountancy', budgetAandeel: 0.03 },
    { id: 'kantoor', nl: 'Kantoorkosten', en: 'Office costs', budgetAandeel: 0.02 },
    { id: 'overig', nl: 'Overige kosten', en: 'Other costs', budgetAandeel: 0.01 },
  ],
};

export const CASHFLOW = {
  // Startsaldo bij het begin van de prognose (direct na de peildatum).
  startSaldo: 185_000,
  // Hoeveel weken 'klanten betalen gemiddeld later' het scenario 'vertraagd' verschuift.
  vertragingWeken: 2,
  // Bandbreedte van de prognose: groeit per week (verder vooruit = onzekerder).
  bandbreedteBasisPercentage: 0.04,
  bandbreedteGroeiPerWeek: 0.015,
};

// Maandafsluiting: zeven stappen. Stappen waarin een mens beoordeelt, goedkeurt of aftekent
// (kostenafgrenzing, btw-aangifte, interne controle) worden bewust niet of nauwelijks korter met
// AI-ondersteuning - zie planning/decisions-finance-dashboard-demo.md, Fase 1, voor de
// onderbouwing per stap. Totaal: 47 uur zonder AI-ondersteuning, 26 uur met AI-ondersteuning.
export const MAANDAFSLUITING_STAPPEN = [
  {
    id: 'bank',
    labelNl: 'Bankafschriften inlezen en koppelen aan posten',
    labelEn: 'Importing bank statements and matching transactions',
    zonderAiUur: 6,
    metAiUur: 2,
    mensNl: 'Beoordeelt de transacties die niet automatisch gekoppeld konden worden',
    mensEn: 'Reviews the transactions that could not be matched automatically',
  },
  {
    id: 'inkoopfacturen',
    labelNl: 'Inkoopfacturen van de maand controleren en coderen',
    labelEn: "Checking and coding the month's purchase invoices",
    zonderAiUur: 10,
    metAiUur: 3,
    mensNl: 'Keurt de gesignaleerde uitzonderingen goed of af',
    mensEn: 'Approves or rejects the flagged exceptions',
  },
  {
    id: 'debiteuren-crediteuren',
    labelNl: 'Debiteuren- en crediteurenlijst afstemmen met het grootboek',
    labelEn: 'Reconciling the receivables and payables lists with the general ledger',
    zonderAiUur: 8,
    metAiUur: 3,
    mensNl: 'Beoordeelt de afwijkingen die na afstemming overblijven',
    mensEn: 'Reviews the differences that remain after reconciliation',
  },
  {
    id: 'kostenafgrenzing',
    labelNl: 'Kostenafgrenzing en overlopende posten boeken',
    labelEn: 'Accruals and deferrals: allocating costs to the right period',
    zonderAiUur: 6,
    metAiUur: 5,
    mensNl: 'Beslist in welke periode een afgegrensde kostenpost hoort',
    mensEn: 'Decides which period an accrued cost belongs to',
  },
  {
    id: 'btw-aangifte',
    labelNl: 'BTW-aangifte voorbereiden en controleren',
    labelEn: 'Preparing and checking the VAT return',
    zonderAiUur: 5,
    metAiUur: 4,
    mensNl: 'Controleert en tekent de aangifte af voor indiening',
    mensEn: 'Checks and signs off the return before filing',
  },
  {
    id: 'managementrapportage',
    labelNl: 'Managementrapportage opstellen',
    labelEn: 'Drafting the management report',
    zonderAiUur: 8,
    metAiUur: 5,
    mensNl: 'Beoordeelt de interpretatie en de tekst voor verzending',
    mensEn: 'Reviews the interpretation and wording before it is sent out',
  },
  {
    id: 'interne-controle',
    labelNl: 'Interne controle en akkoord (vier-ogen-check)',
    labelEn: 'Internal control and sign-off (four-eyes check)',
    zonderAiUur: 4,
    metAiUur: 4,
    mensNl: 'Voert de controle zelf uit en tekent af',
    mensEn: 'Performs the check itself and signs off',
  },
];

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
  // Het aandeel automatisch verwerkte facturen is 1 - uitzonderingPercentage. Herstelpunt Fase 1:
  // dit aandeel moet tussen 90 en 94 procent schommelen, zonder stijgende of dalende lijn over de
  // drie maanden (scripts/generate-finance-dashboard-data.mjs breekt een toevallige trend doelbewust
  // open als die bij deze seed zou ontstaan).
  uitzonderingPercentageMin: 0.06,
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
  // Gemiddelde betaaltermijn = Days Sales Outstanding (DSO): afgeleid uit de verhouding tussen het
  // openstaande debiteurensaldo en de omzet van de maand (debiteurenOpenstaand = omzet *
  // (betaaltermijnDagen / 30), zie genereerDebiteuren in scripts/generate-finance-dashboard-data.mjs).
  // Dit is dus een gemeten uitkomst van het betaalgedrag van klanten, geen contractueel afgesproken
  // betalingstermijn. Varieert per maand tussen de onder- en bovengrens hieronder.
  betaaltermijnDagenMin: 38,
  betaaltermijnDagenMax: 45,
  // Verdeling van het openstaande bedrag over de ouderdomsklassen: het grootste deel staat nog
  // maar kort open (0-30 dagen), aflopend naar een klein restant in 91-plus. Moet optellen tot 1,
  // en elke klasse moet duidelijk kleiner zijn dan de vorige (zie genereerDebiteuren voor de marge
  // die dat ook na afronding en schommeling waarborgt).
  ouderdomGewicht: {
    '0-30': 0.6,
    '31-60': 0.23,
    '61-90': 0.11,
    '91-plus': 0.06,
  },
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
  // Herstelronde (dashboardlay-out): hoeveel van de 10 kostensoorten per maand gemarkeerd zijn.
  // Vast begrensd tussen deze twee waarden, met zowel hogere als lagere afwijkingen in de mix -
  // zie kiesGemarkeerdeIndices in scripts/generate-finance-dashboard-data.mjs.
  aantalGemarkeerdMin: 2,
  aantalGemarkeerdMax: 4,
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

// Een eigen, passende mogelijke verklaring per kostensoort en richting (hoger/lager dan budget),
// zodat gemarkeerde posten in dezelfde maand nooit dezelfde zin delen (Herstelronde, punt 6).
export const KOSTEN_VERKLARING = {
  personeel: {
    hoger: { nl: 'Mogelijk door overwerk of tijdelijke inhuur deze maand.', en: 'Possibly due to overtime or temporary staffing this month.' },
    lager: { nl: 'Mogelijk door een openstaande vacature die nog niet is ingevuld.', en: 'Possibly due to an open vacancy that has not yet been filled.' },
  },
  'inkoop-logistiek': {
    hoger: { nl: 'Mogelijk door een prijsstijging bij een leverancier.', en: 'Possibly due to a price increase from a supplier.' },
    lager: { nl: 'Mogelijk doordat een bestelling is verschoven naar een andere maand.', en: 'Possibly because an order shifted to another month.' },
  },
  huisvesting: {
    hoger: { nl: 'Mogelijk door onderhoud of een reparatie die niet gepland was.', en: 'Possibly due to unplanned maintenance or a repair.' },
    lager: { nl: 'Mogelijk doordat gepland onderhoud is uitgesteld.', en: 'Possibly because planned maintenance was postponed.' },
  },
  marketing: {
    hoger: { nl: 'Mogelijk door een eenmalige campagne buiten het vaste budget.', en: 'Possibly due to a one-off campaign outside the regular budget.' },
    lager: { nl: 'Mogelijk doordat een geplande campagne is verschoven.', en: 'Possibly because a planned campaign was postponed.' },
  },
  ict: {
    hoger: { nl: 'Mogelijk door een extra softwarelicentie of eenmalige implementatie.', en: 'Possibly due to an extra software license or a one-off implementation.' },
    lager: { nl: 'Mogelijk doordat een factuur pas volgende maand binnenkomt.', en: 'Possibly because an invoice will only arrive next month.' },
  },
  transport: {
    hoger: { nl: 'Mogelijk door hogere brandstofkosten of extra ritten.', en: 'Possibly due to higher fuel costs or extra trips.' },
    lager: { nl: 'Mogelijk door minder ritten dan gebruikelijk deze maand.', en: 'Possibly due to fewer trips than usual this month.' },
  },
  verzekeringen: {
    hoger: { nl: 'Mogelijk door een aanpassing van de polis.', en: 'Possibly due to a change in the policy.' },
    lager: { nl: 'Mogelijk door een terugbetaling of correctie op de premie.', en: 'Possibly due to a refund or correction on the premium.' },
  },
  advies: {
    hoger: { nl: 'Mogelijk door extra advieswerk buiten de vaste afspraak.', en: 'Possibly due to extra advisory work outside the standing agreement.' },
    lager: { nl: 'Mogelijk doordat een factuur nog niet is ontvangen.', en: 'Possibly because an invoice has not been received yet.' },
  },
  kantoor: {
    hoger: { nl: 'Mogelijk door een eenmalige aanschaf van kantoorbenodigdheden.', en: 'Possibly due to a one-off purchase of office supplies.' },
    lager: { nl: 'Mogelijk doordat een geplande aanschaf nog niet heeft plaatsgevonden.', en: 'Possibly because a planned purchase has not happened yet.' },
  },
  overig: {
    hoger: { nl: 'Mogelijk door een incidentele post die niet in een andere categorie past.', en: 'Possibly due to a one-off item that does not fit another category.' },
    lager: { nl: 'Mogelijk doordat een post dit keer in een andere categorie is geboekt.', en: 'Possibly because an item was booked under a different category this time.' },
  },
};

export const CASHFLOW = {
  // Startsaldo bij het begin van de prognose (direct na de peildatum).
  startSaldo: 185_000,
  // Hoeveel weken het scenario 'vertraagd' de ontvangsten van het scenario 'verwacht' verschuift:
  // de ontvangsten die in 'verwacht' in week t binnenkomen, komen in 'vertraagd' in week t +
  // vertragingWeken binnen. Week 0 (en elke week ervoor, tot vertragingWeken) heeft in het
  // vertraagde scenario dus geen verschoven ontvangsten uit het venster: dat geld zit nog niet in
  // de prognose. Dit is een echte verschuiving, geen los percentage: het garandeert dat het
  // vertraagde scenario in geen enkele week méér ontvangt, en dus nooit een hoger saldo heeft, dan
  // het verwachte scenario (zie genereerCashflow in scripts/generate-finance-dashboard-data.mjs).
  vertragingWeken: 1,
  // Weergavenaam van de twee cashflowscenario's, voor gebruik in de dashboardpagina (Fase 2) en de
  // toelichting (Fase 3). Vast hier vastgelegd zodat de naam overal consistent is.
  scenarioLabels: {
    verwacht: { nl: 'Klanten betalen zoals nu', en: 'Customers pay as they do now' },
    vertraagd: { nl: 'Klanten betalen gemiddeld een week later', en: 'Customers pay one week later on average' },
  },
  // Bandbreedte van de prognose: groeit per week (verder vooruit = onzekerder).
  bandbreedteBasisPercentage: 0.04,
  bandbreedteGroeiPerWeek: 0.015,
  // Minimale bufferwaarde die het paneel toont. In het verwachte scenario blijft het saldo hier
  // elke week boven. Het vertraagde scenario zakt in minstens een week onder deze buffer: dat is
  // het signaal van dit paneel.
  minimaleBuffer: 140_000,
  // Uitgaven bestaan uit drie onderdelen, zodat het saldo zichtbare dalen heeft in plaats van een
  // vlakke lijn: wekelijkse inkoopbetalingen aan leveranciers (een vast aandeel van de omzetbasis
  // van die week, passend bij een groothandel met een smalle marge), één loonbetaling per
  // kalendermaand in het venster, en één btw-afdracht ergens in het venster van 13 weken.
  wekelijkseInkoopAandeel: 0.77,
  loonbetalingPerMaand: 62_000,
  btwAfdrachtBedrag: 42_000,
  // In welke prognoseweek (0-geïndexeerd) de btw-afdracht valt. Vast, geen willekeur, zodat de
  // toelichting in Fase 3 kan uitleggen waarom het saldo in die week extra daalt.
  btwAfdrachtWeekIndex: 6,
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

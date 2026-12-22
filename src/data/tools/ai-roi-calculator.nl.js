// Content voor de NL-versie van de AI ROI calculator (/nl/tools/ai-roi-calculator).
// planning/Claude Code briefing 01 - AI-besparingsdashboard.md, Fase 3 (definitieve teksten,
// zie planning/decisions-besparingsdashboard.md voor de besluiten en de onderbouwing per keuze).
// Alle tekst staat hier, niet in het component of de pagina, zodat scripts/check-tool-content.mjs
// hem scant en een latere CMS-migratie geen codewijziging vraagt.
//
// Keywords (definitief, aangeleverd door Dave, 15 dec 2026):
// - hoofdterm: AI ROI calculator
// - ondersteunend: kosten besparen met AI, ROI berekenen, AI ROI
//
// Meta title (42 tekens): "AI ROI calculator: bereken wat AI oplevert"
// Meta description (122 tekens): zie meta.description hieronder.
export const content = {
  meta: {
    title: 'AI ROI calculator: bereken wat AI oplevert',
    description:
      "Bereken met de AI ROI calculator hoeveel kosten je kunt besparen met AI, in drie scenario's op basis van je eigen cijfers.",
  },
  hero: {
    eyebrow: 'Tool',
    title: 'AI ROI calculator: bereken wat AI je bedrijf oplevert',
    intro:
      "Deze AI ROI calculator laat je eigen processen invullen en toont direct de bespaarde uren, de besparing in euro's en de terugverdientijd. Alles wordt in je browser berekend: je invoer en je uitkomsten worden nergens opgeslagen of verstuurd. Zo bereken je in een paar minuten een eerste ROI op basis van je eigen cijfers, in plaats van een algemeen gemiddelde.",
  },
  processen: [
    { id: 'factuurverwerking', label: 'Factuurverwerking' },
    { id: 'offertes-opstellen', label: 'Offertes opstellen' },
    { id: 'klantvragen-beantwoorden', label: 'Klantvragen beantwoorden' },
    { id: 'rapportages-maken', label: 'Rapportages maken' },
    { id: 'gegevens-invoeren-overtypen', label: 'Gegevens invoeren en overtypen' },
    { id: 'emails-sorteren-beantwoorden', label: 'E-mails sorteren en beantwoorden' },
    { id: 'planning-roosters-maken', label: 'Planning en roosters maken' },
    { id: 'productteksten-schrijven', label: 'Productteksten schrijven' },
    { id: 'notulen-gespreksverslagen', label: 'Notulen en gespreksverslagen maken' },
    { id: 'eigen-proces', label: 'Eigen proces' },
  ],
  labels: {
    globaleInvoerTitel: 'Voor het hele bedrijf',
    procesTitelPrefix: 'Proces',
    procesLabel: 'Proces',
    eigenProcesPlaceholder: 'Naam van je proces',
    medewerkersLabel: 'Aantal medewerkers',
    urenPerWeekLabel: 'Tijd per medewerker (uur per week)',
    kostenPerUurLabel: 'Kosten per uur (incl. werkgeverslasten)',
    deelAiLabel: 'Deel dat AI kan overnemen (%)',
    verwijderProcesLabel: 'Verwijderen',
    procesToevoegenLabel: 'Proces toevoegen',
    maxProcessenMelding: 'Je kunt maximaal 8 processen toevoegen.',
    werkwekenLabel: 'Werkweken per jaar',
    eenmaligeKostenLabel: 'Eenmalige kosten (optioneel)',
    doorlopendeKostenLabel: 'Doorlopende kosten per maand (optioneel)',
    optioneelPlaceholder: 'optioneel',
    voorbeeldBadge: 'Voorbeeld',
    voorbeeldWissenLabel: 'Voorbeeld wissen',
    deelKnopLabel: 'Kopieer deelbare link',
    deelGekopieerd: 'Link gekopieerd.',
    deelMislukt: 'Kopiëren is niet gelukt. Link: ',
  },
  veldLabels: {
    medewerkers: 'Aantal medewerkers',
    urenPerWeek: 'Tijd per medewerker',
    kostenPerUur: 'Kosten per uur',
    deelAi: 'Deel dat AI kan overnemen',
    werkwekenPerJaar: 'Werkweken per jaar',
    eenmaligeKosten: 'Eenmalige kosten',
    doorlopendeKostenPerMaand: 'Doorlopende kosten per maand',
    aantalProcessen: 'Aantal processen',
  },
  fouten: {
    VERPLICHT: 'is verplicht.',
    TE_LAAG: 'moet minimaal {min} zijn.',
    TE_HOOG: 'mag maximaal {max} zijn.',
    ONGELDIG_GETAL: 'moet een geldig getal zijn.',
  },
  scenarios: {
    groepLabel: 'Scenario',
    voorzichtig: 'Voorzichtig',
    realistisch: 'Realistisch',
    ambitieus: 'Ambitieus',
  },
  resultaten: {
    bespaardeUren: 'Bespaarde uren per jaar',
    brutoBesparing: 'Bruto besparing per jaar',
    nettoJaar1: 'Netto resultaat jaar 1',
    terugverdientijd: 'Terugverdientijd',
    netto3Jaar: 'Netto resultaat over 3 jaar',
    geenKostenNotitie: 'Vul de kosten in om ook de terugverdientijd en het netto resultaat te zien.',
    maandenEenheid: 'maanden',
    verdientZichNietTerug: 'In dit scenario verdient de investering zich niet terug.',
    langerDanMax: 'Langer dan 3 jaar.',
  },
  grafiek: {
    titel: 'Cumulatief netto resultaat (36 maanden)',
    omslagpuntLabel: 'Omslagpunt',
    asX: 'Maanden',
    asY: 'Cumulatief netto resultaat',
    verbergenNotitie: 'Vul de kosten in om deze grafiek te zien.',
    tekstalternatiefSjabloon:
      'Lijngrafiek van het cumulatieve netto resultaat over 36 maanden: van {start} bij maand 0 naar {eind} bij maand 36.',
  },
  berekend: {
    titel: 'Zo berekent de AI ROI calculator je besparing',
    inleiding:
      "Voor elk proces berekent de tool eerst de uren per jaar, het deel daarvan dat AI kan overnemen en wat dat in euro's waard is. Zo zie je hoeveel kosten je met AI kunt besparen, opgeteld over alle processen en afgezet tegen de kosten die je zelf invult.",
    stappen: [
      'Uren per jaar = aantal medewerkers x uren per week x werkweken per jaar.',
      'Bespaarde uren = uren per jaar x het deel dat AI kan overnemen.',
      'Bruto besparing = bespaarde uren x kosten per uur.',
      'Netto jaar 1 = bruto besparing min eenmalige kosten min doorlopende kosten per jaar.',
      'Terugverdientijd = eenmalige kosten gedeeld door het netto bedrag per maand (bruto besparing min doorlopende kosten, gedeeld door 12).',
    ],
    aannames: [
      'Werkweken per jaar staat standaard op 46, aan te passen.',
      'Het voorzichtige scenario rekent met de helft van het ingevulde percentage, het ambitieuze scenario met anderhalf keer dat percentage, met een maximum van 90 procent.',
      'Kosten per uur en het deel dat AI kan overnemen zijn voorbeeldwaarden die je zelf aanpast, geen gemiddelde of benchmark.',
      "Bespaarde uren leveren pas geld op als je die tijd anders inzet of minder hoeft in te huren. De calculator rekent de uren om naar euro's, wat je ermee doet bepaal je zelf.",
      'De uitkomst is een indicatie op basis van jouw invoer, geen garantie.',
    ],
  },
  uitleg: {
    titel: 'Hoe je de AI ROI calculator gebruikt',
    paragrafen: [
      'Kies een proces uit de lijst of vul een eigen naam in. Voeg voor elk proces het aantal medewerkers toe, de tijd die zij er gemiddeld per week aan besteden, de kosten per uur en het deel dat AI zou kunnen overnemen.',
      "De tool telt bespaarde uren en euro's op over alle processen die je toevoegt, en zet dat af tegen eventuele kosten. Wat er niet in zit: implementatiekosten die je niet zelf invult, kosten van verandering en training, en risico's rond kwaliteit of compliance.",
      'Een AI Readiness Assessment gaat een stap verder: dat kijkt naar je hele organisatie, toetst welke processen echt kansrijk zijn en brengt in kaart wat nodig is om daar te komen.',
    ],
  },
  faq: {
    titel: 'Veelgestelde vragen over de AI ROI calculator',
    items: [
      [
        'Wordt mijn invoer ergens opgeslagen?',
        'Nee. Alle berekeningen gebeuren in je browser. Je invoer en je uitkomsten worden niet opgeslagen en niet naar een server gestuurd. De tool zelf gebruikt daarvoor geen cookies of lokale opslag. Geef je toestemming voor statistieken, dan meet de site alleen dat de tool wordt gebruikt, zonder je cijfers.',
      ],
      [
        'Waar komen de voorbeeldwaarden vandaan?',
        "Dat zijn voorbeeldwaarden om te laten zien hoe de tool werkt: {medewerkers} medewerkers, {uren} uur per week, {kosten} euro per uur en {deel} procent dat AI kan overnemen. Vul je eigen cijfers in voor een berekening die bij jouw situatie past.",
      ],
      [
        'Is de uitkomst van de AI ROI calculator een belofte voor besparing?',
        'Nee. De uitkomst is een indicatie op basis van de invoer die je zelf opgeeft, geen garantie en geen marktcijfer.',
      ],
      [
        'Wat doet een AI Readiness Assessment dat deze tool niet doet?',
        'Deze tool geeft een eerste indicatie per proces. Een AI Readiness Assessment kijkt naar je hele organisatie: welke processen echt kansrijk zijn, wat daarvoor nodig is en in welke volgorde je het aanpakt.',
      ],
      [
        'Kan ik de berekening bewaren of delen?',
        'Ja. Klik op "Kopieer deelbare link": dat zet je processen en scenario in een link die je kunt opslaan of doorsturen. De link bevat de cijfers die je hebt ingevuld, dus deel hem alleen met mensen die ze mogen zien.',
      ],
      [
        'Hoeveel processen kan ik tegelijk doorrekenen met de AI ROI calculator?',
        'Je kunt tot acht processen tegelijk toevoegen. Voor elk proces vul je apart het aantal medewerkers, de tijd per week, de kosten per uur en het deel dat AI kan overnemen in, en de uitkomst telt dat op tot één totaalbeeld.',
      ],
      [
        'Is de AI ROI calculator een vervanging voor advies op maat?',
        'Nee. De calculator is een tool die een eerste indicatie geeft op basis van je eigen invoer, geen advies op maat. Voor een onderbouwd vervolgtraject kijk je naar het AI Readiness Assessment.',
      ],
    ],
  },
  meerLezen: {
    titel: 'Meer lezen over AI en besparing',
    intro: 'Wil je verder kijken dan deze eerste indicatie?',
    items: [
      {
        id: 'business-case',
        anchor: 'De business case voor AI',
        zin: 'laat zien hoe je deze uitkomst uitbreidt tot een onderbouwd voorstel.',
      },
      {
        id: 'use-cases',
        anchor: 'Welke AI use cases leveren resultaat',
        zin: 'helpt bij het kiezen van de processen die je hierboven invult.',
      },
      {
        id: 'pilots',
        anchor: 'Waarom AI pilots blijven steken',
        zin: "zet de risico's op een rij die niet in deze berekening zitten.",
      },
    ],
  },
  cta: {
    eyebrow: 'Volgende stap',
    title: 'Wil je weten wat dit voor je hele organisatie betekent?',
    body: 'Een AI Readiness Assessment kijkt verder dan één proces: welke toepassingen echt kansrijk zijn, wat daarvoor nodig is en in welke volgorde.',
    label: 'Bekijk het AI Readiness Assessment',
    note: 'Vrijblijvend',
    contactPrompt: 'Liever eerst even sparren?',
    contactLabel: 'Neem contact op',
  },
  print: {
    titel: 'Overzicht van je AI ROI-berekening',
    datumLabel: 'Datum',
    knopLabel: 'Printweergave',
  },
  noscript:
    'Deze rekentool heeft JavaScript nodig om te werken. Zet JavaScript aan om je eigen berekening te zien, of lees hieronder verder hoe de tool werkt.',
};

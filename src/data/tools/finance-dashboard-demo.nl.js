// Content voor de NL-versie van de AI finance dashboard demo (/nl/tools/financieel-dashboard-met-ai).
// planning/briefing-02-ai-finance-dashboard-demo.md, Fase 3 (definitieve teksten, zie
// planning/decisions-finance-dashboard-demo.md voor de besluiten en de onderbouwing per keuze).
// Herzien in de herstelronde op lay-out en grafieken: korter "Wat doet AI hier?" (max twee regels
// per kaart), nieuwe tabelkoppen voor de interactieve lijsten (punt 2) en nieuwe labels bij de
// herziene grafieken (punten 3-5). De kaarten zelf (titels, "Wat doet AI hier?") blijven in Fase 3
// bewust ongewijzigd en compact: alleen de secties onder het dashboard (uitleg, faq, meerLezen,
// cta) en de meta/keywords zijn hier toegevoegd.
//
// Keywords (definitief, aangeleverd door Dave, 16 dec 2026):
// - hoofdterm: financieel dashboard
// - ondersteunend: AI in finance, AI boekhouden, finance dashboard, factuurverwerking
//   automatiseren, boekhouding automatiseren, cashflow prognose
//
// Meta title (43 tekens): zie meta.title hieronder.
// Meta description (152 tekens): zie meta.description hieronder ("signaleringen", niet
// "signalen", voor consistentie met de rest van de tekst - Dave's tekstronde, punt 6).
//
// Harde eis (briefing, Fase 2 en Fase 3): geen los cijfer in deze teksten. Elk getal dat de
// bezoeker ziet komt uit src/data/tools/finance-dashboard-demo.json, ingevuld via '{token}'-
// sjablonen (src/lib/finance-dashboard-format.js, vulSjabloon) in FinanceDashboard.astro. Deze
// regel wordt getest door scripts/finance-dashboard-content.test.mjs, ook voor de nieuwe secties
// hieronder (uitleg, faq, meerLezen, cta).
//
// Alle tekst staat hier, niet in het component, zodat scripts/check-tool-content.mjs hem scant.
export const content = {
  meta: {
    title: 'Financieel dashboard met AI: bekijk de demo',
    description:
      'Demo van een financieel dashboard met AI: facturen, debiteuren, cashflow en maandafsluiting van een fictief bedrijf, met vooraf berekende signaleringen.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'Financieel dashboard met AI: bekijk de demo',
    intro:
      'Deze demo laat zien hoe een financieel dashboard met AI-ondersteuning eruitziet bij een fictief demobedrijf. Je ziet facturen, debiteuren, cashflow, afwijkingen en de maandafsluiting, steeds met een signalering, de reden erachter en de beslissing die bij een mens blijft liggen. Zo zie je waar AI in finance werk kan overnemen, en wat bewust mensenwerk blijft.',
  },
  melding: {
    titel: 'Dit is een demo',
    tekst:
      'Alle cijfers op deze pagina zijn fictief, van een verzonnen demobedrijf. De signaleringen zijn vooraf berekend, niet live gegenereerd door AI. De demo vraagt geen invoer en slaat niets van je op. Geef je toestemming voor statistieken, dan meet de site hoe de demo wordt gebruikt, bijvoorbeeld welke kaart, periode of welk scenario je bekijkt, nooit de cijfers zelf.',
  },
  periode: {
    label: 'Maand',
    groepAria: 'Kies een maand',
  },
  kerncijfers: {
    omzet: 'Omzet',
    debiteurenOpenstaand: 'Openstaand bij debiteuren',
    betaaltermijn: 'Gemiddelde betaaltermijn',
    automatisch: 'Automatisch verwerkte facturen',
    uurMaandafsluiting: 'Maandafsluiting met AI-ondersteuning',
    tovVorigeMaand: 'ten opzichte van vorige maand',
    geenVorigeMaand: 'eerste maand in deze demo, geen vergelijking',
  },
  tabelAlsTabel: 'Toon dezelfde cijfers als tabel',
  dagenEenheid: 'dagen',
  lijst: {
    toonAlleSjabloon: 'Toon alle {n}',
  },
  panelen: {
    facturen: {
      titel: 'Factuurverwerking',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI leest elke factuur, vergelijkt het bedrag met de order en herkent dubbele of onbekende leveranciers. Bij twijfel gaat de factuur naar een mens.',
      grafiekTitel: 'Automatisch verwerkt tegenover ter controle',
      grafiekAltSjabloon:
        'Liggende balk voor {maand}: {automatisch} facturen ({percentageAutomatisch}) automatisch verwerkt tegenover {controle} facturen ({percentageControle}) ter controle, van {totaal} facturen in totaal.',
      labelAutomatisch: 'Automatisch verwerkt',
      labelControle: 'Ter controle',
      samenvattingSjabloon:
        'In {maand} zijn {totaal} facturen binnengekomen. AI verwerkte er {automatisch} automatisch ({percentage}); de resterende {controle} gingen met een reden naar een mens.',
      verdelingTitel: 'Uitzonderingen per type',
      tabelKopLeverancier: 'Leverancier',
      tabelKopBedrag: 'Bedrag',
      tabelKopType: 'Type',
      detailKopGesignaleerd: 'Wat is gesignaleerd',
      detailKopWaarom: 'Waarom',
      detailKopBeslissing: 'Wat de mens beslist',
      geenUitzonderingen: 'Geen enkele factuur ging deze maand naar controle, in deze demo.',
      typeLabels: {
        'bedrag-wijkt-af': 'Bedrag wijkt af',
        'mogelijk-dubbel': 'Mogelijk dubbel',
        'onbekende-leverancier': 'Onbekende leverancier',
        'btw-klopt-niet': 'Btw klopt niet',
      },
      itemGesignaleerdSjabloon: '{leverancier}: factuur van {bedrag} ({type}).',
    },
    debiteuren: {
      titel: 'Debiteuren',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI houdt de ouderdom van elke openstaande post bij en stelt een prioriteitenlijst samen, met per post een voorgestelde vervolgstap. Of en hoe er contact wordt opgenomen beslist een mens.',
      grafiekTitel: 'Openstaand bedrag per ouderdomsklasse',
      grafiekAltSjabloon: 'Staafdiagram voor {maand}: het openstaande bedrag per ouderdomsklasse, van {jongsteKlasse} tot {oudsteKlasse}.',
      labelBedrag: 'Openstaand bedrag',
      samenvattingSjabloon:
        'In {maand} staat er in totaal {totaal} open bij debiteuren, verdeeld over {aantalOpenPosten} posten. Het grootste deel, {percentageJongsteKlasse}, staat nog maar {jongsteKlasse} open.',
      tabelKopKlant: 'Klant',
      tabelKopBedrag: 'Bedrag',
      tabelKopDagenOpen: 'Dagen open',
      tabelKopVoorgesteldeOpvolging: 'Voorgestelde opvolging',
      detailKopGesignaleerd: 'Wat is gesignaleerd',
      detailKopWaarom: 'Waarom',
      detailKopBeslissing: 'Wat de mens beslist',
      geenPrioriteiten: 'Geen enkele post staat deze maand lang genoeg open voor de prioriteitenlijst, in deze demo.',
      itemGesignaleerdSjabloon: '{klant}: {bedrag} openstaand.',
      itemWaaromSjabloon: 'Staat {dagenOpen} open, in klasse {klasse}. Oorspronkelijke vervaldatum: {vervaldatum}.',
      itemBeslissingSjabloon: '{beslissing} Voorgestelde vervolgstap van AI: {voorgesteldeOpvolging}',
    },
    cashflow: {
      titel: 'Cashflow',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI rekent ontvangsten en uitgaven door naar een saldoprognose, met een bandbreedte voor de onzekerheid. Betalen klanten langzamer, dan toont AI direct het effect; bijsturen beslist een mens.',
      scenarioGroepAria: 'Kies een scenario',
      grafiekTitel: 'Saldoprognose voor de komende weken',
      grafiekAltSjabloon:
        'Lijngrafiek van het saldo over {aantalWeken} weken in het scenario "{scenario}": van {startSaldo} in week {eersteWeek} naar {eindSaldo} in week {laatsteWeek}, met hulplijnen, een bandbreedte rond de lijn, een vaste bufferlijn op {buffer} en het laagste punt van {laagsteSaldo} in {laagsteWeek}.',
      bufferLabel: 'Minimale buffer',
      onderBufferLegendaLabel: 'Onder de buffer',
      samenvattingVerwachtSjabloon:
        'Betalen klanten zoals nu, dan blijft het saldo in alle {aantalWeken} prognoseweken boven de buffer van {buffer}.',
      samenvattingVertraagdSjabloon:
        'Betalen klanten gemiddeld een week later, dan zakt het saldo in {aantalWekenOnderBuffer} van de {aantalWeken} weken onder de buffer van {buffer}.',
      tabelKopWeek: 'Week',
      tabelKopOntvangsten: 'Ontvangsten',
      tabelKopUitgaven: 'Uitgaven',
      tabelKopSaldo: 'Saldo',
      tabelKopOndergrens: 'Ondergrens',
      tabelKopBovengrens: 'Bovengrens',
      detailKopGesignaleerd: 'Wat is gesignaleerd',
      detailKopWaarom: 'Waarom',
      detailKopBeslissing: 'Wat de mens beslist',
      signaalGesignaleerdSjabloon: 'In het scenario "{scenario}" zakt het saldo in {aantalWekenOnderBuffer} van de {aantalWeken} weken onder de buffer van {buffer}.',
      signaalWaarom: 'Klanten betalen gemiddeld later, terwijl de uitgaven (inkoop, loon, btw-afdracht) ongewijzigd doorlopen.',
      signaalBeslissing: 'Bepaalt of, en hoe, hierop wordt bijgestuurd: bijvoorbeeld sneller incasseren, een betaling verschuiven of de kredietruimte met de bank bespreken.',
      geenSignaalSjabloon: 'In het scenario "{scenario}" blijft het saldo in alle {aantalWeken} weken boven de buffer van {buffer}.',
      onafhankelijkVanPeriode: 'Deze prognose geldt voor de komende weken, los van de maand die je hierboven kiest.',
    },
    afwijkingen: {
      titel: 'Afwijkingen in kosten',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI vergelijkt elke kostensoort met het budget en markeert een afwijking boven een vaste drempel, met een mogelijke verklaring. Of die klopt beoordeelt een mens.',
      grafiekTitel: 'Verschil ten opzichte van budget',
      grafiekAltSjabloon: 'Liggend staafdiagram voor {maand}: het verschil van elke kostensoort ten opzichte van het budget, in procenten, gesorteerd van groot naar klein.',
      samenvattingSjabloon: 'In {maand} zijn {aantalGemarkeerd} van de {aantalKostensoorten} kostensoorten gemarkeerd als afwijkend van het budget.',
      afwijkendLabel: 'afwijkend',
      tabelKopKostensoort: 'Kostensoort',
      tabelKopWerkelijk: 'Werkelijk',
      tabelKopBudget: 'Budget',
      tabelKopVerschil: 'Verschil',
      detailKopGesignaleerd: 'Wat is gesignaleerd',
      detailKopWaarom: 'Waarom',
      detailKopBeslissing: 'Wat de mens beslist',
      itemGesignaleerdSjabloon: '{kostensoort}: werkelijk {werkelijk} tegenover budget {budget}.',
    },
    maandafsluiting: {
      titel: 'Maandafsluiting',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI versnelt stappen die vooral verzamelen en vergelijken zijn. Bij stappen waar een mens beoordeelt of aftekent, zoals de btw-aangifte, verandert er weinig.',
      grafiekTitel: 'Uren per stap, zonder en met AI-ondersteuning',
      grafiekAltSjabloon: 'Liggend staafdiagram van het aantal uren per stap van de maandafsluiting, zonder en met AI-ondersteuning.',
      labelZonderAi: 'Zonder AI-ondersteuning',
      labelMetAi: 'Met AI-ondersteuning',
      verschilLabel: 'Tijdwinst',
      samenvattingSjabloon:
        'De maandafsluiting kost in deze demo {totaalZonderAi} zonder AI-ondersteuning en {totaalMetAi} met AI-ondersteuning, verdeeld over {aantalStappen} stappen.',
      tabelKopStap: 'Stap',
      tabelKopZonderAi: 'Zonder AI',
      tabelKopMetAi: 'Met AI',
      tabelKopMens: 'Wat de mens blijft doen',
      onafhankelijkVanPeriode: 'Deze uren gelden voor de maandafsluiting in het algemeen, los van de maand die je hierboven kiest.',
    },
  },
  uitleg: {
    titel: 'Wat deze demo laat zien, en wat erbij komt kijken',
    paragrafen: [
      'Deze demo toont vijf onderdelen van een financieel dashboard met AI: factuurverwerking, debiteuren, een cashflowprognose, afwijkingen in kosten en de maandafsluiting. De signaleringen zijn vooraf berekend voor een fictief demobedrijf, niet live gegenereerd, en de uren bij de maandafsluiting zijn een aanname voor deze demo, geen gemiddelde uit de praktijk.',
      'In een echte situatie komt er meer bij kijken dan deze demo toont. Wie factuurverwerking wil automatiseren, of breder de boekhouding, is afhankelijk van de kwaliteit van de onderliggende data, de koppeling met de bestaande administratie en heldere afspraken over wie welke beslissing neemt. Deze demo geeft geen financieel, fiscaal of boekhoudkundig advies, geen garanties en geen marktcijfers.',
      'Een AI Strategy Sprint helpt bepalen welke signaleringen voor jouw organisatie waarde toevoegen, wat daarvoor aan data en koppelingen nodig is, en wie welke rol krijgt in de uiteindelijke werkwijze.',
    ],
  },
  faq: {
    titel: 'Veelgestelde vragen over deze demo',
    items: [
      [
        'Zijn de cijfers in dit dashboard echt?',
        'Nee. Alle cijfers komen van een fictief demobedrijf en liggen vooraf vast in de dataset achter deze pagina, niet uit een echte boekhouding.',
      ],
      [
        'Draait hier live AI?',
        'Nee. De signaleringen die je ziet zijn vooraf berekend bij het maken van deze demo. De demo vraagt geen invoer en slaat niets van je op, en er draait geen AI-model mee terwijl je de pagina bekijkt.',
      ],
      [
        'Met welke systemen kan dit werken?',
        'Boekhouden met AI gebeurt naast je bestaande boekhoudsoftware en facturatiesysteem, niet in plaats daarvan: AI leest en vergelijkt gegevens die al in die systemen staan. Of dat bij jouw systemen kan, hangt af van de exports en koppelingen die ze bieden.',
      ],
      [
        'Wat blijft mensenwerk?',
        'Elke beslissing die bij een kaart hierboven staat: of een factuur klopt, of en hoe een debiteur wordt benaderd, of bijsturen nodig is bij de cashflow, en of een afwijking in kosten terecht is. AI signaleert en onderbouwt, een mens beslist.',
      ],
      [
        'Waar komen de uren van de maandafsluiting vandaan?',
        'De uren zonder en met AI-ondersteuning zijn een aanname voor deze demo, bedoeld om het effect van AI-ondersteuning per stap te laten zien. Het zijn geen gemiddelden uit de praktijk en geen benchmark voor jouw organisatie.',
      ],
      [
        'Hoe wordt de betaaltermijn berekend?',
        'De gemiddelde betaaltermijn hierboven is afgeleid uit het openstaande saldo bij debiteuren en de omzet, niet uit een betalingstermijn die met klanten is afgesproken.',
      ],
      [
        'Wat betekent het vertraagde cashflowscenario?',
        'In dat scenario betalen klanten gemiddeld later. Het geld komt wel binnen, maar later, en zit intussen vast in openstaande facturen. Dat kan het saldo tijdelijk onder de minimale buffer brengen.',
      ],
    ],
  },
  meerLezen: {
    titel: 'Meer lezen en verder kijken',
    intro: 'Wil je verder kijken dan deze demo?',
    items: [
      {
        id: 'roi-calculator',
        anchor: 'De AI ROI calculator',
        zin: 'laat zien wat automatisering betekent voor jouw eigen cijfers, in plaats van dit fictieve voorbeeld.',
      },
      {
        id: 'datafundament',
        anchor: 'Het datafundament onder AI',
        zin: 'gaat in op de datakwaliteit die dit soort dashboards in de praktijk nodig heeft.',
      },
      {
        id: 'governance',
        anchor: 'AI-governance zonder bureaucratie',
        zin: 'beschrijft hoe je rollen en controle regelt zonder dat het stroperig wordt.',
      },
      {
        id: 'business-case',
        anchor: 'De business case voor AI',
        zin: 'laat zien hoe je de tijdwinst uit dit soort dashboards eerlijk doorrekent.',
      },
    ],
  },
  cta: {
    eyebrow: 'Volgende stap',
    title: 'Wil je weten of dit ook voor jouw organisatie werkt?',
    body: 'Een AI Strategy Sprint zet dit soort signaleringen om in een strategie en roadmap voor je eigen administratie, met de beslissers aan tafel.',
    label: 'Bekijk de AI Strategy Sprint',
    note: 'Vrijblijvend',
    contactPrompt: 'Liever eerst even sparren?',
    contactLabel: 'Neem contact op',
  },
  print: {
    knopLabel: 'Printweergave',
    titel: 'Financieel dashboard met AI, demo',
  },
  noscript:
    'Je ziet hieronder de laatste maand in deze demo, ook zonder JavaScript. Om een andere maand, het vertraagde cashflowscenario of een detail in een lijst te kiezen, heb je JavaScript nodig.',
};

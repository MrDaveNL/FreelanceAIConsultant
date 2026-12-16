// Content voor de NL-versie van de AI finance dashboard demo (/nl/tools/financieel-dashboard-met-ai).
// planning/briefing-02-ai-finance-dashboard-demo.md, Fase 2 (voorlopige teksten, definitief pas
// in Fase 3 - zie planning/decisions-finance-dashboard-demo.md).
//
// Harde eis (Fase 2-opdracht van Dave): geen los cijfer in deze teksten. Elk getal dat de
// bezoeker ziet komt uit src/data/tools/finance-dashboard-demo.json, ingevuld via '{token}'-
// sjablonen (src/lib/finance-dashboard-format.js, vulSjabloon) in FinanceDashboard.astro. Deze
// regel wordt getest door scripts/finance-dashboard-content.test.mjs.
//
// Alle tekst staat hier, niet in het component, zodat scripts/check-tool-content.mjs hem scant.
export const content = {
  meta: {
    title: 'Financieel dashboard met AI: bekijk de demo',
    description:
      'Bekijk een demo van een financieel dashboard met AI: facturen, debiteuren, cashflow en de maandafsluiting van een fictief bedrijf, met vooraf berekende signalen',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'Financieel dashboard met AI: bekijk de demo',
    intro:
      'Deze demo laat zien hoe een financieel dashboard met AI-ondersteuning eruitziet bij een fictief demobedrijf. Je ziet facturen, debiteuren, cashflow, afwijkingen en de maandafsluiting, steeds met een signalering, de reden erachter en de beslissing die bij een mens blijft liggen.',
  },
  melding: {
    titel: 'Dit is een demo',
    tekst:
      'Alle cijfers op deze pagina zijn fictief, van een verzonnen demobedrijf. De signaleringen zijn vooraf berekend, niet live gegenereerd door AI. Er wordt niets van je opgeslagen: deze pagina leest of verstuurt geen invoer, en gebruikt geen externe diensten.',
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
    uurMaandafsluiting: 'Uur maandafsluiting, met AI-ondersteuning',
    tovVorigeMaand: 'ten opzichte van vorige maand',
    geenVorigeMaand: 'eerste maand in deze demo, geen vergelijking',
  },
  tabelAlsTabel: 'Toon dezelfde cijfers als tabel',
  dagenEenheid: 'dagen',
  panelen: {
    facturen: {
      titel: 'Factuurverwerking',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI leest elke binnenkomende factuur, vergelijkt het bedrag met de order en herkent een mogelijke dubbele factuur of een onbekende leverancier. Klopt alles, dan wordt de factuur automatisch verwerkt. Wijkt iets af, dan gaat de factuur naar een mens, met de reden er meteen bij.',
      grafiekTitel: 'Automatisch verwerkt tegenover ter controle',
      grafiekAltSjabloon:
        'Staafdiagram voor {maand}: {automatisch} facturen automatisch verwerkt tegenover {controle} facturen ter controle, van {totaal} facturen in totaal.',
      labelAutomatisch: 'Automatisch verwerkt',
      labelControle: 'Ter controle',
      samenvattingSjabloon:
        'In {maand} zijn {totaal} facturen binnengekomen. AI verwerkte er {automatisch} automatisch ({percentage}); de resterende {controle} gingen met een reden naar een mens.',
      tabelKopType: 'Type',
      tabelKopAantal: 'Aantal',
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
        'AI houdt de ouderdom van elke openstaande post bij en stelt een prioriteitenlijst samen van de posten die het langst openstaan. Voor elke post op die lijst stelt AI een vervolgstap voor, van een herinnering tot telefonisch contact. Of, wanneer en hoe er daadwerkelijk contact wordt opgenomen, beslist een mens.',
      grafiekTitel: 'Openstaand bedrag per ouderdomsklasse',
      grafiekAltSjabloon: 'Staafdiagram voor {maand}: het openstaande bedrag per ouderdomsklasse, van {jongsteKlasse} tot {oudsteKlasse}.',
      labelBedrag: 'Openstaand bedrag',
      samenvattingSjabloon:
        'In {maand} staat er in totaal {totaal} open bij debiteuren, verdeeld over {aantalOpenPosten} posten. Het grootste deel, {percentageJongsteKlasse}, staat nog maar {jongsteKlasse} open.',
      tabelKopKlasse: 'Ouderdomsklasse',
      tabelKopBedrag: 'Bedrag',
      tabelKopAantal: 'Aantal posten',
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
        'AI rekent de verwachte ontvangsten en uitgaven door naar een saldoprognose voor de komende weken, met een bandbreedte voor de onzekerheid daarin. Betalen klanten gemiddeld langzamer, dan toont AI meteen het effect daarvan op het saldo. Of, en hoe, daarop wordt bijgestuurd beslist een mens.',
      scenarioGroepAria: 'Kies een scenario',
      grafiekTitel: 'Saldoprognose voor de komende weken',
      grafiekAltSjabloon:
        'Lijngrafiek van het saldo over {aantalWeken} weken in het scenario "{scenario}": van {startSaldo} in week {eersteWeek} naar {eindSaldo} in week {laatsteWeek}, met een bandbreedte rond de lijn en een vaste bufferlijn op {buffer}.',
      bufferLabel: 'Minimale buffer',
      samenvattingVerwachtSjabloon:
        'Betalen klanten op tijd, dan blijft het saldo in alle {aantalWeken} prognoseweken boven de buffer van {buffer}.',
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
      signaalBeslissing: 'Bepaalt of, en hoe, hierop wordt bijgestuurd: bijvoorbeeld sneller incasseren, een betaling verschuiven of de bufferafspraak met de bank bespreken.',
      geenSignaalSjabloon: 'In het scenario "{scenario}" blijft het saldo in alle {aantalWeken} weken boven de buffer van {buffer}.',
      onafhankelijkVanPeriode: 'Deze prognose geldt voor de komende weken, los van de maand die je hierboven kiest.',
    },
    afwijkingen: {
      titel: 'Afwijkingen in kosten',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI vergelijkt elke kostensoort met het budget en met dezelfde maand vorig jaar, en markeert een kostenpost zodra die meer dan een vaste drempel afwijkt. Bij een markering stelt AI een mogelijke verklaring voor. Of die verklaring klopt, en wat ermee gebeurt, beoordeelt een mens.',
      grafiekTitel: 'Werkelijk tegenover budget en vorig jaar',
      grafiekAltSjabloon: 'Gegroepeerd staafdiagram voor {maand}: werkelijke kosten, budget en dezelfde maand vorig jaar, per kostensoort.',
      labelWerkelijk: 'Werkelijk',
      labelBudget: 'Budget',
      labelVorigJaar: 'Vorig jaar',
      samenvattingSjabloon: 'In {maand} zijn {aantalGemarkeerd} van de {aantalKostensoorten} kostensoorten gemarkeerd als afwijkend van het budget.',
      tabelKopKostensoort: 'Kostensoort',
      tabelKopWerkelijk: 'Werkelijk',
      tabelKopBudget: 'Budget',
      tabelKopVorigJaar: 'Vorig jaar',
      detailKopGesignaleerd: 'Wat is gesignaleerd',
      detailKopWaarom: 'Waarom',
      detailKopBeslissing: 'Wat de mens beslist',
      geenAfwijkingen: 'Geen enkele kostensoort week deze maand genoeg af van het budget, in deze demo.',
      itemGesignaleerdSjabloon: '{kostensoort}: werkelijk {werkelijk} tegenover budget {budget}.',
    },
    maandafsluiting: {
      titel: 'Maandafsluiting',
      watDoetAiTitel: 'Wat doet AI hier?',
      watDoetAi:
        'AI versnelt de stappen die vooral verzamelen en vergelijken zijn: bankafschriften koppelen, inkoopfacturen coderen, lijsten afstemmen met het grootboek. Bij stappen waar een mens beoordeelt, goedkeurt of aftekent, zoals de btw-aangifte en de interne controle, verandert er weinig tot niets: die beslissing blijft bij de mens.',
      grafiekTitel: 'Uren per stap, zonder en met AI-ondersteuning',
      grafiekAltSjabloon: 'Gegroepeerd staafdiagram van het aantal uren per stap van de maandafsluiting, zonder en met AI-ondersteuning.',
      labelZonderAi: 'Zonder AI-ondersteuning',
      labelMetAi: 'Met AI-ondersteuning',
      samenvattingSjabloon:
        'De maandafsluiting kost in deze demo {totaalZonderAi} zonder AI-ondersteuning en {totaalMetAi} met AI-ondersteuning, verdeeld over {aantalStappen} stappen.',
      tabelKopStap: 'Stap',
      tabelKopZonderAi: 'Zonder AI',
      tabelKopMetAi: 'Met AI',
      tabelKopMens: 'Wat de mens blijft doen',
      onafhankelijkVanPeriode: 'Deze uren gelden voor de maandafsluiting in het algemeen, los van de maand die je hierboven kiest.',
    },
  },
  print: {
    knopLabel: 'Printweergave',
    titel: 'Financieel dashboard met AI, demo',
  },
  noscript:
    'Je ziet hieronder de laatste maand in deze demo, ook zonder JavaScript. Om een andere maand of het vertraagde cashflowscenario te kiezen, heb je JavaScript nodig.',
};

// Interfacetekst voor de AI documentherkenning demo, NL (/nl/tools/factuurherkenning-met-ai).
// planning/briefing-03-ai-documentherkenning-demo.md, Fase 4: definitieve teksten (meta, uitleg,
// FAQ, meerLezen, cta). Dit bestand bevat uitsluitend taalafhankelijke interfacetekst (labels,
// statussen, sjablonen, lopende tekst) - nooit een documentwaarde (leveranciersnaam, bedrag,
// datum): die komen altijd rechtstreeks uit src/data/tools/documentherkenning-demo-data.json en
// documentherkenning-model-output.json, ook op deze NL-pagina. Zie
// scripts/documentherkenning-view.test.mjs voor de controle dat het EN-bestand geen Nederlands
// interfacewoord bevat (en vice versa, voor zover zinvol), en voor de controle dat geen tekst in
// dit bestand een vast aantal documenten of velden noemt.
//
// Keywords (aangeleverd door Dave, peildatum 16 december 2026):
// - hoofdterm: factuurherkenning
// - ondersteunend: facturen automatisch verwerken, facturen scannen, tekstherkenning,
//   OCR facturen, AI documentverwerking
// Niet gebruikt als zoekterm (bewust): "scan en herken" (bestaande functienaam in
// boekhoudsoftware), "computer vision" (te breed/concurrerend voor deze pagina).
//
// Meta title (40 tekens) en meta description (141 tekens): zie meta hieronder, geen aantal erin.
//
// Tekstcorrecties na Fase 4 (Dave, 21 dec 2026): geen tekst mag beloven dat een veld fout of
// onzeker is als de vastgelegde run daar geen voorbeeld van toont (de huidige run heeft 0 fout, 0
// onzeker, 0 gemist - zie samenvatting.totaal). "Eén run van een AI-model"/"een keer gedraaid" is
// vervangen door "elk document is één keer door het model gehaald": het modelrun-script roept het
// model per document aan (zie scripts/run-documentherkenning-model.mjs), niet één keer voor alle
// documenten samen - zie het beslislog voor de vergelijking van de twee runDatum-tijdstempels
// (documenten 1-5 en document 6, beide op dezelfde kalenderdag).
export const content = {
  meta: {
    title: 'Factuurherkenning met AI: bekijk de demo',
    description: 'Bekijk hoe een AI-model fictieve facturen en bonnen leest: per veld de gelezen waarde en de status, ook bij handschrift en onleesbare velden.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'Factuurherkenning met AI: bekijk de demo',
    intro: 'Kies een voorbeelddocument en bekijk naast de afbeelding wat een AI-model per veld heeft gelezen, en wat het doet met handschrift, een vlek of een factuur die niet klopt.',
  },
  melding: {
    titel: 'Wat je hier ziet',
    tekstSjabloon: 'De documenten zijn fictief, bedacht voor deze demo. De uitvoer van AI is echt: elk document is één keer door het model gehaald, op {datum}, met {model}.',
  },
  noscript: 'Deze demo heeft JavaScript nodig om tussen documenten te wisselen en een veld in het document te markeren. Hieronder staat het eerste document met zijn tabel.',
  markeringUitleg: 'De markering toont waar het veld op het document staat. Dat is niet hetzelfde als waar het model naar keek, want dat weten we niet.',
  keuze: {
    groepAria: 'Kies een voorbeelddocument',
    scrollHint: 'Veeg opzij om alle documenten te zien.',
    perDocument: {
      'factuur-01-digitaal': { naam: 'Digitale factuur', lastig: 'Niets lastigs: een strak opgemaakt digitaal document' },
      'factuur-02-gescand': { naam: 'Gescande factuur', lastig: 'Scheef, korrelig en met een lage resolutie gescand' },
      'bon-03-kassabon': { naam: 'Kassabon', lastig: 'Gekreukt, met schaduw en een smal lettertype' },
      'pakbon-04-handschrift': { naam: 'Pakbon met correctie', lastig: 'Een handgeschreven correctie over de gedrukte tekst' },
      'factuur-05-fout': { naam: 'Factuur met een fout', lastig: 'Het totaal klopt niet met de regels erboven' },
      'factuur-06-onleesbaar': { naam: 'Factuur met een vlek', lastig: 'Een vlek bedekt het nummer en een bedrag volledig' },
    },
  },
  velden: {
    labels: {
      leverancier: 'Leverancier',
      nummer: 'Nummer',
      datum: 'Datum',
      vervaldatum: 'Vervaldatum',
      bedragExclBtw: 'Bedrag excl. btw',
      btwBedrag: 'Btw-bedrag',
      totaal: 'Totaal',
      omschrijving: 'Omschrijving',
      aantal: 'Aantal',
      bedrag: 'Bedrag',
      besteldAantal: 'Besteld aantal',
      geleverdAantal: 'Geleverd aantal',
    },
    regelLabelSjabloon: 'Regel {n} - {veld}',
    afwezig: '(niet aanwezig)',
    onleesbaarWaarde: '(onleesbaar)',
    gelezenAfwezig: '(niet gelezen)',
  },
  status: {
    goed: { label: 'Goed', icoon: '✓' },
    fout: { label: 'Fout', icoon: '✕' },
    onzeker: { label: 'Onzeker', icoon: '?' },
    gemist: { label: 'Gemist', icoon: '∅' },
    onleesbaarGemeld: { label: 'Terecht als onleesbaar gemeld', icoon: '◐' },
  },
  toelichting: {
    onleesbaarGemeld: 'Terecht als onleesbaar gemeld.',
    gegokt: 'Gegokt: dit is niet te lezen.',
    alsAfwezigGemeld: 'Als afwezig gemeld terwijl het er wel staat.',
  },
  juisteWaardeLabel: 'Juiste waarde',
  tabelKoppen: { veld: 'Veld', gelezen: 'Gelezen', status: 'Status' },
  tabelScrollHint: 'Veeg opzij om alle kolommen te zien.',
  rekencontrole: {
    klopt: 'De rekencontrole zonder AI klopt: de bedragen tellen op.',
    fout: 'De rekencontrole zonder AI is mislukt: de bedragen tellen niet op.',
    niet_van_toepassing: 'De rekencontrole zonder AI is hier niet van toepassing: er zijn geen bedragen om te controleren.',
    mensBeslistHier: 'Een mens beslist hier verder: dit gaat niet vanzelf door.',
    statusLabelKort: { klopt: 'Klopt', fout: 'Fout', niet_van_toepassing: 'Niet van toepassing' },
  },
  ruweUitvoer: {
    schakelLabel: 'Toon de ruwe uitvoer van het model',
    onbruikbaarTekst: 'De uitvoer van het model had niet de verwachte vorm voor dit document.',
  },
  zoom: {
    knopLabel: 'Inzoomen',
    sluitenLabel: 'Sluiten',
    dialoogAriaSjabloon: 'Vergroot: {naam}',
  },
  samenvatting: {
    titel: 'Samenvatting per document',
    koppen: { document: 'Document', goed: 'Goed', fout: 'Fout', onzeker: 'Onzeker', gemist: 'Gemist', controle: 'Rekencontrole' },
    totaalRijLabel: 'Totaal',
    zinGeenFout: 'In deze proef kwam geen fout of onzeker veld voor.',
    zinMetFout: 'In deze proef waren {fout} velden fout, {onzeker} onzeker en {gemist} gemist.',
  },
  uitleg: {
    titel: 'Wat deze demo laat zien, en wat erbij komt kijken',
    paragrafen: [
      'In deze proef las het model in totaal {totaalGoed} velden goed, {totaalFout} fout, {totaalOnzeker} onzeker en {totaalGemist} gemist, over alle voorbeelddocumenten samen. Het leest wat er op een document staat, ook een handgeschreven correctie over gedrukte tekst, zoals bij de pakbon met correctie, en meldt waar een veld in deze run niet te lezen was in plaats van een waarde te verzinnen. Goed lezen is overigens niet hetzelfde als een goed document: op de factuur met een fout zijn alle velden correct gelezen en toch klopt het totaal niet. De rekencontrole zonder AI vindt dat, en een mens beslist wat daarmee gebeurt.',
      'De documenten zijn fictief, bedacht voor deze demo en schoner en eenvoudiger dan veel echte post. De uitvoer van AI is wel echt en onbewerkt: elk document is één keer door het model gehaald, met het model en de datum in de melding hierboven, zonder dat er achteraf iets aan is gecorrigeerd. Een nieuwe run op dezelfde documenten kan op onderdelen anders uitvallen, en deze proef zegt niets over hoe goed hetzelfde model werkt op jouw eigen facturen, bonnen of pakbonnen.',
      'In een echte situatie, waarin facturen automatisch verwerken verder gaat dan deze proef, komt er meer bij kijken. Een mens controleert in de praktijk nog een deel van de uitkomsten, vooral bij een afwijking of een slecht leesbaar document. De uitvoer van AI-documentverwerking moet gekoppeld worden aan de bestaande boekhouding of het facturatiesysteem, in plaats van op zichzelf te staan. En omdat facturen en bonnen persoonsgegevens kunnen bevatten, zoals een naam of adres, hoort de omgang daarmee vooraf geregeld te zijn. Andere opmaak dan in deze voorbeelden, of grotere aantallen documenten tegelijk, kunnen de uitkomst anders maken dan wat je hier ziet. Deze demo geeft dan ook geen garantie en geen benchmark voor jouw situatie.',
      'Een Fractional AI Lead helpt bepalen of, en hoe, factuurherkenning met AI in jouw organisatie past: welke documentstromen zich ervoor lenen, wat dat vraagt van de koppeling met bestaande systemen, en wie welke controle houdt zodra AI een deel van het lezen overneemt.',
    ],
  },
  faq: {
    titel: 'Veelgestelde vragen over deze demo',
    items: [
      [
        'Is dit echte AI-uitvoer?',
        'Ja. De uitvoer die je per document ziet komt rechtstreeks van een AI-model met beeldherkenning, dat elk document één keer heeft gelezen op de datum die in de melding boven de demo staat. Niemand heeft de uitvoer achteraf gecorrigeerd of mooier gemaakt.',
      ],
      [
        'Betekent dit dat AI geen fouten maakt?',
        'Nee. Deze proef laat zien hoe het model bij deze documenten heeft gelezen, op dit ene moment. Een volgende run, een ander document of een andere opmaak kan andere fouten opleveren. Dat een model hier een veld goed las, is geen garantie dat AI-documentverwerking foutloos is.',
      ],
      [
        'Waarom kan ik geen eigen document uploaden?',
        'Deze site is statisch en roept vanaf de pagina geen AI-model aan. Een eigen factuur of bon hoort hier bovendien niet thuis: die kan persoonsgegevens of bedrijfsgegevens bevatten die niet voor een demo zijn bedoeld.',
      ],
      [
        'Hoe goed werkt dit op mijn documenten?',
        'Dat laat deze demo niet zien. De uitkomst hierboven geldt voor deze voorbeelddocumenten en deze ene run, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit. Hoe goed factuurherkenning met AI bij jouw documenten werkt, hangt af van hoe die eruitzien en hoe consistent ze zijn.',
      ],
      [
        'Wat is het verschil met gewone tekstherkenning?',
        'Klassieke tekstherkenning (OCR) zet letters op een beeld om in tekst, zonder te begrijpen wat een factuurnummer, een datum of een totaalbedrag is. Een AI-model met beeldherkenning, zoals in deze demo, herkent ook welk veld iets is en kan een regel aan een bedrag koppelen. Daarmee doet een AI-model meer dan alleen tekst herkennen, al blijft ook AI afhankelijk van hoe leesbaar een document is.',
      ],
      [
        'Wat blijft mensenwerk?',
        'Beslissen wat er gebeurt met een document dat niet klopt of niet te lezen is. Op de factuur met een fout las het model alles correct, maar tellen de bedragen niet op: de controle signaleert dat, een mens bepaalt of de factuur terug moet. Hetzelfde geldt voor een veld dat onleesbaar is. AI leest en signaleert, een mens beslist.',
      ],
      [
        'Wat wordt er gemeten als ik deze demo gebruik?',
        'De demo vraagt geen invoer en slaat niets van een document op. Geef je toestemming voor statistieken, dan meet de site welk voorbeelddocument en welk veld je bekijkt, nooit de inhoud van een document.',
      ],
    ],
  },
  meerLezen: {
    titel: 'Meer lezen en verder kijken',
    intro: 'Wil je verder kijken dan deze demo?',
    items: [
      {
        id: 'finance-dashboard-demo',
        anchor: 'Het financieel dashboard met AI',
        zin: 'laat zien hoe automatisch verwerkte facturen samenkomen met debiteuren, cashflow en de maandafsluiting in één dashboard.',
      },
      {
        id: 'roi-calculator',
        anchor: 'De AI ROI calculator',
        zin: 'rekent door wat tijdwinst op documentverwerking betekent voor jouw eigen cijfers.',
      },
      {
        id: 'datafundament',
        anchor: 'Het datafundament onder AI',
        zin: 'gaat in op de datakwaliteit die AI-documentverwerking in de praktijk nodig heeft.',
      },
      {
        id: 'governance',
        anchor: 'AI-governance zonder bureaucratie',
        zin: 'beschrijft hoe je vastlegt wie een onzeker of fout veld beoordeelt, zonder dat het stroperig wordt.',
      },
      {
        id: 'ai-agents',
        anchor: 'AI-agents: wat ze wel en niet kunnen',
        zin: 'zet op een rij waar AI betrouwbaar in is en waar een mens nodig blijft, ook buiten documentherkenning.',
      },
    ],
  },
  cta: {
    eyebrow: 'Volgende stap',
    title: 'Wil je weten of factuurherkenning met AI ook voor jouw organisatie werkt?',
    body: 'Een Fractional AI Lead helpt bepalen welke documentstromen zich lenen voor AI-documentverwerking, wat dat vraagt van je bestaande systemen, en wie de controle houdt.',
    label: 'Bekijk de Fractional AI Lead',
    note: 'Vrijblijvend',
    contactPrompt: 'Liever eerst even sparren?',
    contactLabel: 'Neem contact op',
  },
};

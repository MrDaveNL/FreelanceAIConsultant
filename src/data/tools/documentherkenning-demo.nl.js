// Interfacetekst voor de AI documentherkenning demo, NL (/nl/tools/factuurherkenning-met-ai).
// planning/briefing-03-ai-documentherkenning-demo.md, Fase 3 - voorlopige teksten, definitief in
// Fase 4 (meta, FAQ, RAG-blok, interne links, structured data volgen dan). Dit bestand bevat
// uitsluitend taalafhankelijke interfacetekst (labels, statussen, sjablonen) - nooit een
// documentwaarde (leveranciersnaam, bedrag, datum): die komen altijd rechtstreeks uit
// src/data/tools/documentherkenning-demo-data.json en documentherkenning-model-output.json, ook op
// deze NL-pagina. Zie scripts/documentherkenning-view.test.mjs voor de controle dat het EN-bestand
// geen Nederlands interfacewoord bevat (en vice versa, voor zover zinvol).
export const content = {
  meta: {
    title: 'Factuurherkenning met AI: bekijk de demo',
    description: 'Zie hoe een AI-model fictieve facturen en bonnen leest: per veld de gelezen waarde, de status en waar het misgaat, inclusief onleesbare velden.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'Factuurherkenning met AI: bekijk de demo',
    intro: 'Kies een voorbeelddocument en bekijk naast de afbeelding wat een AI-model per veld heeft gelezen, inclusief de velden die het niet goed kan lezen.',
  },
  melding: {
    titel: 'Wat je hier ziet',
    tekstSjabloon: 'De documenten zijn fictief, bedacht voor deze demo. De uitvoer van AI is echt: één keer gedraaid op {datum}, met {model}.',
  },
  noscript: 'Deze demo heeft JavaScript nodig om tussen documenten te wisselen en een veld in het document te markeren. Hieronder staat het eerste document met zijn tabel.',
  markeringUitleg: 'De markering toont waar het veld op het document staat. Dat is niet hetzelfde als waar het model naar keek, want dat weten we niet.',
  keuze: {
    groepAria: 'Kies een voorbeelddocument',
    scrollHint: 'Veeg opzij om alle documenten te zien.',
    perDocument: {
      'factuur-01-digitaal': { naam: 'Digitale factuur', lastig: 'Niets, een strak opgemaakt digitaal document' },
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
};

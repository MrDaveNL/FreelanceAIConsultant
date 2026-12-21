// Interface text for the AI invoice data extraction demo, EN (/tools/ai-invoice-data-extraction).
// planning/briefing-03-ai-documentherkenning-demo.md, Fase 3 (Phase 3) - provisional text, final
// copy follows in Fase 4 (meta, FAQ, RAG block, internal links, structured data). This file holds
// only language-dependent interface text (labels, statuses, templates) - never a document value
// (supplier name, amount, date): those always come straight from
// src/data/tools/documentherkenning-demo-data.json and documentherkenning-model-output.json, on
// this EN page too. See scripts/documentherkenning-view.test.mjs for the check that this file
// contains no Dutch interface word.
export const content = {
  meta: {
    title: 'AI invoice data extraction: interactive demo',
    description: 'See how an AI model reads fictional invoices and receipts, with a correct/wrong status per field and where it goes wrong.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'AI invoice data extraction: interactive demo',
    intro: 'Pick an example document and see next to the image what an AI model read for each field, including the fields it cannot read well.',
  },
  melding: {
    titel: 'What you are looking at',
    tekstSjabloon: 'The documents are fictional, made up for this demo. The AI output is real: run once on {datum}, with {model}.',
  },
  noscript: 'This demo needs JavaScript to switch between documents and to highlight a field in the document. The first document and its table are shown below.',
  markeringUitleg: 'The highlight shows where the field is on the document. That is not the same as where the model looked, because we do not know that.',
  taalNotitie: 'The example documents themselves are in Dutch. The labels and explanation on this page are in English.',
  keuze: {
    groepAria: 'Choose an example document',
    scrollHint: 'Swipe sideways to see every document.',
    perDocument: {
      'factuur-01-digitaal': { naam: 'Digital invoice', lastig: 'Nothing, a cleanly formatted digital document' },
      'factuur-02-gescand': { naam: 'Scanned invoice', lastig: 'Scanned crooked, grainy and at a low resolution' },
      'bon-03-kassabon': { naam: 'Receipt', lastig: 'Creased, with a shadow and a narrow typeface' },
      'pakbon-04-handschrift': { naam: 'Delivery note with a correction', lastig: 'A handwritten correction over the printed text' },
      'factuur-05-fout': { naam: 'Invoice with an error', lastig: 'The total does not match the line items above' },
      'factuur-06-onleesbaar': { naam: 'Invoice with a stain', lastig: 'A stain fully covers the number and one amount' },
    },
  },
  velden: {
    labels: {
      leverancier: 'Supplier',
      nummer: 'Number',
      datum: 'Date',
      vervaldatum: 'Due date',
      bedragExclBtw: 'Amount excl. VAT',
      btwBedrag: 'VAT amount',
      totaal: 'Total',
      omschrijving: 'Description',
      aantal: 'Quantity',
      bedrag: 'Amount',
      besteldAantal: 'Ordered quantity',
      geleverdAantal: 'Delivered quantity',
    },
    regelLabelSjabloon: 'Line {n} - {veld}',
    afwezig: '(not present)',
    onleesbaarWaarde: '(unreadable)',
    gelezenAfwezig: '(not read)',
  },
  status: {
    goed: { label: 'Correct', icoon: '✓' },
    fout: { label: 'Incorrect', icoon: '✕' },
    onzeker: { label: 'Uncertain', icoon: '?' },
    gemist: { label: 'Missing', icoon: '∅' },
    onleesbaarGemeld: { label: 'Correctly reported as unreadable', icoon: '◐' },
  },
  toelichting: {
    onleesbaarGemeld: 'Correctly reported as unreadable.',
    gegokt: 'Guessed: this cannot be read.',
    alsAfwezigGemeld: 'Reported as missing even though it is there.',
  },
  juisteWaardeLabel: 'Correct value',
  tabelKoppen: { veld: 'Field', gelezen: 'Read', status: 'Status' },
  tabelScrollHint: 'Swipe sideways to see every column.',
  rekencontrole: {
    klopt: 'The non-AI calculation check passes: the amounts add up.',
    fout: 'The non-AI calculation check failed: the amounts do not add up.',
    niet_van_toepassing: 'The non-AI calculation check does not apply here: there are no amounts to check.',
    mensBeslistHier: 'A human decides here: this does not continue automatically.',
    statusLabelKort: { klopt: 'Passes', fout: 'Fails', niet_van_toepassing: 'Not applicable' },
  },
  ruweUitvoer: {
    schakelLabel: "Show the model's raw output",
    onbruikbaarTekst: "The model's output did not have the expected shape for this document.",
  },
  zoom: {
    knopLabel: 'Zoom in',
    sluitenLabel: 'Close',
    dialoogAriaSjabloon: 'Enlarged: {naam}',
  },
  samenvatting: {
    titel: 'Summary per document',
    koppen: { document: 'Document', goed: 'Correct', fout: 'Incorrect', onzeker: 'Uncertain', gemist: 'Missing', controle: 'Calculation check' },
    totaalRijLabel: 'Total',
    zinGeenFout: 'In this test run, no field came back incorrect or uncertain.',
    zinMetFout: 'In this test run, {fout} fields were incorrect, {onzeker} uncertain and {gemist} missing.',
  },
};

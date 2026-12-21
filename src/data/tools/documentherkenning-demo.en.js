// Interface text for the AI invoice data extraction demo, EN (/tools/ai-invoice-data-extraction).
// planning/briefing-03-ai-documentherkenning-demo.md, Fase 4 (Phase 4): final copy (meta,
// explanation, FAQ, further reading, cta). This file holds only language-dependent interface text
// (labels, statuses, templates, running text) - never a document value (supplier name, amount,
// date): those always come straight from src/data/tools/documentherkenning-demo-data.json and
// documentherkenning-model-output.json, on this EN page too. See
// scripts/documentherkenning-view.test.mjs for the check that this file contains no Dutch
// interface word, and for the check that no text in this file states a fixed number of documents
// or fields.
//
// Keywords (full translation of the NL keyword set, same peildatum 16 December 2026):
// - primary: invoice data extraction
// - supporting: AI data extraction, invoice OCR, AI invoice processing, AI document processing
//
// Meta title (44 characters) and meta description: see meta below, no count in it.
//
// Text corrections after Fase 4 (Dave, 21 Dec 2026): no text may promise that a field is incorrect
// or uncertain when the recorded run shows no example of that (the current run has 0 incorrect, 0
// uncertain, 0 missing - see samenvatting.totaal). "One run of an AI model"/"run once" is replaced
// by "each document was run through the model once": the model-run script calls the model per
// document (see scripts/run-documentherkenning-model.mjs), not once for every document together -
// see the decision log for the comparison of the two runDatum timestamps (documents 1-5 and
// document 6, both on the same calendar day).
export const content = {
  meta: {
    title: 'AI invoice data extraction: interactive demo',
    description: 'See how an AI model reads fictional invoices and receipts: the value read per field and its status, including handwriting and unreadable fields.',
  },
  hero: {
    eyebrow: 'Demo',
    title: 'AI invoice data extraction: interactive demo',
    intro: "Pick an example document and see next to the image what an AI model read for each field, and what it does with handwriting, a stain or an invoice that doesn't add up.",
  },
  melding: {
    titel: 'What you are looking at',
    tekstSjabloon: 'The documents are fictional, made up for this demo. The AI output is real: each document was run through the model once, on {datum}, with {model}.',
  },
  noscript: 'This demo needs JavaScript to switch between documents and to highlight a field in the document. The first document and its table are shown below.',
  markeringUitleg: 'The highlight shows where the field is on the document. That is not the same as where the model looked, because we do not know that.',
  taalNotitie: 'The example documents themselves are in Dutch. The labels and explanation on this page are in English.',
  keuze: {
    groepAria: 'Choose an example document',
    scrollHint: 'Swipe sideways to see every document.',
    perDocument: {
      'factuur-01-digitaal': { naam: 'Digital invoice', lastig: 'Nothing tricky: a cleanly formatted digital document' },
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
  uitleg: {
    titel: 'What this demo shows, and what comes with it',
    paragrafen: [
      "In this test run, the model read a total of {totaalGoed} fields correctly, against {totaalFout} incorrect, {totaalOnzeker} uncertain and {totaalGemist} missing, across all example documents together. It reads what is on a document, including a handwritten correction over printed text, as with the delivery note with a correction, and flags where a field could not be read in this run instead of making up a value. Reading well is not the same as a correct document, though: on the invoice with an error, every field was read correctly and yet the total does not add up. The non-AI calculation check catches that, and a person decides what happens next.",
      'The documents are fictional, made up for this demo and cleaner and simpler than a lot of real paperwork. The AI output is real and unedited: each document was run through the model once, with the model and date shown in the notice above, with nothing corrected afterwards. A new run on the same documents could turn out differently in places, and this test says nothing about how well the same model performs on your own invoices, receipts or delivery notes.',
      "A real deployment, where AI invoice processing goes further than this test, involves more than what you see here. In practice, a person still checks part of the output, especially where something looks off or a document is hard to read. The output of AI document processing needs to connect to the existing bookkeeping or invoicing system, instead of standing on its own. And because invoices and receipts can contain personal data, such as a name or address, how that is handled needs to be settled beforehand. A different layout than these examples, or larger volumes of documents at once, can make the result turn out differently from what you see here. This demo is not a guarantee and not a benchmark for your own situation.",
      'A Fractional AI Lead helps work out whether, and how, AI invoice data extraction fits your organization: which document flows are a good fit, what that requires from the connection to existing systems, and who checks what once AI takes over part of the reading.',
    ],
  },
  faq: {
    titel: 'Frequently asked questions about this demo',
    items: [
      [
        'Is this real AI output?',
        'Yes. The output you see per document comes directly from an AI model with image recognition, which read each document once, on the date shown in the notice above the demo. Nobody corrected or polished the output afterwards.',
      ],
      [
        'Does this mean AI does not make mistakes?',
        'No. This test shows how the model read these specific documents, at this one point in time. A later run, a different document or a different layout can produce different mistakes. The model reading a field correctly here is not a guarantee that AI data extraction is error-free.',
      ],
      [
        "Why can't I upload my own document?",
        'This site is static and does not call an AI model from the page. Your own invoice or receipt does not belong here either: it could contain personal or company data that is not meant for a demo.',
      ],
      [
        'How well does this work on my documents?',
        'This demo does not show that. The result above applies to these example documents and this one run, not to invoices, receipts or delivery notes with a different layout, language or quality. How well AI invoice data extraction performs on your documents depends on what they look like and how consistent they are.',
      ],
      [
        'What is the difference with regular text recognition?',
        'Classic text recognition (OCR) turns letters on an image into text, without understanding what an invoice number, a date or a total amount is. An AI model with image recognition, like in this demo, also recognizes what kind of field something is and can link a line to an amount. That makes an AI model do more than text recognition alone, though AI still depends on how readable a document is.',
      ],
      [
        'What stays human work?',
        "Deciding what happens with a document that doesn't add up or can't be read. On the invoice with an error, the model read everything correctly, but the amounts don't add up: the check flags that, a person decides whether the invoice needs to go back. The same applies to a field that is unreadable. AI reads and flags, a person decides.",
      ],
      [
        'What gets measured if I use this demo?',
        'The demo asks for no input and stores nothing from a document. If you consent to statistics, the site measures which example document and field you look at, never the content of a document.',
      ],
    ],
  },
  meerLezen: {
    titel: 'Further reading',
    intro: 'Want to look beyond this demo?',
    items: [
      {
        id: 'finance-dashboard-demo',
        anchor: 'The AI finance dashboard',
        zin: 'shows how automatically processed invoices come together with receivables, cash flow and the month end close in one dashboard.',
      },
      {
        id: 'roi-calculator',
        anchor: 'The AI ROI calculator',
        zin: 'works out what time savings on document processing mean for your own numbers.',
      },
      {
        id: 'datafundament',
        anchor: 'The data foundation under AI',
        zin: 'looks at the data quality AI document processing needs in practice.',
      },
      {
        id: 'governance',
        anchor: 'AI governance without bureaucracy',
        zin: 'describes how to set out who reviews an uncertain or incorrect field, without it turning into red tape.',
      },
      {
        id: 'ai-agents',
        anchor: 'AI agents: what they can and cannot do',
        zin: 'sets out where AI is reliable and where a person is still needed, beyond document recognition.',
      },
    ],
  },
  cta: {
    eyebrow: 'Next step',
    title: 'Want to know if AI invoice data extraction fits your organization too?',
    body: 'A Fractional AI Lead helps work out which document flows are a good fit for AI document processing, what that requires from your existing systems, and who checks what.',
    label: 'See the Fractional AI Lead',
    note: 'No obligation',
    contactPrompt: 'Prefer to talk it through first?',
    contactLabel: 'Get in touch',
  },
};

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
// Meta title (44 characters) and meta description (121 characters): see meta below, no count in it.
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
  uitleg: {
    titel: 'What this demo shows, and what comes with it',
    paragrafen: [
      'This demo shows how AI invoice data extraction works: you pick an example document and see next to it what an AI model read for each field, including the fields it cannot read well. The documents are fictional, made up for this demo and cleaner and simpler than a lot of real paperwork. The AI output is real and unedited: one run of an AI model, with the model and date shown in the notice above, with nothing corrected afterwards. A new run on the same documents could turn out differently in places, and this test says nothing about how well the same model performs on your own invoices, receipts or delivery notes.',
      'A real deployment, where AI invoice processing goes further than this test, involves more than what you see here. In practice, a person still checks part of the output, especially where something looks off or a document is hard to read. The output of AI document processing needs to connect to the existing bookkeeping or invoicing system, instead of standing on its own. And because invoices and receipts can contain personal data, such as a name or address, how that is handled needs to be settled beforehand. A different layout than these examples, or larger volumes of documents at once, can make the result of invoice OCR turn out differently from what you see here. This demo is not a guarantee and not a benchmark for your own situation.',
      'A Fractional AI Lead helps work out whether, and how, AI invoice data extraction fits your organization: which document flows are a good fit, what that requires from the connection to existing systems, and who keeps which check once AI takes over part of the reading.',
    ],
  },
  faq: {
    titel: 'Frequently asked questions about this demo',
    items: [
      [
        'Is this real AI output?',
        'Yes. The output you see per document comes directly from one run of an AI model with image recognition, on the date shown in the notice above the demo. Nobody corrected or polished the output afterwards, not even for an incorrect or uncertain field.',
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
        'Classic text recognition (OCR) turns letters on an image into text, without understanding what an invoice number, a date or a total amount is. An AI model with image recognition, like in this demo, also recognizes what kind of field something is and can link a line to an amount. That makes AI invoice processing something different from invoice OCR without that layer of understanding, though AI still depends on how readable a document is.',
      ],
      [
        'What stays human work?',
        'Judging whether an uncertain or incorrect field is actually right, as with the document whose totals do not add up above. AI flags and reads out loud, a person decides whether the result is usable, especially for a document that falls outside the norm.',
      ],
      [
        'Is anything about a document tracked or stored?',
        'No. This demo asks for no input and stores nothing from a document. If you consent to statistics, the site can measure which example document or field you look at, never the content of a document itself.',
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
    body: 'A Fractional AI Lead helps work out which document flows are a good fit for AI document processing, what that requires from your existing systems, and who keeps the checks.',
    label: 'See Fractional AI Lead',
    note: 'No obligation',
    contactPrompt: 'Prefer to talk it through first?',
    contactLabel: 'Get in touch',
  },
};

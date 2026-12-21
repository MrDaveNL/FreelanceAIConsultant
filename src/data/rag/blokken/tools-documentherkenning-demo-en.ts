// EN RAG block, Fase 4. Same facts as the NL block (tools-documentherkenning-demo.ts), native EN.
export default {
  "pagina": "/tools/ai-invoice-data-extraction",
  "taal": "en",
  "type": "kennisbank",
  "onderwerp": "AI invoice data extraction demo",
  "vraagkop": "Does the AI invoice data extraction demo say anything about how well AI reads my own invoices?",
  "onderBestaandeKop": false,
  "antwoord": "No, the AI invoice data extraction demo runs each example document through the model once, increasing in difficulty. That result applies to those documents and that one pass per document, not to invoices, receipts or delivery notes with a different layout, language or quality, so it says nothing about how AI document processing performs on your own documents.",
  "vervolgvragen": [
    {
      "vraag": "Can I upload my own invoice to test?",
      "antwoord": "No, the AI invoice data extraction demo works only with the example documents already on the page: the page makes no call to an AI model, and your own invoice or receipt could carry personal data that is not meant for a demo.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Was the AI output in this demo corrected?",
      "antwoord": "No, in the AI invoice data extraction demo every result stands exactly as the model produced it when it read that document, with no correction afterwards.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI invoice data extraction demo by {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

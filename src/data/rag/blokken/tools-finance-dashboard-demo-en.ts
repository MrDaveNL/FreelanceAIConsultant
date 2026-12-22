// EN RAG-blok, Fase 3. Zelfde feiten als het NL-blok (tools-finance-dashboard-demo.ts), native EN.
export default {
  "pagina": "/tools/ai-finance-dashboard",
  "taal": "en",
  "type": "kennisbank",
  "onderwerp": "AI finance dashboard demo",
  "vraagkop": "What does the AI finance dashboard demo deliberately leave out?",
  "onderBestaandeKop": false,
  "antwoord": "The demo shows pre-computed signals for a fictional demo company, not a live connection to a real set of books. Data quality, connections to existing systems, and the division of roles around decisions all belong to a real implementation, but are not part of this demo.",
  "vervolgvragen": [
    {
      "vraag": "Does AI run while I look at the page?",
      "antwoord": "No. Every signal in this AI finance dashboard demo was pre-computed when the page was built, not while you are looking at it.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Is the demo connected to a real accounting system?",
      "antwoord": "No. This AI finance dashboard demo uses a fictional dataset from a made-up company, with no connection to a real set of books or a real invoicing system.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI finance dashboard demo by {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

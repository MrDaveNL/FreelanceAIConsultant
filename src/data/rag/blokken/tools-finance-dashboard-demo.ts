// RAG-blok voor de AI finance dashboard demo (planning/briefing-02-ai-finance-dashboard-demo.md,
// Fase 3). Type 'kennisbank': de tool is geen dienst, case of dienstenoverzicht, en de vraag gaat
// over de demo zelf, niet over een aanbod van Dave.
export default {
  "pagina": "/nl/tools/financieel-dashboard-met-ai",
  "type": "kennisbank",
  "onderwerp": "financieel dashboard demo",
  "vraagkop": "Wat laat de financieel dashboard demo bewust buiten beschouwing?",
  "onderBestaandeKop": false,
  "antwoord": "De demo toont vooraf berekende signaleringen bij een fictief demobedrijf, niet een live koppeling met een echte boekhouding. Datakwaliteit, koppelingen met bestaande systemen en de rolverdeling rond beslissingen horen bij een echte implementatie, maar zijn geen onderdeel van deze demo.",
  "vervolgvragen": [
    {
      "vraag": "Draait er AI terwijl ik de pagina bekijk?",
      "antwoord": "Nee. Alle signaleringen in deze financieel dashboard demo zijn vooraf berekend bij het maken van de pagina, niet terwijl je hem bekijkt.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Is de demo gekoppeld aan een echt boekhoudsysteem?",
      "antwoord": "Nee. Deze financieel dashboard demo gebruikt een fictieve dataset van een verzonnen bedrijf, zonder koppeling met een echte boekhouding of een echt facturatiesysteem.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI finance dashboard demo van {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

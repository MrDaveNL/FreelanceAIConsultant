// RAG-blok voor de AI ROI calculator (planning/Claude Code briefing 01 -
// AI-besparingsdashboard.md, Fase 3). Type 'kennisbank': de tool is geen dienst, case of
// dienstenoverzicht, en de vraag gaat over de tool zelf, niet over een aanbod van Dave.
export default {
  "pagina": "/nl/tools/ai-roi-calculator",
  "type": "kennisbank",
  "onderwerp": "AI ROI calculator",
  "vraagkop": "Wat laat de AI ROI calculator bewust buiten beschouwing?",
  "onderBestaandeKop": false,
  "antwoord": "De AI ROI calculator laat alleen zien wat er met je eigen invoer aan bespaarde uren en euro's uitkomt, los van hoe een proces daadwerkelijk wordt geautomatiseerd. Kosten van verandering, training en kwaliteitscontrole tel je dus zelf mee als je ze invult, en de uitkomst blijft een indicatie in plaats van een voorspelling.",
  "vervolgvragen": [
    {
      "vraag": "Werkt de AI ROI calculator ook voor een proces met maar één medewerker?",
      "antwoord": "Ja. De AI ROI calculator rekent per proces met het aantal medewerkers dat je zelf invult, en dat mag ook één medewerker zijn.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Kan de AI ROI calculator ook rekenen zonder dat je kosten invult?",
      "antwoord": "Ja. Laat je de eenmalige en doorlopende kosten leeg, dan toont de AI ROI calculator alleen de bespaarde uren en de bruto besparing, zonder terugverdientijd of netto resultaat.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI ROI calculator van {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

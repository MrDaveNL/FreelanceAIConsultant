// EN RAG-blok, Fase 3. Zelfde feiten als het NL-blok (tools-ai-roi-calculator.ts), native EN.
export default {
  "pagina": "/tools/ai-roi-calculator",
  "taal": "en",
  "type": "kennisbank",
  "onderwerp": "AI ROI calculator",
  "vraagkop": "What does the AI ROI calculator deliberately leave out?",
  "onderBestaandeKop": false,
  "antwoord": "The AI ROI calculator only shows what your own input works out to in saved hours and euros, separate from how a process actually gets automated. The cost of change, training and quality control counts only if you enter it yourself, and the outcome stays an indication rather than a forecast.",
  "vervolgvragen": [
    {
      "vraag": "Does the AI ROI calculator work for a process with only one employee?",
      "antwoord": "Yes. The AI ROI calculator calculates each process using the number of employees you enter yourself, and that can be a single employee.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Can the AI ROI calculator still calculate without entering any costs?",
      "antwoord": "Yes. Leave the one-time and ongoing costs blank, and the AI ROI calculator shows only the saved hours and the gross savings, without a payback time or net result.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI ROI calculator by {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

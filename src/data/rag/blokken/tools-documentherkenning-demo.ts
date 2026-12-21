// RAG-blok voor de AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md,
// Fase 4). Type 'kennisbank': de tool is geen dienst, case of dienstenoverzicht, en de vraag gaat
// over de demo zelf, niet over een aanbod van Dave.
export default {
  "pagina": "/nl/tools/factuurherkenning-met-ai",
  "type": "kennisbank",
  "onderwerp": "demo van factuurherkenning met AI",
  "vraagkop": "Zegt de demo van factuurherkenning met AI iets over hoe goed AI mijn eigen facturen leest?",
  "onderBestaandeKop": false,
  "antwoord": "Nee, bij de demo van factuurherkenning met AI is elk voorbeelddocument één keer door het model gehaald, oplopend in moeilijkheid. Die uitkomst geldt voor die documenten en die ene keer per document, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit, en zegt dus niets over hoe AI-documentverwerking bij jouw eigen documenten presteert.",
  "vervolgvragen": [
    {
      "vraag": "Kan ik mijn eigen factuur uploaden om te testen?",
      "antwoord": "Nee, de demo van factuurherkenning met AI werkt uitsluitend met de voorbeelddocumenten die er al op staan: de pagina doet geen aanroep naar een AI-model, en een eigen factuur of bon zou er persoonsgegevens in kunnen brengen die niet voor een demo bedoeld zijn.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Is de uitvoer van AI in deze demo gecorrigeerd?",
      "antwoord": "Nee, bij de demo van factuurherkenning met AI blijft elke uitkomst staan zoals het model die opleverde toen het dat document las, zonder enige correctie achteraf.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "Demo van factuurherkenning met AI, van {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

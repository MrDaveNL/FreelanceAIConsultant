// RAG-blok voor de AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md,
// Fase 4). Type 'kennisbank': de tool is geen dienst, case of dienstenoverzicht, en de vraag gaat
// over de demo zelf, niet over een aanbod van Dave.
export default {
  "pagina": "/nl/tools/factuurherkenning-met-ai",
  "type": "kennisbank",
  "onderwerp": "factuurherkenning demo",
  "vraagkop": "Zegt deze factuurherkenning demo iets over hoe goed AI mijn eigen facturen leest?",
  "onderBestaandeKop": false,
  "antwoord": "Nee, de demo toont één run van een AI-model op vaste fictieve voorbeelddocumenten, oplopend in moeilijkheid. Die uitkomst geldt voor die documenten en die ene run, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit, en zegt dus niets over hoe AI-documentverwerking bij jouw eigen documenten presteert.",
  "vervolgvragen": [
    {
      "vraag": "Kan ik mijn eigen factuur uploaden om te testen?",
      "antwoord": "Nee, de factuurherkenning demo werkt uitsluitend met de voorbeelddocumenten die er al op staan: de pagina doet geen aanroep naar een AI-model, en een eigen factuur of bon zou er persoonsgegevens in kunnen brengen die niet voor een demo bedoeld zijn.",
      "onvoorwaardelijk": true
    },
    {
      "vraag": "Is de uitvoer van AI in deze demo gecorrigeerd?",
      "antwoord": "Nee, bij de factuurherkenning demo blijft elke uitkomst staan zoals het model die opleverde in de ene vastgelegde run, ook bij een fout of onzeker veld.",
      "onvoorwaardelijk": true
    }
  ],
  "bron": {
    "tekst": "AI documentherkenning demo van {{afzender}}"
  },
  "bijgewerkt": "2026-12",
  "markup": true
};

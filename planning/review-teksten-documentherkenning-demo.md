# Review: alle zichtbare teksten, AI documentherkenning demo (Fase 4)

Platte tekst, per taal, voor review door Dave. planning/briefing-03-ai-documentherkenning-demo.md,
Fase 4. Bron: `src/data/tools/documentherkenning-demo.nl.js`, `.en.js`,
`src/data/tools/tools-overview.nl.js`, `.en.js` (de teksten hieronder zijn letterlijk uit die
bestanden gehaald, niet overgetypt).

Sjablonen met `{token}` staan er zoals ze in de content staan: het token wordt pas bij het bouwen
van de pagina gevuld, met de naam van het gekozen document, een veld of een telling uit de dataset
(zie `src/lib/documentherkenning-view.js`). Geen van de tellingen in dit bestand is dus een los
getal: ze komen allemaal uit `documentherkenning-demo-data.json` of
`documentherkenning-model-output.json`.

Geen em dash in dit bestand.

## NL: /nl/tools/factuurherkenning-met-ai

### Meta
- Title: Factuurherkenning met AI: bekijk de demo
- Description: Zie hoe een AI-model fictieve facturen en bonnen leest: per veld de gelezen waarde, de status en waar het misgaat, inclusief onleesbare velden.

### Hero
- Eyebrow: Demo
- H1: Factuurherkenning met AI: bekijk de demo
- Intro: Kies een voorbeelddocument en bekijk naast de afbeelding wat een AI-model per veld heeft gelezen, inclusief de velden die het niet goed kan lezen.

### Melding (demo-banner)
- Wat je hier ziet
- De documenten zijn fictief, bedacht voor deze demo. De uitvoer van AI is echt: één keer gedraaid op {datum}, met {model}.

### Documentkeuze
- Groepslabel: Kies een voorbeelddocument
- Scroll-hint (onder 1024 px): Veeg opzij om alle documenten te zien.
- Digitale factuur: Niets, een strak opgemaakt digitaal document
- Gescande factuur: Scheef, korrelig en met een lage resolutie gescand
- Kassabon: Gekreukt, met schaduw en een smal lettertype
- Pakbon met correctie: Een handgeschreven correctie over de gedrukte tekst
- Factuur met een fout: Het totaal klopt niet met de regels erboven
- Factuur met een vlek: Een vlek bedekt het nummer en een bedrag volledig

### Markering, tabel en rekencontrole
- Markeringuitleg: De markering toont waar het veld op het document staat. Dat is niet hetzelfde als waar het model naar keek, want dat weten we niet.
- Tabelkoppen: Veld, Gelezen, Status
- Scroll-hint (onder 1024 px): Veeg opzij om alle kolommen te zien.
- Rekencontrole, klopt: De rekencontrole zonder AI klopt: de bedragen tellen op.
- Rekencontrole, fout: De rekencontrole zonder AI is mislukt: de bedragen tellen niet op.
- Rekencontrole, niet van toepassing: De rekencontrole zonder AI is hier niet van toepassing: er zijn geen bedragen om te controleren.
- Mens beslist hier: Een mens beslist hier verder: dit gaat niet vanzelf door.
- Ruwe uitvoer, schakelaar: Toon de ruwe uitvoer van het model

### Samenvatting per document
- H2: Samenvatting per document
- Koppen: Document, Goed, Fout, Onzeker, Gemist, Rekencontrole
- Geen fout (sjabloon): In deze proef kwam geen fout of onzeker veld voor.
- Met fout (sjabloon): In deze proef waren {fout} velden fout, {onzeker} onzeker en {gemist} gemist.

### Uitleg onder de demo
- H2: Wat deze demo laat zien, en wat erbij komt kijken
- Deze demo laat zien hoe factuurherkenning met AI werkt: je kiest een voorbeelddocument en ziet ernaast wat een AI-model per veld heeft gelezen, inclusief de velden die het niet goed kan lezen. De documenten zijn fictief, bedacht voor deze demo en schoner en eenvoudiger dan veel echte post. De uitvoer van AI is wel echt en onbewerkt: één run van een AI-model, met het model en de datum in de melding hierboven, zonder dat er achteraf iets aan is gecorrigeerd. Een nieuwe run op dezelfde documenten kan op onderdelen anders uitvallen, en deze proef zegt niets over hoe goed hetzelfde model werkt op jouw eigen facturen, bonnen of pakbonnen.
- In een echte situatie, waarin facturen automatisch verwerken verder gaat dan deze proef, komt er meer bij kijken. Een mens controleert in de praktijk nog een deel van de uitkomsten, vooral bij een afwijking of een laag leesbaarheidsniveau. De uitvoer van AI-documentverwerking moet gekoppeld worden aan de bestaande boekhouding of het facturatiesysteem, in plaats van op zichzelf te staan. En omdat facturen en bonnen persoonsgegevens kunnen bevatten, zoals een naam of adres, hoort de omgang daarmee vooraf geregeld te zijn. Andere opmaak dan in deze voorbeelden, of grotere aantallen documenten tegelijk, kunnen het resultaat van facturen scannen met AI weer anders maken dan wat je hier ziet. Deze demo geeft dan ook geen garantie en geen benchmark voor jouw situatie.
- Een Fractional AI Lead helpt bepalen of, en hoe, factuurherkenning met AI in jouw organisatie past: welke documentstromen zich ervoor lenen, wat dat vraagt van de koppeling met bestaande systemen, en wie welke controle houdt zodra AI een deel van het lezen overneemt.

### FAQ: Veelgestelde vragen over deze demo
- V: Is dit echte AI-uitvoer?
  A: Ja. De uitvoer die je per document ziet komt rechtstreeks uit één run van een AI-model met beeldherkenning, op de datum die in de melding boven de demo staat. Niemand heeft de uitvoer achteraf gecorrigeerd of mooier gemaakt, ook niet bij een fout of onzeker veld.
- V: Betekent dit dat AI geen fouten maakt?
  A: Nee. Deze proef laat zien hoe het model bij deze documenten heeft gelezen, op dit ene moment. Een volgende run, een ander document of een andere opmaak kan andere fouten opleveren. Dat een model hier een veld goed las, is geen garantie dat AI-documentverwerking foutloos is.
- V: Waarom kan ik geen eigen document uploaden?
  A: Deze site is statisch en roept vanaf de pagina geen AI-model aan. Een eigen factuur of bon hoort hier bovendien niet thuis: die kan persoonsgegevens of bedrijfsgegevens bevatten die niet voor een demo zijn bedoeld.
- V: Hoe goed werkt dit op mijn documenten?
  A: Dat laat deze demo niet zien. De uitkomst hierboven geldt voor deze voorbeelddocumenten en deze ene run, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit. Hoe goed factuurherkenning met AI bij jouw documenten werkt, hangt af van hoe die eruitzien en hoe consistent ze zijn.
- V: Wat is het verschil met gewone tekstherkenning?
  A: Klassieke tekstherkenning (OCR) zet letters op een beeld om in tekst, zonder te begrijpen wat een factuurnummer, een datum of een totaalbedrag is. Een AI-model met beeldherkenning, zoals in deze demo, herkent ook welk veld iets is en kan een regel aan een bedrag koppelen. Dat maakt facturen scannen met AI iets anders dan OCR facturen zonder die laag van begrip, al blijft ook AI daarbij afhankelijk van hoe leesbaar een document is.
- V: Wat blijft mensenwerk?
  A: Beoordelen of een onzeker of fout veld klopt, zoals bij het document met de niet kloppende rekensom hierboven. AI signaleert en leest voor, een mens beslist of de uitkomst bruikbaar is, vooral bij een document dat van de norm afwijkt.
- V: Wordt er iets van een document gevolgd of opgeslagen?
  A: Nee. Deze demo vraagt geen invoer en slaat niets van een document op. Geef je toestemming voor statistieken, dan kan de site meten welk voorbeelddocument of welk veld je bekijkt, nooit de inhoud van een document zelf.

### Meer lezen: Meer lezen en verder kijken
- Wil je verder kijken dan deze demo?
- Het financieel dashboard met AI laat zien hoe automatisch verwerkte facturen samenkomen met debiteuren, cashflow en de maandafsluiting in één dashboard.
- De AI ROI calculator rekent door wat tijdwinst op documentverwerking betekent voor jouw eigen cijfers.
- Het datafundament onder AI gaat in op de datakwaliteit die AI-documentverwerking in de praktijk nodig heeft.
- AI-governance zonder bureaucratie beschrijft hoe je vastlegt wie een onzeker of fout veld beoordeelt, zonder dat het stroperig wordt.
- AI-agents: wat ze wel en niet kunnen zet op een rij waar AI betrouwbaar in is en waar een mens nodig blijft, ook buiten documentherkenning.

### CTA
- Eyebrow: Volgende stap
- Titel: Wil je weten of factuurherkenning met AI ook voor jouw organisatie werkt?
- Body: Een Fractional AI Lead helpt bepalen welke documentstromen zich lenen voor AI-documentverwerking, wat dat vraagt van je bestaande systemen, en wie de controle houdt.
- Knop: Bekijk Fractional AI Lead
- Note: Vrijblijvend
- Contact-zin: Liever eerst even sparren? Neem contact op

### Noscript
- Deze demo heeft JavaScript nodig om tussen documenten te wisselen en een veld in het document te markeren. Hieronder staat het eerste document met zijn tabel.

## EN: /tools/ai-invoice-data-extraction

### Meta
- Title: AI invoice data extraction: interactive demo
- Description: See how an AI model reads fictional invoices and receipts, with a correct/wrong status per field and where it goes wrong.

### Hero
- Eyebrow: Demo
- H1: AI invoice data extraction: interactive demo
- Intro: Pick an example document and see next to the image what an AI model read for each field, including the fields it cannot read well.

### Melding (demo-banner)
- What you are looking at
- The documents are fictional, made up for this demo. The AI output is real: run once on {datum}, with {model}.
- Language note: The example documents themselves are in Dutch. The labels and explanation on this page are in English.

### Document choice
- Group label: Choose an example document
- Scroll hint (below 1024 px): Swipe sideways to see every document.
- Digital invoice: Nothing, a cleanly formatted digital document
- Scanned invoice: Scanned crooked, grainy and at a low resolution
- Receipt: Creased, with a shadow and a narrow typeface
- Delivery note with a correction: A handwritten correction over the printed text
- Invoice with an error: The total does not match the line items above
- Invoice with a stain: A stain fully covers the number and one amount

### Highlight, table and calculation check
- Highlight explanation: The highlight shows where the field is on the document. That is not the same as where the model looked, because we do not know that.
- Table headers: Field, Read, Status
- Scroll hint (below 1024 px): Swipe sideways to see every column.
- Calculation check, passes: The non-AI calculation check passes: the amounts add up.
- Calculation check, fails: The non-AI calculation check failed: the amounts do not add up.
- Calculation check, not applicable: The non-AI calculation check does not apply here: there are no amounts to check.
- Human decides here: A human decides here: this does not continue automatically.
- Raw output toggle: Show the model's raw output

### Summary per document
- H2: Summary per document
- Headers: Document, Correct, Incorrect, Uncertain, Missing, Calculation check
- No errors (template): In this test run, no field came back incorrect or uncertain.
- With errors (template): In this test run, {fout} fields were incorrect, {onzeker} uncertain and {gemist} missing.

### Explanation below the demo
- H2: What this demo shows, and what comes with it
- This demo shows how AI invoice data extraction works: you pick an example document and see next to it what an AI model read for each field, including the fields it cannot read well. The documents are fictional, made up for this demo and cleaner and simpler than a lot of real paperwork. The AI output is real and unedited: one run of an AI model, with the model and date shown in the notice above, with nothing corrected afterwards. A new run on the same documents could turn out differently in places, and this test says nothing about how well the same model performs on your own invoices, receipts or delivery notes.
- A real deployment, where AI invoice processing goes further than this test, involves more than what you see here. In practice, a person still checks part of the output, especially where something looks off or a document is hard to read. The output of AI document processing needs to connect to the existing bookkeeping or invoicing system, instead of standing on its own. And because invoices and receipts can contain personal data, such as a name or address, how that is handled needs to be settled beforehand. A different layout than these examples, or larger volumes of documents at once, can make the result of invoice OCR turn out differently from what you see here. This demo is not a guarantee and not a benchmark for your own situation.
- A Fractional AI Lead helps work out whether, and how, AI invoice data extraction fits your organization: which document flows are a good fit, what that requires from the connection to existing systems, and who keeps which check once AI takes over part of the reading.

### FAQ: Frequently asked questions about this demo
- Q: Is this real AI output?
  A: Yes. The output you see per document comes directly from one run of an AI model with image recognition, on the date shown in the notice above the demo. Nobody corrected or polished the output afterwards, not even for an incorrect or uncertain field.
- Q: Does this mean AI does not make mistakes?
  A: No. This test shows how the model read these specific documents, at this one point in time. A later run, a different document or a different layout can produce different mistakes. The model reading a field correctly here is not a guarantee that AI data extraction is error-free.
- Q: Why can't I upload my own document?
  A: This site is static and does not call an AI model from the page. Your own invoice or receipt does not belong here either: it could contain personal or company data that is not meant for a demo.
- Q: How well does this work on my documents?
  A: This demo does not show that. The result above applies to these example documents and this one run, not to invoices, receipts or delivery notes with a different layout, language or quality. How well AI invoice data extraction performs on your documents depends on what they look like and how consistent they are.
- Q: What is the difference with regular text recognition?
  A: Classic text recognition (OCR) turns letters on an image into text, without understanding what an invoice number, a date or a total amount is. An AI model with image recognition, like in this demo, also recognizes what kind of field something is and can link a line to an amount. That makes AI invoice processing something different from invoice OCR without that layer of understanding, though AI still depends on how readable a document is.
- Q: What stays human work?
  A: Judging whether an uncertain or incorrect field is actually right, as with the document whose totals do not add up above. AI flags and reads out loud, a person decides whether the result is usable, especially for a document that falls outside the norm.
- Q: Is anything about a document tracked or stored?
  A: No. This demo asks for no input and stores nothing from a document. If you consent to statistics, the site can measure which example document or field you look at, never the content of a document itself.

### Further reading
- Want to look beyond this demo?
- The AI finance dashboard shows how automatically processed invoices come together with receivables, cash flow and the month end close in one dashboard.
- The AI ROI calculator works out what time savings on document processing mean for your own numbers.
- The data foundation under AI looks at the data quality AI document processing needs in practice.
- AI governance without bureaucracy describes how to set out who reviews an uncertain or incorrect field, without it turning into red tape.
- AI agents: what they can and cannot do sets out where AI is reliable and where a person is still needed, beyond document recognition.

### CTA
- Eyebrow: Next step
- Title: Want to know if AI invoice data extraction fits your organization too?
- Body: A Fractional AI Lead helps work out which document flows are a good fit for AI document processing, what that requires from your existing systems, and who keeps the checks.
- Button: See Fractional AI Lead
- Note: No obligation
- Contact line: Prefer to talk it through first? Get in touch

### Noscript
- This demo needs JavaScript to switch between documents and to highlight a field in the document. The first document and its table are shown below.

## NL: /nl/tools (overzicht, derde kaart)

- Naam: Factuurherkenning met AI
- Zin: Bekijk een demo met fictieve facturen en bonnen van wat een AI-model goed leest, inclusief de velden die het niet goed kan lezen.
- Label: demo

## EN: /tools (overview, third card)

- Naam: AI invoice data extraction
- Zin: See a demo with fictional invoices and receipts of what an AI model reads correctly, including the fields it cannot read well.
- Label: demo

## RAG-blok (src/data/rag/blokken/tools-documentherkenning-demo.ts / -en.ts)

### NL

- Vraag: Zegt deze factuurherkenning demo iets over hoe goed AI mijn eigen facturen leest?
- Antwoord: Nee, de demo toont één run van een AI-model op vaste fictieve voorbeelddocumenten, oplopend in moeilijkheid. Die uitkomst geldt voor die documenten en die ene run, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit, en zegt dus niets over hoe AI-documentverwerking bij jouw eigen documenten presteert.
- Vervolgvraag: Kan ik mijn eigen factuur uploaden om te testen?
  Antwoord: Nee, de factuurherkenning demo werkt uitsluitend met de voorbeelddocumenten die er al op staan: de pagina doet geen aanroep naar een AI-model, en een eigen factuur of bon zou er persoonsgegevens in kunnen brengen die niet voor een demo bedoeld zijn.
- Vervolgvraag: Is de uitvoer van AI in deze demo gecorrigeerd?
  Antwoord: Nee, bij de factuurherkenning demo blijft elke uitkomst staan zoals het model die opleverde in de ene vastgelegde run, ook bij een fout of onzeker veld.
- Bronregel: AI documentherkenning demo van {{afzender}}

### EN

- Question: Does the AI invoice data extraction demo say anything about how well AI reads my own invoices?
- Answer: No, the demo shows one run of an AI model on fixed fictional example documents, increasing in difficulty. That result applies to those documents and that one run, not to invoices, receipts or delivery notes with a different layout, language or quality, so it says nothing about how AI document processing performs on your own documents.
- Follow-up: Can I upload my own invoice to test?
  Answer: No, the AI invoice data extraction demo works only with the example documents already on the page: the page makes no call to an AI model, and your own invoice or receipt could carry personal data that is not meant for a demo.
- Follow-up: Was the AI output in this demo corrected?
  Answer: No, in the AI invoice data extraction demo every result stands as the model produced it in the one recorded run, even where a field is incorrect or uncertain.
- Source line: AI invoice data extraction demo by {{afzender}}

## Zinnen uit het linkvoorstel (planning/voorstel-interne-links-documentherkenning-demo.md)

Niet uitgevoerd, alleen ter review. Zie dat bestand voor de volledige onderbouwing per link.

1. Vanaf de finance dashboard demo (NL), paneel Factuurverwerking: "Hoe dat lezen er in de praktijk uitziet, inclusief waar het misgaat, laat de factuurherkenning demo zien." (ankertekst: "de factuurherkenning demo")
2. Vanaf de finance dashboard demo (EN), paneel Factuurverwerking: "What that reading looks like in practice, including where it goes wrong, is shown in the AI invoice data extraction demo." (anchor: "the AI invoice data extraction demo")
3. Vanaf de AI ROI calculator (NL): "laat in een demo zien hoe AI facturen en bonnen leest, inclusief waar dat misgaat." (ankertekst: "De factuurherkenning demo")
4. Vanaf de AI ROI calculator (EN): "shows in a demo how AI reads invoices and receipts, including where it gets it wrong." (anchor: "The AI invoice data extraction demo")
5. Vanaf de dienstenpagina Fractional AI Lead (NL): "Hoe dat eruitziet bij het lezen van documenten, laat de factuurherkenning demo zien." (ankertekst: "de factuurherkenning demo")
6. Vanaf de dienstenpagina Fractional AI Lead (EN): "What that looks like for reading documents is shown in the AI invoice data extraction demo." (anchor: "the AI invoice data extraction demo")
7. Vanaf "AI-agents: wat ze wel en niet kunnen" (NL): "De factuurherkenning demo laat dat verschil concreet zien: dezelfde AI leest het ene veld goed en het andere fout of onzeker, op hetzelfde document." (ankertekst: "De factuurherkenning demo")
8. Vanaf "AI agents: what they can and cannot do" (EN): "The AI invoice data extraction demo shows that difference concretely: the same AI reads one field correctly and another incorrectly or uncertainly, on the same document." (anchor: "The AI invoice data extraction demo")

# Review: alle zichtbare teksten, AI documentherkenning demo (Fase 4, na tekstcorrecties)

Platte tekst, per taal, voor review door Dave. planning/briefing-03-ai-documentherkenning-demo.md,
Fase 4, bijgewerkt na de tekstcorrecties van 21 dec 2026 (zie planning/decisions-
documentherkenning-demo.md). Bron: `src/data/tools/documentherkenning-demo.nl.js`, `.en.js`,
`src/data/tools/tools-overview.nl.js`, `.en.js` (de teksten hieronder zijn letterlijk uit die
bestanden gehaald, niet overgetypt).

Sjablonen met `{token}` staan er zoals ze in de content staan: het token wordt pas bij het bouwen
van de pagina gevuld, met de naam van het gekozen document, een veld of een telling uit de dataset
(zie `src/lib/documentherkenning-view.js`). De eerste alinea van de uitlegsectie gebruikt vier
nieuwe tokens (`{totaalGoed}`, `{totaalFout}`, `{totaalOnzeker}`, `{totaalGemist}`), gevuld in de
paginabestanden zelf met `bouwSamenvattingPerDocument` - in de huidige, vastgelegde run: 105 goed,
0 fout, 0 onzeker, 0 gemist. Geen van de tellingen in dit bestand is dus een los getal: ze komen
allemaal uit `documentherkenning-demo-data.json` of `documentherkenning-model-output.json`.

Geen em dash in dit bestand.

## NL: /nl/tools/factuurherkenning-met-ai

### Meta
- Title: Factuurherkenning met AI: bekijk de demo
- Description: Bekijk hoe een AI-model fictieve facturen en bonnen leest: per veld de gelezen waarde en de status, ook bij handschrift en onleesbare velden.

### Hero
- Eyebrow: Demo
- H1: Factuurherkenning met AI: bekijk de demo
- Intro: Kies een voorbeelddocument en bekijk naast de afbeelding wat een AI-model per veld heeft gelezen, en wat het doet met handschrift, een vlek of een factuur die niet klopt.

### Melding (demo-banner)
- Wat je hier ziet
- De documenten zijn fictief, bedacht voor deze demo. De uitvoer van AI is echt: elk document is één keer door het model gehaald, op {datum}, met {model}.

### Documentkeuze
- Groepslabel: Kies een voorbeelddocument
- Scroll-hint (onder 1024 px): Veeg opzij om alle documenten te zien.
- Digitale factuur: Niets lastigs: een strak opgemaakt digitaal document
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
- In deze proef las het model in totaal {totaalGoed} velden goed, {totaalFout} fout, {totaalOnzeker} onzeker en {totaalGemist} gemist, over alle voorbeelddocumenten samen. Het leest wat er op een document staat, ook een handgeschreven correctie over gedrukte tekst, zoals bij de pakbon met correctie, en meldt waar een veld in deze run niet te lezen was in plaats van een waarde te verzinnen. Goed lezen is overigens niet hetzelfde als een goed document: op de factuur met een fout zijn alle velden correct gelezen en toch klopt het totaal niet. De rekencontrole zonder AI vindt dat, en een mens beslist wat daarmee gebeurt.
- De documenten zijn fictief, bedacht voor deze demo en schoner en eenvoudiger dan veel echte post. De uitvoer van AI is wel echt en onbewerkt: elk document is één keer door het model gehaald, met het model en de datum in de melding hierboven, zonder dat er achteraf iets aan is gecorrigeerd. Een nieuwe run op dezelfde documenten kan op onderdelen anders uitvallen, en deze proef zegt niets over hoe goed hetzelfde model werkt op jouw eigen facturen, bonnen of pakbonnen.
- In een echte situatie, waarin facturen automatisch verwerken verder gaat dan deze proef, komt er meer bij kijken. Een mens controleert in de praktijk nog een deel van de uitkomsten, vooral bij een afwijking of een slecht leesbaar document. De uitvoer van AI-documentverwerking moet gekoppeld worden aan de bestaande boekhouding of het facturatiesysteem, in plaats van op zichzelf te staan. En omdat facturen en bonnen persoonsgegevens kunnen bevatten, zoals een naam of adres, hoort de omgang daarmee vooraf geregeld te zijn. Andere opmaak dan in deze voorbeelden, of grotere aantallen documenten tegelijk, kunnen de uitkomst anders maken dan wat je hier ziet. Deze demo geeft dan ook geen garantie en geen benchmark voor jouw situatie.
- Een Fractional AI Lead helpt bepalen of, en hoe, factuurherkenning met AI in jouw organisatie past: welke documentstromen zich ervoor lenen, wat dat vraagt van de koppeling met bestaande systemen, en wie welke controle houdt zodra AI een deel van het lezen overneemt.

### FAQ: Veelgestelde vragen over deze demo
- V: Is dit echte AI-uitvoer?
  A: Ja. De uitvoer die je per document ziet komt rechtstreeks van een AI-model met beeldherkenning, dat elk document één keer heeft gelezen op de datum die in de melding boven de demo staat. Niemand heeft de uitvoer achteraf gecorrigeerd of mooier gemaakt.
- V: Betekent dit dat AI geen fouten maakt?
  A: Nee. Deze proef laat zien hoe het model bij deze documenten heeft gelezen, op dit ene moment. Een volgende run, een ander document of een andere opmaak kan andere fouten opleveren. Dat een model hier een veld goed las, is geen garantie dat AI-documentverwerking foutloos is.
- V: Waarom kan ik geen eigen document uploaden?
  A: Deze site is statisch en roept vanaf de pagina geen AI-model aan. Een eigen factuur of bon hoort hier bovendien niet thuis: die kan persoonsgegevens of bedrijfsgegevens bevatten die niet voor een demo zijn bedoeld.
- V: Hoe goed werkt dit op mijn documenten?
  A: Dat laat deze demo niet zien. De uitkomst hierboven geldt voor deze voorbeelddocumenten en deze ene run, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit. Hoe goed factuurherkenning met AI bij jouw documenten werkt, hangt af van hoe die eruitzien en hoe consistent ze zijn.
- V: Wat is het verschil met gewone tekstherkenning?
  A: Klassieke tekstherkenning (OCR) zet letters op een beeld om in tekst, zonder te begrijpen wat een factuurnummer, een datum of een totaalbedrag is. Een AI-model met beeldherkenning, zoals in deze demo, herkent ook welk veld iets is en kan een regel aan een bedrag koppelen. Daarmee doet een AI-model meer dan alleen tekst herkennen, al blijft ook AI afhankelijk van hoe leesbaar een document is.
- V: Wat blijft mensenwerk?
  A: Beslissen wat er gebeurt met een document dat niet klopt of niet te lezen is. Op de factuur met een fout las het model alles correct, maar tellen de bedragen niet op: de controle signaleert dat, een mens bepaalt of de factuur terug moet. Hetzelfde geldt voor een veld dat onleesbaar is. AI leest en signaleert, een mens beslist.
- V: Wat wordt er gemeten als ik deze demo gebruik?
  A: De demo vraagt geen invoer en slaat niets van een document op. Geef je toestemming voor statistieken, dan meet de site welk voorbeelddocument en welk veld je bekijkt, nooit de inhoud van een document.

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
- Knop: Bekijk de Fractional AI Lead
- Note: Vrijblijvend
- Contact-zin: Liever eerst even sparren? Neem contact op

### Noscript
- Deze demo heeft JavaScript nodig om tussen documenten te wisselen en een veld in het document te markeren. Hieronder staat het eerste document met zijn tabel.

## EN: /tools/ai-invoice-data-extraction

### Meta
- Title: AI invoice data extraction: interactive demo
- Description: See how an AI model reads fictional invoices and receipts: the value read per field and its status, including handwriting and unreadable fields.

### Hero
- Eyebrow: Demo
- H1: AI invoice data extraction: interactive demo
- Intro: Pick an example document and see next to the image what an AI model read for each field, and what it does with handwriting, a stain or an invoice that doesn't add up.

### Melding (demo-banner)
- What you are looking at
- The documents are fictional, made up for this demo. The AI output is real: each document was run through the model once, on {datum}, with {model}.
- Language note: The example documents themselves are in Dutch. The labels and explanation on this page are in English.

### Document choice
- Group label: Choose an example document
- Scroll hint (below 1024 px): Swipe sideways to see every document.
- Digital invoice: Nothing tricky: a cleanly formatted digital document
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
- In this test run, the model read a total of {totaalGoed} fields correctly, against {totaalFout} incorrect, {totaalOnzeker} uncertain and {totaalGemist} missing, across all example documents together. It reads what is on a document, including a handwritten correction over printed text, as with the delivery note with a correction, and flags where a field could not be read in this run instead of making up a value. Reading well is not the same as a correct document, though: on the invoice with an error, every field was read correctly and yet the total does not add up. The non-AI calculation check catches that, and a person decides what happens next.
- The documents are fictional, made up for this demo and cleaner and simpler than a lot of real paperwork. The AI output is real and unedited: each document was run through the model once, with the model and date shown in the notice above, with nothing corrected afterwards. A new run on the same documents could turn out differently in places, and this test says nothing about how well the same model performs on your own invoices, receipts or delivery notes.
- A real deployment, where AI invoice processing goes further than this test, involves more than what you see here. In practice, a person still checks part of the output, especially where something looks off or a document is hard to read. The output of AI document processing needs to connect to the existing bookkeeping or invoicing system, instead of standing on its own. And because invoices and receipts can contain personal data, such as a name or address, how that is handled needs to be settled beforehand. A different layout than these examples, or larger volumes of documents at once, can make the result turn out differently from what you see here. This demo is not a guarantee and not a benchmark for your own situation.
- A Fractional AI Lead helps work out whether, and how, AI invoice data extraction fits your organization: which document flows are a good fit, what that requires from the connection to existing systems, and who checks what once AI takes over part of the reading.

### FAQ: Frequently asked questions about this demo
- Q: Is this real AI output?
  A: Yes. The output you see per document comes directly from an AI model with image recognition, which read each document once, on the date shown in the notice above the demo. Nobody corrected or polished the output afterwards.
- Q: Does this mean AI does not make mistakes?
  A: No. This test shows how the model read these specific documents, at this one point in time. A later run, a different document or a different layout can produce different mistakes. The model reading a field correctly here is not a guarantee that AI data extraction is error-free.
- Q: Why can't I upload my own document?
  A: This site is static and does not call an AI model from the page. Your own invoice or receipt does not belong here either: it could contain personal or company data that is not meant for a demo.
- Q: How well does this work on my documents?
  A: This demo does not show that. The result above applies to these example documents and this one run, not to invoices, receipts or delivery notes with a different layout, language or quality. How well AI invoice data extraction performs on your documents depends on what they look like and how consistent they are.
- Q: What is the difference with regular text recognition?
  A: Classic text recognition (OCR) turns letters on an image into text, without understanding what an invoice number, a date or a total amount is. An AI model with image recognition, like in this demo, also recognizes what kind of field something is and can link a line to an amount. That makes an AI model do more than text recognition alone, though AI still depends on how readable a document is.
- Q: What stays human work?
  A: Deciding what happens with a document that doesn't add up or can't be read. On the invoice with an error, the model read everything correctly, but the amounts don't add up: the check flags that, a person decides whether the invoice needs to go back. The same applies to a field that is unreadable. AI reads and flags, a person decides.
- Q: What gets measured if I use this demo?
  A: The demo asks for no input and stores nothing from a document. If you consent to statistics, the site measures which example document and field you look at, never the content of a document.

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
- Body: A Fractional AI Lead helps work out which document flows are a good fit for AI document processing, what that requires from your existing systems, and who checks what.
- Button: See the Fractional AI Lead
- Note: No obligation
- Contact line: Prefer to talk it through first? Get in touch

### Noscript
- This demo needs JavaScript to switch between documents and to highlight a field in the document. The first document and its table are shown below.

## NL: /nl/tools (overzicht, derde kaart)

- Naam: Factuurherkenning met AI
- Zin: Bekijk een demo met fictieve facturen en bonnen: wat een AI-model per veld leest, ook bij handschrift en onleesbare velden.
- Label: demo

## EN: /tools (overview, third card)

- Naam: AI invoice data extraction
- Zin: See a demo with fictional invoices and receipts: what an AI model reads per field, including handwriting and unreadable fields.
- Label: demo

## RAG-blok (src/data/rag/blokken/tools-documentherkenning-demo.ts / -en.ts)

### NL

- Onderwerp: demo van factuurherkenning met AI
- Vraag: Zegt de demo van factuurherkenning met AI iets over hoe goed AI mijn eigen facturen leest?
- Antwoord: Nee, bij de demo van factuurherkenning met AI is elk voorbeelddocument één keer door het model gehaald, oplopend in moeilijkheid. Die uitkomst geldt voor die documenten en die ene keer per document, niet voor facturen, bonnen of pakbonnen met een andere opmaak, taal of kwaliteit, en zegt dus niets over hoe AI-documentverwerking bij jouw eigen documenten presteert.
- Vervolgvraag: Kan ik mijn eigen factuur uploaden om te testen?
  Antwoord: Nee, de demo van factuurherkenning met AI werkt uitsluitend met de voorbeelddocumenten die er al op staan: de pagina doet geen aanroep naar een AI-model, en een eigen factuur of bon zou er persoonsgegevens in kunnen brengen die niet voor een demo bedoeld zijn.
- Vervolgvraag: Is de uitvoer van AI in deze demo gecorrigeerd?
  Antwoord: Nee, bij de demo van factuurherkenning met AI blijft elke uitkomst staan zoals het model die opleverde toen het dat document las, zonder enige correctie achteraf.
- Bronregel: Demo van factuurherkenning met AI, van {{afzender}}

### EN

- Topic: AI invoice data extraction demo
- Question: Does the AI invoice data extraction demo say anything about how well AI reads my own invoices?
- Answer: No, the AI invoice data extraction demo runs each example document through the model once, increasing in difficulty. That result applies to those documents and that one pass per document, not to invoices, receipts or delivery notes with a different layout, language or quality, so it says nothing about how AI document processing performs on your own documents.
- Follow-up: Can I upload my own invoice to test?
  Answer: No, the AI invoice data extraction demo works only with the example documents already on the page: the page makes no call to an AI model, and your own invoice or receipt could carry personal data that is not meant for a demo.
- Follow-up: Was the AI output in this demo corrected?
  Answer: No, in the AI invoice data extraction demo every result stands exactly as the model produced it when it read that document, with no correction afterwards.
- Source line: AI invoice data extraction demo by {{afzender}}

## Zinnen uit het linkvoorstel (planning/voorstel-interne-links-documentherkenning-demo.md)

Niet uitgevoerd, alleen ter review. Zie dat bestand voor de volledige onderbouwing per link. Het
eerdere voorstel vanaf het inzicht "AI-agents: wat ze wel en niet kunnen" is geschrapt (zie dat
bestand): de voorgestelde zin beloofde een fout of onzeker veld dat de vastgelegde run niet
toont.

1. Vanaf de finance dashboard demo (NL), paneel Factuurverwerking: "Hoe dat lezen er in de praktijk uitziet, ook bij handschrift of een onleesbaar veld, laat de demo van factuurherkenning met AI zien." (ankertekst: "de demo van factuurherkenning met AI")
2. Vanaf de finance dashboard demo (EN), paneel Factuurverwerking: "What that reading looks like in practice, including with handwriting or an unreadable field, is shown in the AI invoice data extraction demo." (anchor: "the AI invoice data extraction demo")
3. Vanaf de AI ROI calculator (NL): "laat in een demo zien hoe AI facturen en bonnen leest, ook bij handschrift of een onleesbaar veld." (ankertekst: "De demo van factuurherkenning met AI")
4. Vanaf de AI ROI calculator (EN): "shows in a demo how AI reads invoices and receipts, including with handwriting or an unreadable field." (anchor: "The AI invoice data extraction demo")
5. Vanaf de dienstenpagina Fractional AI Lead (NL): "Hoe dat eruitziet bij het lezen van documenten, laat de demo van factuurherkenning met AI zien." (ankertekst: "de demo van factuurherkenning met AI")
6. Vanaf de dienstenpagina Fractional AI Lead (EN): "What that looks like for reading documents is shown in the AI invoice data extraction demo." (anchor: "the AI invoice data extraction demo")

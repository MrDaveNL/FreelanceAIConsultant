# Review: alle zichtbare teksten, AI finance dashboard demo (Fase 3)

Platte tekst, per taal, voor review door Dave. planning/briefing-02-ai-finance-dashboard-demo.md,
Fase 3, bijgewerkt na de tekstcorrectieronde en na de demo-melding-correctie in Fase 4 (zie
planning/decisions-finance-dashboard-demo.md, Fase 4, "Demo-melding en FAQ"). Bron:
`src/data/tools/finance-dashboard-demo.nl.js`, `.en.js`, `src/data/tools/tools-overview.nl.js`,
`.en.js` (de teksten hieronder zijn letterlijk uit die bestanden gehaald, niet overgetypt).

Sjablonen met `{token}` staan er zoals ze in de content staan: het token wordt pas bij het bouwen
van de pagina met een cijfer uit de dataset gevuld (zie `vulSjabloon` in `FinanceDashboard.astro`).
De kerncijfers zelf tonen dus wel een getal op de pagina; de tekst eromheen staat hier in zijn
sjabloonvorm, zodat die herbruikbaar is voor elke maand.

Geen em dash in dit bestand.

## NL: /nl/tools/financieel-dashboard-met-ai

### Meta
- Title: Financieel dashboard met AI: bekijk de demo
- Description: Demo van een financieel dashboard met AI: facturen, debiteuren, cashflow en maandafsluiting van een fictief bedrijf, met vooraf berekende signaleringen.

### Hero
- Eyebrow: Demo
- H1: Financieel dashboard met AI: bekijk de demo
- Intro: Deze demo laat zien hoe een financieel dashboard met AI-ondersteuning eruitziet bij een fictief demobedrijf. Je ziet facturen, debiteuren, cashflow, afwijkingen en de maandafsluiting, steeds met een signalering, de reden erachter en de beslissing die bij een mens blijft liggen. Zo zie je waar AI in finance werk kan overnemen, en wat bewust mensenwerk blijft.

### Melding (demo-banner)
- Dit is een demo
- Alle cijfers op deze pagina zijn fictief, van een verzonnen demobedrijf. De signaleringen zijn vooraf berekend, niet live gegenereerd door AI. De demo vraagt geen invoer en slaat niets van je op. Geef je toestemming voor statistieken, dan meet de site hoe de demo wordt gebruikt, bijvoorbeeld welke kaart, periode of welk scenario je bekijkt, nooit de cijfers zelf.

### Kerncijfers (labels)
- Omzet
- Openstaand bij debiteuren
- Gemiddelde betaaltermijn
- Automatisch verwerkte facturen
- Maandafsluiting met AI-ondersteuning

### Kaart: Factuurverwerking
- Samenvatting (sjabloon): In {maand} zijn {totaal} facturen binnengekomen. AI verwerkte er {automatisch} automatisch ({percentage}); de resterende {controle} gingen met een reden naar een mens.
- Wat doet AI hier: AI leest elke factuur, vergelijkt het bedrag met de order en herkent dubbele of onbekende leveranciers. Bij twijfel gaat de factuur naar een mens.

### Kaart: Debiteuren
- Samenvatting (sjabloon): In {maand} staat er in totaal {totaal} open bij debiteuren, verdeeld over {aantalOpenPosten} posten. Het grootste deel, {percentageJongsteKlasse}, staat nog maar {jongsteKlasse} open.
- Wat doet AI hier: AI houdt de ouderdom van elke openstaande post bij en stelt een prioriteitenlijst samen, met per post een voorgestelde vervolgstap. Of en hoe er contact wordt opgenomen beslist een mens.

### Kaart: Cashflow
- Samenvatting, scenario op tijd (sjabloon): Betalen klanten zoals nu, dan blijft het saldo in alle {aantalWeken} prognoseweken boven de buffer van {buffer}.
- Samenvatting, scenario vertraagd (sjabloon): Betalen klanten gemiddeld een week later, dan zakt het saldo in {aantalWekenOnderBuffer} van de {aantalWeken} weken onder de buffer van {buffer}.
- Signaal, gesignaleerd (sjabloon): In het scenario "{scenario}" zakt het saldo in {aantalWekenOnderBuffer} van de {aantalWeken} weken onder de buffer van {buffer}.
- Signaal, waarom: Klanten betalen gemiddeld later, terwijl de uitgaven (inkoop, loon, btw-afdracht) ongewijzigd doorlopen.
- Signaal, beslissing: Bepaalt of, en hoe, hierop wordt bijgestuurd: bijvoorbeeld sneller incasseren, een betaling verschuiven of de kredietruimte met de bank bespreken.
- Signaal, geen afwijking (sjabloon): In het scenario "{scenario}" blijft het saldo in alle {aantalWeken} weken boven de buffer van {buffer}.
- Wat doet AI hier: AI rekent ontvangsten en uitgaven door naar een saldoprognose, met een bandbreedte voor de onzekerheid. Betalen klanten langzamer, dan toont AI direct het effect; bijsturen beslist een mens.

### Kaart: Afwijkingen in kosten
- Samenvatting (sjabloon): In {maand} zijn {aantalGemarkeerd} van de {aantalKostensoorten} kostensoorten gemarkeerd als afwijkend van het budget.
- Wat doet AI hier: AI vergelijkt elke kostensoort met het budget en markeert een afwijking boven een vaste drempel, met een mogelijke verklaring. Of die klopt beoordeelt een mens.

### Kaart: Maandafsluiting
- Samenvatting (sjabloon): De maandafsluiting kost in deze demo {totaalZonderAi} zonder AI-ondersteuning en {totaalMetAi} met AI-ondersteuning, verdeeld over {aantalStappen} stappen.
- Wat doet AI hier: AI versnelt stappen die vooral verzamelen en vergelijken zijn. Bij stappen waar een mens beoordeelt of aftekent, zoals de btw-aangifte, verandert er weinig.

### Uitleg onder het dashboard
- H2: Wat deze demo laat zien, en wat erbij komt kijken
- Deze demo toont vijf onderdelen van een financieel dashboard met AI: factuurverwerking, debiteuren, een cashflowprognose, afwijkingen in kosten en de maandafsluiting. De signaleringen zijn vooraf berekend voor een fictief demobedrijf, niet live gegenereerd, en de uren bij de maandafsluiting zijn een aanname voor deze demo, geen gemiddelde uit de praktijk.
- In een echte situatie komt er meer bij kijken dan deze demo toont. Wie factuurverwerking wil automatiseren, of breder de boekhouding, is afhankelijk van de kwaliteit van de onderliggende data, de koppeling met de bestaande administratie en heldere afspraken over wie welke beslissing neemt. Deze demo geeft geen financieel, fiscaal of boekhoudkundig advies, geen garanties en geen marktcijfers.
- Een AI Strategy Sprint helpt bepalen welke signaleringen voor jouw organisatie waarde toevoegen, wat daarvoor aan data en koppelingen nodig is, en wie welke rol krijgt in de uiteindelijke werkwijze.

### FAQ: Veelgestelde vragen over deze demo
- V: Zijn de cijfers in dit dashboard echt?
  A: Nee. Alle cijfers komen van een fictief demobedrijf en liggen vooraf vast in de dataset achter deze pagina, niet uit een echte boekhouding.
- V: Draait hier live AI?
  A: Nee. De signaleringen die je ziet zijn vooraf berekend bij het maken van deze demo. De demo vraagt geen invoer en slaat niets van je op, en er draait geen AI-model mee terwijl je de pagina bekijkt.
- V: Met welke systemen kan dit werken?
  A: Boekhouden met AI gebeurt naast je bestaande boekhoudsoftware en facturatiesysteem, niet in plaats daarvan: AI leest en vergelijkt gegevens die al in die systemen staan. Of dat bij jouw systemen kan, hangt af van de exports en koppelingen die ze bieden.
- V: Wat blijft mensenwerk?
  A: Elke beslissing die bij een kaart hierboven staat: of een factuur klopt, of en hoe een debiteur wordt benaderd, of bijsturen nodig is bij de cashflow, en of een afwijking in kosten terecht is. AI signaleert en onderbouwt, een mens beslist.
- V: Waar komen de uren van de maandafsluiting vandaan?
  A: De uren zonder en met AI-ondersteuning zijn een aanname voor deze demo, bedoeld om het effect van AI-ondersteuning per stap te laten zien. Het zijn geen gemiddelden uit de praktijk en geen benchmark voor jouw organisatie.
- V: Hoe wordt de betaaltermijn berekend?
  A: De gemiddelde betaaltermijn hierboven is afgeleid uit het openstaande saldo bij debiteuren en de omzet, niet uit een betalingstermijn die met klanten is afgesproken.
- V: Wat betekent het vertraagde cashflowscenario?
  A: In dat scenario betalen klanten gemiddeld later. Het geld komt wel binnen, maar later, en zit intussen vast in openstaande facturen. Dat kan het saldo tijdelijk onder de minimale buffer brengen.

### Meer lezen: Meer lezen en verder kijken
- Wil je verder kijken dan deze demo?
- De AI ROI calculator laat zien wat automatisering betekent voor jouw eigen cijfers, in plaats van dit fictieve voorbeeld.
- Het datafundament onder AI gaat in op de datakwaliteit die dit soort dashboards in de praktijk nodig heeft.
- AI-governance zonder bureaucratie beschrijft hoe je rollen en controle regelt zonder dat het stroperig wordt.
- De business case voor AI laat zien hoe je de tijdwinst uit dit soort dashboards eerlijk doorrekent.

### CTA
- Eyebrow: Volgende stap
- Titel: Wil je weten of dit ook voor jouw organisatie werkt?
- Body: Een AI Strategy Sprint zet dit soort signaleringen om in een strategie en roadmap voor je eigen administratie, met de beslissers aan tafel.
- Knop: Bekijk de AI Strategy Sprint
- Note: Vrijblijvend
- Contact-zin: Liever eerst even sparren? Neem contact op

### Print / noscript
- Printknop: Printweergave
- Noscript: Je ziet hieronder de laatste maand in deze demo, ook zonder JavaScript. Om een andere maand, het vertraagde cashflowscenario of een detail in een lijst te kiezen, heb je JavaScript nodig.

## EN: /tools/ai-finance-dashboard

### Meta
- Title: AI finance dashboard: interactive demo
- Description: Demo of an AI finance dashboard: invoices, receivables, cash flow and month-end close for a fictional company, with pre-computed signals.

### Hero
- Eyebrow: Demo
- H1: AI finance dashboard: interactive demo
- Intro: This demo shows what an AI-supported finance dashboard looks like for a fictional demo company. You see invoices, receivables, cash flow, cost variances and the month-end close, each with a signal, the reason behind it, and the decision that stays with a human. It shows what AI in finance can do today, and what stays human work by design.

### Melding (demo-banner)
- This is a demo
- Every figure on this page is fictional, from a made-up demo company. The signals are pre-computed, not generated live by AI. The demo asks for no input and stores nothing of yours. If you give consent for statistics, the site measures how the demo is used, for example which card, period or scenario you view, never the figures themselves.

### Kerncijfers (labels)
- Revenue
- Outstanding receivables
- Average payment term
- Automatically processed invoices
- Month-end close hours, with AI support

### Kaart: Invoice processing
- Samenvatting (sjabloon): {totaal} invoices came in during {maand}. AI processed {automatisch} of them automatically ({percentage}); the remaining {controle} went to a human, with a reason.
- Wat doet AI hier: AI reads every invoice, compares the amount with the order, and flags duplicates or unknown suppliers. If something is off, the invoice goes to a human.

### Kaart: Receivables
- Samenvatting (sjabloon): In {maand}, a total of {totaal} is outstanding in receivables, spread over {aantalOpenPosten} items. The largest share, {percentageJongsteKlasse}, has only been open {jongsteKlasse}.
- Wat doet AI hier: AI tracks the age of every outstanding item and builds a priority list with a suggested next step for each one. Whether, and how, contact is made is decided by a human.

### Kaart: Cash flow
- Samenvatting, scenario op tijd (sjabloon): If customers pay as they do now, the balance stays above the buffer of {buffer} in all {aantalWeken} forecast weeks.
- Samenvatting, scenario vertraagd (sjabloon): If customers pay one week later on average, the balance drops below the buffer of {buffer} in {aantalWekenOnderBuffer} of the {aantalWeken} weeks.
- Signaal, gesignaleerd (sjabloon): In the "{scenario}" scenario, the balance drops below the buffer of {buffer} in {aantalWekenOnderBuffer} of the {aantalWeken} weeks.
- Signaal, waarom: Customers pay later on average, while expenses (purchasing, payroll, VAT remittance) continue unchanged.
- Signaal, beslissing: Decides whether, and how, to act on this: for example collecting faster, shifting a payment, or discussing the buffer arrangement with the bank.
- Signaal, geen afwijking (sjabloon): In the "{scenario}" scenario, the balance stays above the buffer of {buffer} in all {aantalWeken} weeks.
- Wat doet AI hier: AI turns receipts and expenses into a balance forecast, with a band for the uncertainty in it. If customers pay slower, AI shows the effect right away; acting on it is a human decision.

### Kaart: Cost variances
- Samenvatting (sjabloon): In {maand}, {aantalGemarkeerd} of the {aantalKostensoorten} cost categories were flagged as deviating from budget.
- Wat doet AI hier: AI compares every cost category with the budget and flags a variance above a fixed threshold, with a possible explanation. A human assesses whether it holds.

### Kaart: Month-end close
- Samenvatting (sjabloon): In this demo, the month-end close takes {totaalZonderAi} without AI support and {totaalMetAi} with AI support, across {aantalStappen} steps.
- Wat doet AI hier: AI speeds up steps that are mostly collecting and comparing. For steps where a human assesses or signs off, such as the VAT return, little changes.

### Uitleg onder het dashboard
- H2: What this demo shows, and what it leaves out
- This demo shows five parts of a finance dashboard with AI support: invoice processing, receivables, a cash flow forecast, cost variances and the month-end close. The signals are pre-computed for a fictional demo company, not generated live, and the hours in the month-end close are an assumption for this demo, not an average from practice.
- A real situation involves more than this demo shows. Automating invoice processing, or finance automation more broadly, depends on the quality of the underlying data, the integration with your existing accounting system, and clear agreements on who makes which decision. This demo is not financial, tax or accounting advice, carries no guarantees, and uses no market figures.
- An AI Strategy Sprint helps determine which signals add value for your organization, what data and connections that needs, and who takes which role in the resulting way of working.

### FAQ: Frequently asked questions about this demo
- V: Are the figures in this dashboard real?
  A: No. Every figure comes from a fictional demo company and is fixed in advance in the dataset behind this page, not from a real set of books.
- V: Does live AI run here?
  A: No. The signals you see were pre-computed when this demo was built. The demo asks for no input and stores nothing of yours, and no AI model runs while you look at the page.
- V: Which systems can this work with?
  A: AI-supported bookkeeping happens alongside your existing accounting software and invoicing system, not instead of it: AI reads and compares data that already lives in those systems. Whether that works with your systems depends on the exports and integrations they offer.
- V: What stays human work?
  A: Every decision named in the cards above: whether an invoice is correct, whether and how a receivable is followed up, whether to act on the cash flow forecast, and whether a cost variance is justified. AI flags and explains; a human decides.
- V: Where do the month-end close hours come from?
  A: The hours without and with AI support are an assumption for this demo, meant to show the effect of AI support per step. They are not averages from practice and not a benchmark for your organization.
- V: How is the payment term calculated?
  A: The average payment term above is derived from the outstanding receivables balance and revenue, not from a payment term agreed with customers.
- V: What does the delayed cash flow scenario mean?
  A: In that scenario, customers pay later on average. The money does arrive, just later, and sits in outstanding invoices in the meantime. That can temporarily push the balance below the minimum buffer.

### Meer lezen: Read more and take it further
- Want to look beyond this demo?
- The AI ROI calculator shows what automation means for your own numbers, instead of this fictional example.
- The data foundation under AI covers the data quality this kind of dashboard needs in practice.
- AI governance without bureaucracy describes how to arrange roles and controls without the red tape.
- The business case for AI shows how to honestly calculate the time saved by this kind of dashboard.

### CTA
- Eyebrow: Next step
- Titel: Want to know if this works for your organization too?
- Body: An AI Strategy Sprint turns this kind of signal into a strategy and roadmap for your own finance function, with the decision-makers at the table.
- Knop: See the AI Strategy Sprint
- Note: No obligation
- Contact-zin: Rather talk it through first? Get in touch

### Print / noscript
- Printknop: Print view
- Noscript: You see the latest month in this demo below, even without JavaScript. Choosing a different month, the delayed cash flow scenario, or a detail in a list needs JavaScript.

## NL: /nl/tools (overzicht)

- Title: Tools: AI ROI calculator en financieel dashboard
- Description: Gratis tools om zelf mee te rekenen en te bekijken: een AI ROI calculator en een demo van een financieel dashboard met AI.
- Eyebrow: Tools
- H1: Tools om zelf uit te proberen
- Intro: Een rekentool op basis van je eigen cijfers, en een demo met fictieve cijfers om te laten zien hoe een dashboard met AI-ondersteuning eruit kan zien.
- Kaart "AI ROI calculator" (tool): Vul je eigen proces in en bereken direct de bespaarde uren, de besparing in euro's en de terugverdientijd.
- Kaart "Financieel dashboard met AI" (demo): Bekijk een demo met fictieve cijfers van een financieel dashboard: facturen, debiteuren, cashflow, afwijkingen en de maandafsluiting, met vooraf berekende signaleringen.

## EN: /tools (overzicht)

- Title: Tools: AI ROI calculator and finance dashboard
- Description: Free tools to calculate with and look at: an AI ROI calculator and a demo of an AI-supported finance dashboard, built with fictional numbers.
- Eyebrow: Tools
- H1: Tools to try for yourself
- Intro: A calculator based on your own numbers, and a demo with fictional numbers showing what a dashboard with AI support can look like.
- Kaart "AI ROI calculator" (tool): Enter your own process and get the saved hours, the savings in euros and the payback time right away.
- Kaart "AI finance dashboard" (demo): See a demo with fictional numbers of a finance dashboard: invoices, receivables, cash flow, cost variances and the month-end close, with pre-computed signals.

## RAG-blok (src/data/rag/blokken/tools-finance-dashboard-demo.ts / -en.ts)

### NL

- Vraag: Wat laat de financieel dashboard demo bewust buiten beschouwing?
- Antwoord: De demo toont vooraf berekende signaleringen bij een fictief demobedrijf, niet een live koppeling met een echte boekhouding. Datakwaliteit, koppelingen met bestaande systemen en de rolverdeling rond beslissingen horen bij een echte implementatie, maar zijn geen onderdeel van deze demo.
- Vervolgvraag: Draait er AI terwijl ik de pagina bekijk?
  Antwoord: Nee. Alle signaleringen in deze financieel dashboard demo zijn vooraf berekend bij het maken van de pagina, niet terwijl je hem bekijkt.
- Vervolgvraag: Is de demo gekoppeld aan een echt boekhoudsysteem?
  Antwoord: Nee. Deze financieel dashboard demo gebruikt een fictieve dataset van een verzonnen bedrijf, zonder koppeling met een echte boekhouding of een echt facturatiesysteem.
- Bronregel: AI finance dashboard demo van {{afzender}}

### EN

- Question: What does the AI finance dashboard demo deliberately leave out?
- Answer: The demo shows pre-computed signals for a fictional demo company, not a live connection to a real set of books. Data quality, connections to existing systems, and the division of roles around decisions all belong to a real implementation, but are not part of this demo.
- Follow-up: Does AI run while I look at the page?
  Answer: No. Every signal in this AI finance dashboard demo was pre-computed when the page was built, not while you are looking at it.
- Follow-up: Is the demo connected to a real accounting system?
  Answer: No. This AI finance dashboard demo uses a fictional dataset from a made-up company, with no connection to a real set of books or a real invoicing system.
- Source line: AI finance dashboard demo by {{afzender}}

## Zinnen uit het linkvoorstel (planning/voorstel-interne-links-finance-dashboard-demo.md)

Niet uitgevoerd, alleen ter review. Zie dat bestand voor de volledige onderbouwing per link.

1. Vanaf de AI ROI calculator (NL) naar de finance dashboard demo: "laat in een demo met fictieve cijfers zien hoe dit soort besparingen samenkomen in een financieel dashboard met AI." (ankertekst: "Het financieel dashboard met AI")
2. Vanaf de AI ROI calculator (EN) naar de finance dashboard demo: "shows in a demo with fictional numbers how this kind of saving comes together in a finance dashboard with AI." (anchor: "The AI finance dashboard")
3. Vanaf "Bedrijfsprocessen automatiseren met AI" (NL) naar de tools-overzichtspagina: "Gratis tools om zelf uit te proberen laten dit soort automatisering zelf zien: een rekentool op basis van je eigen cijfers en een demo van een dashboard met AI-ondersteuning." (ankertekst: "tools om zelf uit te proberen")
4. Vanaf "Automate business processes with AI" (EN) naar de tools-overzichtspagina: "Free tools to try for yourself show this kind of automation in action: a calculator based on your own numbers and a demo of a dashboard with AI support." (anchor: "tools to try for yourself")
5. Vanaf "Het datafundament onder AI" (NL) naar de finance dashboard demo: "De demo van een financieel dashboard met AI laat zien waar dit soort datavragen in de praktijk om de hoek komen kijken, bij facturen, debiteuren en de maandafsluiting." (ankertekst: "De demo van een financieel dashboard met AI")
6. Vanaf "The data foundation under AI" (EN) naar de finance dashboard demo: "The demo of an AI finance dashboard shows where this kind of data question shows up in practice, in invoices, receivables and the month-end close." (anchor: "The demo of an AI finance dashboard")
7. Vanaf de dienstenpagina AI Strategy Sprint (NL) naar de finance dashboard demo: "Hoe dat eruitziet bij signaleringen in de praktijk, laat de demo van een financieel dashboard met AI zien." (ankertekst: "de demo van een financieel dashboard met AI")
8. Vanaf de dienstenpagina AI Strategy Sprint (EN) naar de finance dashboard demo: "What that looks like for signals in practice is shown in the demo of an AI finance dashboard." (anchor: "the demo of an AI finance dashboard")

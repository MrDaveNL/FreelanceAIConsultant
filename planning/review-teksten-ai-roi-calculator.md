# Review: alle zichtbare teksten AI ROI calculator

Fase 4, controle 3. Bijgewerkt na de tekstronde van 15 dec 2026 (zie
`planning/decisions-besparingsdashboard.md`, sectie "Tekstronde na het herstelpunt"). Platte tekst
van alles wat een bezoeker op de pagina kan zien, per taal. FAQ 2's antwoord toont hieronder de
waarden zoals een bezoeker ze ziet (ingevuld vanuit `VOORBEELD_PROCES` in
`src/lib/savings-calculator-config.js` door de pagina zelf, niet vast in de content-tekst).

Bron: `src/data/tools/ai-roi-calculator.nl.js`, `src/data/tools/ai-roi-calculator.en.js`,
`src/data/rag/blokken/tools-ai-roi-calculator.ts` (en de EN-variant), en de templates in
`src/components/SavingsCalculator.astro` / `SavingsCalculatorProcessRow.astro` (die zelf geen
eigen tekst bevatten, alleen de content hieronder renderen).

Linkvoorstel (teksten die NAAR de tool linken vanaf bestaande pagina's) staat aan het eind van
dit bestand, overgenomen uit `planning/voorstel-interne-links-ai-roi-calculator.md`.

---

## NL — `/nl/tools/ai-roi-calculator`

### Meta
- Title: AI ROI calculator: bereken wat AI oplevert
- Description: Bereken met de AI ROI calculator hoeveel kosten je kunt besparen met AI, in drie scenario's op basis van je eigen cijfers.

### Hero
- Eyebrow: Tool
- H1: AI ROI calculator: bereken wat AI je bedrijf oplevert
- Intro: Deze AI ROI calculator laat je eigen processen invullen en toont direct de bespaarde uren, de besparing in euro's en de terugverdientijd. Alles wordt in je browser berekend: je invoer en je uitkomsten worden nergens opgeslagen of verstuurd. Zo bereken je in een paar minuten een eerste ROI op basis van je eigen cijfers, in plaats van een algemeen gemiddelde.

### Processenlijst (dropdown)
Factuurverwerking, Offertes opstellen, Klantvragen beantwoorden, Rapportages maken, Gegevens
invoeren en overtypen, E-mails sorteren en beantwoorden, Planning en roosters maken,
Productteksten schrijven, Notulen en gespreksverslagen maken, Eigen proces.

### Formulierlabels en hulpteksten
- Sticker bij voorbeeldinvoer: Voorbeeld
- Link om voorbeeld te wissen: Voorbeeld wissen
- Knop om een deelbare link te kopiëren: Kopieer deelbare link
- Statustekst na kopiëren: Link gekopieerd.
- Statustekst bij mislukt kopiëren (met de link erachter): Kopiëren is niet gelukt. Link: 
- Sectietitel per proces: Proces [nummer]
- Label proces-dropdown: Proces
- Placeholder/label eigen proces: Naam van je proces
- Aantal medewerkers
- Tijd per medewerker (uur per week)
- Kosten per uur (incl. werkgeverslasten)
- Deel dat AI kan overnemen (%)
- Link om proces te verwijderen: Verwijderen
- Knop om proces toe te voegen: Proces toevoegen
- Melding bij maximum: Je kunt maximaal 8 processen toevoegen.
- Sectietitel globale invoer: Voor het hele bedrijf
- Werkweken per jaar
- Eenmalige kosten (optioneel)
- Doorlopende kosten per maand (optioneel)
- Placeholder optionele velden: optioneel

### Foutmeldingen (per veld, veldnaam + onderstaande tekst)
- Veldnamen in foutmelding: Aantal medewerkers / Tijd per medewerker / Kosten per uur / Deel dat
  AI kan overnemen / Werkweken per jaar / Eenmalige kosten / Doorlopende kosten per maand /
  Aantal processen
- is verplicht.
- moet minimaal {min} zijn.
- mag maximaal {max} zijn.
- moet een geldig getal zijn.

### Scenario's
- Groepslabel: Scenario
- Voorzichtig / Realistisch / Ambitieus

### Resultaten (statusteksten)
- Bespaarde uren per jaar
- Bruto besparing per jaar
- Netto resultaat jaar 1
- Terugverdientijd
- Netto resultaat over 3 jaar
- Melding zonder kosteninvoer: Vul de kosten in om ook de terugverdientijd en het netto resultaat te zien.
- Eenheid: maanden
- Bij geen terugverdientijd binnen looptijd: In dit scenario verdient de investering zich niet terug.
- Bij langer dan maximum: Langer dan 3 jaar.

### Grafiek
- Titel: Cumulatief netto resultaat (36 maanden)
- Omslagpunt
- As-labels: Maanden / Cumulatief netto resultaat
- Melding zonder kosteninvoer: Vul de kosten in om deze grafiek te zien.
- Tekstalternatief (sjabloon, door het script ingevuld; staat zelf nooit letterlijk in de gebouwde HTML — zie de eindcontrole in het beslislog): Lijngrafiek van het cumulatieve netto resultaat over 36 maanden: van {start} bij maand 0 naar {eind} bij maand 36.

### "Zo is dit berekend"
- Titel: Zo berekent de AI ROI calculator je besparing
- Inleiding: Voor elk proces berekent de tool eerst de uren per jaar, het deel daarvan dat AI kan overnemen en wat dat in euro's waard is. Zo zie je hoeveel kosten je met AI kunt besparen, opgeteld over alle processen en afgezet tegen de kosten die je zelf invult.
- Stappen:
  1. Uren per jaar = aantal medewerkers x uren per week x werkweken per jaar.
  2. Bespaarde uren = uren per jaar x het deel dat AI kan overnemen.
  3. Bruto besparing = bespaarde uren x kosten per uur.
  4. Netto jaar 1 = bruto besparing min eenmalige kosten min doorlopende kosten per jaar.
  5. Terugverdientijd = eenmalige kosten gedeeld door het netto bedrag per maand (bruto besparing min doorlopende kosten, gedeeld door 12).
- Aannames:
  - Werkweken per jaar staat standaard op 46, aan te passen.
  - Het voorzichtige scenario rekent met de helft van het ingevulde percentage, het ambitieuze scenario met anderhalf keer dat percentage, met een maximum van 90 procent.
  - Kosten per uur en het deel dat AI kan overnemen zijn voorbeeldwaarden die je zelf aanpast, geen gemiddelde of benchmark.
  - Bespaarde uren leveren pas geld op als je die tijd anders inzet of minder hoeft in te huren. De calculator rekent de uren om naar euro's, wat je ermee doet bepaal je zelf.
  - De uitkomst is een indicatie op basis van jouw invoer, geen garantie.

### Uitleg
- Titel: Hoe je de AI ROI calculator gebruikt
- Paragraaf 1: Kies een proces uit de lijst of vul een eigen naam in. Voeg voor elk proces het aantal medewerkers toe, de tijd die zij er gemiddeld per week aan besteden, de kosten per uur en het deel dat AI zou kunnen overnemen.
- Paragraaf 2: De tool telt bespaarde uren en euro's op over alle processen die je toevoegt, en zet dat af tegen eventuele kosten. Wat er niet in zit: implementatiekosten die je niet zelf invult, kosten van verandering en training, en risico's rond kwaliteit of compliance.
- Paragraaf 3: Een AI Readiness Assessment gaat een stap verder: dat kijkt naar je hele organisatie, toetst welke processen echt kansrijk zijn en brengt in kaart wat nodig is om daar te komen.

### FAQ — Veelgestelde vragen over de AI ROI calculator
1. **Wordt mijn invoer ergens opgeslagen?**
   Nee. Alle berekeningen gebeuren in je browser. Je invoer en je uitkomsten worden niet opgeslagen en niet naar een server gestuurd. De tool zelf gebruikt daarvoor geen cookies of lokale opslag. Geef je toestemming voor statistieken, dan meet de site alleen dat de tool wordt gebruikt, zonder je cijfers.
2. **Waar komen de voorbeeldwaarden vandaan?**
   Dat zijn voorbeeldwaarden om te laten zien hoe de tool werkt: 3 medewerkers, 5 uur per week, 45 euro per uur en 40 procent dat AI kan overnemen. Vul je eigen cijfers in voor een berekening die bij jouw situatie past.
   *(de vier getallen komen uit `VOORBEELD_PROCES`, niet vast in de tekst — zie de noot bovenaan dit bestand)*
3. **Is de uitkomst van de AI ROI calculator een belofte voor besparing?**
   Nee. De uitkomst is een indicatie op basis van de invoer die je zelf opgeeft, geen garantie en geen marktcijfer.
4. **Wat doet een AI Readiness Assessment dat deze tool niet doet?**
   Deze tool geeft een eerste indicatie per proces. Een AI Readiness Assessment kijkt naar je hele organisatie: welke processen echt kansrijk zijn, wat daarvoor nodig is en in welke volgorde je het aanpakt.
5. **Kan ik de berekening bewaren of delen?**
   Ja. Klik op "Kopieer deelbare link": dat zet je processen en scenario in een link die je kunt opslaan of doorsturen. De link bevat de cijfers die je hebt ingevuld, dus deel hem alleen met mensen die ze mogen zien.
6. **Hoeveel processen kan ik tegelijk doorrekenen met de AI ROI calculator?**
   Je kunt tot acht processen tegelijk toevoegen. Voor elk proces vul je apart het aantal medewerkers, de tijd per week, de kosten per uur en het deel dat AI kan overnemen in, en de uitkomst telt dat op tot één totaalbeeld.
7. **Is de AI ROI calculator een vervanging voor advies op maat?**
   Nee. De calculator is een tool die een eerste indicatie geeft op basis van je eigen invoer, geen advies op maat. Voor een onderbouwd vervolgtraject kijk je naar het AI Readiness Assessment.

### RAG-blok (verschijnt onderaan de pagina en telt mee in de FAQPage-schema)
- Vraag: Wat laat de AI ROI calculator bewust buiten beschouwing?
- Antwoord: De AI ROI calculator laat alleen zien wat er met je eigen invoer aan bespaarde uren en euro's uitkomt, los van hoe een proces daadwerkelijk wordt geautomatiseerd. Kosten van verandering, training en kwaliteitscontrole tel je dus zelf mee als je ze invult, en de uitkomst blijft een indicatie in plaats van een voorspelling.
- Vervolgvraag 1: Werkt de AI ROI calculator ook voor een proces met maar één medewerker?
  Antwoord: Ja. De AI ROI calculator rekent per proces met het aantal medewerkers dat je zelf invult, en dat mag ook één medewerker zijn.
- Vervolgvraag 2: Kan de AI ROI calculator ook rekenen zonder dat je kosten invult?
  Antwoord: Ja. Laat je de eenmalige en doorlopende kosten leeg, dan toont de AI ROI calculator alleen de bespaarde uren en de bruto besparing, zonder terugverdientijd of netto resultaat.
- Bronregel: AI ROI calculator van Dave Willemstein (bijgewerkt december 2026)

Niet aangeraakt in deze tekstronde (instructie: "Laat het RAG-blok... ongemoeid").

### Meer lezen
- Titel: Meer lezen over AI en besparing
- Intro: Wil je verder kijken dan deze eerste indicatie?
- De business case voor AI — laat zien hoe je deze uitkomst uitbreidt tot een onderbouwd voorstel.
- Welke AI use cases leveren resultaat — helpt bij het kiezen van de processen die je hierboven invult.
- Waarom AI pilots blijven steken — zet de risico's op een rij die niet in deze berekening zitten.

Gecontroleerd in de gebouwde HTML (`dist/nl/tools/ai-roi-calculator/index.html`): geen em dash
of en dash in deze sectie, of waar dan ook op de pagina. Zie de eindcontrole in het beslislog.

### CTA (richting AI Readiness Assessment en contact)
- Eyebrow: Volgende stap
- Titel: Wil je weten wat dit voor je hele organisatie betekent?
- Body: Een AI Readiness Assessment kijkt verder dan één proces: welke toepassingen echt kansrijk zijn, wat daarvoor nodig is en in welke volgorde.
- Knoplabel: Bekijk het AI Readiness Assessment
- Note: Vrijblijvend
- Contactprompt: Liever eerst even sparren?
- Contactlabel: Neem contact op

### Print
- Titel: Overzicht van je AI ROI-berekening
- Datumlabel: Datum
- Knoplabel: Printweergave

### Noscript
Deze rekentool heeft JavaScript nodig om te werken. Zet JavaScript aan om je eigen berekening te zien, of lees hieronder verder hoe de tool werkt.

Gecontroleerd tegen de nieuwe FAQ-privacytekst (punt 1 hierboven): geen aanpassing nodig, de
noscript-tekst doet geen privacy-uitspraak die ermee in strijd zou kunnen zijn.

---

## EN — `/tools/ai-roi-calculator`

### Meta
- Title: AI ROI calculator: calculate your AI savings
- Description: Calculate your AI ROI with this free calculator: hours and money saved from AI automation, shown in three scenarios based on your own numbers.

### Hero
- Eyebrow: Tool
- H1: AI ROI calculator: see what AI saves your business
- Intro: This AI ROI calculator lets you enter your own processes and shows the saved hours, the savings in euros and the payback time right away. Everything runs in your browser: your input and your results are never stored or sent anywhere. That gives you a first AI ROI in a few minutes, based on your own numbers instead of a general average.

### Process list (dropdown)
Invoice processing, Preparing quotes, Answering customer questions, Creating reports,
Data entry and re-keying, Sorting and answering emails, Creating schedules and rosters,
Writing product descriptions, Writing minutes and meeting notes, Custom process.

### Form labels and help text
- Example badge: Example
- Clear-example link: Clear example
- Copy-shareable-link button: Copy shareable link
- Status text after copying: Link copied.
- Status text when copying fails (followed by the link itself): Couldn't copy automatically. Link: 
- Section title per process: Process [number]
- Process dropdown label: Process
- Placeholder/label custom process: Name of your process
- Number of employees
- Time per employee (hours per week)
- Cost per hour (fully loaded)
- Share AI can take over (%)
- Remove-process link: Remove
- Add-process button: Add process
- Maximum notice: You can add up to 8 processes.
- Global section title: For the whole business
- Working weeks per year
- One-time costs (optional)
- Ongoing costs per month (optional)
- Optional-field placeholder: optional

### Error messages (field name + text below)
- Field names in error message: Number of employees / Time per employee / Cost per hour / Share
  AI can take over / Working weeks per year / One-time costs / Ongoing costs per month / Number
  of processes
- is required.
- must be at least {min}.
- must be at most {max}.
- must be a valid number.

### Scenarios
- Group label: Scenario
- Conservative / Realistic / Ambitious

### Results (status text)
- Saved hours per year
- Gross savings per year
- Net result year 1
- Payback time
- Net result over 3 years
- Notice without cost input: Enter your costs to also see the payback time and net result.
- Unit: months
- When payback exceeds the horizon: In this scenario, the investment does not pay for itself.
- When longer than the maximum: Longer than 3 years.

### Chart
- Title: Cumulative net result (36 months)
- Break-even point
- Axis labels: Months / Cumulative net result
- Notice without cost input: Enter your costs to see this chart.
- Text alternative (template, filled in by the script; never appears literally in the built HTML itself — see the final check in the decision log): Line chart of the cumulative net result over 36 months: from {start} at month 0 to {eind} at month 36.

### "How this is calculated"
- Title: How the AI ROI calculator works out your savings
- Intro: For each process, the tool first works out the hours per year, the share AI could take over, and what that is worth in euros. That shows you how much you can save with AI, added up across every process and weighed against the costs you enter yourself.
- Steps:
  1. Hours per year = number of employees x hours per week x working weeks per year.
  2. Saved hours = hours per year x the share AI can take over.
  3. Gross savings = saved hours x cost per hour.
  4. Net result year 1 = gross savings minus one-time costs minus ongoing costs per year.
  5. Payback time = one-time costs divided by the net amount per month (gross savings minus ongoing costs, divided by 12).
- Assumptions:
  - Working weeks per year defaults to 46, and can be changed.
  - The conservative scenario uses half of the entered percentage, the ambitious scenario uses one and a half times that percentage, capped at 90 percent.
  - Cost per hour and the share AI can take over are example values you adjust yourself, not an average or benchmark.
  - Saved hours only turn into money once you actually use that time differently or need to hire less. The calculator converts the hours into euros; what you do with that time is up to you.
  - The outcome is an indication based on your own input, not a guarantee.

### Explanation
- Title: How to use the AI ROI calculator
- Paragraph 1: Choose a process from the list or enter your own name. For each process, add the number of employees, the time they spend on it per week on average, the cost per hour, and the share AI could take over.
- Paragraph 2: The tool adds up saved hours and euros across every process you add, and weighs that against any costs you enter. What it does not include: implementation costs you have not entered yourself, the cost of change and training, and risks around quality or compliance.
- Paragraph 3: An AI Readiness Assessment goes a step further: it looks at your whole organization, tests which processes are genuinely promising, and maps out what is needed to get there.

### FAQ — Frequently asked questions about the AI ROI calculator
1. **Is my input stored anywhere?**
   No. All calculations happen in your browser. Your input and your results are not stored and not sent to a server. The tool itself uses no cookies or local storage for that. If you give consent for analytics, the site only measures that the tool was used, not your numbers.
2. **Where do the example values come from?**
   Those are example values to show how the tool works: 3 employees, 5 hours per week, 45 euros per hour and 40 percent AI can take over. Enter your own numbers for a calculation that fits your situation.
   *(the four numbers come from `VOORBEELD_PROCES`, not hardcoded in the text — see the note at the top of this file)*
3. **Is the outcome of the AI ROI calculator a promise of savings?**
   No. The outcome is an indication based on the input you provide, not a guarantee or a market figure.
4. **What does an AI Readiness Assessment add that this tool does not?**
   This tool gives a first indication per process. An AI Readiness Assessment looks at your whole organization: which processes are genuinely promising, what they require, and in what order to tackle them.
5. **Can I save or share my calculation?**
   Yes. Click "Copy shareable link": that puts your processes and scenario into a link you can save or send on. The link contains the numbers you entered, so only share it with people who should see them.
6. **How many processes can I calculate at once in the AI ROI calculator?**
   You can add up to eight processes at once. For each process you enter the number of employees, the time per week, the cost per hour and the share AI can take over, and the outcome adds that up into one overall picture.
7. **Is the AI ROI calculator a substitute for tailored advice?**
   No. The calculator is a tool that gives a first indication based on your own input, not tailored advice. For a substantiated next step, look at the AI Readiness Assessment.

### RAG block (appears at the bottom of the page and is included in the FAQPage schema)
- Question: What does the AI ROI calculator deliberately leave out?
- Answer: The AI ROI calculator only shows what your own input works out to in saved hours and euros, separate from how a process actually gets automated. The cost of change, training and quality control counts only if you enter it yourself, and the outcome stays an indication rather than a forecast.
- Follow-up 1: Does the AI ROI calculator work for a process with only one employee?
  Answer: Yes. The AI ROI calculator calculates each process using the number of employees you enter yourself, and that can be a single employee.
- Follow-up 2: Can the AI ROI calculator still calculate without entering any costs?
  Answer: Yes. Leave the one-time and ongoing costs blank, and the AI ROI calculator shows only the saved hours and the gross savings, without a payback time or net result.
- Source line: AI ROI calculator by Dave Willemstein (updated December 2026)

Not touched in this text round (instruction: "Leave the RAG block... alone").

### More reading
- Title: More on AI and savings
- Intro: Want to look beyond this first indication?
- The business case for AI — shows how to expand this outcome into a substantiated proposal.
- Which AI use cases deliver results — helps you choose the processes you enter above.
- Why AI pilots stall — lists the risks that are not part of this calculation.

Checked in the built HTML (`dist/tools/ai-roi-calculator/index.html`): no em dash or en dash in
this section, or anywhere else on the page. See the final check in the decision log.

### CTA (toward AI Readiness Assessment and contact)
- Eyebrow: Next step
- Title: Want to know what this means for your whole organization?
- Body: An AI Readiness Assessment looks beyond a single process: which applications are genuinely promising, what they require, and in what order.
- Button label: View the AI Readiness Assessment
- Note: No obligations
- Contact prompt: Prefer to talk it through first?
- Contact label: Get in touch

### Print
- Title: Overview of your AI ROI calculation
- Date label: Date
- Button label: Print view

### Noscript
This calculator needs JavaScript to work. Turn on JavaScript to see your own calculation, or read on below to learn how the tool works.

Checked against the new FAQ privacy text (item 1 above): no change needed, the noscript text
makes no privacy claim that could conflict with it.

---

## Lidwoord bij "AI Readiness Assessment" (punt 9, tekstronde 15 dec 2026)

Gecontroleerd tegen de bestaande NL-paginacopy (secondaryCta op alle dienstenpagina's, en de
eigen tekst op de dienstenpagina zelf, `src/data/services.js` + de gebouwde
`/nl/diensten/ai-readiness-assessment`-pagina): overal "het AI Readiness Assessment" als het een
bepaald lidwoord krijgt, nooit "de". Deze toolpagina gebruikte dat al consequent correct (CTA-knop
en FAQ 7: "het AI Readiness Assessment"; de overige vermeldingen zijn bewust onbepaald — "een AI
Readiness Assessment" — bij de eerste introductie van het begrip, wat een andere grammaticale
situatie is). Geen wijziging nodig.

---

## Linkvoorstel (overgenomen uit `planning/voorstel-interne-links-ai-roi-calculator.md`)

Dit is een voorstel, niet uitgevoerd. Elke regel: pagina, en de voorgestelde zin + ankertekst
richting de AI ROI calculator, in beide talen. Zie het aparte bestand voor de volledige
onderbouwing per link en de pagina's die bewust niet zijn voorgesteld.

1. **Dienstenpagina AI Readiness Assessment** (`src/content/pages/nl/diensten/ai-readiness-assessment.md`
   en EN-variant) — eigen regel die verwijst naar de AI ROI calculator als eerste, vrijblijvende stap.
2. **"De business case voor AI"** (inzichtenartikel, NL+EN) — verwijzing naar de tool als manier om
   de eerste cijfers voor een business case te verzamelen.
3. **"Welke AI use cases leveren resultaat"** (inzichtenartikel, NL+EN) — verwijzing naar de tool om
   een gekozen use case meteen door te rekenen.
4. **"Bedrijfsprocessen automatiseren met AI"** (kennisbankpagina, NL+EN) — verwijzing naar de tool
   als praktische vervolgstap bij het lezen over procesautomatisering.

Exacte zinnen, ankerteksten en motivatie per taal: zie `planning/voorstel-interne-links-ai-roi-calculator.md`.
Niet uitgevoerd — dit is een voorstel. Dave beslist welke links daadwerkelijk worden toegevoegd.

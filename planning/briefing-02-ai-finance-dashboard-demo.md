# Claude Code briefing 02 - AI finance dashboard demo

Dec 15, 2026 · @D. Willemstein

## Doel en scope

Bouw op freelanceaiconsultant.com een interactieve demo van een finance dashboard voor een fictief bedrijf. De bezoeker ziet in één scherm hoe AI de financiële administratie efficiënter maakt: facturen verwerken, debiteuren opvolgen, cashflow voorspellen en afwijkingen signaleren. Bij elk onderdeel staat wat AI doet en wat een mens blijft beslissen.

Dit is de tweede tool in de sectie tools, na de AI ROI calculator. De demo is een opstap naar de AI Strategy Sprint.

Repo: `C:\Users\davan\Projects\Freelanceaispecialist\freelanceaispecialist-astro`. Al het werk gebeurt binnen deze directory. Sla deze briefing op in `planning\briefing-02-ai-finance-dashboard-demo.md`. Start vanaf een actuele `main` waarin de AI ROI calculator is gemerged.

**Binnen scope**

- Een demopagina in EN (root) en NL (onder /nl).
- Een generator die bij de build een vaste, fictieve dataset maakt, met tests op consistentie.
- Vijf panelen met eigen SVG-grafieken, een periodekiezer en een toelichting per paneel.
- Een overzichtspagina voor tools in beide talen, die de AI ROI calculator en deze demo toont.
- Tracking via de bestaande dataLayer, binnen Consent Mode.
- Een beslislog in `planning\decisions-finance-dashboard-demo.md`.

**Buiten scope**

- Geen echte data, geen koppeling met een boekhoudpakket, geen upload door de bezoeker.
- Geen live AI-aanroep. De pagina is statisch en er komt geen API-sleutel in de browser. Alle signaleringen en toelichtingen zijn vooraf berekend of vooraf geschreven, en de pagina zegt dat ook.
- Geen invoer van de bezoeker, dus ook geen deelbare link.
- Geen financieel, fiscaal of boekhoudkundig advies.
- De computer vision-demo volgt in een aparte briefing.

## Harde regels

Deze regels gaan voor op alles wat verder in deze briefing staat. Bij twijfel of conflict: stoppen en Dave vragen.

1. **Bestaande content blijft onaangeroerd.** Nieuwe content komt ernaast. Bestaande bestanden wijzig je alleen met toevoegingen, na akkoord, en je toont de diff. Een link vanaf een bestaande pagina is een voorstel, geen actie.
2. **Het is een demo en dat is overal zichtbaar.** Fictief bedrijf, fictieve cijfers, vooraf berekende signaleringen. De pagina mag nergens lezen als klantcase, als live AI of als echte administratie.
3. **Geen echte namen.** Het demobedrijf, klanten en leveranciers hebben namen die niet op een bestaand bedrijf lijken. Gebruik neutrale labels zoals "Klant 014" en "Leverancier 07". Geen klantnamen van Dave, geen echte softwaremerken.
4. **Geen beloftes en geen benchmarks.** Bespaarde uren en percentages in de demo zijn aannames van dit voorbeeld en heten ook zo. Geen marktcijfers, geen garanties, geen advies.
5. **Geen prijzen van Dave.** Geen tarieven of pakketprijzen. Bedragen op de pagina zijn alleen de fictieve cijfers van het demobedrijf.
6. **Claims.** Geen "20 jaar ervaring". Ervaring alleen in de bestaande formulering van de site. Geen btw-nummer.
7. **Privacy.** Geen invoer van de bezoeker, geen opslag, geen externe scripts of CDN's. Geen status in de querystring. Analytics-events bevatten nooit cijfers uit de demo.
8. **Taal en stijl.** Nooit een em dash of en dash als scheidingsteken, altijd een gewoon koppelteken of een dubbele punt. Nooit het woord "gids" (gebruik "kennisbank"). Natuurlijk Nederlands met zoektermen die mensen echt gebruiken, geen verzonnen samenstellingen. Volg de tone-of-voice-regels in `planning\`.
9. **Geen aannames over de repo.** Lees eerst wat er is. Hergebruik de patronen van de AI ROI calculator: paginatype buiten de contentcollectie, teksten in `src/data/tools/`, route-type `tool`, `routeById` voor alle interne links.
10. **Lessen uit de vorige tool.**
    - Zet nooit de letterlijke tekst van een script-tag in een commentaar. De dev-server leest de rest dan als code.
    - De contentscan draait op de bronbestanden en op de gebouwde HTML van de nieuwe pagina's.
    - Commit aan het einde van elke fase op de branch. Geen los werk in de werkmap laten staan.
    - Geen worktrees aanmaken of opruimen, niets doen in `node_modules`.
    - Lever in fase 3 een reviewbestand met alle zichtbare teksten als platte tekst.
11. **Werkwijze.** Branch `tool-ai-finance-dashboard-demo`. Geen push naar `main` of `cms`, geen merge. Build, checks en tests groen. Dave reviewt en merget zelf.
12. **Eerlijke rapportage.** Meld per fase wat je zelf hebt getest, wat je niet hebt kunnen testen en wat Dave handmatig moet controleren.

## Demobedrijf en dataset

De demo draait op één vaste dataset die een script bij de build genereert. Dezelfde invoer geeft altijd dezelfde cijfers, zodat tests en teksten blijven kloppen.

**Het demobedrijf**

- Een fictieve groothandel met ongeveer 4 miljoen euro omzet per jaar en een financiële administratie van 3 mensen. De naam bepaalt Dave (zie Open beslissingen).
- Periode: de laatste 3 afgesloten maanden plus een prognose van 13 weken vooruit. De datums zijn relatief aan een vaste peildatum in de configuratie, niet aan de dag van de build.

**Opzet**

- Een generator in `scripts/` met een vast startgetal (seed) schrijft JSON naar `src/data/tools/`. De pagina leest alleen die JSON en rekent zelf niets bij elkaar wat ook in de data kan staan.
- Alle aannames staan in één configuratiebestand: omvang, aantallen, percentages, betaaltermijnen en de uren van de maandafsluiting.
- Signaleringen komen uit eenvoudige, uitlegbare regels in de generator. Elke signalering heeft een reden in gewone taal, in NL en EN.

**Inhoud van de dataset**

| Onderdeel | Omvang | Bevat |
| --- | --- | --- |
| Inkoopfacturen | circa 400 per maand | leverancier, bedrag, btw, status (automatisch verwerkt of ter controle), reden bij uitzondering |
| Uitzonderingen | 5 tot 10 procent van de facturen | type: bedrag wijkt af van de order, mogelijk dubbel, onbekende leverancier, btw klopt niet |
| Debiteuren | circa 120 open posten | klant, bedrag, vervaldatum, dagen open, voorgestelde opvolging |
| Cashflow | 13 weken | ontvangsten, uitgaven, saldo, onder- en bovengrens van de prognose |
| Kosten | 8 tot 10 kostensoorten per maand | werkelijk, budget, zelfde maand vorig jaar, signalering bij afwijking |
| Maandafsluiting | per maand | uren per stap, zonder en met AI-ondersteuning, als aanname van de demo |

**Consistentie-eisen, elk met een test**

- De ouderdomsklassen van de debiteuren tellen op tot het totaal openstaand.
- Automatisch verwerkt plus ter controle is gelijk aan het aantal facturen.
- Het saldo van elke week is het saldo van de week ervoor plus ontvangsten min uitgaven.
- De ondergrens ligt nooit boven en de bovengrens nooit onder de prognose.
- Elk getal in een toelichting of KPI komt uit de dataset, niet uit een vaste tekst.
- Twee keer genereren geeft een identiek bestand.
- Geen naam in de dataset komt voor op een lijst met verboden patronen: echte bedrijfsnamen, klantnamen van Dave, softwaremerken.

## Dashboard

Het dashboard bestaat uit een rij kerncijfers en vijf panelen. Elk paneel beantwoordt één vraag van een financieel verantwoordelijke en laat zien waar AI het werk overneemt en waar een mens beslist.

| Paneel | Vraag die het beantwoordt | Wat de bezoeker ziet | Wat AI hier doet | Wat de mens beslist |
| --- | --- | --- | --- | --- |
| Factuurverwerking | Hoeveel facturen gaan vanzelf goed? | Aandeel automatisch verwerkt, lijst met uitzonderingen en reden | Leest de factuur, vergelijkt met de order, markeert afwijkingen | Keurt uitzonderingen goed of af |
| Debiteuren | Welk geld moet ik nu achteraan? | Ouderdomsanalyse in vier klassen, prioriteitenlijst | Rangschikt open posten en stelt een opvolging voor | Bepaalt toon en moment van contact |
| Cashflow | Kom ik de komende weken uit? | Prognose van 13 weken met bandbreedte, twee scenario's | Voorspelt ontvangsten op basis van betaalgedrag | Stuurt bij op uitgaven en financiering |
| Afwijkingen | Waar wijken de kosten af? | Kosten tegen budget en vorig jaar, gemarkeerde posten | Signaleert afwijkingen en geeft een mogelijke verklaring | Beoordeelt of de verklaring klopt |
| Maandafsluiting | Wat levert dit op in tijd? | Uren per stap, zonder en met AI-ondersteuning | Bereidt aansluitingen en controles voor | Tekent de afsluiting af |

**Kerncijfers boven de panelen:** omzet van de maand, openstaande debiteuren, gemiddelde betaaltermijn in dagen, aandeel automatisch verwerkte facturen en uren van de maandafsluiting. Elk met het verschil ten opzichte van de vorige maand.

**Gedrag**

- Een periodekiezer voor de 3 maanden werkt op alle panelen tegelijk. De keuze staat in het geheugen, niet in de URL.
- Het cashflowpaneel heeft twee scenario's: klanten betalen volgens verwachting, of gemiddeld 2 weken later.
- Een klik op een uitzondering of gemarkeerde post opent een detail met drie regels: wat er is gesignaleerd, waarom, en welke beslissing bij de mens ligt.
- Elk paneel heeft een korte toelichting "Wat doet AI hier?" die standaard zichtbaar is.
- Het paneel Maandafsluiting linkt naar de AI ROI calculator met de zin dat de bezoeker daar met eigen cijfers kan rekenen.
- Boven het dashboard staat een vaste, zichtbare regel dat dit een demo met fictieve cijfers is. Die regel staat ook in de printweergave.

**Kwaliteit**

- Grafieken als eigen SVG, geen bibliotheek. Elke grafiek heeft een tekstalternatief dat bij het laden gevuld is, en een tabelweergave van dezelfde cijfers voor schermlezers.
- Kleur is nooit de enige drager van betekenis: status heeft ook een label of pictogram.
- WCAG 2.1 AA, volledig met toetsenbord te bedienen, bruikbaar op 360 px breed. Op mobiel staan de panelen onder elkaar en zijn tabellen horizontaal te scrollen binnen het paneel.
- Getalnotatie volgt de taal en de bestaande notatie van de site.
- Vanilla JS volgens het bestaande patroon, geen framework, geen externe verzoeken. Zonder JavaScript toont de pagina de kerncijfers, de uitleg en een melding.
- Hergebruik de bestaande layout, design tokens en waar mogelijk de grafiekcode van de AI ROI calculator.

## Content, SEO en tracking

De pagina mikt in het Nederlands op "financieel dashboard" en in het Engels op "AI finance dashboard", met bredere termen rond AI in finance als ondersteuning. Beide talen verschijnen op dezelfde dag.

**Zoektermen** (Ahrefs, maandvolume, peildatum 15 december 2026)

| Taal | Zoekterm | Volume | Rol |
| --- | --- | --- | --- |
| NL | financieel dashboard | 250 | hoofdterm |
| NL | AI in finance | 200 | ondersteunend |
| NL | AI boekhouden | 200 | ondersteunend |
| NL | finance dashboard | 150 | ondersteunend |
| NL | factuurverwerking automatiseren | 150 | ondersteunend, paneel Factuurverwerking |
| NL | boekhouding automatiseren | 150 | ondersteunend |
| NL | cashflow prognose | 90 | ondersteunend, paneel Cashflow |
| EN | AI finance dashboard | 40 VS, 100 wereldwijd | hoofdterm |
| EN | finance dashboard | 500 VS, 3.000 wereldwijd | ondersteunend |
| EN | AI in finance | 4.000 VS, 11.000 wereldwijd | ondersteunend |
| EN | finance automation | 1.900 VS, 3.800 wereldwijd | ondersteunend |
| EN | invoice processing automation | 1.000 VS, 1.900 wereldwijd | ondersteunend, paneel Factuurverwerking |

"AI finance dashboard" heeft in Nederland geen meetbaar volume en is daar dus geen hoofdterm. De brede Engelse termen zijn te concurrerend om met een demopagina op te scoren. Ze horen in de tekst, niet in de verwachting.

**Voorstel voor URL en H1**

- NL: `/nl/tools/financieel-dashboard-met-ai`, H1 "Financieel dashboard met AI: bekijk de demo".
- EN: `/tools/ai-finance-dashboard`, H1 "AI finance dashboard: interactive demo".
- Overzichtspagina: `/nl/tools` en `/tools`.

**Content**

- Bovenaan elk contentbestand: een "Keywords:" lijst met bullets, de meta title (maximaal 60 tekens) en de meta description (maximaal 155 tekens).
- Onder het dashboard: wat de demo laat zien, wat er in een echte situatie bij komt kijken (datakwaliteit, koppelingen, controle, rollen), en wat een AI Strategy Sprint daaraan toevoegt.
- 5 tot 7 veelgestelde vragen in het bestaande patroon, waaronder: is dit echte data, werkt hier live AI, met welke systemen kan dit, wat blijft mensenwerk.
- Een RAG-blok volgens de bestaande opzet.
- De EN-versie is een volwaardige vertaling.

**Interne links**

- Vanaf de demo: AI Strategy Sprint, contact, de AI ROI calculator en 2 tot 4 relevante inzichten, allemaal via `routeById`.
- Vanaf de AI ROI calculator naar deze demo: dat is een wijziging in een bestaand bestand, dus als voorstel.
- Overige links vanaf bestaande pagina's: als voorstel met exacte zin en ankertekst in `planning\`.

**Structured data**

- Zelfde patroon als de AI ROI calculator: breadcrumb, FAQ en het al gebruikte type voor tools. Geen prijs, rating of review.

**Tracking**

- Events volgens de naamgeving in `planning\analytics-events.md`: demo bekeken, periode gewisseld, scenario gewisseld, detail geopend, toelichting geopend, doorklik naar de AI ROI calculator.
- Parameters: hooguit taal, paneelnaam en gekozen periode of scenario. Nooit bedragen of namen uit de dataset.
- Alles binnen Consent Mode v2, met een test die bewijst dat geen event data uit de demo bevat.

## Fasering en acceptatiecriteria

Bouw in vijf fasen, commit aan het einde van elke fase en stop voor review door Dave. Ga pas verder na zijn akkoord.

1. **Fase 0 - Inventarisatie (geen code).** Rapporteer wat je van de AI ROI calculator hergebruikt (paginaopzet, grafiekcode, contentscan, route-type, tracking-patroon), wat een overzichtspagina voor tools raakt en wat een menu-item zou raken. Lever een plan met bestandslijst en open vragen.
   - Klaar als: Dave het plan heeft goedgekeurd.
2. **Fase 1 - Dataset.** Bouw de generator, het configuratiebestand en de tests.
   - Klaar als: alle consistentie-eisen een groene test hebben, twee runs een identiek bestand geven en de namencontrole slaagt.
3. **Fase 2 - Dashboard en pagina's.** Bouw de vijf panelen, de kerncijfers, de periodekiezer, de scenario's, de details, de printweergave en de overzichtspagina, in NL en EN met voorlopige teksten.
   - Klaar als: build en checks groen zijn, de dev-server zonder scanfout start, elk getal op de pagina uit de dataset komt, de pagina op 360 px en met toetsenbord werkt en er geen extern verzoek uitgaat.
4. **Fase 3 - Content en SEO.** Definitieve teksten, keywords, meta's, FAQ, RAG-blok, interne links, structured data en het reviewbestand met alle zichtbare teksten. Linkvoorstellen apart.
   - Klaar als: de contentscan op bron en gebouwde HTML groen is, de demo-melding op beide pagina's en in de printweergave staat, en `git diff main --stat` alleen goedgekeurde toevoegingen in bestaande bestanden toont.
5. **Fase 4 - Tracking en eindcontrole.** Events, documentatie, GTM-lijst met teststappen en een livegang-checklist.
   - Klaar als: de test bewijst dat geen event data uit de demo bevat, alles groen is, de werkmap schoon is en het beslislog compleet is.

**Oplevering per fase:** toegevoegde en gewijzigde bestanden, de diff van elk bestaand bestand, de letterlijke uitvoer van build, checks en tests, `git status` en `git log main..HEAD --oneline`, wat je zelf hebt getest en wat Dave handmatig moet controleren.

**Door Dave zelf te controleren voor livegang:** de demo in de browser op desktop en telefoon, of de cijfers geloofwaardig zijn voor een bedrijf van deze omvang, de teksten in beide talen, de events in GTM-preview en de linkvoorstellen.

## Open beslissingen voor Dave

Zes punten vragen een besluit van Dave. De laatste kolom geeft aan voor welke fase het besluit er uiterlijk moet zijn.

| Nr | Beslissing | Voorstel | Nodig voor |
| --- | --- | --- | --- |
| 1 | Naam en sector van het demobedrijf | Een groothandel met een neutrale naam die Dave kiest en zelf controleert op bestaande bedrijven. Zonder keuze: "het demobedrijf", zonder naam. | Fase 1 |
| 2 | Aannames voor de maandafsluiting | Uren per stap zonder en met AI-ondersteuning. Dit zijn de cijfers waar bezoekers het meest op letten, dus Dave levert ze aan of keurt een voorstel uit fase 0 goed. | Fase 1 |
| 3 | Zoekterm, slug en H1 | Zoals in het voorstel onder Content, SEO en tracking. | Fase 2 |
| 4 | Overzichtspagina en menu-item voor tools | Overzichtspagina nu bouwen. Menu-item "Tools" toevoegen nu er twee tools zijn. Dat raakt de bestaande header en taalbestanden en vraagt dus apart akkoord. | Fase 2 |
| 5 | Link vanaf de AI ROI calculator naar deze demo | Toevoegen in de sectie "Meer lezen" van de calculator. | Fase 3 |
| 6 | Startmoment | Pas beginnen nadat de AI ROI calculator is gemerged, zodat deze branch op de definitieve patronen bouwt. | Fase 0 |

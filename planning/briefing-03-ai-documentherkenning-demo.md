# Claude Code briefing 03 - AI documentherkenning demo

Dec 16, 2026 · @D. Willemstein

## Doel en scope

Bouw op freelanceaiconsultant.com een demo die laat zien hoe AI documenten leest: de bezoeker kiest een voorbeelddocument, ziet het beeld en daarnaast de gegevens die een AI-model eruit heeft gehaald, met per veld of het klopt, onzeker is of fout. De demo toont ook waar het misgaat, want dat maakt hem geloofwaardig.

Dit is de derde tool, na de AI ROI calculator en de finance dashboard demo. Hij sluit aan op het paneel Factuurverwerking van het dashboard en is een opstap naar de Fractional AI Lead.

Repo: `C:\Users\davan\Projects\Freelanceaispecialist\freelanceaispecialist-astro`. Al het werk gebeurt binnen deze directory. Sla deze briefing op in `planning\briefing-03-ai-documentherkenning-demo.md`.

**Vertrekpunt:** de finance dashboard demo is nog niet gemerged. Maak branch `tool-ai-documentherkenning-demo` aan vanaf `tool-ai-finance-dashboard-demo`, zodat de overzichtspagina, de grafiekmodule en de controles beschikbaar zijn. De branches gaan later in volgorde naar `main`, elk met een gewone merge commit.

**Binnen scope**

- Vijf fictieve voorbeelddocumenten als afbeelding, oplopend in moeilijkheid.
- Een eenmalige run van een echt AI-model met beeldherkenning op die documenten. De ruwe uitvoer wordt vastgelegd en ongewijzigd getoond.
- Een demopagina in EN (root) en NL (onder /nl), en een derde kaart op de overzichtspagina voor tools.
- Tracking via de bestaande dataLayer.
- Een beslislog in `planning\decisions-documentherkenning-demo.md`.

**Buiten scope**

- Geen upload door de bezoeker en geen live AI-aanroep vanaf de site. De pagina is statisch, er komt geen API-sleutel in de browser of in de repo.
- Geen echte documenten, geen echte bedrijven, geen persoonsgegevens.
- Geen foto’s van producten of visuele inspectie. Deze demo gaat over documenten.
- Geen financieel, fiscaal of juridisch advies.

## Harde regels

Deze regels gaan voor op alles wat verder in deze briefing staat. Bij twijfel of conflict: stoppen en Dave vragen.

1. **De AI-uitvoer is echt en onbewerkt.** Wat de demo als uitvoer van AI toont, is de letterlijke uitvoer van een echte modelrun op het getoonde document. Niemand corrigeert, verfraait of selecteert die uitvoer achteraf, ook niet om een fout weg te werken. Een nieuwe run vervangt de oude in zijn geheel.
2. **Fouten blijven zichtbaar.** Een veld dat het model verkeerd of niet leest, staat als fout of onzeker op de pagina. De demo is er niet om een perfect resultaat te tonen.
3. **Geen geheimen in de repo of de browser.** De API-sleutel komt alleen uit een omgevingsvariabele op de machine van Dave. Hij wordt nooit gelogd, nooit gecommit en nooit in gebouwde bestanden opgenomen. Controleer `.gitignore` voor je begint.
4. **Geen aannames over de API.** Lees de officiële documentatie van de gekozen aanbieder voor je de aanroep schrijft. Verzin geen modelnamen, parameters of antwoordvormen.
5. **Alleen fictieve documenten.** Namen van bedrijven, personen, adressen, IBAN’s, btw- en KvK-nummers zijn verzonnen en herkenbaar als voorbeeld. Geen echte bedrijven, geen klantnamen van Dave, geen echte softwaremerken, geen logo’s.
6. **Bestaande content blijft onaangeroerd.** Bestaande bestanden wijzig je alleen met toevoegingen, na akkoord, en je toont de diff. De twee bestaande tools bouw je niet om.
7. **Geen beloftes en geen benchmarks.** De nauwkeurigheid in de demo geldt voor deze vijf documenten en deze ene run, en zo staat het er ook. Geen marktcijfers, geen garanties, geen advies.
8. **Geen prijzen van Dave, geen “20 jaar ervaring”, geen btw-nummer van Dave.**
9. **Privacy.** Geen upload, geen invoer, geen opslag, geen externe verzoeken vanaf de pagina. Geen status in de URL. De tekst over privacy beschrijft precies wat de tracking doet, niet meer en niet minder.
10. **Taal en stijl.** Nooit een em dash of en dash als scheidingsteken. Nooit het woord “gids”. Natuurlijk Nederlands met zoektermen die mensen echt gebruiken. Geen aantallen in lopende tekst die bij een wijziging niet meer kloppen. Labels en namen zijn taalafhankelijk: geen Nederlandse woorden op de Engelse pagina.
11. **Het is een tool, geen artikel.** De demo past op desktop in ongeveer een scherm. Ontwerp vanaf de eerste versie als werkscherm met twee kolommen, niet als lange pagina met secties.
12. **Lessen uit de vorige tools.**
    - Geen letterlijke script-tag in commentaar.
    - Elke nieuwe controle komt in `npm run check`, anders vangt hij niets.
    - De contentscan draait op bron en gebouwde HTML.
    - Maak schermafbeeldingen op 360, 768, 1024 en 1440 px en bekijk ze zelf voor je oplevert.
    - Start geen dev-server die blijft draaien, en bouw niet terwijl er een draait.
    - Geen worktrees, niets doen in `node_modules`.
    - Commit aan het einde van elke fase en werk het beslislog bij, zodat een nieuwe sessie zonder context verder kan.
13. **Werkwijze.** Geen push, geen merge. Build, checks en tests groen. Dave reviewt en merget zelf.
14. **Eerlijke rapportage.** Meld per fase wat je zelf hebt getest, wat je niet hebt kunnen testen en wat Dave handmatig moet controleren.

## Voorbeelddocumenten en AI-uitvoer

De demo rust op twee vaste bestanden: de documenten met hun juiste waarden, en de uitvoer van één echte modelrun. De pagina vergelijkt die twee en rekent zelf niets uit wat ook vooraf kan vaststaan.

**De vijf documenten**

| Nr | Document | Wat het lastig maakt | Wat het laat zien |
| --- | --- | --- | --- |
| 1 | Digitale factuur, strak opgemaakt | Niets | De basis: alle velden goed |
| 2 | Gescande factuur | Scheef, korrelig, lage resolutie | Lezen onder slechte omstandigheden |
| 3 | Foto van een kassabon | Gekreukt, schaduw, smal lettertype | Kleine tekst en ontbrekende velden |
| 4 | Pakbon met handgeschreven correctie en stempel | Handschrift over gedrukte tekst | Wat telt: het gedrukte of het gecorrigeerde aantal |
| 5 | Factuur met een fout erin | Het totaal klopt niet met de regels | Controleren, niet alleen overnemen |

**Zo ontstaan de documenten**

- Een generator met een vast startgetal maakt per document de inhoud en de juiste waarden per veld. Die juiste waarden zijn de waarheid waartegen de AI-uitvoer wordt vergeleken.
- De generator zet elk document als HTML op en maakt er met Playwright een afbeelding van. De beschadigingen (scheefstand, ruis, schaduw, vouw) komen uit vaste, herhaalbare bewerkingen.
- Handschrift en stempel komen uit een lettertype of tekening die lokaal in de repo staat met een licentie die dat toelaat. Leg de bron en licentie vast in het beslislog.
- De generator legt per veld ook de plek in het beeld vast, zodat de demo kan aanwijzen waar een veld staat.
- De afbeeldingen worden gecommit, in een formaat en grootte die de pagina niet zwaar maken.

**Velden per document**

Leverancier, factuur- of bonnummer, datum, vervaldatum waar van toepassing, bedrag exclusief btw, btw-bedrag, totaal, en de regels met omschrijving, aantal en bedrag. Een veld dat op een document niet voorkomt, hoort als “niet aanwezig” terug te komen.

**De modelrun**

- Een apart script stuurt elke afbeelding met een vaste instructie naar het gekozen AI-model en vraagt om de velden in een vaste structuur. Dit script draait alleen handmatig, nooit in de build of in de CI.
- Leg per document vast: de ruwe uitvoer, de gebruikte instructie, de naam en versie van het model, de datum en een controlegetal van de afbeelding. Daarmee is aantoonbaar dat de uitvoer bij dit beeld hoort.
- Het model mag bij een veld aangeven dat het iets niet kan lezen. Die aanduiding wordt overgenomen als “onzeker”.
- Er komt geen zelfverzonnen betrouwbaarheidspercentage op de pagina. Een taalmodel weet niet betrouwbaar hoe zeker het is.

**De vergelijking**

| Status per veld | Wanneer |
| --- | --- |
| Goed | De uitvoer komt overeen met de juiste waarde, na vaste normalisatie van datum- en bedragnotatie |
| Fout | De uitvoer wijkt af van de juiste waarde |
| Onzeker | Het model geeft zelf aan dat het veld niet goed leesbaar is |
| Gemist | Het veld staat op het document maar ontbreekt in de uitvoer |

Daarnaast draait een vaste set controles zonder AI op de uitvoer: tellen de regels op tot het subtotaal, en subtotaal plus btw tot het totaal. Bij document 5 hoort die controle af te gaan.

**Tests**

- Twee keer genereren geeft dezelfde documenten en dezelfde juiste waarden.
- Het controlegetal van elke afbeelding komt overeen met dat in de vastgelegde uitvoer. Verandert een document, dan faalt de test tot er een nieuwe run is gedaan.
- De vergelijking is getest met verzonnen uitvoer voor alle vier de statussen, los van de echte run.
- Geen naam of nummer in de documenten komt voor op de lijst met verboden patronen.

## Demo

De demo is één werkscherm: links het document, rechts wat AI eruit heeft gehaald. De bezoeker wisselt tussen de vijf documenten en ziet per veld of het goed is gegaan.

**Opbouw van het scherm**

1. Bovenaan de demo-melding: fictieve documenten, echte modeluitvoer van een eenmalige run, met model en datum.
2. Een rij met de vijf documenten als keuzeknoppen, elk met een korte naam en wat het lastig maakt.
3. Links het document als afbeelding, met inzoomen.
4. Rechts een tabel met per veld: de naam van het veld, wat AI heeft gelezen, en de status. Bij een fout staat de juiste waarde erbij.
5. Onder de tabel de uitkomst van de controles zonder AI (tellen de bedragen op).
6. Onder het werkscherm een samenvatting per document: hoeveel velden goed, fout, onzeker en gemist, als telling uit de data.
7. Daaronder de uitleg, veelgestelde vragen, RAG-blok en CTA.

**Gedrag**

- Een klik of focus op een veld in de tabel markeert de plek in het document. Een klik op een gemarkeerde plek in het document selecteert het veld in de tabel.
- De markering toont waar het veld op het document staat. De tekst zegt niet dat dit is waar AI keek, want dat weten we niet.
- Een schakelaar toont de ruwe uitvoer van het model voor het gekozen document, zodat een bezoeker kan zien dat er niets is opgepoetst.
- Bij document 5 staat de mislukte controle zichtbaar bovenaan de tabel, met de zin dat een mens hier beslist.
- De gekozen documentkeuze staat in het geheugen, niets in de URL.
- Vanaf 1024 px twee kolommen, daaronder het document boven de tabel. Het document blijft op mobiel leesbaar door inzoomen, niet door de hele pagina breder te maken.

**Kwaliteit**

- Status heeft altijd een label en een pictogram, nooit alleen kleur.
- Elk document heeft een tekstalternatief dat beschrijft wat voor document het is en wat het lastig maakt. De velden staan als echte tabel in de pagina.
- Volledig met toetsenbord te bedienen, WCAG 2.1 AA, bruikbaar op 360 px.
- Afbeeldingen laden in een passend formaat en op maat. Alleen het gekozen document laadt in volle grootte.
- Vanilla JS volgens het bestaande patroon, geen framework, geen externe verzoeken. Zonder JavaScript toont de pagina het eerste document met zijn tabel en een melding.
- Hergebruik de layout, design tokens en kaartstijl van de finance dashboard demo.

## Content, SEO en tracking

De pagina mikt in het Nederlands op “factuurherkenning” en in het Engels op “invoice data extraction”. “Documentherkenning demo” is alleen de interne werknaam.

**Zoektermen** (Ahrefs, maandvolume, peildatum 16 december 2026)

| Taal | Zoekterm | Volume | Rol |
| --- | --- | --- | --- |
| NL | factuurherkenning | 150 | hoofdterm |
| NL | facturen automatisch verwerken | 100 | ondersteunend |
| NL | facturen scannen | 100 | ondersteunend |
| NL | tekstherkenning | 70 | ondersteunend |
| NL | OCR facturen | 50 | ondersteunend |
| NL | AI documentverwerking | 50 | ondersteunend |
| EN | invoice data extraction | 250 VS, 700 wereldwijd | hoofdterm |
| EN | AI data extraction | 600 VS, 1.400 wereldwijd | ondersteunend |
| EN | invoice OCR | 500 VS, 1.500 wereldwijd | ondersteunend |
| EN | AI invoice processing | 500 VS, 2.600 wereldwijd | ondersteunend |
| EN | AI document processing | 1.000 VS, 2.400 wereldwijd | ondersteunend |

“Computer vision” (700 in Nederland) is te breed en te concurrerend voor deze pagina en past niet bij wat de demo toont. “Scan en herken” (200) is voor zover bekend de naam van een functie in bestaande boekhoudsoftware, geen algemene zoekterm. Gebruik hem niet.

**Voorstel voor URL en H1**

- NL: `/nl/tools/factuurherkenning-met-ai`, H1 “Factuurherkenning met AI: bekijk de demo”.
- EN: `/tools/ai-invoice-data-extraction`, H1 “AI invoice data extraction: interactive demo”.

**Content**

- Bovenaan elk contentbestand: een “Keywords:” lijst met bullets, de meta title (maximaal 60 tekens) en de meta description (maximaal 155 tekens).
- Onder de demo: wat je ziet, waarom er fouten in staan, wat er in een echte situatie bij komt kijken (controle door een mens, koppeling met de administratie, omgaan met persoonsgegevens) en wat een Fractional AI Lead daarin doet.
- 5 tot 7 veelgestelde vragen, waaronder: is dit echte AI-uitvoer, waarom kan ik geen eigen document uploaden, hoe goed werkt dit op mijn documenten, wat is het verschil met gewone OCR, wat blijft mensenwerk.
- Een RAG-blok volgens de bestaande opzet.
- De EN-versie is een volwaardige vertaling.

**Eerlijkheid, verplicht in de teksten**

- De documenten zijn fictief. De uitvoer is echt, van één run, met model en datum erbij.
- De uitkomst geldt voor deze vijf documenten. Het zegt niets over de nauwkeurigheid op andere documenten.
- Er is geen upload omdat de site statisch is en omdat documenten van bezoekers hier niet thuishoren.
- De markering toont waar een veld staat, niet waar het model naar keek.

**Interne links**

- Vanaf de demo: Fractional AI Lead, contact, de finance dashboard demo, de AI ROI calculator en 2 tot 4 relevante inzichten, via `routeById`.
- Naar de demo vanaf bestaande pagina’s en vanaf de twee andere tools: als voorstel met exacte zin en ankertekst in `planning\`.
- Overzichtspagina: een derde kaart toevoegen. De teksten daar bevatten geen aantallen.

**Structured data:** zelfde patroon als de andere tools. Geen prijs, rating of review.

**Tracking**

- Events volgens `planning\analytics-events.md`: demo bekeken, document gekozen, veld geselecteerd, ruwe uitvoer geopend, inzoomen gebruikt, doorklik naar een andere tool.
- Parameters: hooguit taal, het nummer van het document en de naam van het veld. Nooit waarden uit een document.
- De privacytekst op de pagina beschrijft deze metingen in gewone taal.
- Noteer in het beslislog dat de belofte “alleen met toestemming” afhangt van de toestemmingsinstelling van de tags in GTM.

## Fasering en acceptatiecriteria

Bouw in zes fasen, commit aan het einde van elke fase, werk het beslislog bij en stop voor review door Dave.

1. **Fase 0 - Inventarisatie (geen code).** Rapporteer wat je hergebruikt van de twee bestaande tools, hoe je de afbeeldingen maakt met wat er al in de repo zit, welk lettertype of welke tekening je voorstelt voor handschrift en stempel (met licentie), wat de overzichtspagina raakt, en hoe het script voor de modelrun de sleutel leest zonder dat die in de repo komt.
   - Klaar als: Dave het plan heeft goedgekeurd en het model heeft gekozen.
2. **Fase 1 - Documenten.** Bouw de generator, de vijf afbeeldingen, de juiste waarden en de plek per veld, met tests.
   - Klaar als: de tests groen zijn en Dave de vijf afbeeldingen heeft bekeken en geloofwaardig vindt.
3. **Fase 2 - Modelrun en vergelijking.** Bouw het script voor de run en de vergelijking. Test de vergelijking met verzonnen uitvoer. De echte run doet Dave zelf, of Claude Code met een sleutel die Dave in de omgeving heeft gezet.
   - Klaar als: de ruwe uitvoer met model, datum en controlegetal is gecommit, en er een overzicht ligt van goed, fout, onzeker en gemist per document.
   - Stop en overleg als alle velden op alle documenten goed zijn. Dan zijn de documenten te makkelijk en toont de demo niets.
4. **Fase 3 - Demo en pagina’s.** Bouw het werkscherm in NL en EN met voorlopige teksten, en de derde kaart op de overzichtspagina.
   - Klaar als: build en checks groen zijn, de schermafbeeldingen op vier breedtes zijn bekeken, de demo op desktop in ongeveer een scherm past en er geen extern verzoek uitgaat.
5. **Fase 4 - Content en SEO.** Definitieve teksten, meta’s, FAQ, RAG-blok, interne links, structured data en het reviewbestand met alle zichtbare teksten inclusief het RAG-blok. Linkvoorstellen apart.
   - Klaar als: de contentscan op bron en gebouwde HTML groen is en elke telling in de tekst uit de data komt.
6. **Fase 5 - Tracking en eindcontrole.** Events, een test dat geen event een documentwaarde bevat, de GTM-lijst, de livegang-checklist en de handmatige testlijst voor toetsenbord en schermlezer.
   - Klaar als: alles groen is, de werkmap schoon is, de privacytekst klopt met de tracking en het beslislog compleet is.

**Oplevering per fase:** toegevoegde en gewijzigde bestanden, de diff van elk bestaand bestand, de letterlijke uitvoer van build, checks en tests, `git status` en `git log --oneline` van deze branch, wat je zelf hebt getest en wat Dave handmatig moet controleren.

**Livegang:** deze branch bevat ook de finance dashboard demo. Merge eerst `tool-ai-finance-dashboard-demo` naar `main` en daarna deze branch, of beide in één keer als Dave dat wil. Dat besluit ligt bij Dave.

## Open beslissingen voor Dave

Vijf punten vragen een besluit van Dave. De laatste kolom geeft aan voor welke fase het besluit er uiterlijk moet zijn.

| Nr | Beslissing | Voorstel | Nodig voor |
| --- | --- | --- | --- |
| 1 | Welk AI-model de run doet | Een model met beeldherkenning waar Dave al een zakelijke API-toegang voor heeft. Dave kiest en zet de sleutel zelf in de omgeving. | Fase 0 |
| 2 | Het model bij naam noemen op de pagina | Wel noemen, met versie en datum. Dat is hier geen reclame maar onderbouwing, en het is een bewuste uitzondering op de regel over softwaremerken. | Fase 3 |
| 3 | Zoekterm, slug en H1 | Zoals in het voorstel onder Content, SEO en tracking. | Fase 3 |
| 4 | Hoe vaak de run opnieuw gebeurt | Eenmalig voor livegang. Daarna alleen opnieuw als de documenten veranderen of Dave een nieuwer model wil tonen. | Fase 2 |
| 5 | Wat te doen als het model alles goed leest | De documenten zwaarder maken tot er minstens een paar fouten of onzekere velden zijn, zonder ze onrealistisch te maken. Niet de uitvoer aanpassen. | Fase 2 |

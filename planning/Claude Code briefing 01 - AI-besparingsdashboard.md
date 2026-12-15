# Claude Code briefing 01 - AI-besparingsdashboard

Dec 15, 2026 @D. Willemstein

## Doel en scope

Bouw op freelanceaiconsultant.com een interactief AI-besparingsdashboard: de bezoeker vult eigen processen in en ziet direct de bespaarde uren, de besparing in euro's en de terugverdientijd. Het is de eerste tool in een nieuwe sectie met demo's en moet een natuurlijke opstap zijn naar de AI Readiness Assessment.

Repo: `C:\Users\davan\Projects\Freelanceaispecialist\freelanceaispecialist-astro` (GitHub: MrDaveNL/FreelanceAIConsultant). Al het werk gebeurt binnen deze directory: de tool, de tests, de content en het beslislog. Er komt geen aparte repo of losse projectmap. Sla deze briefing op in `planning\briefing-01-ai-besparingsdashboard.md`.

**Binnen scope**

- Een nieuwe pagina in EN (root) en NL (onder /nl), met dezelfde tool en vertaalde content.
- Rekenlogica als losse, geteste module. Alles draait in de browser.
- Resultaatweergave met drie scenario's, zichtbare aannames en een eenvoudige grafiek.
- Tracking via de bestaande GTM dataLayer, binnen Consent Mode.
- Een beslislog in `planning\decisions-besparingsdashboard.md`.

**Buiten scope**

- Geen backend, database, account of opslag van invoer.
- Geen e-mailverplichting om het resultaat te zien.
- Geen wijzigingen aan bestaande pagina's, navigatie of componenten zonder akkoord van Dave.
- De finance-demo en de computer vision-demo volgen in aparte briefings. Bouw wel zo dat een tweede tool dezelfde paginaopzet en stijlen kan hergebruiken.

## Harde regels

Deze regels gaan voor op alles wat verder in deze briefing staat. Bij twijfel of conflict: stoppen en Dave vragen.

1. **Bestaande content blijft onaangeroerd.** Diensten, cases, inzichten, over en werkwijze wijzig je niet. Nieuwe content komt ernaast. Een link vanaf een bestaande pagina naar de tool is een voorstel aan Dave, geen actie.
2. **Geen prijzen van Dave.** Geen tarieven, uurprijzen of pakketprijzen. De invoervelden voor kosten zijn van de bezoeker en staan standaard leeg of op een neutrale voorbeeldwaarde die Dave heeft goedgekeurd.
3. **Geen beloftes.** De uitkomst is een indicatie op basis van de invoer van de bezoeker. Geen garanties, geen marktcijfers of benchmarks die niet door Dave zijn aangeleverd. Standaardwaarden heten "voorbeeldwaarde", nooit "gemiddelde".
4. **Claims.** Geen "20 jaar ervaring". Ervaring alleen in de bestaande formulering van de site ("sinds 2006", gekoppeld aan strategie, digitaal en innovatie). Geen btw-nummer. Geen klantnamen.
5. **Privacy.** Invoer verlaat de browser niet. Geen opslag op een server, geen invoerwaarden in analytics-events, geen externe scripts of CDN's voor de tool.
6. **Taal en stijl.** Nooit een em dash, altijd een gewoon koppelteken. Nooit het woord "gids" in structuur, URL's of labels (gebruik "kennisbank"). Natuurlijk Nederlands met zoektermen die mensen echt gebruiken, geen verzonnen samenstellingen. Volg de tone-of-voice-regels uit de bestaande briefing in `planning\`.
7. **Geen aannames over de repo.** Lees eerst de bestaande structuur, componenten, i18n-opzet, schema-patronen en `planning\analytics-events.md`. Verzin geen bestandsnamen, routes of componenten. Volg wat er al is.
8. **Werkwijze.** Werk op branch `tool-ai-besparingsdashboard`. Geen push naar `main` of `cms`. De CI (content check en build) moet groen zijn. Dave reviewt en merget zelf.
9. **Eerlijke rapportage.** Meld per fase wat je zelf hebt getest en wat handmatige controle door Dave nodig heeft. Schrijf elke beslissing in het beslislog.

## Rekenmodel

Het model rekent per proces de bespaarde uren uit, telt de processen op en zet daar de kosten van de bezoeker tegenover. Bouw dit als pure functies zonder UI-afhankelijkheid, met unit tests.

**Invoer per proces** (de bezoeker kan 1 tot 8 processen toevoegen)

| Veld | Eenheid | Toegestaan | Standaard |
| --- | --- | --- | --- |
| Naam van het proces | tekst | keuzelijst of eigen naam | leeg |
| Aantal medewerkers | personen | 1 tot 10.000 | 1 |
| Tijd per medewerker | uren per week | 0,5 tot 60 | leeg |
| Kosten per uur (loonkosten incl. werkgeverslasten) | euro | 1 tot 500 | voorbeeldwaarde, door Dave te bepalen |
| Deel dat AI kan overnemen | procent | 5 tot 90 | voorbeeldwaarde, door Dave te bepalen |

**Invoer voor het geheel**

| Veld | Eenheid | Toegestaan | Standaard |
| --- | --- | --- | --- |
| Werkweken per jaar | weken | 1 tot 52 | 46 |
| Eenmalige kosten (optioneel) | euro | 0 of hoger | leeg |
| Doorlopende kosten per maand (optioneel) | euro | 0 of hoger | leeg |

**Formules**

```
uren_per_jaar(proces)      = medewerkers x uren_per_week x werkweken
bespaarde_uren(proces)     = uren_per_jaar x (deel_ai / 100)
besparing_bruto(proces)    = bespaarde_uren x kosten_per_uur

bespaarde_uren_totaal      = som over alle processen
besparing_bruto_totaal     = som over alle processen
doorlopend_per_jaar        = doorlopende_kosten_per_maand x 12
netto_jaar_1               = besparing_bruto_totaal - eenmalige_kosten - doorlopend_per_jaar
netto_per_maand            = (besparing_bruto_totaal - doorlopend_per_jaar) / 12
terugverdientijd_maanden   = eenmalige_kosten / netto_per_maand
netto_3_jaar               = 3 x besparing_bruto_totaal - eenmalige_kosten - 3 x doorlopend_per_jaar
```

**Scenario's.** Het ingevulde percentage is het realistische scenario. Voorzichtig rekent met 0,5 keer dat percentage, ambitieus met 1,5 keer, begrensd op 90 procent. De factoren zijn instelbaar in een configuratiebestand en staan zichtbaar bij de uitkomst.

**Randgevallen**

- Geen kosten ingevuld: toon alleen bespaarde uren en bruto besparing, verberg terugverdientijd en netto.
- Netto per maand is nul of negatief: toon "in dit scenario verdient de investering zich niet terug", geen getal.
- Terugverdientijd boven 36 maanden: toon "langer dan 3 jaar".
- Ongeldige of lege verplichte invoer: geen uitkomst, wel een duidelijke melding bij het veld.
- Afronding: uren en euro's op hele getallen, terugverdientijd op 1 decimaal. Reken intern met de onafgeronde waarden.

**Rekenvoorbeeld als verplichte testcase.** Eén proces: 3 medewerkers, 5 uur per week, 45 euro per uur, 40 procent, 46 werkweken, 6.000 euro eenmalig, 150 euro per maand.

| Scenario | Deel AI | Bespaarde uren per jaar | Bruto besparing | Netto jaar 1 | Terugverdientijd | Netto 3 jaar |
| --- | --- | --- | --- | --- | --- | --- |
| Voorzichtig | 20% | 138 | € 6.210 | € -1.590 | 16,3 maanden | € 7.230 |
| Realistisch | 40% | 276 | € 12.420 | € 4.620 | 6,8 maanden | € 25.860 |
| Ambitieus | 60% | 414 | € 18.630 | € 10.830 | 4,3 maanden | € 44.490 |

## Pagina en UX

De tool staat bovenaan de pagina en geeft een uitkomst zodra het eerste proces geldig is ingevuld. Uitleg en veelgestelde vragen staan eronder.

**Opbouw van de pagina, van boven naar beneden**

1. H1 en een intro van maximaal 3 zinnen: wat de tool doet en dat de invoer in de browser blijft.
2. De tool: links (mobiel: boven) de invoer, rechts (mobiel: onder) de uitkomst.
3. Uitkomst: bespaarde uren per jaar, bruto besparing, netto jaar 1, terugverdientijd en netto over 3 jaar, met een schakelaar voor de drie scenario's.
4. Een eenvoudige grafiek: cumulatief netto resultaat per maand over 36 maanden, zodat het omslagpunt zichtbaar is. Eigen SVG, geen bibliotheek.
5. Een blok "Zo is dit berekend" met de formules in gewone taal en alle gebruikte aannames.
6. Een CTA naar de AI Readiness Assessment en een contactknop, in de bestaande knopstijl.
7. Uitleg: hoe je processen kiest, wat wel en niet in de uitkomst zit, wat een assessment daaraan toevoegt.
8. Veelgestelde vragen, in het bestaande FAQ-patroon van de site.
9. Het RAG-ready contentblok volgens de bestaande briefing in `planning\`.

**Gedrag**

- De uitkomst werkt live bij tijdens het typen, zonder verzendknop.
- De keuzelijst met processen bevat herkenbare voorbeelden (bijvoorbeeld factuurverwerking, offertes opstellen, klantvragen beantwoorden, rapportages maken) en een optie voor een eigen naam. De definitieve lijst staat in het configuratiebestand.
- De invoer staat in de URL als queryparameters, zodat de bezoeker een berekening kan delen of bewaren. Geen localStorage, geen cookies.
- Een printweergave met invoer, uitkomst, aannames en datum, zonder navigatie.
- Getalnotatie volgt de taal: NL `€ 12.420` en `6,8`, EN `€12,420` en `6.8`. Alleen euro.
- Zonder JavaScript toont de pagina de uitleg en een korte melding dat de tool JavaScript nodig heeft.

**Kwaliteit**

- Toegankelijk volgens WCAG 2.1 AA: labels bij alle velden, volledig met toetsenbord te bedienen, foutmeldingen gekoppeld aan het veld, uitkomst in een `aria-live` regio, grafiek met tekstalternatief.
- Volledig bruikbaar op 360 px breed.
- De tool voegt geen merkbare vertraging toe: geen externe verzoeken, script alleen op deze pagina geladen.
- Gebruik de bestaande design tokens, typografie en componenten. Geen nieuwe huisstijl.

## Content, SEO en tracking

De pagina verschijnt in NL en EN op dezelfde dag, met hreflang en canonical volgens het bestaande patroon van de site.

**Content**

- Lever bovenaan het contentbestand per taal: een "Keywords:" lijst met bullets, de meta title en de meta description.
- De keywords, slugs en H1 komen van Dave (zie Open beslissingen). Gebruik tot dan de werktitels en markeer ze als voorlopig.
- De EN-versie is een volwaardige vertaling, geen samenvatting. Voorbeelden en getalnotatie zijn aangepast aan de taal.
- Label de pagina zichtbaar als "tool" of "demo". Het is geen klantcase en mag zo ook niet lezen.

**Interne links**

- Vanaf de tool: naar de AI Readiness Assessment, naar de contactpagina en naar 2 tot 4 relevante inzichten (onder meer over de kosten en opbrengst van AI). Kies ze op basis van de bestaande interne linkstructuur.
- Naar de tool: stel een lijst voor van bestaande pagina's waar een link past, met de exacte zin en ankertekst. Voer dit niet uit zonder akkoord, want het raakt bestaande content.
- Sitemap: de nieuwe URL's staan er na de build in.

**Structured data**

- Volg de schema-patronen die de site al gebruikt (breadcrumb, FAQ, pagina). Voeg alleen een type toe als het aantoonbaar past, en leg de keuze vast in het beslislog. Geen reviews, ratings of prijzen in schema.

**Tracking**

- Lees `planning\analytics-events.md` en volg de bestaande naamgeving en opbouw van dataLayer-events.
- Nieuwe events: start van de tool (eerste geldige invoer), uitkomst getoond, scenario gewisseld, proces toegevoegd, printweergave geopend. Klikken op de CTA en contactknop lopen via de bestaande events.
- Stuur nooit invoerwaarden of uitkomsten mee. Hooguit het aantal processen en het gekozen scenario.
- Alles respecteert Consent Mode v2: zonder toestemming geen analytics-events.
- Voeg de nieuwe events toe aan `planning\analytics-events.md`.

**CMS**

- De toolpagina blijft voorlopig buiten Sveltia CMS. Teksten staan wel in aparte contentbestanden per taal, zodat ze later zonder codewijziging in het CMS kunnen.

## Fasering en acceptatiecriteria

Bouw in vijf fasen en stop na elke fase voor review door Dave. Ga pas verder na zijn akkoord.

1. **Fase 0 - Inventarisatie (geen code).** Lees de repo en rapporteer: routing en i18n-opzet, layout en componenten die je hergebruikt, schema-patronen, FAQ-patroon, RAG-blok, analytics-events, CI-checks en waar een nieuwe sectie voor tools het beste past. Lever een kort plan met bestandslijst en open vragen.
   - Klaar als: Dave het plan en de bestandslijst heeft goedgekeurd.
2. **Fase 1 - Rekenlogica.** Bouw de rekenmodule en het configuratiebestand met unit tests.
   - Klaar als: het rekenvoorbeeld exact de waarden uit de tabel geeft voor alle drie de scenario's, alle randgevallen een test hebben en de tests groen zijn.
3. **Fase 2 - Tool en pagina.** Bouw invoer, uitkomst, grafiek, aannamesblok, URL-parameters en printweergave, in NL en EN, met voorlopige teksten.
   - Klaar als: de build slaagt, de tool werkt op 360 px en desktop, volledig met toetsenbord, en er in het netwerkpaneel geen verzoek met invoerwaarden te zien is.
4. **Fase 3 - Content en SEO.** Schrijf de definitieve teksten in beide talen, met keywords, meta's, FAQ, RAG-blok, interne links vanaf de tool, hreflang, canonical en structured data. Lever het voorstel voor links vanaf bestaande pagina's apart aan.
   - Klaar als: de content check groen is, er nergens een em dash, prijs van Dave, klantnaam of "20 jaar" staat en `git diff` geen wijziging in bestaande contentbestanden toont.
5. **Fase 4 - Tracking en eindcontrole.** Voeg de events toe, werk de documentatie bij en doe een eindcontrole.
   - Klaar als: de events in de dataLayer verschijnen met toestemming en uitblijven zonder toestemming, geen event een invoerwaarde bevat, de CI groen is en het beslislog compleet is.

**Oplevering per fase:** wat er is gebouwd, welke bestanden zijn toegevoegd of gewijzigd, wat je zelf hebt getest (met uitkomst), wat Dave handmatig moet controleren en welke beslissingen in het beslislog zijn bijgeschreven.

**Door Dave zelf te controleren voor livegang:** de berekening met eigen cijfers, de teksten in beide talen, de pagina op een echte telefoon, de events in GTM-preview en het voorstel voor interne links.

## Open beslissingen voor Dave

Vijf punten moeten vastliggen voordat fase 2 start. Fase 0 en 1 kunnen zonder.

| Nr | Beslissing | Voorstel | Nodig voor |
| --- | --- | --- | --- |
| 1 | Zoekterm, slug en H1 per taal | Werktitels: NL "AI besparing berekenen", EN "AI savings calculator". Nog niet getoetst op zoekvolume, eerst controleren met keyworddata. | Fase 2 en 3 |
| 2 | Plek in de site | Een nieuwe sectie voor tools, los van cases, zodat demo's en bewezen cases niet door elkaar lopen. Een menu-item raakt de bestaande navigatie en vraagt dus apart akkoord. | Fase 2 (fase 0 levert hiervoor een advies) |
| 3 | Voorbeeldwaarden | Welke standaard voor kosten per uur en voor het deel dat AI kan overnemen, of beide velden leeg laten. | Fase 2 |
| 4 | Scenariofactoren | 0,5 en 1,5 keer het ingevulde percentage, begrensd op 90 procent. | Fase 1 |
| 5 | Lijst met voorbeeldprocessen | 8 tot 10 processen die passen bij bedrijven van 1 tot 6 miljoen omzet en meer. | Fase 2 |

Bij punt 4 bouwt fase 1 met het voorstel. Wijzigt Dave de factoren, dan verandert alleen het configuratiebestand en de testtabel.

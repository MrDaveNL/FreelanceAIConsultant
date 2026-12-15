# Decisions - AI finance dashboard demo

Branch: `tool-ai-finance-dashboard-demo`, aangemaakt vanaf actuele `main` (6c1b548, na de merge van
`tool-ai-besparingsdashboard`, PR #2). Briefing: `planning/briefing-02-ai-finance-dashboard-demo.md`.
Dit logboek volgt dezelfde opzet als `planning/decisions-besparingsdashboard.md`, waar deze opdracht
expliciet op voortbouwt.

## Fase 0 - Inventarisatie (afgerond, wacht op akkoord Dave)

Geen code geschreven, geen bestaande bestanden gewijzigd. Gelezen: de briefing, het volledige
beslislog van de AI ROI calculator (`planning/decisions-besparingsdashboard.md`), de repo-structuur
rond die tool (`src/components/SavingsCalculator.astro`,
`src/components/SavingsCalculatorProcessRow.astro`, `src/lib/savings-calculator*.js`,
`src/pages/tools/ai-roi-calculator.astro` en de NL-variant, `src/data/tools/ai-roi-calculator.*.js`,
`scripts/check-tool-content.mjs`), `src/data/routes.ts`, `src/components/Header.astro`,
`src/i18n/dict.nl.ts`/`dict.en.ts`, `src/lib/sitemap.ts`, `scripts/generate-content-collections.mjs`,
`src/components/MetricStrip.astro`, `src/components/FilterBar.astro`, `package.json` en
`.github/workflows/main.yml`.

### 1. Hergebruik van de AI ROI calculator

| Onderdeel | Status | Toelichting en wat het raakt |
| --- | --- | --- |
| **Paginaopzet** | Ongewijzigd gebruiken | `BaseLayout` + `PageHero` + toolcomponent + `CTA` + uitlegsectie + `Accordion`-FAQ + `RagBlok`, zoals `src/pages/tools/ai-roi-calculator.astro`. Dit zijn allemaal al generieke componenten; ik schrijf twee nieuwe `.astro`-paginabestanden per taal in hetzelfde patroon, zonder een van deze bestaande componenten aan te raken. |
| **Grafiekcode** | Niet direct herbruikbaar, patroon wel | `tekenGrafiek()` in `SavingsCalculator.astro` tekent één cumulatieve lijn met een omslagpunt: specifiek voor die ene tool. De vijf panelen hier hebben elk een ander grafiektype (aandeel/donut voor factuurverwerking, ouderdomsstaven voor debiteuren, een band met onder-/bovengrens voor cashflow, vergelijkingsstaven voor afwijkingen en voor de maandafsluiting), dus de code zelf is niet 1-op-1 over te nemen. Voorstel: het onderliggende patroon (viewBox + padding, `schaalX`/`schaalY`-helpers, SVG opgebouwd als stringtemplate zonder library, `role="img"` + bijgewerkt tekstalternatief, verborgen tabel voor schermlezers) afsplitsen naar een nieuwe, gedeelde module met kleine, generieke bouwstenen (bijv. een lineaire schaalfunctie en een path-builder). Dit raakt geen bestaand bestand: `SavingsCalculator.astro` hoeft niet aangepast te worden om dit te laten werken, al zou dat op termijn wel kunnen voor minder duplicatie (apart akkoordplichtig, niet nu voorgesteld). |
| **Contentscan** | Gedeeltelijk ongewijzigd, deel vraagt uitbreiding | `scripts/check-tool-content.mjs` scant de hele map `src/data/tools/` op verboden patronen (em dash, en dash, "20 jaar"/"20 years", "gids", btw-nummer): nieuwe bestanden in die map worden automatisch meegenomen, geen wijziging nodig. De gebouwde-HTML-scan (`GEBOUWDE_TOOLPAGINAS`, regel 21-24) is een hardcoded array met alleen de twee bestaande ai-roi-calculator-paden; die moet worden uitgebreid met de twee nieuwe dist-paden om ook de gebouwde finance-paginas te dekken. Dat is een wijziging aan een bestaand bestand, akkoordplichtig, voorstel voor Fase 3 (net als bij de vorige tool is dit script ook nu nog niet opgenomen in `package.json`'s `check`/`postbuild`). |
| **Route-type "tool"** | Ongewijzigd gebruiken | `RouteKind` in `src/data/routes.ts` (regel 19) bevat `'tool'` al, met een commentaarregel die de finance-demo met naam noemt als toekomstige gebruiker. Ik hoef het type niet opnieuw te verzinnen of te wijzigen, alleen nieuwe `r(...)`-regels toe te voegen voor de twee nieuwe pagina's (en de overzichtspagina, zie punt 3). Dat raakt `routes.ts` zelf (bestaand bestand), akkoordplichtig, pas in Fase 2. |
| **Tracking-patroon** | Uitbreiden, geen wijziging aan bestaand component | `AnalyticsEvents.astro` blijft ongewijzigd: de bestaande `cta_click`/`contact_click`-events lopen automatisch mee via `data-cta`/`mailto:`/`tel:`-links op de nieuwe pagina's. Nieuwe, toolspecifieke events (demo bekeken, periode gewisseld, scenario gewisseld, detail geopend, toelichting geopend, doorklik naar de AI ROI calculator) komen als eigen `window.dataLayer.push(...)`-aanroepen rechtstreeks in het scriptblok van de nieuwe dashboardcomponent, zelfde opzet als `SavingsCalculator.astro`. Verschil met de vorige tool: deze briefing verbiedt elke status in de querystring en sluit een deelbare link uit (buiten scope), dus het fragment-vraagstuk en het bijbehorende herstelpunt uit Fase 4 van de vorige tool zijn hier niet van toepassing: de periode- en scenariokeuze blijven zuiver in een JS-variabele, nooit in de URL. |
| **Tests** | Ongewijzigd patroon, nieuwe bestanden | `node --test scripts/*.test.mjs` (package.json, regel 14) pakt elk bestand met die naam automatisch op; geen wijziging aan `package.json` nodig. Zelfde precedent als `scripts/savings-calculator.test.mjs`/`scripts/check-tool-content.test.mjs`: pure, taalneutrale functiemodules in `src/lib/`, los getest. Voor de generator en de consistentie-eisen (zie punt 2) komt een nieuw testbestand in `scripts/`. |

### 2. Voorstel voor de generator

Precedent: `scripts/generate-content-collections.mjs` draait nu al in `package.json`'s
`prebuild`-script en schrijft JSON naar een vaste locatie die Astro-pagina's uitlezen (geen
`astro:content`-afhankelijkheid in het script zelf, puur Node `fs`). Voorstel voor dezelfde opzet:

- **Script:** nieuw bestand `scripts/generate-finance-dashboard-data.mjs`, zelfde map als
  `generate-content-collections.mjs` (niet `src/lib/`: dit is een build-time Node-script zonder
  Astro- of clientafhankelijkheid, geen onderdeel van de bundel die naar de browser gaat).
- **Configuratie:** een nieuw, plat JS-bestand `src/lib/finance-dashboard-config.js` (zelfde patroon
  als `savings-calculator-config.js`), met: het vaste seed-getal, de vaste peildatum als
  ISO-datumstring (nooit `new Date()` zonder argument in de generator, anders klopt "twee keer
  genereren geeft een identiek bestand" niet meer na verloop van tijd), en alle omvang-,
  percentage- en betaaltermijn-aannames uit de briefing-tabel. De maandafsluiting-uren (punt 4
  hieronder) komen hier ook in zodra Dave ze goedkeurt.
- **Determinisme:** een kleine, eigen seeded pseudo-random-functie (er is geen precedent of
  dependency hiervoor in de repo; een simpele, bekende PRNG zoals mulberry32 volstaat, geen externe
  package nodig).
- **Uitvoer:** JSON naar `src/data/tools/`, geschreven met `JSON.stringify(..., null, 2) + '\n'`,
  exact zoals `generate-content-collections.mjs` dat al doet. Open vraag of dit één taalneutraal
  cijferbestand wordt met aparte taalbestanden voor de signaleringsredenen, of per taal een eigen
  bestand (zie "Open vragen", punt 2).
- **Inpassing in de build:** een nieuwe regel in `package.json`'s `prebuild`-script, ná
  `generate-content-collections.mjs`. Dat is een wijziging aan een bestaand bestand, akkoordplichtig,
  voorstel voor Fase 1.
- **Tests:** een nieuw bestand `scripts/generate-finance-dashboard-data.test.mjs` (opgepikt door de
  bestaande testglob, geen wijziging nodig) dat de generator twee keer draait en de uitvoer
  vergelijkt, plus een losse test per consistentie-eis uit de briefing-tabel (ouderdomsklassen tellen
  op, automatisch + ter controle = totaal, saldo-opbouw per week, ondergrens ≤ prognose ≤ bovengrens,
  namencontrole).

### 3. Wat een tools-overzichtspagina en een menu-item "Tools" raken

**Overzichtspagina (binnen scope van deze briefing):**
- Nieuwe bestanden `src/pages/tools/index.astro` (EN) en `src/pages/nl/tools/index.astro` (NL), geen
  bestaand bestand geraakt.
- Vraagt wel een nieuwe `r(...)`-regel in `src/data/routes.ts` (pad `/tools` en `/nl/tools`,
  `kind: 'tool'`), akkoordplichtig, net als de twee demo-paginas zelf.
- `src/lib/sitemap.ts` hoeft niet aangepast: elke live route zonder een eigen `kind`-tak in dat
  bestand valt automatisch terug op de generieke git-datum-fallback (zelfde conclusie als in
  `planning/decisions-besparingsdashboard.md`, punt 7).
- De pagina moet beide tools tonen (AI ROI calculator + deze demo): een kleine, eigen filter op
  `routes` (`kind === 'tool' && live[locale]`) gecombineerd met titel/korte omschrijving per taal uit
  de bestaande en nieuwe `src/data/tools/*.js`-bestanden. Geen wijziging aan die bestaande
  bestanden nodig om ze te tonen.

**Menu-item "Tools" (niet binnen scope zonder apart akkoord):**
- Raakt drie bestaande bestanden: `src/components/Header.astro` (regel 9, de `navIds`-array),
  `src/i18n/dict.nl.ts` en `dict.en.ts` (nieuwe `nav`-sleutel met het label), en de nieuwe
  `routes.ts`-regel voor de overzichtspagina hierboven (die heeft hij sowieso al nodig voor
  `routeById`, met of zonder menu-item).
- Dit is exact de wijziging die harde regel 1 en briefing-open-beslissing 4 als akkoordplichtig
  aanmerken; ik voer dit niet uit zonder expliciet akkoord, net zoals bij de vorige tool (waar
  hetzelfde advies is gegeven en overgenomen: overzichtspagina wel, menu-item pas later/na akkoord).

### 4. Voorstel maandafsluiting-aannames (ter goedkeuring, geen feit of benchmark)

Zeven stappen voor een financiële administratie van 3 mensen, met voorbeelduren per stap. Dit zijn
voorbeeldcijfers voor deze demo, geen marktbenchmark en geen garantie; Dave keurt ze goed, wijzigt ze,
of levert eigen cijfers aan (briefing, open beslissing 2).

| Stap | Uren zonder AI-ondersteuning | Uren met AI-ondersteuning |
| --- | --- | --- |
| Bankafschriften inlezen en koppelen aan posten | 6 | 2 |
| Inkoopfacturen van de maand controleren en coderen | 10 | 3 |
| Debiteuren- en crediteurenlijst afstemmen met het grootboek | 8 | 3 |
| Kostenafgrenzing en overlopende posten boeken | 6 | 4 |
| BTW-aangifte voorbereiden en controleren | 5 | 2 |
| Managementrapportage opstellen | 8 | 5 |
| Interne controle en akkoord (vier-ogen-check) | 4 | 4 |
| **Totaal** | **47** | **23** |

Toelichting bij de keuzes:
- De laatste stap (interne controle en akkoord) verandert bewust niet: dit is het "mens beslist"-deel
  uit het briefing-paneel Maandafsluiting, geen taak die AI overneemt.
- Kostenafgrenzing krijgt een kleinere besparing dan de andere stappen: dit blijft grotendeels
  beoordelingswerk (welke post hoort in welke maand), AI ondersteunt hier vooral bij het aanleveren
  van een voorstel, niet bij de beslissing zelf.
- De overige stappen volgen de verhouding die de briefing elders al impliceert voor
  factuurverwerking (automatisch verwerkt vs. ter controle): een groot deel herhalend, goed te
  ondersteunen werk, een klein deel beoordeling.

### 5. Voorstel voor naamgeving in de dataset en de namencontrole

**Demobedrijf (briefing, open beslissing 1, nog aan Dave):** drie neutrale, fictief klinkende
kandidaatnamen ter keuze (geen van drieën is in deze sessie tegen een bedrijvenregister gecontroleerd
- dat blijft, zoals de briefing zelf voorschrijft, Dave's eigen controle):
1. "Noordveld Groothandel"
2. "Van Esseveld Handelsonderneming"
3. "Dalstra Groothandel B.V."

Zonder keuze van Dave: "het demobedrijf", zonder naam (briefing-conventie, zelfde als bij de vorige
tool voor het openstaande punt 1).

**Klanten en leveranciers:** letterlijk de labels die de briefing zelf al voorschrijft: "Klant 014",
"Leverancier 07", oplopend genummerd door de generator, geen verzonnen eigennamen. Dit maakt een
groot deel van de namencontrole triviaal testbaar (het is een vast, door de generator bepaald
formaat).

**Namencontrole (voorstel):**
- Een geautomatiseerde test die bevestigt dat elk klant- en leverancierslabel in de gegenereerde
  dataset voldoet aan het vaste patroon `Klant \d+`/`Leverancier \d+` (of de EN-tegenhanger), dus
  nooit een vrije tekstinvoer.
- Een scanner naar het patroon van `scripts/check-tool-content.mjs`: een lijst verboden patronen
  (bekende softwaremerken, en - net als bij de vorige tool - een check tegen namen die al elders in
  de repo voorkomen als Dave's eigen cases/klanten, bijvoorbeeld via `planning/link-registry.md` of
  `planning/FEITENBLAD.md`) die de dataset en de gebouwde HTML scant.
- Wat niet geautomatiseerd kan: of de uiteindelijke naam van het demobedrijf toevallig lijkt op een
  bestaand bedrijf dat niet elders in deze repo voorkomt. Dat blijft, zoals de briefing zelf zegt,
  Dave's eigen controle bij zijn keuze uit de kandidaten hierboven (of een eigen naam).

### 6. CI-checks waar de nieuwe pagina's aan moeten voldoen

Zelfde keten als bij de vorige tool (`npm run build`, `npm run check`, `npm test`,
`.github/workflows/main.yml`):
1. `scripts/check-frontmatter-yaml.mjs` - raakt de nieuwe pagina's niet (buiten
   `src/content/pages`/`src/content/articles`).
2. `planning/check-dist.mjs` - raakt de nieuwe pagina's altijd: kapotte links, exact 1 `<h1>`,
   titel-/beschrijvingslengte, geen em/en dash in titel/beschrijving, geen dubbele titel/beschrijving.
3. `planning/check-sitemap.mjs` - automatisch zodra de nieuwe `routes.ts`-regels een `live`-waarde
   hebben, geen handmatige registratie.
4. `planning/check-nulmeting.mjs`/`check-nulmeting-en.mjs` - geeft alleen een informatieve
   "nog geen nulmeting"-melding voor gloednieuwe URL's, geen fout.
5. `planning/check-rag.mjs` - raakt de pagina's zodra er in Fase 3 een RAG-blok aan toegevoegd wordt
   (briefing, sectie Content, noemt dit expliciet binnen scope).
6. `planning/check-overflow.mjs` - Playwright, 360/390/768px, voor elke gebouwde pagina: belangrijk
   voor de vijf SVG-panelen en de periodekiezer.

Daarnaast, nieuw voor deze tool en niet in de bestaande CI-keten:
- `scripts/generate-finance-dashboard-data.test.mjs` en de overige nieuwe `scripts/*.test.mjs`-
  bestanden - lopen automatisch mee in `npm test` (bestaande glob).
- `scripts/check-tool-content.mjs` - pas effectief op de gebouwde HTML van deze pagina's na de
  uitbreiding van `GEBOUWDE_TOOLPAGINAS` (zie punt 1), nog niet in `npm run check`/`postbuild`
  opgenomen (zelfde status als bij de vorige tool).
- `planning/check-content.mjs` draait niet in CI en is niet van toepassing: de pagina's blijven
  buiten `src/content/pages` en hebben geen Excel-planning-ID.

### 7. Bestandslijst (voorstel, nog niet uitgevoerd)

**Nieuw aan te maken (geen bestaand bestand geraakt):**
- `src/lib/finance-dashboard-config.js` - seed, peildatum, alle aannames (incl. maandafsluiting-uren
  na akkoord).
- `scripts/generate-finance-dashboard-data.mjs` - de generator.
- `scripts/generate-finance-dashboard-data.test.mjs` - determinisme- en consistentietests.
- `src/data/tools/` - een of meer nieuwe databestanden voor deze tool (gegenereerde cijfers en/of
  taalteksten; exacte opsplitsing nog open, zie "Open vragen").
- Een nieuwe, gedeelde dashboardcomponent (werktitel `src/components/FinanceDashboard.astro`) met de
  kerncijfers, periodekiezer en vijf panelen; mogelijk met losse deelcomponenten per paneel (open
  vraag, zie hieronder).
- Een nieuwe, gedeelde SVG-grafiekmodule (werktitel `src/lib/svg-chart.js`, zie punt 1).
- `src/pages/<slug-en>.astro`, `src/pages/nl/<slug-nl>.astro` - de twee paginaschillen (exacte slug
  volgt uit briefing-open-beslissing 3).
- `src/pages/tools/index.astro`, `src/pages/nl/tools/index.astro` - de tools-overzichtspagina.
- `planning/decisions-finance-dashboard-demo.md` - dit bestand.

**Bestaande bestanden die met akkoord gewijzigd zouden moeten worden (niet nu, pas na akkoord en pas
als de betreffende fase dat nodig maakt):**
- `src/data/routes.ts` - drie nieuwe route-entries (de twee demo-pagina's + de overzichtspagina).
- `package.json` - de generator toevoegen aan `prebuild` (Fase 1).
- `scripts/check-tool-content.mjs` - `GEBOUWDE_TOOLPAGINAS` uitbreiden (Fase 3).
- `planning/analytics-events.md` - de nieuwe events toevoegen (Fase 4).
- `src/data/rag/index.ts` - als er in Fase 3 een RAG-blok komt (briefing noemt dit binnen scope).
- `src/pages/tools/ai-roi-calculator.astro`/NL-variant - alleen als Dave akkoord geeft op de
  link-toevoeging naar deze demo in de sectie "Meer lezen" (briefing, open beslissing 5).
- **Niet gepland om te wijzigen zonder apart akkoord:** `src/components/Header.astro`,
  `src/i18n/dict.nl.ts`, `dict.en.ts` (zie punt 3, menu-item).

### 8. Open vragen en afwijkingen tussen briefing en repo

1. **Geen bestandspad-afwijking dit keer.** De briefing zegt "sla deze briefing op in
   `planning\briefing-02-ai-finance-dashboard-demo.md`", en dat bestand stond al (ongetrackt) exact
   op dat pad - in tegenstelling tot Fase 0 van de vorige tool, waar dat niet klopte.
2. **Dataset-bestandsformaat.** Eén taalneutraal cijferbestand met aparte taalbestanden voor
   toelichtingen/signaleringsredenen, of alles samen per taal (zoals
   `ai-roi-calculator.nl.js`/`.en.js`)? De cijfers zelf zijn taalonafhankelijk, maar elke
   signalering heeft een reden "in gewone taal, in NL en EN" (briefing). Geen aanname gedaan, voorstel
   volgt in Fase 1 als Dave hier geen voorkeur voor heeft.
3. **Componentopsplitsing.** `SavingsCalculator.astro` is met vijf losse panelen plus periodekiezer
   en twee scenario's waarschijnlijk te groot voor één bestand van vergelijkbare opzet (531 regels
   voor één invoerformulier en één grafiek). Voorstel: een eigen component per paneel, naar het
   precedent van `SavingsCalculatorProcessRow.astro`. Dit is een keuze, geen vastgestelde aanname;
   akkoord of een andere voorkeur hoor ik graag voor Fase 2.
4. **Grafiekcode-afsplitsing (punt 1).** Ik ga ervan uit dat een nieuwe, gedeelde module
   (`src/lib/svg-chart.js`) zonder apart akkoord gebouwd mag worden, omdat het een nieuw bestand is
   en geen bestaand bestand raakt - net als elk ander nieuw bestand in deze lijst. Graag bevestigen
   of dat klopt, of dat Dave liever vijf keer losse, dashboard-specifieke tekenfuncties ziet zonder
   die gedeelde module.
5. **Tools-overzichtspagina nu bouwen.** Ik ga, net als bij de vorige tool, ervan uit dat de
   overzichtspagina wel binnen deze briefing valt (staat letterlijk in scope) maar het menu-item
   "Tools" niet, zonder apart akkoord. Graag bevestigen.
6. **Namencontrole blijft deels handmatig.** Zie punt 5 hierboven: het label-formaat
   ("Klant 014"/"Leverancier 07") is volledig automatisch te toetsen, maar of de uiteindelijke
   bedrijfsnaam op een bestaand bedrijf lijkt, blijft Dave's eigen controle.
7. De overige vijf open beslissingen uit de briefing zelf (naam/sector demobedrijf, de
   maandafsluiting-uren, zoekterm/slug/H1, overzichtspagina-en-menu-item, link vanaf de AI ROI
   calculator) staan open zoals de briefing ze al aanmerkt; dit Fase 0-rapport levert voor twee
   daarvan (de maandafsluiting-uren en de naamgeving) een concreet voorstel ter goedkeuring, geen
   beslissing.

Geen van deze open punten blokkeert het starten van Fase 1 (generator en configuratie zijn taal-,
pagina- en navigatie-onafhankelijk), zodra de aannames uit punt 4 en de namencontrole-aanpak uit
punt 5 akkoord zijn.

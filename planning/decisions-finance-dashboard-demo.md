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

## Fase 3 - Content en SEO (afgerond, wacht op akkoord Dave)

Drie herstelpunten eerst, elk in een eigen commit, daarna de inhoud van Fase 3 zelf. Build, check
en test zijn na elke stap groen gedraaid; zie de rapportage in de sessie voor de letterlijke
uitvoer.

### Herstelpunten (voor Fase 3 zelf)

1. Diff van `package.json` en `planning/check-overflow.mjs` uit commit `efcaaad` getoond aan Dave
   (padcorrectie: het bestand staat in `planning/`, niet `scripts/`, zoals de opdracht zei).
2. `scripts/finance-dashboard-view.test.mjs` uitgebreid met kerncijfers plus verschil met de
   vorige maand (alle drie de maanden, eerste maand zonder vergelijking), tellingen per kaart
   gelijk aan de dataset, periodewissel en scenariowissel. Nieuw bestand
   `scripts/finance-dashboard-format.test.mjs`: bewijst dat `finance-dashboard-format.js` voor NL
   en EN dezelfde notatie geeft als `savings-calculator.js` (AI ROI calculator, alleen gelezen,
   niet gewijzigd) en als `formatEur` uit `src/data/prijzen.ts`.
3. `src/components/ContactFormEn.astro`: alleen de commentaarregel herschreven, de letterlijke
   `<script>`-tekst eruit. De controle die Dave noemde (vergelijking ContactForm/ContactFormEn)
   bestaat niet als apart script; `planning/check-nulmeting.mjs`/`-en.mjs` vergelijken alleen het
   aantal scripts per pagina, geen byte-inhoud. Dat is zo gerapporteerd; de tekst van de
   commentaarregel zelf is verder ongewijzigd gelaten.

### Zoektermen

NL hoofdterm "financieel dashboard", ondersteunend: AI in finance, AI boekhouden, finance
dashboard, factuurverwerking automatiseren, boekhouding automatiseren, cashflow prognose. EN
hoofdterm "AI finance dashboard", ondersteunend: finance dashboard, AI in finance, finance
automation, invoice processing automation. Gebruikt in H1, intro, tussenkoppen (uitleg-, FAQ- en
meerLezen-titels) en FAQ-vragen; geen verzonnen samenstellingen, geen herhaling in elke zin. Beide
Keywords-blokken staan als commentaar bovenaan `finance-dashboard-demo.nl.js`/`.en.js` en
`tools-overview.nl.js`/`.en.js`, met de meta title/description-lengte erbij.

### Content

Kaarten (titels, "Wat doet AI hier?", labels, tabelkoppen) blijven ongewijzigd en compact: dat was
al definitief uit de herstelronde. Toegevoegd: `uitleg` (H2 + drie alinea's: wat de demo laat
zien, wat er in een echte situatie bij komt kijken, wat een AI Strategy Sprint daaraan toevoegt),
`faq` (zeven vragen, inclusief de vijf verplichte: echte cijfers, live AI, systemen, mensenwerk,
herkomst maandafsluitingsuren, plus betaaltermijn en het vertraagde scenario), `meerLezen` (AI ROI
calculator plus drie inzichten) en `cta` (AI Strategy Sprint plus contact-zin), per taal een
volwaardige vertaling. RAG-blok toegevoegd volgens de bestaande opzet
(`src/data/rag/blokken/tools-finance-dashboard-demo.ts`/`-en.ts`), gewired in `src/data/rag/index.ts`.

Alle verplichte eerlijkheidszinnen staan letterlijk in de tekst: cijfers fictief en signaleringen
vooraf berekend (melding-banner en FAQ), geen live AI (FAQ), maandafsluitingsuren zijn een aanname
van deze demo, geen gemiddelde of benchmark (uitleg-alinea 1 en FAQ), het vertraagde
cashflowscenario: het geld komt wel binnen, maar later, en zit intussen vast in openstaande
facturen (FAQ), de betaaltermijn is afgeleid uit openstaand saldo en omzet, geen afgesproken
termijn (FAQ), geen financieel/fiscaal/boekhoudkundig advies, geen garanties, geen marktcijfers
(uitleg-alinea 2). Geen van de verboden patronen (em dash, en dash, "20 jaar"/"20 years", "gids",
btw-nummer, klantnamen, echte bedrijfs- of softwarenamen, Dave's prijzen, cijfers buiten de
dataset) komt voor; automatisch getoetst door `scripts/finance-dashboard-content.test.mjs` (geen
los cijfer) en `scripts/check-tool-content.mjs` (de overige verboden patronen).

### SEO en structuur

Title/description/canonical/hreflang lopen al automatisch via `src/data/routes.ts` en
`BaseLayout.astro` (geen aparte code nodig, alleen de meta-tekst zelf). Structured data
toegevoegd aan beide toolpagina's: breadcrumb, dezelfde `WebApplication`-node als de AI ROI
calculator (geen offers/prijs/rating) en een `FAQPage`-node uit `content.faq.items`, via
`buildBreadcrumbList`/`buildFaqPageSchema` (`src/lib/schema.js`, al bestaand, hergebruikt).

Interne links vanaf de demo, via `routeById`: AI Strategy Sprint (CTA-knop, lidwoord "de AI
Strategy Sprint"/"the AI Strategy Sprint" volgens de bestaande dienstenpagina's), contact
(secundaire zin onder de CTA), de AI ROI calculator en drie inzichten ("Het datafundament onder
AI", "AI-governance zonder bureaucratie", "De business case voor AI") in de `meerLezen`-sectie,
elk met een reden in de zin zelf. Let op: de twee EN-inzichten gebruiken dezelfde route-id als de
NL-versie (bijvoorbeeld `art-het-datafundament-onder-ai`) met `.paths.en`, niet een apart
`art-en-*`-id; dat aparte EN-id bestaat alleen voor artikelen zonder NL-tegenhanger. Die fout zat
in een eerste versie van de EN-pagina en is gecorrigeerd na controle van de gebouwde HTML.

Linkvoorstellen (niet uitgevoerd): `planning/voorstel-interne-links-finance-dashboard-demo.md`,
acht voorstellen (vier links, NL en EN) met pagina, exacte zin en ankertekst: AI ROI calculator
naar de demo, marktpagina Fintech naar de demo, "Bedrijfsprocessen automatiseren met AI" naar de
tools-overzichtspagina, en "Het datafundament onder AI" naar de demo.

### Review en controles

- `planning/review-teksten-finance-dashboard-demo.md`: alle zichtbare teksten per taal als platte
  tekst, inclusief de overzichtspagina, met de linkvoorstel-zinnen eronder. Geen em dash.
- Schermafbeeldingen opnieuw gemaakt op 360/768/1024/1440px, beide talen, beide
  cashflowscenario's (`scripts/screenshot-finance-dashboard.mjs`,
  `planning/screenshots/finance-dashboard/`). Visueel gecontroleerd: kaarten blijven intact, geen
  uit elkaar getrokken raster, ook met de langere FAQ/meerLezen-secties.
- `scripts/check-tool-content.mjs` was nog niet in `npm run check` opgenomen (dezelfde soort gat
  als bij herstelpunt b in de vorige commit): nu toegevoegd aan `package.json`, zodat de
  contentscan voortaan automatisch meeloopt in zowel lokaal gebruik als CI.
- `npm run build`, `npm run check` (182 pagina's x 3 breedtes, 0 overflow; grafiek-overloopcontrole
  OK; 134 RAG-blokken, 0 fouten; contentscan: geen verboden patronen) en `npm test` (285/285) zijn
  alle drie groen na de laatste wijziging.
- `git diff main --stat` (hele branch) en de diff van elk bestaand bestand dat deze sessie heeft
  aangeraakt (`package.json`, `src/data/rag/index.ts`,
  `src/data/tools/finance-dashboard-demo.{nl,en}.js`, `src/data/tools/tools-overview.{nl,en}.js`,
  `src/pages/tools/ai-finance-dashboard.astro`,
  `src/pages/nl/tools/financieel-dashboard-met-ai.astro`) zijn in de sessie getoond.

### Nog niet gedaan (met opzet)

- Geen tracking/analytics-events: dat is Fase 4, hier bewust niet aangeraakt.
- Geen push naar `main` of `cms`, geen merge: Dave bekijkt en merget dit zelf.
- De acht linkvoorstellen zijn voorstellen, geen doorgevoerde wijziging aan de genoemde bestaande
  pagina's (AI ROI calculator, marktpagina Fintech, "Bedrijfsprocessen automatiseren met AI", "Het
  datafundament onder AI").

## Tekstcorrectieronde (16 dec 2026)

Losse correctieronde na review van Fase 3 door Dave, in een eigen commit. Scope: uitsluitend de
16 genoemde tekstcorrecties, geen Fase 4-werk.

### Verplicht

- Demo-melding (NL en EN) herschreven: expliciet "vraagt geen invoer en slaat niets van je op",
  plus een zin over statistieken-toestemming. De FAQ "Draait hier live AI?" (en EN-equivalent)
  volgt nu dezelfde formulering, in plaats van de losse eerdere zin "Er wordt niets van je
  ingevoerd of opgeslagen".
- Cashflowscenario "op tijd" omgedoopt naar NL "Klanten betalen zoals nu" / EN "Customers pay as
  they do now". Bron van het knoplabel is `src/lib/finance-dashboard-config.js`
  (`CASHFLOW.scenarioLabels.verwacht`); na de wijziging is de dataset opnieuw gegenereerd met
  `node scripts/generate-finance-dashboard-data.mjs`. De onafhankelijke sjabloonzin
  `samenvattingVerwachtSjabloon` in beide contentbestanden is apart aangepast, want die wordt niet
  uit de config afgeleid.
- Twee zoektermzinnen herschreven (NL en EN): de uitlegparagraaf over wat een echte implementatie
  vraagt, en het FAQ-antwoord over met welke systemen dit kan werken. EN volgt de drie opgegeven
  woordsubstituties (punt 11): "stand or fall with" naar "depend on", "the connection to your
  existing administration" naar "the integration with your existing accounting system".
- RAG-blok (vraag, antwoord, vervolgvragen, bronregel) in beide talen toegevoegd aan
  `planning/review-teksten-finance-dashboard-demo.md`. Bron ongewijzigd:
  `src/data/rag/blokken/tools-finance-dashboard-demo.ts` / `-en.ts`.

### Verbeteringen NL

- Intro-slotzin, kerncijfer-label ("Maandafsluiting met AI-ondersteuning"), cashflow-beslissing
  ("kredietruimte" i.p.v. "bufferafspraak"), meerLezen-governancezin ("stroperig" i.p.v. "logge
  bureaucratie") aangepast zoals aangeleverd.
- "Signalen" vervangen door "signaleringen" overal waar het nog afwisselend voorkwam: niet alleen
  in de demo-tekst zelf, maar ook in `meta.description` van de demo en in de kaart-zin op de
  tools-overzichtspagina (dezelfde inconsistentie, buiten de letterlijk genoemde bestanden maar
  binnen de geest van punt 6).
- Tools-overzichtspagina: H1 "Tools om zelf uit te proberen", `meta.description` zonder "Twee"
  (title blijft ongewijzigd, zoals gevraagd).

### Verbeteringen EN

- "roles and control" naar "roles and controls", "without turning it into heavy bureaucracy" naar
  "without the red tape", "for your own administration" naar "for your own finance function",
  "Every decision named above a card" naar "Every decision named in the cards above".
- Tools-overzichtspagina: H1 "Tools to try for yourself", kaart-zin "deviations" naar "cost
  variances". `meta.description` ook hier zonder "Two", voor pariteit met de NL-wijziging (niet
  letterlijk gevraagd voor EN, maar wel voor NL, en de twee beschrijvingen horen bij elkaar).

### Linkvoorstel bijgewerkt (nog steeds niet uitgevoerd)

- De twee voorstellen vanaf de marktpagina Fintech geschrapt.
- "Bedrijfsprocessen automatiseren met AI": zin zonder aantal, nieuwe ankertekst "tools om zelf
  uit te proberen" / "tools to try for yourself", in lijn met de nieuwe H1.
- Nieuw voorstel toegevoegd: vanaf de dienstenpagina AI Strategy Sprint (NL en EN) naar de demo,
  bij de bestaande "Ship & govern"-stap in `src/data/services.js` (rollen, meetpunten en
  governance, inhoudelijk het dichtst bij wat de demo laat zien).
- Resultaat: acht voorstellen in plaats van de eerdere acht (twee geschrapt, een herschreven, twee
  nieuw), zie het bijgewerkte bestand en de bijgewerkte samenvatting in het reviewbestand.

### Controles

- `npm run build`: groen, 134 RAG-blokken, 0 fouten, 0 concepten.
- `npm run check`: groen, 182 pagina's x 3 breedtes, 0 overflow; grafiek-overloopcontrole OK (de
  langere scenario-knoppen passen zonder overloop, ook op 360px); contentscan: geen verboden
  patronen.
- `npm test`: 285/285 groen.
- Schermafbeeldingen opnieuw gemaakt (360/768/1024/1440px, beide talen, beide scenario's), want de
  knoptekst van het verwachte scenario is langer geworden. Visueel gecontroleerd op 360px: beide
  knoppen passen elk op een eigen regel, geen overlap of afkapping.
- Geen em dash of en dash in de gewijzigde bestanden (grep op alle aangepaste content- en
  planningbestanden).
- Geen push naar `main` of `cms`: deze commit blijft lokaal op de branch, zoals gevraagd.

## Fase 4 - Tracking en eindcontrole (afgerond, wacht op akkoord Dave)

### Events

Negen nieuwe dataLayer-events, gedocumenteerd in `planning/analytics-events.md`: zeven in het
scriptblok van `src/components/FinanceDashboard.astro` (`fd_viewed`, `fd_period_changed`,
`fd_scenario_changed`, `fd_detail_opened`, `fd_list_expanded`, `fd_table_view_opened`,
`fd_print_view_opened`), een in de twee toolpagina's zelf (`fd_roi_calculator_click`, op de link
naar de AI ROI calculator in "Meer lezen en verder kijken") en een op de twee
toolsoverzichtspagina's (`tools_overview_card_click`, op een klik op een toolkaart). Parameters
beperkt tot een vaste set van vijf sleutels: `event`, `language`, `card` (de vaste waarde van
`data-fd-paneel`, bijv. `facturen`, of het `routeId` van een toolkaart), `period` (het maand-id uit
de dataset, bijv. `2026-11`) en `scenario` (de vaste sleutel `verwacht`/`vertraagd`). Nooit een
bedrag, klant-/leveranciersnummer of andere waarde uit de dataset, en geen status in de querystring
of het fragment (deze demo heeft sowieso geen deelbare link, dus dat vraagstuk van de vorige tool
speelt hier niet). Altijd gepusht, los van consent - Consent Mode in GTM bepaalt of er cookies bij
geplaatst worden, zelfde afspraak als de bestaande events (`planning/analytics-events.md`, intro).

Klikken op de CTA naar de AI Strategy Sprint en op de contactlink lopen via de bestaande
`cta_click`/`contact_click`-events, niet via een nieuw event.

### Demo-melding en FAQ (herstelpunt)

De demo-melding beloofde sinds de tekstcorrectieronde letterlijk "dan meet de site alleen dat de
demo wordt bekeken" (EN: "the site only measures that the demo is viewed"). Dat klopte niet meer
zodra Fase 4 ook periode-, scenario-, detail-, lijst-, tabel- en printevents toevoegt. Hersteld naar
een zin die overeenkomt met wat er nu daadwerkelijk gemeten wordt, zonder een technische opsomming:
NL "dan meet de site hoe de demo wordt gebruikt, bijvoorbeeld welke kaart, periode of welk scenario
je bekijkt, nooit de cijfers zelf", EN "the site measures how the demo is used, for example which
card, period or scenario you view, never the figures themselves". Aangepast in
`src/data/tools/finance-dashboard-demo.nl.js`/`.en.js` en in het reviewbestand. De FAQ "Draait hier
live AI?" (en EN-equivalent) claimt niets over wat er gemeten wordt - die tekst ("vraagt geen invoer
en slaat niets van je op") klopt al en is ongewijzigd.

### Eindcontrole

- `scripts/finance-dashboard-tracking.test.mjs` (nieuw, 8 tests): scant de daadwerkelijke bron
  van `FinanceDashboard.astro`, de twee toolpagina's en de twee toolsoverzichtspagina's (geen
  herimplementatie). Bewijst: alle negen events zijn aanwezig; elk event gebruikt alleen de vijf
  toegestane sleutels; geen enkel event bevat een van de dataset-/configuratievelden uit
  `finance-dashboard-view.js`/`finance-dashboard-config.js` (bedrag, leverancierNummer,
  klantNummer, saldo, werkelijk, budget, enz.) of een URL-fragment (`location.`, `href`,
  `page_location`); `FinanceDashboard.astro` bevat nergens `location.search`, `location.hash`,
  `pushState`, `replaceState` of `URLSearchParams`; de bestaande `cta_click`/`contact_click`-events
  in `AnalyticsEvents.astro` blijven ongewijzigd (nog steeds drie push-blokken, geen URL).
- `npm run build`: groen, 134 RAG-blokken, 0 fouten, 0 concepten.
- `npm run check`: groen, 182 pagina's x 3 breedtes, 0 overflow; grafiek-overloopcontrole OK;
  contentscan (`scripts/check-tool-content.mjs`, nu ook over de bijgewerkte `melding.tekst`): geen
  verboden patronen.
- `npm test`: 293/293 groen (285 bestaand + 8 nieuw in `finance-dashboard-tracking.test.mjs`).
- Handmatig gecontroleerd in de gebouwde HTML/JS (`dist/`): alle zeven dashboard-events staan in
  `dist/_astro/FinanceDashboard.astro_astro_type_script_index_0_lang.*.js`; `fd_roi_calculator_click`
  staat in beide toolpagina's; `tools_overview_card_click` en de `data-tools-card`-waarden
  (`tool-ai-roi-calculator`, `tool-finance-dashboard-demo`) staan in beide overzichtspagina's; de
  bijgewerkte melding-tekst staat in de gebouwde HTML van beide toolpagina's, in beide talen.
- Geen em dash of en dash in de gewijzigde bestanden.
- `git status`: schoon na de commit van deze fase (zie hieronder).

### Wat ik niet heb kunnen testen (Dave's controle)

- **GTM-preview en GA4-realtime/DebugView.** Ik heb geen toegang tot de GTM-container of het GA4-
  property; de events zijn alleen bewezen in de dataLayer/broncode, niet in GTM of GA4 zelf.
- **Toetsenbord en schermlezer.** Zie de aparte lijst hieronder: geen van beide is automatisch
  getest.
- **Gedrag van `fd_viewed` op een echt, klein beeldscherm.** De drempel (25% zichtbaar) is
  functioneel getest door de logica te lezen, niet door daadwerkelijk te scrollen op een telefoon.

### Voor Dave: wat in GTM in te richten

Voor elk van de negen events (zie `planning/analytics-events.md` voor de volledige tabel met
parameters per event):

1. **Negen Custom Event-triggers**, event name = de letterlijke eventnaam: `fd_viewed`,
   `fd_period_changed`, `fd_scenario_changed`, `fd_detail_opened`, `fd_list_expanded`,
   `fd_table_view_opened`, `fd_print_view_opened`, `fd_roi_calculator_click`,
   `tools_overview_card_click`.
2. **Data Layer Variables** voor `language`, `card`, `period` en `scenario` (als die nog niet
   bestaan uit de AI ROI calculator-events - `language` en `scenario` zijn daar al aangemaakt,
   `card` en `period` zijn nieuw voor deze tool).
3. **Negen GA4-eventtags**, elk met dezelfde eventnaam als de trigger en alleen de parameters die
   voor dat event gelden (zie de tabel in `planning/analytics-events.md`): `fd_viewed` en
   `fd_roi_calculator_click`/`tools_overview_card_click` krijgen respectievelijk alleen `language`,
   en `language`+`card`; `fd_period_changed` krijgt `language`+`period`; `fd_scenario_changed` en
   `fd_table_view_opened`/`fd_detail_opened`/`fd_list_expanded` krijgen `language`+`card`(+`scenario`
   voor het scenario-event); `fd_print_view_opened` krijgt `language`+`period`+`scenario`.
4. **Geen van deze negen als key event markeren** - dat blijft `generate_lead`, zelfde als bij de
   AI ROI calculator-events.
5. **Consent-instelling per tag**: dezelfde "Consent Settings" (analytics_storage required) als op
   de bestaande GA4-eventtags, zodat deze negen pas echt vuren richting GA4 als een bezoeker
   toestemming heeft gegeven - de dataLayer-push zelf gebeurt altijd, de GA4-tag mag dat niet.

**Teststappen in GTM-preview:**
- Open `/tools/ai-finance-dashboard` (of de NL-variant) met GTM-preview aan, scroll het dashboard
  in beeld: `fd_viewed` moet precies 1x verschijnen, met alleen `language`.
- Klik een andere periodeknop: `fd_period_changed` met `period` gelijk aan het maand-id van de
  nieuw gekozen maand (niet de labeltekst). Klik de al actieve knop: geen event.
- Klik het andere cashflowscenario: `fd_scenario_changed` met `card: "cashflow"` en `scenario` gelijk
  aan `verwacht` of `vertraagd`. Klik het al actieve tabblad: geen event.
- Klik een rij in de facturen-, debiteuren- of afwijkingenlijst die een detail opent:
  `fd_detail_opened` met `card` gelijk aan het paneel. Klik dezelfde rij nogmaals (sluiten): geen
  nieuw event.
- Klik "Toon alle N" onder een lijst: `fd_list_expanded` met de juiste `card`.
- Open "Bekijk als tabel" bij cashflow of maandafsluiting: `fd_table_view_opened` met de juiste
  `card`. Sluit het weer: geen nieuw event.
- Klik de printknop: `fd_print_view_opened` vuurt met de huidige `period` en `scenario`, vóór het
  printvenster opent.
- Klik de link naar de AI ROI calculator onder "Meer lezen en verder kijken": `fd_roi_calculator_click`
  met alleen `language`.
- Open `/tools` of `/nl/tools` en klik op een van de twee toolkaarten: `tools_overview_card_click`
  met `card` gelijk aan `tool-ai-roi-calculator` of `tool-finance-dashboard-demo`.
- Controleer in elk van de bovenstaande payloads dat er geen bedrag, klant-/leveranciersnummer of
  ander dataset-veld in de parameters staat (alleen `language`, `card`, `period`, `scenario`).

### Livegang-checklist

**Nieuwe URL's die erbij komen:** `/tools/ai-finance-dashboard`, `/nl/tools/financieel-dashboard-met-ai`,
`/tools`, `/nl/tools` (alle vier al `live.en: true` in `src/data/routes.ts`, gebouwd en gecontroleerd
door `planning/check-sitemap.mjs`/`check-dist.mjs`, dus ze komen automatisch in de sitemap terecht
zodra deze branch live gaat).

**Wat er verandert in de navigatie:** het menu-item "Tools" (NL en EN) is in een eerdere fase al
toegevoegd aan `src/components/Header.astro`/`dict.nl.ts`/`dict.en.ts` en linkt naar
`/tools`/`/nl/tools`. Dat is dus al onderdeel van deze branch, niet van deze Fase 4-sessie, maar
komt wel tegelijk live.

**Wat te controleren na de deploy:**
1. GTM-preview op de live omgeving: alle negen events uit de teststappen hierboven, met de echte
   productie-GTM-container.
2. GA4 DebugView of realtime-rapport: de negen eventnamen komen aan, met de verwachte parameters,
   pas nadat je zelf toestemming voor statistieken hebt gegeven (test ook de weigering: dan mag er
   niets in GA4 verschijnen, ook al staat de push wel in de dataLayer).
3. De bijgewerkte demo-melding (NL en EN) staat zichtbaar boven het dashboard, ook met geweigerde
   cookietoestemming (de banner zelf is geen cookie-afhankelijke tekst).
4. De acht linkvoorstellen in `planning/voorstel-interne-links-finance-dashboard-demo.md` zijn nog
   niet doorgevoerd - dat blijft een aparte beslissing per link.
5. Sitemap en canonical/hreflang van de vier nieuwe URL's op de live domeinnaam (automatisch via
   `routes.ts`, maar een visuele controle op de live sitemap.xml is goedkoop).
6. Printweergave van beide toolpagina's op de live omgeving (geen `@media print`-regressie door een
   CDN/cache-laag die scripts anders laadt dan lokaal).

### Handmatige testlijst: toetsenbord en schermlezer (niet automatisch getest)

Per kaart, met de toetsen die iets moeten doen. Uit te voeren door Dave, op zowel de NL- als de
EN-pagina, minstens één keer met een schermlezer aan (NVDA of VoiceOver) en los daarvan met alleen
het toetsenbord (schermlezer uit) om te zien of de focus zelf ook logisch loopt.

| Kaart/element | Toets | Verwacht gedrag |
| --- | --- | --- |
| Periode (bovenaan) | Tab | Focus loopt door de drie maandknoppen in volgorde. |
| Periode | Enter of Spatie | Selecteert die maand; `aria-pressed="true"` verschuift; schermlezer meldt "ingedrukt"/"niet ingedrukt" plus het maandlabel; alle kaarten verversen. |
| Factuurverwerking | Tab | Focus loopt door de rijen van de uitzonderingenlijst (elke rij met een detail heeft `tabindex="0"`). |
| Factuurverwerking | Enter of Spatie op een rij | Opent het detail (3 regels: gesignaleerd/waarom/beslissing) onder die rij; schermlezer meldt `aria-expanded="true"` en leest de nieuwe rij voor. Nogmaals Enter/Spatie sluit het weer. |
| Factuurverwerking | Tab naar "Toon alle N" (indien zichtbaar), Enter/Spatie | Toont de verborgen extra rijen; de knop verdwijnt (`hidden`). |
| Debiteuren | zelfde drie als Factuurverwerking | zelfde gedrag, op de prioriteitenlijst. |
| Cashflow | Tab naar de twee scenario-tabbladen, Enter/Spatie | Wisselt scenario; `aria-pressed` verschuift; grafiek, samenvatting en eventueel het signaal verversen; schermlezer meldt de knoplabel en de ingedrukt-status. |
| Cashflow | Tab naar "Bekijk als tabel" (summary), Enter/Spatie | Open/sluit de tabel; schermlezer meldt "uitgevouwen"/"samengevouwen" via het native `<details>`-element, geen extra ARIA nodig. |
| Afwijkingen | zelfde rij-/toon-alle-gedrag als Factuurverwerking | zelfde gedrag, op de kostenlijst. |
| Maandafsluiting | Tab naar "Bekijk als tabel", Enter/Spatie | zelfde gedrag als bij Cashflow. |
| Onderaan de pagina | Tab naar de printknop, Enter/Spatie | Opent het printvenster; schermlezer meldt de knoplabel. |
| "Meer lezen en verder kijken" | Tab naar de link naar de AI ROI calculator, Enter | Navigeert naar de AI ROI calculator-pagina (zelfde taal). |
| Elke grafiek (`<svg role="img">`) | Schermlezer, niet met Tab (grafiek zelf is niet interactief) | Schermlezer leest de `aria-describedby`-tekst (het tekstalternatief) voor zodra de kaart aan de beurt is; de grafiek zelf wordt niet apart genoemd als los interactief element. |
| Toolsoverzicht (`/tools`, `/nl/tools`) | Tab naar een toolkaart, Enter | Navigeert naar die tool; de hele kaart is één link (titel, zin en pijl worden niet los voorgelezen als aparte links). |

### Open punten die na livegang blijven liggen

1. **GTM/GA4-inrichting zelf** - code pusht de events, maar zonder de triggers/tags/variabelen
   hierboven komt er niets in GA4 terecht.
2. **De acht linkvoorstellen** (`planning/voorstel-interne-links-finance-dashboard-demo.md`) zijn
   nog niet doorgevoerd; elk vraagt een apart akkoord omdat het een bestaand bestand raakt (harde
   regel 1).
3. **Handmatige toetsenbord- en schermlezertest** hierboven: nog niet uitgevoerd, alleen de
   onderliggende ARIA-structuur is gelezen en akkoord bevonden met de logica van het script.
4. **`fd_viewed`-drempel (25% zichtbaar)** is een aanname, niet met Dave afgestemd; als de
   GTM-preview op een telefoon laat zien dat dit te vroeg of te laat vuurt, is dat een kleine
   configuratiewaarde in `FinanceDashboard.astro` om aan te passen, geen herontwerp.
5. **Consent-instelling per nieuwe GA4-tag** (punt 5 van de GTM-lijst hierboven) is een handeling in
   GTM zelf, niet in deze code - zonder die instelling vuren de tags ook zonder toestemming.
6. Geen push naar `main` of `cms`: deze fase blijft lokaal op de branch. Dave reviewt en merget
   zelf, zoals bij elke eerdere fase.

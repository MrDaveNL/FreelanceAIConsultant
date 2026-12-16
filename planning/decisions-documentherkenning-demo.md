# Decisions - AI documentherkenning demo

Branch: `tool-ai-documentherkenning-demo`, aangemaakt vanaf `tool-ai-finance-dashboard-demo`
(briefing-eis: die branch is nog niet gemerged naar `main`, dus de overzichtspagina, de
derde-kaart-plek en de bestaande tools zijn hier al aanwezig). Briefing:
`planning/briefing-03-ai-documentherkenning-demo.md.md` (zie open punt 1 hieronder voor de
bestandsnaam). Dit logboek volgt dezelfde opzet als `planning/decisions-finance-dashboard-demo.md`
en `planning/decisions-besparingsdashboard.md`.

## Fase 0 - Inventarisatie (afgerond, wacht op akkoord Dave)

Geen code geschreven, geen bestaande bestanden gewijzigd. Gelezen: de briefing, beide bestaande
beslislogs volledig (het finance-dashboard-logboek volledig, het besparingsdashboard-logboek tot en
met Fase 2 plus de RAG-toelichting van Fase 3), en in de repo: `package.json`, `.gitignore`,
`.env.example`, `.github/workflows/main.yml`, `src/data/routes.ts`, `src/pages/tools/index.astro`,
`scripts/screenshot-finance-dashboard.mjs`, `scripts/check-tool-content.mjs`, `scripts/ensure-env.mjs`,
`scripts/generate-finance-dashboard-data.mjs` (begin), `src/lib/finance-dashboard-config.js` (begin),
`planning/analytics-events.md` (begin), plus een aantal gerichte greps naar `caveat`,
`zoom`/`lightbox`, `getImage`/`astro:assets`/`sharp`, en `process.env` in `scripts/`.

### 1. Hergebruik van de twee bestaande tools

| Onderdeel | Status | Toelichting |
| --- | --- | --- |
| **Paginaopzet** | Ongewijzigd gebruiken | `BaseLayout` + `PageHero` + toolcomponent + `CTA` + uitlegsectie + `Accordion`-FAQ + `RagBlok`, zoals de AI ROI calculator en de finance dashboard demo. Twee nieuwe `.astro`-paginabestanden per taal, geen bestaand componentbestand aangeraakt. |
| **Kaartstijl overzichtspagina** | Hergebruiken, pagina's zelf wel geraakt | `.tools-card`/`.tools-grid`-CSS en de `<a class="tools-card card">`-opbouw in `src/pages/tools/index.astro`/`nl/tools/index.astro` blijven hetzelfde patroon. De grid zelf (`repeat(2,1fr)`) moet van twee naar drie kolommen, zie punt 6. |
| **Contentscan** | Automatisch + uitbreiding nodig | `scripts/check-tool-content.mjs` scant de hele map `src/data/tools/`: nieuwe bestanden daar worden automatisch meegenomen, geen wijziging nodig. De gebouwde-HTML-scan (`GEBOUWDE_TOOLPAGINAS`, een hardcoded array) bevat nu vier paden (twee tools x twee talen) en moet worden uitgebreid met de twee nieuwe dist-paden. Bestaand bestand, akkoordplichtig, voorstel voor Fase 3/4 (zelfde moment als bij de vorige tool). |
| **Route-type "tool"** | Ongewijzigd gebruiken | `RouteKind` in `src/data/routes.ts:20` bevat `'tool'` al sinds de AI ROI calculator. Alleen twee nieuwe `r(...)`-regels toevoegen (zie punt 6/7), geen nieuw type nodig. |
| **Tracking-patroon** | Hergebruiken, nieuw scriptblok | Zelfde opzet als `SavingsCalculator.astro`/`FinanceDashboard.astro`: `window.dataLayer.push(...)` rechtstreeks in het `<script>`-blok van de nieuwe toolcomponent, gedocumenteerd in `planning/analytics-events.md`. `tools_overview_card_click` op de overzichtspagina werkt al generiek via `[data-tools-card]` en hoeft niet aangepast te worden (zie punt 6). |
| **Schermafbeeldingen-script** | Patroon hergebruiken, nieuw bestand | `scripts/screenshot-finance-dashboard.mjs` (eigen lichte HTTP-server over `dist/`, Playwright chromium, vaste breedtes 360/768/1024/1440, een scenario-knop via `data-*`-attribuut aanklikken voor een tweede set screenshots) is het directe precedent voor een nieuw `scripts/screenshot-documentherkenning-demo.mjs`, met de documentkeuzeknoppen in plaats van het scenario-tabblad. |
| **Tests** | Ongewijzigd patroon, nieuwe bestanden | `node --test scripts/*.test.mjs` pakt elk bestand met die naam automatisch op, geen wijziging aan `package.json` nodig voor nieuwe testbestanden zelf (wel mogelijk voor een generator-alias, zie punt 4). |

**Nieuw, geen precedent in de repo:**
- Een generator die een **document als afbeelding** produceert (de twee bestaande tools genereren
  alleen cijfers/JSON, geen beeld). Playwright is al een devDependency maar wordt nu alleen gebruikt
  voor schermafbeeldingen van de live site, niet om een los HTML-document naar PNG/JPEG te renderen.
  Zie punt 2.
- Een echte, eenmalige aanroep van een extern AI-model vanuit een script. Er bestaat nergens in de
  repo een `process.env.*`-aanroep in `scripts/` (gecontroleerd met een grep, geen treffer) en geen
  enkele API-sleutel-achtige omgevingsvariabele buiten de publieke `PUBLIC_GTM_ID`. Zie punt 4.
- Een zoom/inzoom-interactie op een afbeelding. Een grep op "zoom"/"lightbox"/"magnify" in `src/`
  geeft één (inhoudelijk ongerelateerd) treffer in een kennisbankartikel, geen component. Dit moet
  nieuw gebouwd worden, vanilla JS, zonder framework (briefing-eis).
- Klik-koppeling tussen een tabelrij en een plek op een afbeelding (hotspot). Geen precedent;
  "Bekijk als tabel"-toggle in `FinanceDashboard.astro` (native `<details>`) is wel een bruikbaar
  precedent voor de schakelaar "ruwe modeluitvoer tonen", zie de demo-opbouw in de briefing.

### 2. Voorstel voor de vijf afbeeldingen met Playwright, zonder nieuwe dependency

**Opzet:** een deterministische generator (zelfde `mulberry32`-seed-patroon als
`scripts/generate-finance-dashboard-data.mjs`) bouwt per document een eigen, klein, op zichzelf
staand HTML-bestand (geen Astro, geen clientafhankelijkheid van de site) met de documentinhoud en
de juiste waarden. Een los script opent elk HTML-bestand in Playwright/Chromium en maakt er een
screenshot van een vast element (voorstel: ~1000x1400px, representatief voor een rechtopstaand
document). Beide scripts zijn nieuw; Playwright zelf is al aanwezig, er is geen nieuwe dependency
nodig.

**Beschadigingen per document, allemaal met bestaande browserfuncties (CSS/SVG), geen nieuwe
package:**

| Nr | Document | Voorgestelde techniek |
| --- | --- | --- |
| 1 | Digitale factuur | Geen beschadiging: schone HTML/CSS-rendering, PNG (geen compressie-artefacten, zoals een echte digitale export). |
| 2 | Gescande factuur | `transform: rotate()` voor de scheefstand, een SVG `feTurbulence`-filter als dunne ruislaag (`mix-blend-mode`) voor korrel, `filter: contrast() brightness()` voor een "verbleekt" scanbeeld, en JPEG-export met een bewust lage `quality` (Playwright's `screenshot({ type: 'jpeg', quality })` ondersteunt dit nativ) voor de lage-resolutie-indruk. |
| 3 | Fotobon | Smaller element (bonformaat), kleiner lettertype, een CSS `radial-gradient`-overlay voor ongelijke belichting/schaduw, een sterkere rotatie, lichte `blur()`, JPEG met lage quality voor de "foto"-indruk. |
| 4 | Pakbon met handschrift en stempel | Gedrukte tekst normaal; een los, absoluut gepositioneerd element in het handschriftlettertype (zie punt 3) over het gedrukte aantal heen, plus een CSS-only "stempel" (zie punt 3). PNG, geen scan-achtige ruis nodig (dit document test handschrift-versus-druk, niet leesbaarheid onder ruis). |
| 5 | Factuur met fout | Zelfde schone rendering als document 1 (PNG, geen visuele beschadiging): de moeilijkheid hier zit in de cijfers (totaal klopt niet), niet in het beeld. |

**Herhaalbaarheid:** dezelfde seed + dezelfde configuratie geeft byte-voor-byte dezelfde HTML en
dezelfde juiste-waarden-dataset (testbaar zoals bij de finance dashboard-generator). Een
PNG-/JPEG-screenshot van identieke HTML in dezelfde Chromium-versie is in de praktijk ook stabiel,
maar niet byte-garandeerd zoals JSON; de briefing vraagt dit ook niet van de afbeelding zelf, alleen
van een "controlegetal" (checksum) dat bij een latere modelrun hoort - dat controlegetal wordt na het
genereren van elke afbeelding berekend en vastgelegd (zie punt 4), niet vooraf aangenomen.

**Geen nieuwe dependency nodig.** Alle hierboven genoemde technieken zijn CSS/SVG-filters die
Chromium zelf rendert, of een ingebouwde Playwright-optie (JPEG-quality). Er is geen sharp, canvas,
of andere image-library nodig.

### 3. Voorstel voor handschrift en stempel

- **Handschrift:** het bestaande, al goedgekeurde, sitebrede lettertype **Caveat**
  (`@fontsource/caveat`, exact gepind op `5.3.0` in `package.json`), OFL-licentie via Google Fonts,
  nu al gebruikt als "handgeschreven accenten" op bijna elke pagina (`README.md:84`, en tientallen
  `font-family:'Caveat'`-plekken in `src/pages/*`, `src/styles/global.css`). Geen nieuw lettertype,
  geen nieuwe licentievraag: dit is letterlijk hetzelfde font dat de site al voor dit doel gebruikt.
  Omdat de generator **buiten** Astro draait (geen `BaseLayout`-import beschikbaar), moet het
  HTML-sjabloon van document 4 het font-bestand zelf laden, bijvoorbeeld rechtstreeks vanuit
  `node_modules/@fontsource/caveat/files/*.woff2` (lokaal bestand, geen netwerkverzoek nodig tijdens
  het genereren).
- **Stempel:** voorstel is **CSS-only**, geen afbeelding en dus geen licentievraag: een cirkel- of
  rechthoekrand met een roterende tekst ("ONTVANGEN" / "RECEIVED" + datum) in een halfdoorzichtige
  inktkleur, gebouwd uit bestaande design tokens (bijv. `var(--burgundy)` met lage dekking). Optioneel
  een lichte SVG-ruwheid op de rand voor een "versleten stempel"-indruk, nog steeds zonder extern
  bestand. Alternatief, als Dave liever een getekende stempel ziet in plaats van typografie: een
  eigen, handgetekende SVG (bijv. een vinkje of cirkel-doodle), ook zonder extern lettertype of
  licentie. Beide varianten installeren niets nieuws.

### 4. Voorstel voor het script van de modelrun

- **Locatie:** nieuw, op zichzelf staand bestand `scripts/run-documentherkenning-model.mjs`, zelfde
  map als andere Node-scripts die buiten de Astro-build om draaien
  (`scripts/screenshot-finance-dashboard.mjs` is het meest vergelijkbare precedent: ook niet in
  `prebuild`/`build`/`check`/`test` opgenomen).
- **Sleutel uit omgevingsvariabele:** het script leest de sleutel uitsluitend via `process.env.<NAAM>`
  op het moment van draaien; de exacte naam volgt zodra Dave het model kiest (briefing, open
  beslissing 1). Belangrijk verschil met de bestaande `PUBLIC_GTM_ID`: die variabele is bewust
  `PUBLIC_`-geprefixt omdat Astro zo'n variabele in de clientbundel inlijft. De modelrun-sleutel mag
  **nooit** een `PUBLIC_`-naam krijgen en wordt nergens vanuit een `.astro`-bestand of
  clientscript geïmporteerd, alleen binnen dit losse Node-script gelezen. Ontbreekt de variabele, dan
  stopt het script direct met een foutmelding, zonder terugval.
- **Nooit in build/CI:** `.github/workflows/main.yml` draait uitsluitend `npm ci`, (Playwright
  chromium-install), `npm run build`, `npm run check`, `npm test` - er is geen secret voor een
  modelrun gekoppeld aan die job (alleen de deploy-stap heeft eigen SSH-secrets, ongerelateerd). Zo
  lang `scripts/run-documentherkenning-model.mjs` niet wordt aangeroepen vanuit `prebuild`, `build`,
  `postbuild`, `check` of `test` in `package.json`, kan het structureel niet in de build of CI
  draaien. Voorstel: **geen** npm-scriptregel toevoegen voor dit specifieke script (in tegenstelling
  tot `generate:finance-dashboard-data`, dat wel een gemaksalias kreeg maar ook nooit in
  prebuild/build/check/test zit) - dit minimaliseert het risico dat iemand het per ongeluk aan de
  verkeerde keten koppelt. Als Dave toch een gemaksalias wil (`npm run run-model:documentherkenning`
  bijvoorbeeld), kan dat later alsnog, met akkoord.
- **Wat het vastlegt:** per document, in een nieuw, gecommit JSON-bestand (werktitel
  `src/data/tools/documentherkenning-model-output.json`): de letterlijke, onbewerkte modeluitvoer,
  de gebruikte instructietekst, naam en versie van het model, de run-datum (ISO), en een checksum
  (bijv. sha256) van de bijbehorende afbeelding. Nooit de API-sleutel zelf, nooit ruwe
  HTTP-headers/request-metadata.
- **`.gitignore`-controle:** dekt nu al generiek `.env`/`.env.*` (met uitzondering van
  `.env.example`), dus een nieuwe sleutel in Dave's eigen, lokale `.env` is al veilig genegeerd -
  geen wijziging aan `.gitignore` nodig voor de sleutel zelf. Wat nog **ontbreekt** en pas bekend
  wordt zodra Dave het model/de aanbieder kiest: of de gekozen SDK/CLI een eigen, lokale cache- of
  logmap aanmaakt (sommige AI-SDK's doen dat) - dat moet gecontroleerd en eventueel aan
  `.gitignore` toegevoegd worden vlak voordat de echte aanroep voor het eerst draait, niet nu al
  verzonnen.
- De daadwerkelijke API-aanroep zelf is **niet** geschreven (briefing-eis: Dave kiest het model,
  harde regel 4 verbiedt aannames over de API zonder de documentatie te hebben gelezen).

### 5. Velden per document en normalisatie

**Velden** (letterlijk uit de briefing-tabel): leverancier, factuur- of bonnummer, datum,
vervaldatum (waar van toepassing), bedrag exclusief btw, btw-bedrag, totaal, en de regels
(omschrijving, aantal, bedrag). Een veld dat op een document niet voorkomt, komt terug als "niet
aanwezig" - dat is een apart begrip van "gemist" (wel aanwezig op het document, ontbreekt in de
modeluitvoer).

**Voorstel voor normalisatie (nog niet door Dave bevestigd - de briefing vraagt "vaste
normalisatie" maar geeft de exacte regel niet, dus dit is een voorstel, geen aanname die al
toegepast is):**
- **Datum:** zowel de juiste waarde als de ruwe modeltekst normaliseren naar ISO 8601
  (`YYYY-MM-DD`) voor de vergelijking; gangbare NL/EN-notaties worden geaccepteerd
  (`12-03-2026`, `12/03/2026`, "12 maart 2026", "March 12, 2026"). Een modeltekst die helemaal niet
  als datum te parsen is, telt als **fout**, niet als **onzeker** - onzeker is gereserveerd voor het
  geval het model zelf aangeeft het niet te kunnen lezen (briefing, sectie "De modelrun"). Open voor
  Dave: akkoord met die scheiding, of moet een onparseerbare datum ook als onzeker tellen?
- **Bedrag:** beide kanten normaliseren naar een kaal getal (valutateken, duizendtal- en
  decimaalteken-verschillen genegeerd), vergeleken tot op de cent. Een ontbrekend minteken bij een
  creditregel telt als fout.
- **Module:** voorstel voor een nieuw, puur, apart getest bestand `src/lib/document-compare.js`
  (zelfde patroon als `savings-calculator.js`/`finance-dashboard-format.js`): normalisatiefuncties
  plus de vier-statussenvergelijking (goed/fout/onzeker/gemist), met een eigen
  `scripts/document-compare.test.mjs`.

### 6. Wat de derde kaart op de overzichtspagina raakt

- `src/pages/tools/index.astro` en `src/pages/nl/tools/index.astro` (bestaande bestanden,
  akkoordplichtig): de `.tools-grid`-CSS is hardcoded `grid-template-columns:repeat(2,1fr)` en moet
  naar drie kolommen (bijv. `repeat(3,1fr)`); de mobiele regel (`max-width:720px` -> `1fr`) hoeft niet
  te veranderen.
- `src/data/tools/tools-overview.nl.js`/`.en.js` (bestaande bestanden, akkoordplichtig): een nieuwe
  entry in de `content.kaarten`-array (titel, korte zin zonder aantal, label, `routeId`). De
  kaartmarkup zelf (`.map(...)`) hoeft niet aangepast: die loopt al generiek over `kaarten`.
- `scripts/check-tool-content.mjs` (bestaand bestand, akkoordplichtig): `GEBOUWDE_TOOLPAGINAS`
  uitbreiden met de twee nieuwe dist-paden.
- `src/data/routes.ts` (bestaand bestand, akkoordplichtig): één nieuwe `r(...)`-regel voor de twee
  nieuwe URL's. De bestaande `tools-overview`-routeregel zelf verandert niet.
- **Tracking raakt niets aan de bestaande event-logica:** `tools_overview_card_click` vuurt al
  generiek via `[data-tools-card]`-event-delegatie op de overzichtspagina; de nieuwe kaart krijgt
  die attribuutwaarde automatisch mee zodra hij in de `kaarten`-array staat, geen scriptwijziging
  nodig in `index.astro` zelf.
- Geen wijziging nodig aan `FinanceDashboard.astro`, `SavingsCalculator.astro`, of enig ander
  bestaand toolcomponent.

### 7. Bestandslijst (voorstel, nog niet uitgevoerd)

**Nieuw aan te maken (geen bestaand bestand geraakt):**
- `planning/decisions-documentherkenning-demo.md` - dit bestand.
- `src/lib/document-herkenning-config.js` (werktitel) - seed, peildatum, documentspecificaties.
- `scripts/generate-documentherkenning-data.mjs` - de generator (HTML per document + juiste
  waarden + veldposities).
- `scripts/generate-documentherkenning-data.test.mjs` - determinisme- en consistentietests.
- `scripts/generate-documentherkenning-images.mjs` - Playwright: HTML-sjablonen naar PNG/JPEG.
- De vijf afbeeldingen zelf (locatie nog open, zie punt 9.5).
- `scripts/run-documentherkenning-model.mjs` - het modelrun-script (Fase 2, geen aanroep
  geschreven, zie punt 4).
- `src/data/tools/documentherkenning-model-output.json` (werktitel) - ruwe modeluitvoer + metadata
  (Fase 2).
- `src/lib/document-compare.js` - normalisatie en vergelijking (zie punt 5).
- `scripts/document-compare.test.mjs`.
- `scripts/screenshot-documentherkenning-demo.mjs` - schermafbeeldingen op 360/768/1024/1440px
  (Fase 3).
- `scripts/check-documentherkenning-tracking.test.mjs` (Fase 5, naar het precedent van
  `finance-dashboard-tracking.test.mjs`).
- Een nieuwe toolcomponent (werktitel `src/components/DocumentherkenningDemo.astro`).
- `src/pages/tools/ai-invoice-data-extraction.astro` (EN) en
  `src/pages/nl/tools/factuurherkenning-met-ai.astro` (NL) - slugs uit het briefing-voorstel (open
  beslissing 3), gebruikt als werktitel tot Fase 3 dit bevestigt.
- `src/data/tools/documentherkenning-demo.nl.js`/`.en.js` - teksten, FAQ, meta (Fase 4).
- `src/data/rag/blokken/tools-documentherkenning-demo.ts`/`-en.ts` - RAG-blok (Fase 4).
- `planning/voorstel-interne-links-documentherkenning-demo.md` - linkvoorstellen, niet uitgevoerd
  (Fase 4).
- `planning/screenshots/documentherkenning/*.png` - vier breedtes (Fase 3).
- `planning/review-teksten-documentherkenning-demo.md` - alle zichtbare teksten (Fase 4).

**Bestaande bestanden die met akkoord gewijzigd zouden moeten worden (niet nu, pas na akkoord en
pas als de betreffende fase dat nodig maakt):**
- `src/data/routes.ts` - twee nieuwe route-entries (Fase 3).
- `src/data/tools/tools-overview.nl.js`/`.en.js` - derde kaart (Fase 3).
- `src/pages/tools/index.astro`, `src/pages/nl/tools/index.astro` - grid van twee naar drie
  kolommen (Fase 3).
- `scripts/check-tool-content.mjs` - `GEBOUWDE_TOOLPAGINAS` uitbreiden (Fase 3/4).
- `planning/analytics-events.md` - nieuwe events (Fase 5).
- `src/data/rag/index.ts` - wiring van het nieuwe RAG-blok (Fase 4).
- `package.json` - alleen als Dave een gemaksalias wil voor de generator-scripts (zie punt 4); niet
  voor het modelrun-script zelf.
- **Niet gepland om te wijzigen:** `Header.astro`, `dict.nl.ts`/`dict.en.ts` (geen nieuw
  hoofdnav-item, zelfde precedent als de twee vorige tools), `FinanceDashboard.astro`,
  `SavingsCalculator.astro`, `src/pages/tools/ai-roi-calculator.astro`,
  `src/pages/tools/ai-finance-dashboard.astro` en hun NL-varianten.

### 8. Schatting bestandsgrootte en effect op laadtijd

Schatting, geen meting (de afbeeldingen bestaan nog niet):
- Documenten 1 en 5 (schone digitale rendering, PNG, vooral vlakke kleur en tekst): naar
  verwachting **40-90 KB** per stuk.
- Documenten 2, 3 en 4 (JPEG met ruis/korrel/compressie voor het scan-/fotogevoel): naar
  verwachting **80-180 KB** per stuk - ruis verhoogt de JPEG-entropie en dus de bestandsgrootte,
  wat in Fase 1 getemperd wordt zodra de echte grootte bekend is, niet vooraf beloofd.
- Totaal over alle vijf: grofweg **350-650 KB**, maar de briefing vraagt zelf al dat alleen het
  gekozen document in volle grootte laadt ("Alleen het gekozen document laadt in volle grootte").
  Voorstel: geen thumbnail-afbeeldingen in de documentknoppenrij (alleen tekst: korte naam + wat het
  lastig maakt, zoals de briefing al beschrijft), en de vier niet-actieve documenten pas laden bij
  keuze (of met `loading="lazy"` als ze toch in de DOM staan). Daarmee is de eerste paginalading
  ongeveer één afbeelding (~150-200 KB), niet alle vijf.
- Deze cijfers worden in Fase 1 vervangen door de werkelijke bestandsgrootte van de gegenereerde
  afbeeldingen; de repo heeft geen bestaand laadtijd-budgetscript (geen Lighthouse-achtige check
  gevonden) om dit automatisch tegen af te zetten.

### 9. Open vragen en afwijkingen tussen briefing en repo

1. **Bestandsnaam van de briefing zelf wijkt af.** De briefing zegt "sla deze briefing op in
   `planning\briefing-03-ai-documentherkenning-demo.md`", maar het bestand stond al (ongetrackt) op
   `planning/briefing-03-ai-documentherkenning-demo.md.md` (dubbele extensie). Net als bij het
   vergelijkbare punt in `planning/decisions-besparingsdashboard.md` (open punt 1, waar Dave later
   besloot de afwijkende naam te laten staan) is dit bestand gecommit onder zijn huidige, werkelijke
   naam, niet hernoemd zonder expliciete instructie. Open voor Dave: hernoemen naar het pad dat de
   briefingtekst zelf noemt, of laten staan?
2. **Model, provider en de exacte naam van de omgevingsvariabele** (briefing, open beslissing 1)
   staan nog open; het voorstel in punt 4 is bewust providerneutraal tot Dave kiest.
3. **Exacte slug/H1/zoekterm** (briefing, open beslissing 3) - de briefing stelt zelf al
   `/nl/tools/factuurherkenning-met-ai` en `/tools/ai-invoice-data-extraction` voor; dit logboek en
   de bestandslijst gebruiken die als werktitel, bevestiging volgt in Fase 3.
4. **Normalisatieregels voor datum en bedrag** (punt 5) zijn een voorstel, geen vastgestelde regel:
   de briefing vraagt "vaste normalisatie" maar specificeert de regel zelf niet. Akkoord nodig vóór
   Fase 2 de vergelijking bouwt.
5. **Locatie van de vijf afbeeldingen** staat nog open: `public/` (zoals alle overige
   site-afbeeldingen - de repo gebruikt nergens `astro:assets`/een image-optimalisatiepijplijn,
   alleen handmatig gekozen formaat/grootte in `public/images/`, `public/logos/`, enz.) versus een
   toolspecifieke map. Voorstel: `public/images/documentherkenning/` als nieuwe map, geen nieuw
   bouwpatroon.
6. **Stempelvariant** (punt 3): CSS-only typografisch stempel is het voorstel; een handgetekende SVG
   is het alternatief als Dave dat liever ziet. Beide zonder nieuwe licentie.
7. **JPEG-kwaliteit voor de beschadigde documenten** (punt 2/8): in Fase 1 meerdere
   kwaliteitskandidaten genereren voor Dave om uit te kiezen, niet één aanname vastleggen.
8. **Open beslissingen 4 en 5 uit de briefing zelf** (hoe vaak de modelrun herhaald wordt, wat te
   doen als het model alles goed leest) zijn Fase 2-beslissingen en blokkeren Fase 1 niet; hier
   alleen genoteerd voor volledigheid.

Geen van deze open punten blokkeert het starten van Fase 1 (de generator voor documentinhoud en
-afbeeldingen is taal-, pagina- en navigatie-onafhankelijk), zodra Dave het model heeft gekozen
(nodig voor Fase 0-afronding volgens de briefing zelf) en akkoord heeft gegeven op de voorstellen in
de punten 2, 3 en 5.

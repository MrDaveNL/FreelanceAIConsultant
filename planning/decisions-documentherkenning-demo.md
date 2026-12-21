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

## Besluiten van Dave op Fase 0, vóór Fase 1

- **Briefingbestand** (open punt 1): hernoemd naar een enkele `.md`-extensie met `git mv`, eigen
  commit.
- **Documentenset**: één Nederlandse set, hergebruikt voor zowel de NL- als de EN-paginaversie. De
  documenten zelf zijn taalonafhankelijk; alleen de veldnamen in de demo-UI worden per taal vertaald
  (Fase 3/4, niet deze fase).
- **Handschrift/stempel** (open punt 6): Caveat-lettertype, stempel volledig CSS, Nederlandse tekst
  op het document ("ONTVANGEN" + datum), geen Engelse tekst op de documenten zelf.
- **Eén bronafbeelding per document**: het controlegetal hoort bij de bronafbeelding; kleinere,
  afgeleide weergaven (Fase 3) veranderen de inhoud niet.
- **Normalisatie voor de vergelijking** (open punt 4, definitief voor Fase 2): datums naar
  `JJJJ-MM-DD`, bedragen naar een getal met twee decimalen, tekst getrimd en hoofdletterongevoelig.
  Verder exact (geen vage overeenkomst); regels worden in volgorde vergeleken, een ontbrekende regel
  is "gemist". Een modeltekst die niet als datum te lezen is, telt als **fout**; "onzeker" is
  uitsluitend voor een veld waarvan het model zelf aangeeft het niet te kunnen lezen. Vastgelegd hier
  voor Fase 2 - in deze fase is er nog geen vergelijkingscode, alleen de generator.
- **Locatie afbeeldingen** (open punt 5): `public/images/documentherkenning/`.
- **Fictieve gegevens, verplicht**: duidelijk verzonnen bedrijfsnamen (geen persoonsnamen), en een
  herkenbaar-ongeldig patroon voor adres/telefoon/IBAN/btw-/KvK-nummer, toegevoegd aan een eigen
  namencontrole-test (zie Fase 1 hieronder).
- **Document 2/3-varianten**: twee of drie beschadigingskandidaten per document, waarna Dave er een
  kiest en de rest verwijderd wordt - geen npm-script voor de modelrun, wel een voor de generator.
- **Veldposities meten, niet berekenen**: de werkelijke, met Playwright gemeten
  `getBoundingClientRect()`-positie na scheefstand/vervorming, in plaats van een berekende positie.

## Fase 1 - Documenten (afgerond, wacht op akkoord Dave)

### Wat is gebouwd

Nieuw, geen bestaand bestand gewijzigd behalve de hieronder getoonde, toegestane regel in
`package.json`:

- `src/lib/document-herkenning-config.js` - seed (130626), peildatum (2026-11-18), btw-tarief,
  de fictieve patronen (adres/telefoon/IBAN/btw/KvK), de klant, de vijf leveranciers en de
  productpools per document.
- `scripts/documentherkenning-template.mjs` - bouwt de standaardloze HTML (drie sjablonen: factuur,
  bon, pakbon) puur uit de al gegenereerde data, met een `data-veld`-attribuut per aan te wijzen
  veld.
- `scripts/generate-documentherkenning-data.mjs` - de generator: vijf documenten met inhoud, juiste
  waarden, en de rekencontrole. Schrijft naar
  `src/data/tools/documentherkenning-demo-data.json`.
- `scripts/generate-documentherkenning-images.mjs` - Playwright: rendert elk document, meet elk
  veld met `getBoundingClientRect()` (dus gemeten, niet berekend - ook voor de rechthoeken die na
  scheefstand ontstaan), screenshot naar de bronafbeelding, en tekent per document een
  controle-afbeelding met de rechthoeken erover in `planning/screenshots/documentherkenning/`. Voor
  document 2 en 3 ook twee/drie beschadigingsvarianten, zie "Document 2 en 3" hieronder.
- `scripts/generate-documentherkenning-data.test.mjs`, `scripts/documentherkenning-rects.test.mjs`,
  `scripts/check-documentherkenning-names.test.mjs` - zie "Tests" hieronder.
- `src/data/tools/documentherkenning-demo-data.json` - gecommit: de grondwaarheid, de gemeten
  rechthoeken en de afbeelding-metadata (bestand, formaat, afmeting, bytes, sha256) in één bestand.
- De vijf bronafbeeldingen in `public/images/documentherkenning/`, plus de niet-gekozen
  beschadigingsvarianten in `public/images/documentherkenning/varianten/` en
  `planning/documentherkenning-kandidaten.json` (meetgegevens per variant).

**`package.json`** (enige wijziging aan een bestaand bestand, zoals afgesproken - alleen voor de
generator, niet voor de modelrun):

```diff
     "generate:finance-dashboard-data": "node scripts/generate-finance-dashboard-data.mjs",
+    "generate:documentherkenning-data": "node scripts/generate-documentherkenning-data.mjs",
     "check": "node scripts/check-frontmatter-yaml.mjs && node planning/check-dist.mjs && node planning/check-sitemap.mjs && node planning/check-nulmeting.mjs && node planning/check-nulmeting-en.mjs && node planning/check-rag.mjs && node planning/check-overflow.mjs && node scripts/check-finance-dashboard-chart-overflow.mjs && node scripts/check-tool-content.mjs",
```

Alleen de datagenerator (tekst/cijfers, geen browser nodig) kreeg een npm-script, naar het precedent
van `generate:finance-dashboard-data`. De images-generator (`scripts/generate-documentherkenning-images.mjs`,
vraagt Playwright/Chromium) is bewust **niet** aan `package.json` toegevoegd - zelfde status als
`scripts/screenshot-finance-dashboard.mjs`, alleen handmatig: `node
scripts/generate-documentherkenning-images.mjs`. Geen van beide scripts staat in `prebuild`, `build`,
`postbuild`, `check` of `test`.

### Byte-voor-byte herhaalbaarheid

- **De tekstuele grondwaarheid (inhoud, juiste waarden) is wel byte-voor-byte herhaalbaar.**
  `genereerDocumenten()` met seed 130626 geeft bij elke run identieke JSON (getest, zie hieronder).
- **De afbeeldingen zelf zijn niet gegarandeerd byte-voor-byte herhaalbaar.** Chromium's
  tekst-/antialiasing-rendering kan licht verschillen tussen besturingssystemen of
  Chromium-versies, en de JPEG-compressie (documenten 2 en 3) introduceert zijn eigen,
  implementatie-afhankelijke afronding. Daarom worden de vijf bronafbeeldingen **gecommit** en nooit
  automatisch opnieuw gegenereerd in de build of CI (geen npm-script daarvoor, zie hierboven). Het
  controlegetal (sha256) hoort bij dat specifieke, gecommitte bestand en blijft dus stabiel zolang
  niemand het bestand overschrijft - niet omdat elke run toevallig hetzelfde controlegetal zou geven.
  Een latere, bewuste regeneratie (bijvoorbeeld na een wijziging in de documentinhoud) vervangt het
  bestand én het controlegetal in één stap, zoals de briefing zelf voorschrijft ("Een nieuwe run
  vervangt de oude in zijn geheel" - dat geldt hier analoog voor de afbeelding en haar controlegetal).

### De vijf afbeeldingen: paden en bestandsgrootte

| Document | Pad | Formaat | Bytes | Status |
| --- | --- | --- | --- | --- |
| 1. Digitale factuur | `public/images/documentherkenning/factuur-01-digitaal.png` | PNG | 30.416 | definitief |
| 2. Gescande factuur | `public/images/documentherkenning/factuur-02-gescand.jpg` | JPEG | 36.337 | **voorlopig** (variant "matig") |
| 3. Kassabon | `public/images/documentherkenning/bon-03-kassabon.jpg` | JPEG | 26.694 | **voorlopig** (variant "licht") |
| 4. Pakbon met handschrift | `public/images/documentherkenning/pakbon-04-handschrift.png` | PNG | 62.796 | definitief |
| 5. Factuur met fout | `public/images/documentherkenning/factuur-05-fout.png` | PNG | 30.411 | definitief |

Totaal: ongeveer 187 KB voor alle vijf samen, ruim onder de schatting uit Fase 0 (350-650 KB). Alle
vijf zijn 900x1272px.

**Document 2 en 3: kandidaten, nog niet definitief.** Per briefing-instructie zijn er meerdere
beschadigingsvarianten gemaakt, gemeten en beschikbaar in
`public/images/documentherkenning/varianten/` (meetgegevens en instellingen per variant in
`planning/documentherkenning-kandidaten.json`):

| Document | Variant | Bytes | Rotatie | Ruis | JPEG-kwaliteit |
| --- | --- | --- | --- | --- | --- |
| 2. Gescande factuur | licht | 46.688 | -1,0° | 0,05 | 85 |
| 2. Gescande factuur | **matig (nu gekozen)** | 36.337 | -1,8° | 0,09 | 70 |
| 2. Gescande factuur | sterk | 30.251 | -2,6° | 0,14 | 55 |
| 3. Kassabon | **licht (nu gekozen)** | 26.694 | -1,6° | 0,08 | 75 |
| 3. Kassabon | sterk | 21.166 | -3,2° | 0,16 | 58 |

**Dit is nog niet de definitieve keuze.** "Matig" (document 2) en "licht" (document 3) zijn mijn
eigen, voorlopige keuze, puur om de rest van deze Fase 1-oplevering (rechthoeken, controlegetal,
bestandsgrootte) op een concreet bestand te kunnen tonen. De bronafbeelding op de definitieve
bestandsnaam (`factuur-02-gescand.jpg`/`bon-03-kassabon.jpg`) is exact deze voorlopige keuze.
**Open voor Dave:** bekijk de drie/twee varianten (en de twee uiteindelijke documenten hierboven) en
laat weten of "matig"/"licht" blijft staan of dat een andere variant de bronafbeelding moet worden.
Zodra dat vaststaat, verwijder ik de niet-gekozen bestanden uit `varianten/` zodat er per document
precies een bronafbeelding overblijft, zoals gevraagd - dat is nog niet gebeurd.

### Rechthoeken ter controle

Vijf afbeeldingen met de gemeten veldrechthoeken erover getekend, in
`planning/screenshots/documentherkenning/`:
`factuur-01-digitaal-rechthoeken.png`, `factuur-02-gescand-rechthoeken.png`,
`bon-03-kassabon-rechthoeken.png`, `pakbon-04-handschrift-rechthoeken.png`,
`factuur-05-fout-rechthoeken.png`. Zelf bekeken: elke rechthoek valt op de juiste tekst, inclusief na
scheefstand (documenten 2-4) en inclusief de twee overlappende rechthoeken op de correctieregel van
document 4 (het doorgestreepte gedrukte aantal en het handgeschreven gecorrigeerde aantal apart).

### Velden en juiste waarden per document

**1. Digitale factuur** (`Hoekstede Kantoorsystemen B.V.`) - nummer F-2026-00116, datum 16-11-2026,
vervaldatum 16-12-2026.

| Omschrijving | Aantal | Bedrag |
| --- | --- | --- |
| Printpapier A4, doos 5 pak | 1 | € 34,95 |
| Bureaulamp met klem | 6 | € 167,70 |
| Whiteboard stiften, set van 4 | 1 | € 9,75 |
| Inktcartridge zwart, set van 2 | 5 | € 242,50 |

Subtotaal € 454,90, btw € 95,53, totaal € 550,43. Rekencontrole: klopt.

**2. Gescande factuur** (`Rivierzicht Technische Groothandel B.V.`) - nummer F-2026-00071, datum
09-11-2026, vervaldatum 09-12-2026.

| Omschrijving | Aantal | Bedrag |
| --- | --- | --- |
| Bevestigingsset bouten M8, 100 stuks | 8 | € 122,40 |
| Kabelgoot 2 meter, aluminium | 4 | € 72,80 |
| Montageplaat staal 40x40cm | 2 | € 88,00 |

Subtotaal € 283,20, btw € 59,47, totaal € 342,67. Rekencontrole: klopt.

**3. Kassabon** (`Dorpswinkel De Maalderij`) - nummer: niet aanwezig, datum 17-11-2026,
vervaldatum: niet aanwezig.

| Omschrijving | Aantal | Bedrag |
| --- | --- | --- |
| Afwasmiddel 1L | 1 | € 3,10 |
| Koffiefilters 1x4 | 1 | € 2,00 |
| Koffie bonen 1kg | 3 | € 34,50 |
| Schoonmaakdoekjes navulling | 3 | € 12,75 |

Subtotaal € 52,35, btw € 10,99, totaal € 63,34. Rekencontrole: klopt.

**4. Pakbon met handschrift** (`Veldhoek Bouwmaterialen B.V.`) - nummer PB-2026-0076, datum
13-11-2026, vervaldatum: niet aanwezig (zie "Eigen interpretatie" hieronder).

| Omschrijving | Aantal (juiste waarde) | Bedrag |
| --- | --- | --- |
| Houten pallet, standaard | **6** (gedrukt en doorgestreept: 9) | € 72,00 |
| Betonblokken 29x19x14cm | 4 | € 11,40 |
| Bouwfolie 4x25m | 7 | € 139,30 |

Subtotaal € 222,70, btw € 46,77, totaal € 269,47. Rekencontrole: klopt (berekend met het
gecorrigeerde aantal van 6, niet het gedrukte aantal van 9).

**5. Factuur met fout** (`Hooglanden Logistiek B.V.`) - nummer F-2026-00227, datum 04-11-2026,
vervaldatum 04-12-2026.

| Omschrijving | Aantal | Bedrag |
| --- | --- | --- |
| Laadborden kunststof, per 5 | 1 | € 38,00 |
| Hoekbeschermers karton, 200 stuks | 2 | € 17,80 |
| Stretchfolie machinaal, rol | 4 | € 59,00 |
| Pallet transportverpakking, 20 stuks | 7 | € 44,80 |

Subtotaal € 159,60, btw € 33,52 - rekenkundig correct totaal zou € 193,12 zijn, maar het **gedrukte**
(en dus juiste waarde van het veld "totaal") is **€ 206,62**. Rekencontrole: faalt, zoals vereist.

### Fictieve gegevens: gekozen patroon

Hetzelfde patroon voor alle vijf leveranciers (vastgelegd in `src/lib/document-herkenning-config.js`,
getoetst in `scripts/check-documentherkenning-names.test.mjs`):

- **Adres:** straat bevat altijd "Voorbeeld" (bijv. "Voorbeeldweg 12"), postcode begint met een 0
  (bijv. "0000 AB") - Nederlandse postcodes beginnen nooit met een 0, dus dit kan nooit een geldige
  postcode zijn - plaats altijd "Voorbeeldstad" (bestaat niet).
  - **Een afwijking van het "nullen"-patroon, bewust:** de laatste twee letters van de postcode
    variëren per leverancier (AA/AB/AC/AD/AE/AF) zodat de vijf adressen niet identiek ogen. De
    eerste vier tekens (de ongeldige "0000") zijn bij alle vijf gelijk.
- **Telefoon:** `085-0000000` (bedrijfsnetnummer, volledig nul-abonneenummer - geen werkend
  nummer).
- **IBAN:** `NL00DEMO0123456789` - bankcode "DEMO" bestaat niet als Nederlandse bankcode (vergelijk
  INGB/RABO/ABNA), controlegetal "00" kan nooit geldig zijn.
- **Btw-nummer:** `NL0000000000B00` - alle nullen (een echt Nederlands rsin bestaat niet uit enkel
  nullen) én **tien** cijfers in plaats van negen, met opzet: een echt Nederlands btw-nummer heeft
  het patroon `NL` + 9 cijfers + `B` + 2 cijfers, en dat exacte patroon bewaakt
  `scripts/check-tool-content.mjs` al (voor Dave's eigen, echte btw-nummer). Door hier bewust een
  cijfer meer te gebruiken raakt onze fictieve waarde dat patroon niet (getest), terwijl hij nog
  steeds direct herkenbaar is als een btw-nummer-achtig veld.
- **KvK-nummer:** `00000000` (acht nullen, geen bestaand Nederlands KvK-nummer).
- **Bedrijfsnamen:** vijf verzonnen leveranciers plus een vaste klant ("Kastanjehof
  Handelsonderneming B.V."), allemaal plaatsnaam-achtig + bedrijfstype + rechtsvorm, geen
  persoonsnamen. **Niet** tegen een bedrijvenregister gecontroleerd - dat blijft, net als bij de
  twee vorige tools, Dave's eigen controle. De test bevestigt wel dat geen van de namen een van
  de echte merknamen uit `public/logos/` of Dave's eigen merknaam ("Freelance AI Consultant") bevat.

### Eigen oordeel per document, na bekijken

1. **Digitale factuur** - geloofwaardig en volledig leesbaar; een strakke, moderne factuur zonder
   enige moeilijkheid, precies zoals bedoeld als basisgeval.
2. **Gescande factuur** (variant "matig") - de scheefstand, korrel en lagere JPEG-kwaliteit geven
   een overtuigend "gescand document"-gevoel zonder dat ook maar één teken onleesbaar wordt; de
   nietjeschaduw linksboven is subtiel maar zichtbaar. Van de drie varianten is dit de beste
   balans tussen "zichtbaar beschadigd" en "voor een mens moeiteloos leesbaar"; de "sterk"-variant
   is ook nog prima leesbaar maar voelt al wat overdreven voor een gewone kantoorscan.
3. **Kassabon** (variant "licht") - het smalle bonformaat, monospace-lettertype en de
   vouwschaduw ogen herkenbaar als kassabon; alle bedragen en omschrijvingen blijven goed leesbaar
   ondanks de kleinere tekst. De afwezigheid van bonnummer en vervaldatum valt niet op als een fout,
   het oogt als een gewone, eenvoudige kassabon.
4. **Pakbon met handschrift** - dit is wat mij betreft het sterkste document: de doorgestreepte
   gedrukte "9" naast de handgeschreven, duidelijk afwijkend ogende blauwe "6" in het Caveat-font is
   meteen herkenbaar als een correctie, en de stempel valt precies over de onderkant van de
   regeltabel heen, deels leesbaar, deels niet - realistisch voor een echte ontvangststempel. Enige
   twijfel: of een pakbon realistisch gezien btw/totalen toont (zie "Eigen interpretatie" hieronder).
5. **Factuur met fout** - visueel identiek aan document 1 (met opzet, de moeilijkheid zit in de
   cijfers, niet het beeld); het verschil tussen het gedrukte totaal (€ 206,62) en de som van
   subtotaal + btw (€ 193,12) is voor een mens die het natelt direct zichtbaar, maar valt bij
   oppervlakkig lezen niet op - precies het beoogde "controleren, niet alleen overnemen".

### Eigen interpretatie, niet met Dave afgestemd (graag bevestigen)

- **Pakbon zonder vervaldatum.** De briefing-instructie gaf dit alleen expliciet voor document 3
  ("Geen vervaldatum en geen factuurnummer"); voor document 4 heb ik zelf besloten geen
  vervaldatum te tonen, omdat een pakbon realistisch gezien geen betalingstermijn heeft. Het
  pakbonnummer zelf is wel aanwezig.
- **Pakbon mét btw/totalen.** Om de vereiste rekencontrole ("slaagt op document 1 tot en met 4") op
  document 4 betekenisvol te laten zijn, toont de pakbon ook een subtotaal/btw/totaal-blok, iets
  wat een echte pakbon niet altijd heeft (vaak alleen aantallen, prijzen pas op de factuur). Dit is
  een bewuste keuze om aan de testeis te voldoen, geen briefing-instructie.
- **Doorlopend dezelfde IBAN/btw/KvK voor alle vijf leveranciers.** Dit maakt het patroon
  eenduidiger herkenbaar als placeholder, maar is minder "realistisch" dan vijf verschillende
  nep-nummers. Te wijzigen als Dave liever per leverancier een eigen nummer ziet.

### Tests

Drie nieuwe testbestanden (27 tests), plus de volledige bestaande suite, allemaal groen:

```
$ npm test
...
ℹ tests 320
ℹ suites 10
ℹ pass 320
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```

De 27 nieuwe tests, uit een losse run:

```
$ node --test scripts/documentherkenning-rects.test.mjs scripts/generate-documentherkenning-data.test.mjs scripts/check-documentherkenning-names.test.mjs
✔ geen van de verboden patronen van scripts/check-tool-content.mjs komt voor in de gegenereerde data
✔ geen van de verboden patronen komt voor in het gecommitte databestand of het kandidatenbestand
✔ elke leverancier- en klantnaam komt letterlijk uit de goedgekeurde lijst in document-herkenning-config.js
✔ geen van de namen bevat een persoonsnaam-achtig patroon (geen los voornaam+achternaam, alleen bedrijfsvormen)
✔ geen van de namen komt overeen met een echte merknaam uit public/logos of met Dave's eigen merknaam
✔ adres: postcode begint met een 0 (kan nooit een geldige Nederlandse postcode zijn) en bevat "Voorbeeld"
✔ telefoon: netnummer 085 met een volledig nul-abonneenummer (geen werkend nummer)
✔ IBAN: bankcode "DEMO" (bestaat niet als Nederlandse bankcode) en controlegetal "00"
✔ btw-nummer: herkenbaar als voorbeeld (alleen nullen), en wijkt bewust af van het btw-nummerpatroon dat scripts/check-tool-content.mjs bewaakt
✔ KvK-nummer: acht nullen (geen bestaand Nederlands KvK-nummer)
✔ elk document gebruikt exact hetzelfde fictieve IBAN/btw/KvK-patroon (uniform herkenbaar als voorbeeld)
✔ factuur-01-digitaal: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ factuur-02-gescand: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ bon-03-kassabon: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ pakbon-04-handschrift: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ factuur-05-fout: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ elke afbeelding heeft een sha256-controlegetal en een bestandsgrootte groter dan 0 bytes
✔ mulberry32 is deterministisch: dezelfde seed geeft dezelfde reeks
✔ twee keer genereren geeft dezelfde documenten en dezelfde juiste waarden (JSON-gelijk)
✔ het gecommitte bestand bevat (los van afbeelding/rechthoeken) dezelfde grondwaarheid als een verse run
✔ er zijn precies vijf documenten, in de vaste volgorde van de briefing
✔ elk veld heeft een juiste waarde of de status "niet aanwezig" - nooit allebei leeg of allebei gevuld
✔ document 3 (kassabon): nummer en vervaldatum zijn "niet aanwezig" (briefing-instructie Fase 1)
✔ document 4 (pakbon): precies een regel heeft een handgeschreven correctie, gedrukt hoger dan het gecorrigeerde aantal
✔ de rekencontrole (subtotaal + btw = totaal) slaagt op document 1 t/m 4
✔ de rekencontrole faalt op document 5 (het gedrukte totaal klopt bewust niet)
✔ document 5: de juiste waarde van "totaal" is wat er gedrukt staat (het foute bedrag), niet de rekenkundig correcte som
ℹ tests 27
ℹ pass 27
ℹ fail 0
```

`npm run build` en `npm run check` zijn ook volledig groen gedraaid met deze nieuwe bestanden erbij
(182 pagina's x 3 breedtes, 0 overflow; 134 RAG-blokken, 0 fouten; contentscan: geen verboden
patronen) - er is nog geen nieuwe pagina, dus dit bevestigt vooral dat niets bestaands kapot is.

### Wat ik zelf heb getest en wat niet

- **Zelf getest:** alle 320 tests (inclusief de 27 nieuwe), `npm run build`, `npm run check`, en
  visuele controle van alle vijf eindafbeeldingen, alle vijf rechthoeken-overlays, en alle vijf
  document 2/3-kandidaten (met een losse, ingezoomde controle van de handschriftregel op document
  4 om te bevestigen dat het Caveat-font echt laadt).
- **Niet getest, Dave's controle:** of de vijf bedrijfsnamen toevallig op een bestaand bedrijf
  lijken (zie "Fictieve gegevens" hierboven); de uiteindelijke documentkeuze voor document 2 en 3
  (zie "nog niet definitief" hierboven); of de bedragen/producten branche-echt aanvoelen voor wie
  het vakgebied kent.

### Git

```
$ git status
On branch tool-ai-documentherkenning-demo
nothing to commit, working tree clean
```

```
$ git log --oneline -8
e41dbe3 Voer Fase 1 uit: documenten voor de AI documentherkenning demo
f2cac06 Hernoem briefing 03 naar een enkele .md-extensie
5c54bb0 Voer Fase 0 uit: inventarisatie voor de AI documentherkenning demo
54a54e3 Voeg briefing 03 toe: AI documentherkenning demo
6dab922 Voer Fase 4 uit: tracking en eindcontrole voor de AI finance dashboard demo
fc88f8a Verwerk tekstcorrectieronde op de finance dashboard demo (NL en EN)
ee205aa Voer Fase 3 uit: definitieve content, SEO en structured data voor de AI finance dashboard demo
6621816 Herschrijf commentaarregel in ContactFormEn.astro zonder letterlijke script-tag (herstelpunt 3)
```

### Gevonden en opgeloste problemen tijdens het bouwen

Twee technische problemen kwamen pas bij het bekijken van de eerste render aan het licht, hier
vastgelegd omdat ze de volgende sessie anders opnieuw zou kunnen tegenkomen:

1. **Chromium blokkeert `file://`-bronnen voor een pagina geladen via `page.setContent()`** (origin
   "about:blank"): zowel het handschriftlettertype (`@font-face` met een `file://`-pad) als de
   rechthoeken-overlay (`<img src="file://...">`) laadden daardoor niet. Opgelost door beide als
   base64 `data:`-URI in te bedden in plaats van een bestandspad.
2. **Stempelpositie en pakbon-paginahoogte.** Een eerste versie positioneerde de stempel als
   percentage van `.pagina`'s `min-height` (1000px), wat de stempel ver onder de zichtbare inhoud
   liet landen omdat die hoogte veel groter was dan de werkelijke inhoud. Opgelost met een vaste
   pixelpositie en een kleinere `min-height` (760px), zodat de stempel nu daadwerkelijk "deels over
   tekst" valt, zoals de briefing vraagt.

### Open punten voor Fase 2 (niet blokkerend voor nu)

1. **Definitieve keuze document 2 en 3** (zie hierboven) - zonder akkoord blijven de varianten
   staan.
2. **Modelkeuze** (briefing, open beslissing 1) - nog steeds aan Dave, aangekondigd als "volgt voor
   Fase 2".
3. De normalisatieregels (zie "Besluiten van Dave" hierboven) zijn vastgelegd maar nog niet in code
   gebouwd - dat is Fase 2 ("Modelrun en vergelijking"), niet deze fase.

## Fase 1 - Twee correcties (afgerond, wacht op akkoord Dave)

Dave's correctie op de Fase 1-oplevering, in een eigen commit, met alleen de genoemde documenten en
bestanden opnieuw gegenereerd.

### Correctie 1: pakbon (document 4) heeft geen prijzen

De pakbon toont nu alleen: leverancier, pakbonnummer, afleverdatum, en per regel artikel, besteld
aantal en geleverd aantal. De velden bedrag excl. btw, btw-bedrag, totaal en vervaldatum zijn "niet
aanwezig". De handgeschreven correctie (doorgestreept gedrukt aantal, met de hand vervangen) en de
stempel blijven - de correctie zit nu op het geleverd-aantal-veld (het gedrukte "geleverd" was een
aanname gelijk aan het bestelde aantal, met de hand verlaagd naar het werkelijk geleverde aantal).

De rekencontrole heeft een nieuwe, derde status naast "klopt" en "fout": **"niet van toepassing"**
(`rekencontrole.status`, met `subtotaalKlopt`/`eindtotaalKlopt` op `null`) voor documenten zonder
bedragen. Gebruikt voor document 4.

**Bevinding over document 3 (kassabon), zoals gevraagd om te melden:** de kassabon toont in deze demo
nog steeds bedrag per regel en een subtotaal/btw/totaal (een kassabon heeft in de praktijk altijd
prijzen, in tegenstelling tot een pakbon) - dat is niet veranderd. De rekencontrole-status voor
document 3 is dus **"klopt"**, niet "niet van toepassing". Samengevat: document 1 en 2 klopt,
document 3 klopt (heeft wel bedragen), document 4 niet van toepassing (geen bedragen), document 5
fout.

Stempelpositie opnieuw gecontroleerd na het verwijderen van het totalenblok (de pagina is korter
geworden): met dezelfde vaste pixelpositie valt de stempel nu over de eerste twee regels van de
tabel, inclusief een deel van de handgeschreven correctie. Met een 4x ingezoomde crop gecontroleerd:
het doorgestreepte "6" en het handgeschreven blauwe "3" blijven beide volledig leesbaar naast de
stempelrand; op de regel eronder raakt de stempelcirkel de "4" van "Betonblokken" lichtjes zonder hem
onleesbaar te maken. Geen aanpassing nodig.

### Correctie 2: elke leverancier een eigen IBAN/btw-/KvK-nummer

`src/lib/document-herkenning-config.js` heeft nu een functie `nummersVoorLeverancier(volgnummer)` in
plaats van één gedeeld IBAN/btw/KvK in `FICTIEF_PATROON`. Elke leverancier heeft in
`LEVERANCIERS` een `volgnummer` (1 t/m 5, de documentvolgorde) gekregen. Zelfde herkenbaar-ongeldige
patroon als voorheen, nu met het volgnummer erin verwerkt:

| Leverancier | Volgnr. | IBAN | Btw-nummer | KvK-nummer |
| --- | --- | --- | --- | --- |
| Hoekstede Kantoorsystemen B.V. | 1 | NL00DEMO0000000001 | NL0000000000B01 | 00000001 |
| Rivierzicht Technische Groothandel B.V. | 2 | NL00DEMO0000000002 | NL0000000000B02 | 00000002 |
| Dorpswinkel De Maalderij | 3 | NL00DEMO0000000003 | NL0000000000B03 | 00000003 |
| Veldhoek Bouwmaterialen B.V. | 4 | NL00DEMO0000000004 | NL0000000000B04 | 00000004 |
| Hooglanden Logistiek B.V. | 5 | NL00DEMO0000000005 | NL0000000000B05 | 00000005 |

Nog steeds: bankcode "DEMO" bestaat niet, IBAN-controlegetal "00" kan nooit geldig zijn, het
btw-nummer heeft tien in plaats van negen cijfers voor het rsin-deel (ontwijkt bewust het patroon dat
`scripts/check-tool-content.mjs` al bewaakt, getest), het KvK-nummer bestaat alleen uit nullen op het
volgnummer na. Getest: elk nummer is uniek (`new Set(...).size === 5`) en komt overeen met
`nummersVoorLeverancier(volgnummer)` voor de bijbehorende leverancier.

### Herzien: velden en juiste waarden per document

Documenten 1, 2, 3 en 5 zijn inhoudelijk ongewijzigd (zelfde bedragen/regels als in de eerste
Fase 1-oplevering hierboven) - alleen hun IBAN/btw-/KvK-nummer is nu uniek in plaats van gedeeld.
Alleen document 4 is herzien:

**4. Pakbon met handschrift** (`Veldhoek Bouwmaterialen B.V.`, IBAN NL00DEMO0000000004, btw
NL0000000000B04, KvK 00000004) - pakbonnummer PB-2026-0076, afleverdatum 13-11-2026. Vervaldatum,
bedrag excl. btw, btw-bedrag en totaal: niet aanwezig.

| Artikel | Besteld | Geleverd (juiste waarde) |
| --- | --- | --- |
| Houten pallet, standaard | 6 | **3** (gedrukt en doorgestreept: 6) |
| Betonblokken 29x19x14cm | 4 | 4 |
| Bouwfolie 4x25m | 7 | 7 |

Rekencontrole: niet van toepassing (geen bedragen op dit document).

### Afbeeldingen: paden en bestandsgrootte (na regeneratie)

Alle vijf documenten opnieuw gerenderd (de tekst in de koptekst - IBAN/btw/KvK - is veranderd, dus de
pixels en daarmee het controlegetal zijn opnieuw vastgelegd; zie "Byte-voor-byte herhaalbaarheid"
hierboven - dit is precies zo'n bewuste regeneratie die bestand én controlegetal in één stap
vervangt).

| Document | Pad | Formaat | Bytes | Status |
| --- | --- | --- | --- | --- |
| 1. Digitale factuur | `public/images/documentherkenning/factuur-01-digitaal.png` | PNG | 29.946 | definitief |
| 2. Gescande factuur | `public/images/documentherkenning/factuur-02-gescand.jpg` | JPEG | 36.336 | **voorlopig** (variant "matig") |
| 3. Kassabon | `public/images/documentherkenning/bon-03-kassabon.jpg` | JPEG | 26.684 | **voorlopig** (variant "licht") |
| 4. Pakbon met handschrift | `public/images/documentherkenning/pakbon-04-handschrift.png` | PNG | 53.596 | definitief |
| 5. Factuur met fout | `public/images/documentherkenning/factuur-05-fout.png` | PNG | 30.024 | definitief |

Totaal: ongeveer 177 KB (was ~187 KB - de pakbon is kleiner geworden zonder het totalenblok).

**Document 2 en 3-varianten blijven aanhouden, zoals gevraagd** - niets verwijderd uit
`public/images/documentherkenning/varianten/` of `planning/documentherkenning-kandidaten.json`. Nog
steeds dezelfde voorlopige keuze ("matig" voor document 2, "licht" voor document 3), nu met het
bijgewerkte (unieke) IBAN/btw/KvK in de koptekst:

| Document | Variant | Bytes |
| --- | --- | --- |
| 2. Gescande factuur | licht | 46.699 |
| 2. Gescande factuur | **matig (nu gekozen)** | 36.336 |
| 2. Gescande factuur | sterk | 30.238 |
| 3. Kassabon | **licht (nu gekozen)** | 26.684 |
| 3. Kassabon | sterk | 21.160 |

Rechthoeken ter controle, alle vijf opnieuw getekend (zelfde paden als voorheen):
`planning/screenshots/documentherkenning/factuur-01-digitaal-rechthoeken.png`,
`factuur-02-gescand-rechthoeken.png`, `bon-03-kassabon-rechthoeken.png`,
`pakbon-04-handschrift-rechthoeken.png`, `factuur-05-fout-rechthoeken.png`.

### Tests

Alle drie testbestanden uitgebreid met de nieuwe structuur (30 tests, was 27); het meten van de
rechthoeken is generiek gemaakt op veldnaam (niet meer op een vaste lijst "omschrijving/aantal/
bedrag"), zodat de pakbon-specifieke velden "besteldAantal"/"geleverdAantal" vanzelf meegenomen
worden zonder een document-4-specifieke uitzondering in de testcode. Volledige suite: 323 tests
(was 320), allemaal groen.

```
$ node --test scripts/documentherkenning-rects.test.mjs scripts/generate-documentherkenning-data.test.mjs scripts/check-documentherkenning-names.test.mjs
✔ geen van de verboden patronen van scripts/check-tool-content.mjs komt voor in de gegenereerde data
✔ geen van de verboden patronen komt voor in het gecommitte databestand of het kandidatenbestand
✔ elke leverancier- en klantnaam komt letterlijk uit de goedgekeurde lijst in document-herkenning-config.js
✔ geen van de namen bevat een persoonsnaam-achtig patroon (geen los voornaam+achternaam, alleen bedrijfsvormen)
✔ geen van de namen komt overeen met een echte merknaam uit public/logos of met Dave's eigen merknaam
✔ adres: postcode begint met een 0 (kan nooit een geldige Nederlandse postcode zijn) en bevat "Voorbeeld"
✔ telefoon: netnummer 085 met een volledig nul-abonneenummer (geen werkend nummer)
✔ IBAN: bankcode "DEMO" (bestaat niet als Nederlandse bankcode) en controlegetal "00", voor elk volgnummer 1 t/m 5
✔ btw-nummer: herkenbaar als voorbeeld (alleen nullen op het volgnummer na), en wijkt bewust af van het btw-nummerpatroon dat scripts/check-tool-content.mjs bewaakt
✔ KvK-nummer: alleen nullen op het volgnummer na (geen bestaand Nederlands KvK-nummer), voor elk volgnummer 1 t/m 5
✔ elke leverancier heeft een eigen IBAN/btw/KvK-nummer - geen twee leveranciers delen hetzelfde nummer
✔ elk document gebruikt het nummer dat bij haar leverancier (haar volgnummer) hoort
✔ factuur-01-digitaal: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ factuur-02-gescand: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ bon-03-kassabon: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ pakbon-04-handschrift: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ factuur-05-fout: elke gemeten rechthoek valt binnen de afbeelding (900x1272)
✔ elke afbeelding heeft een sha256-controlegetal en een bestandsgrootte groter dan 0 bytes
✔ mulberry32 is deterministisch: dezelfde seed geeft dezelfde reeks
✔ twee keer genereren geeft dezelfde documenten en dezelfde juiste waarden (JSON-gelijk)
✔ het gecommitte bestand bevat (los van afbeelding/rechthoeken) dezelfde grondwaarheid als een verse run
✔ er zijn precies vijf documenten, in de vaste volgorde van de briefing
✔ elk veld heeft een juiste waarde of de status "niet aanwezig" - nooit allebei leeg of allebei gevuld
✔ document 4 (pakbon): heeft geen prijzen - geen bedrag-veld per regel, en bedragExclBtw/btwBedrag/totaal/vervaldatum zijn "niet aanwezig" (correctie op Fase 1)
✔ document 3 (kassabon): nummer en vervaldatum zijn "niet aanwezig" (briefing-instructie Fase 1)
✔ document 4 (pakbon): precies een regel heeft een handgeschreven correctie op het geleverd aantal, gedrukt (= besteld) hoger dan het gecorrigeerde, werkelijk geleverde aantal
✔ de rekencontrole slaagt op document 1, 2 en 3 (kassabon heeft wel bedragen per regel)
✔ de rekencontrole is "niet van toepassing" op document 4 (pakbon, geen prijzen)
✔ de rekencontrole faalt op document 5 (het gedrukte totaal klopt bewust niet)
✔ document 5: de juiste waarde van "totaal" is wat er gedrukt staat (het foute bedrag), niet de rekenkundig correcte som
ℹ tests 30
ℹ pass 30
ℹ fail 0
```

```
$ npm test
...
ℹ tests 323
ℹ pass 323
ℹ fail 0
```

`npm run build` en `npm run check` opnieuw groen met de bijgewerkte bestanden.

### Git

Geen wijziging aan `package.json` deze ronde (geen nieuw npm-script nodig voor een correctie op
bestaande generators). Alleen de genoemde documentherkenning-bestanden gewijzigd:

```
$ git status
On branch tool-ai-documentherkenning-demo
nothing to commit, working tree clean
```
(na de commit van deze correctie)

### Open punten voor Fase 2 (ongewijzigd)

1. Definitieve keuze document 2 en 3 (varianten staan nog klaar, niets verwijderd).
2. Modelkeuze - nog steeds aan Dave.
3. Normalisatieregels nog niet in code gebouwd (Fase 2).

## Fase 2a - Vergelijking en controles, zonder AI (afgerond, wacht op akkoord Dave)

Dave's opdracht: het deel van Fase 2 bouwen dat geen model nodig heeft, zonder de modelaanroep te
schrijven en zonder de document 2/3-varianten te verwijderen (dat blijft aan Dave, zie hierboven).
Geen bestaand bestand gewijzigd. Nieuw:

- `src/lib/document-compare.js` - normalisatie (datum/bedrag/aantal/tekst), `vergelijkVeld`,
  `valideerStructuur`, `vergelijkDocument`, `berekenRekencontrole`, `telStatussen`. Pure functies,
  geen Astro-/DOM-afhankelijkheid, zelfde patroon als `finance-dashboard-format.js`.
- `scripts/document-compare.test.mjs` - 28 tests met verzonnen modeluitvoer, geladen tegen de
  echte grondwaarheid uit `src/data/tools/documentherkenning-demo-data.json`.

### De vaste structuur van de modeluitvoer (punt 3 van de opdracht)

Providerneutraal vastgelegd, zodat Fase 2b (de echte aanroep) en dit vergelijkingsbestand onafhankelijk
van elkaar tegen dezelfde afspraak kunnen bouwen:

- Eén plat JSON-object per document, met dezelfde veldnamen als de grondwaarheid: `leverancier`,
  `nummer`, `datum`, `vervaldatum`, `bedragExclBtw`, `btwBedrag`, `totaal`, en `regels` (altijd een
  array, ook als hij leeg is).
- Elke regel is zelf een plat object met de subvelden die bij het sjabloon van dat document horen:
  `omschrijving` + `aantal` + `bedrag` voor een factuur of bon, `omschrijving` + `besteldAantal` +
  `geleverdAantal` voor de pakbon (document 4, die sinds de Fase 1-correctie geen prijzen meer heeft).
- Elke waarde (op beide niveaus) is een van drie dingen:
  1. **een string** - de letterlijke, ongewijzigde tekst die het model heeft gelezen (bijv.
     `"16-11-2026"`, `"€ 454,90"`, `"F-2026-00116"`). Geen eigen normalisatie door het model: dat
     doet uitsluitend `vergelijkVeld`/`vergelijkDocument` aan deze kant.
  2. **`null`** - het model geeft aan dat dit veld niet op het document voorkomt. Een ontbrekende
     sleutel wordt hetzelfde behandeld als `null`, geen structuurfout.
  3. **`"ONLEESBAAR"`** (de letterlijke, vaste tekst, geëxporteerd als `ONLEESBAAR`) - het veld staat
     er wel, maar het model kan het niet goed lezen. Geen percentage, geen eigen inschatting van
     zekerheid (briefing: "Een taalmodel weet niet betrouwbaar hoe zeker het is").
- Alles wat op een van deze twee niveaus geen geldige waarde heeft - een getal, een geneste array of
  object, `regels` dat geen array is, een regel die zelf geen plat object is, of een regelsubveld dat
  niet in de vaste lijst voorkomt - maakt de **hele uitvoer van dat document** "onbruikbaar"
  (`uitvoerBruikbaar: false`), zonder dat het script crasht. Dit is een bewuste keuze: een enkel
  rare sleutel in een regel kan op een heel andere structuur duiden dan verwacht, dus het hele
  document afkeuren is veiliger dan per veld gokken wat er bedoeld is.
- Fase 2b (de echte aanroep) moet de instructie aan het model dus per document toespitsen op het
  sjabloon (factuur/bon versus pakbon) zodat het de juiste regelsubvelden teruggeeft - dat is een
  implementatiedetail van de prompt, niet van dit vergelijkingsbestand.

### Vergelijkingslogica (punt 1), besluiten van Dave letterlijk toegepast

- **Normalisatie:** `normaliseerDatum` naar `JJJJ-MM-DD` (accepteert `JJJJ-MM-DD`, `DD-MM-JJJJ`,
  `DD/MM/JJJJ`, "D maand JJJJ" NL en "Month D, JJJJ" EN, en controleert dat de datum ook echt
  bestaat); `normaliseerBedrag` naar een getal met twee decimalen (valutateken/"EUR"/duizendtaltekens
  genegeerd, haakjes of een voorloop-min geven een negatief bedrag); `normaliseerAantal` naar een
  geheel getal; `normaliseerTekst` trimt en maakt hoofdletterongevoelig, verder exact (geen vage
  overeenkomst).
- **De vier statussen**, in volgorde van voorrang: `ONLEESBAAR` → **onzeker** (ongeacht de
  grondwaarheid); anders, als de grondwaarheid "niet aanwezig" is → **goed** als de uitvoer ook
  afwezig is, anders **fout** (het model verzint een waarde - letterlijk Dave's instructie); anders,
  als de uitvoer afwezig is → **gemist**; anders vergelijken na normalisatie → **goed** of **fout**.
  Een modeltekst die niet als datum/bedrag te lezen is, telt als **fout**, nooit als **onzeker** -
  dat was al zo vastgelegd in Fase 1 en is nu in code getest.
- **Regels in volgorde vergeleken:** een regel die in de uitvoer geheel ontbreekt (de modeluitvoer
  heeft minder regels dan de grondwaarheid) geeft elk subveld van die regel de status "gemist". Een
  regel die de modeluitvoer extra teruggeeft (meer regels dan de grondwaarheid) wordt genegeerd - niet
  gevraagd door de briefing en geen voor de hand liggende manier om hem aan een grondwaarheidsregel te
  koppelen zonder zelf te gaan matchen op omschrijving. Opgemerkt voor Dave, niet geïmplementeerd.

### Rekencontrole (punt 2)

`berekenRekencontrole({ regelBedragen, bedragExclBtw, btwBedrag, totaal })` is bewust **los van de
grondwaarheid**: hij werkt op elke set getallen (null toegestaan voor ontbrekend/onleesbaar), zodat
dezelfde functie later (Fase 3) op de AI-uitvoer zelf kan draaien, onafhankelijk van wat er in de
grondwaarheid staat. Twee checks (subtotaal = som van de regels; subtotaal + btw = totaal), elk
`true`/`false`/`null` (onbekend als een van de benodigde waarden ontbreekt). Status: `klopt` als beide
bekende checks slagen, `fout` als er minstens één bekende check faalt, `niet_van_toepassing` als er
helemaal geen bedrag is om te controleren (bijv. de pakbon) of als geen van beide checks met de
beschikbare waarden kon worden uitgevoerd. Een test bevestigt dat deze generieke functie, gevoed met
de grondwaarheidscijfers van alle vijf documenten, exact dezelfde status geeft als het
`rekencontrole`-veld dat de Fase 1-generator al had vastgelegd - een onafhankelijke kruiscontrole
tussen Fase 1 en Fase 2a.

### Telling (punt 5)

`telStatussen(vergelijkResultaat)` telt, uit het resultaat van `vergelijkDocument`, hoeveel velden
(top-niveau + alle regelsubvelden samen) `goed`/`fout`/`onzeker`/`gemist` zijn. Een document waarvan
de uitvoer onbruikbaar is, telt nergens in mee (alle tellingen 0) - de demo moet dat geval apart tonen
("uitvoer onbruikbaar"), niet als "0 fouten".

### Tests (punt 4)

28 nieuwe tests in `scripts/document-compare.test.mjs`, allemaal met verzonnen uitvoer, geladen tegen
de echte grondwaarheid. Dekking van alle gevraagde scenario's, verdeeld over de vijf documenten (geen
document kreeg twee keer exact hetzelfde scenario, op documentniveau):

| Document | Scenario |
| --- | --- |
| 1. Digitale factuur | Alles goed (ook met een andere datumnotatie dan de grondwaarheid, om te bevestigen dat normalisatie echt werkt, niet toevallig gelijke tekst) |
| 2. Gescande factuur | Eén veld fout (het totaal) |
| 3. Kassabon | Eén veld onzeker (datum = ONLEESBAAR) én een verzonnen waarde bij een afwezig veld (bonnummer - de bon heeft er geen) |
| 4. Pakbon | Eén regel volledig gemist (de derde regel ontbreekt in de uitvoer) |
| 5. Factuur met fout | Uitvoer die niet aan de structuur voldoet (een losse string in plaats van JSON) → "uitvoer onbruikbaar", geen crash |

Daarnaast losse unit-tests voor elke normalisatiefunctie (geldige en ongeldige notaties),
`vergelijkVeld` met handmatige minimale invoer voor elke status, en `valideerStructuur` met een reeks
geldige en ongeldige structuren (inclusief een onbekend regelsubveld en een getal op een
tekst-/datum-/bedragveld).

```
$ node --test scripts/document-compare.test.mjs
ℹ tests 28
ℹ pass 28
ℹ fail 0
```

```
$ npm test
ℹ tests 351
ℹ pass 351
ℹ fail 0
```

`npm run build` en `npm run check` zijn volledig groen gedraaid (182 pagina's x 3 breedtes, 0
overflow; 134 RAG-blokken, 0 fouten; contentscan: geen verboden patronen). Geen nieuwe dependency,
geen wijziging aan `package.json` (geen van deze bestanden hoeft in `prebuild`/`build`/`postbuild`/
`check`/`test` opgenomen te worden - `document-compare.js` wordt pas vanuit de toolcomponent
geïmporteerd in Fase 3, en de test zelf wordt al automatisch opgepakt door `node --test
scripts/*.test.mjs`).

### Wat ik zelf heb getest en wat niet

- **Zelf getest:** alle 351 tests (inclusief de 28 nieuwe), `npm run build`, `npm run check`, en
  handmatig nagerekend dat elke testfixture hierboven overeenkomt met de echte grondwaarheid in
  `documentherkenning-demo-data.json` (geen van de "alles goed"/"fout"-waarden is verzonnen zonder
  tegen het echte bestand te controleren).
- **Niet getest, want nog geen onderwerp van deze fase:** de echte modelaanroep en of een echt model
  zich ook daadwerkelijk aan deze vaste structuur houdt (Fase 2b) - dat is nu alleen een afspraak op
  papier, nog niet tegen een echte API geverifieerd.

### Git

```
$ git status
On branch tool-ai-documentherkenning-demo
Untracked files:
	scripts/document-compare.test.mjs
	src/lib/document-compare.js
```
(vóór de commit van deze fase; nieuwe bestanden, geen bestaand bestand gewijzigd)

### Open punten voor Fase 2b (niet blokkerend voor deze fase)

1. Definitieve keuze document 2 en 3 - nog steeds aan Dave, niets verwijderd.
2. Modelkeuze (provider, model, env-variabelenaam) - nog steeds aan Dave.
3. De prompt/instructietekst voor het model moet per document het juiste sjabloon (factuur/bon vs.
   pakbon) aanspreken zodat de teruggegeven regelsubvelden kloppen - zie "De vaste structuur" hierboven.
4. Extra regels in de modeluitvoer (meer dan de grondwaarheid) worden genegeerd, niet vergeleken -
   besproken hierboven, niet geïmplementeerd. Melden als dit in de praktijk voorkomt.

## Fase 2b - De echte modelrun (voorbereiding afgerond, wacht op de sleutel van Dave)

Dave's keuzes: document 2 = variant "matig" (ongewijzigd, was al de voorlopige bronafbeelding),
document 3 = variant "sterk" (er waren maar twee kandidaten - "licht" en "sterk" - dus de zwaarste van
de twee, zoals gevraagd). Model: Anthropic, de actuele algemene middenklasse-vision-model.

### Document 2 en 3: definitief gemaakt

- **Document 2 (`factuur-02-gescand.jpg`)**: geen wijziging nodig. De bronafbeelding was al exact de
  "matig"-variant (bytes 36.336, sha256 `6533223191...87d5e` - zelfde als de kandidaat in de
  inmiddels verwijderde `planning/documentherkenning-kandidaten.json`). Alleen `afbeelding.voorlopig`
  in de dataset gezet van `true` naar `false`.
- **Document 3 (`bon-03-kassabon.jpg`)**: opnieuw gerenderd met de "sterk"-instellingen (rotatie
  -3,2°, ruis 0,16, JPEG-kwaliteit 58), **niet** gekopieerd van het oude kandidaatbestand: elke
  variant heeft zijn eigen gemeten veldposities (een andere rotatie geeft andere
  `getBoundingClientRect()`-waarden), dus een kopie zou de rechthoeken in de dataset fout hebben
  laten staan. Een eenmalig, niet-gecommit hulpscript (buiten de repo uitgevoerd en na afloop
  verwijderd) heeft alleen dit ene document opnieuw gerenderd en gemeten - documenten 1, 2, 4 en 5
  zijn niet aangeraakt, dus hun bestaande controlegetal blijft ongewijzigd. Nieuw controlegetal:
  sha256 `1003cc72d5...80a7bd` (21.160 bytes) - dit is bevestigd gelijk aan de "sterk"-kandidaat die
  Fase 1 al had gemeten, dus geen verrassing in de uitkomst. De rechthoeken-controleafbeelding
  (`planning/screenshots/documentherkenning/bon-03-kassabon-rechthoeken.png`) is opnieuw getekend en
  zelf bekeken: elke rechthoek valt op de juiste tekst, ook met de sterkere scheefstand.
- **Opgeruimd**: `planning/documentherkenning-kandidaten.json` en alle bestanden in
  `public/images/documentherkenning/varianten/` verwijderd. Er is nu precies één bronafbeelding per
  document, zoals gevraagd.
- **Totale afbeeldingengrootte**: ongeveer 162 KB voor alle vijf samen (was ~177 KB - de "sterk"-
  variant van de kassabon is kleiner dan de eerdere "licht"-variant).

### Modelkeuze: Claude Sonnet 5.5

Gelezen (officiële documentatie, Anthropic): [Models overview](https://platform.claude.com/docs/en/models/overview),
[Claude Sonnet 5.5 overview](https://platform.claude.com/docs/en/models/sonnet-5-5/overview),
[Vision](https://platform.claude.com/docs/en/build-with-claude/vision),
[Structured outputs](https://platform.claude.com/docs/en/build-with-claude/structured-outputs),
[Effort](https://platform.claude.com/docs/en/build-with-claude/effort).

De huidige lijn (peildatum van dit onderzoek) is Fable 5.2 ($8/$40 per MTok, zwaarste
redeneermodel), Opus 5.5 ($4/$20), **Sonnet 5.5 ($2/$10, "de beste combinatie van snelheid en
intelligentie")** en Haiku 5.5 (vanaf $0,10/$0,50, voor classificatie/extractie/routing - het
goedkoopste en kleinste model). Met Dave's criterium "algemeen, middenklasse, niet het kleinste en
niet het duurste" was er maar één kandidaat die daarbij past: **Sonnet 5.5**, model-ID
`claude-sonnet-5-5`. Geen andere kandidaten om voor te leggen - Opus 5.5 is duurder/zwaarder, Haiku
5.5 is uitdrukkelijk het kleinste/goedkoopste model, en Fable 5.2 ("Mythos" is sowieso beperkt
beschikbaar, alleen voor geverifieerde organisaties) is het zwaarste redeneermodel, niet "algemeen".

Alle huidige modellen ondersteunen beeldherkenning (vision) native, inclusief Sonnet 5.5.

### API-ontwerp, gebaseerd op de gelezen documentatie

- **Aanroep**: gewone HTTPS POST naar `https://api.anthropic.com/v1/messages` met Node's ingebouwde
  `fetch` (Node 24, geen SDK, geen nieuwe dependency). Headers: `x-api-key` (de sleutel),
  `anthropic-version: 2026-10-21` (exact de headerwaarde uit de officiële voorbeelden),
  `content-type: application/json`.
- **Afbeelding**: als `image`-contentblok met `source.type: "base64"`, de juiste `media_type`
  (`image/jpeg` of `image/png`) en de base64-data van het bestand op schijf. Geen Files API nodig
  (één losse aanroep per document, geen hergebruik over meerdere beurten).
- **Vaste uitvoerstructuur afgedwongen met "structured outputs"** (`output_config.format`,
  `type: "json_schema"`): een JSON Schema dat letterlijk de structuur uit Fase 2a weerspiegelt - elk
  veld (`leverancier`/`nummer`/`datum`/`vervaldatum`/`bedragExclBtw`/`btwBedrag`/`totaal`) is een
  losse, optionele string; `regels` is verplicht en is een array van objecten met de optionele
  subvelden `omschrijving`/`aantal`/`bedrag`/`besteldAantal`/`geleverdAantal`, `additionalProperties:
  false` overal. Geen enkel veld is verplicht behalve `regels` zelf: "niet aanwezig" wordt dus
  uitgedrukt door de sleutel gewoon weg te laten (precies zoals Fase 2a `document-compare.js` al
  verwacht), niet door een expliciete `null`. Dit is letterlijk dezelfde JSON Schema voor alle vijf
  documenten - geen per-sjabloon-variant, dus geen risico dat het schema zelf per ongeluk iets
  documentspecifieks verraadt.
- **De "ONLEESBAAR"-marker** is gewoon een losse, vrije stringwaarde binnen het schema (geen `enum`):
  de documentatie waarschuwt dat `enum`-waarden soms met een afwijkende hoofdletter terugkomen, dus
  een vrij tekstveld met een expliciete instructie in de prompt ("geef dan precies de tekst
  "ONLEESBAAR" terug") is betrouwbaarder.
- **De instructietekst is letterlijk gelijk voor alle vijf aanroepen** (briefing-eis), vastgelegd in
  `INSTRUCTIE` in het script. Beschrijft alleen de structuur en de betekenis van een weggelaten
  sleutel en van "ONLEESBAAR" - geen documentspecifieke aanwijzing, geen juiste waarde, geen
  voorbeeld uit deze documenten.

### Afwijking van de briefing-instructie "temperatuur nul", met reden

Dave's opdracht vroeg om "zo deterministisch als de aanbieder toelaat (bijvoorbeeld temperatuur
nul)". Uit de officiële Sonnet 5.5-pagina ("Good to know"): **"Setting `temperature`, `top_p`, or
`top_k` returns a 400 error"** - dit model (een "adaptive thinking"-model) staat deze parameters
helemaal niet toe, ook niet op 0. Er is geen `seed`-achtige parameter gedocumenteerd voor dit model.
Het meest deterministische wat wel kan: geen van de drie parameters meesturen (verplicht, anders een
directe 400-fout) en één vast, expliciet `effort`-niveau gebruiken in elke aanroep in plaats van de
instelling impliciet aan een default over te laten. Gekozen: **`effort: "high"`** (de documentatie
noemt dit zelf de standaard op de Claude API voor dit model, en raadt het aan tenzij de taak
agentisch of latency-gevoelig is - geen van beide hier). Bewust niet `"low"` gekozen: dat zou de
nauwkeurigheid op de doelbewust lastige documenten (2 t/m 5) kunnen drukken op een manier die niets
zegt over het model zelf, maar wel over een krappe instelling - dat zou de eerlijkheid van de demo
("dit is echte modeluitvoer") ondermijnen. `thinking` wordt niet expliciet ingesteld (adaptief, zoals
standaard) - hetzelfde argument: een instelling als `between_tools` (vooraf nadenken uitschakelen)
is bedoeld voor agentische tool-loops, niet voor een eenmalige beeld-naar-JSON-extractie, en zou het
model kunnen laten gokken op precies de documenten die expres lastig te lezen zijn.

### Overige instellingen

- `max_tokens: 8192` - ruim boven wat de JSON-uitvoer zelf nodig heeft, zodat eventueel nadenken
  (dat ook meetelt voor `max_tokens`) het antwoord niet kan laten afkappen (`stop_reason:
  "max_tokens"` zou de JSON onvolledig maken - dat is geen "uitvoer onbruikbaar" door het model, maar
  een configuratiefout van het script, en dat moet voorkomen worden).
- Omgevingsvariabele: **`ANTHROPIC_API_KEY`** (dezelfde naam als in alle officiële voorbeelden).
  Dave zet deze zelf in zijn eigen terminal; het script leest hem alleen op het moment van de echte
  aanroep (niet in `--dry-run`), drukt hem nooit af (ook niet deels) en neemt hem nooit op in een
  foutmelding of in het uitvoerbestand.
- `.gitignore` gecontroleerd: dekt al generiek `.env`/`.env.*`. Er is geen aparte cache- of logmap
  gecontroleerd nodig, omdat het script geen SDK/CLI van Anthropic installeert (alleen `fetch`) - die
  zou zoiets kunnen aanmaken, een losse HTTP-aanroep niet.

### Het script: `scripts/run-documentherkenning-model.mjs`

Geen npm-script, nooit in `prebuild`/`build`/`postbuild`/`check`/`test` - alleen handmatig:
`node scripts/run-documentherkenning-model.mjs` (echte run) of `node
scripts/run-documentherkenning-model.mjs --dry-run` (proefstand).

- **Harde weigeringen, voor beide modi**: een vuile werkmap (`git status --porcelain`) of een
  controlegetal in de dataset dat niet meer overeenkomt met de afbeelding op schijf laat het script
  direct stoppen met een foutmelding, vóór er ook maar iets met het model te maken heeft.
- **Proefstand (`--dry-run`)**: bouwt exact hetzelfde verzoeklichaam als de echte aanroep (model,
  instructie, schema, instellingen) voor alle vijf documenten, met de afbeeldingdata vervangen door
  een korte placeholder (bestandsnaam, bytes, media-type) zodat de uitvoer leesbaar blijft. Leest
  `ANTHROPIC_API_KEY` niet en doet geen netwerkverzoek.
- **Opnieuw proberen (max. 3 pogingen)**: uitsluitend bij een netwerkfout/time-out (60 s) of een
  herhaalbare HTTP-statuscode (408, 429, 500, 502, 503, 504). Een inhoudelijke tegenvaller (een
  antwoord dat ontvangen is maar niet aan de structuur voldoet) wordt **niet** opnieuw geprobeerd:
  dat wordt letterlijk vastgelegd, zodat `vergelijkDocument` (Fase 2a) het bij de vergelijking zelf
  als "uitvoerBruikbaar: false" herkent.
- **Wat wordt vastgelegd per document** (in `src/data/tools/documentherkenning-model-output.json`,
  samen met de instructie/het schema/de instellingen eenmalig op het hoogste niveau, omdat die voor
  alle vijf identiek zijn): de letterlijke, onbewerkte tekst die het model teruggaf
  (`ruweUitvoerTekst`), een poging tot JSON-parse daarvan (`ruweUitvoerJson`, puur een parse, geen
  inhoudelijke wijziging), het HTTP-statuscode, `usage` (token-aantallen), `stop_reason`, het aantal
  pogingen, het controlegetal van de verstuurde afbeelding, en een tijdstempel. Een technische fout
  na alle pogingen wordt vastgelegd in `technischeFout`, zonder `ruweUitvoerTekst`.
- **Kosten**: na de run telt het script `usage.input_tokens`/`usage.output_tokens` van alle vijf
  aanroepen op en rekent dat om tegen de gepubliceerde Sonnet 5.5-prijs ($2 / $10 per MTok) - dit
  komt in het terminaloutput en wordt hieronder in dit logboek overgenomen zodra de echte run heeft
  gedraaid.

### De proefstand

Gedraaid met `node scripts/run-documentherkenning-model.mjs --dry-run`: geen netwerkverzoek, geen
sleutel gelezen. Toonde voor alle vijf documenten exact dezelfde instructie en hetzelfde JSON Schema,
met alleen de afbeelding (als placeholder, geen echte data) verschillend. Aan Dave getoond vóór de
echte run.

### De echte run

Dave heeft de run zelf in een apart PowerShell-venster gedraaid (`ANTHROPIC_API_KEY` alleen in zijn
eigen terminal, nooit in deze sessie): `node scripts/run-documentherkenning-model.mjs`. Alle vijf
aanroepen slaagden in één poging, `stop_reason: "end_turn"`, `httpStatus: 200`. Vastgelegd,
ongewijzigd, in `src/data/tools/documentherkenning-model-output.json` (commit `c12fb1d`): per
document de ruwe modeltekst (`ruweUitvoerTekst`), een JSON-parse daarvan (`ruweUitvoerJson`),
`usage`, `stopReason`, `pogingen: 1`, het controlegetal van de verstuurde afbeelding en een
tijdstempel.

**Tokens en kosten**: 14.495 input-tokens + 1.554 output-tokens in totaal over de vijf aanroepen
(2.899 input per aanroep - de instructie plus afbeelding - en respectievelijk 297/263/258/435/301
output; `pakbon-04-handschrift` gebruikte daarvan 242 denk-tokens, de enige van de vijf met
`thinking_tokens > 0`). Tegen de gepubliceerde Sonnet 5.5-prijs ($2 / $10 per MTok): (14.495 / 1.000.000
x $2) + (1.554 / 1.000.000 x $10) = $0,029 + $0,016 = **ongeveer $0,045 voor de hele run**.

### De vergelijking

Gedraaid met het nieuwe, eenmalige rapportagescript `scripts/toon-documentherkenning-vergelijking.mjs`
(geen npm-script, leest alleen, doet geen aanroep): per document elk veld met de juiste waarde, de
gelezen waarde en de status (via `vergelijkDocument`/`document-compare.js` uit Fase 2a), de
rekencontrole op de AI-uitvoer zelf, en de telling.

**Uitkomst: alle 89 velden over alle vijf documenten kregen de status "goed". Nul fout, nul onzeker,
nul gemist, geen enkel document "uitvoer onbruikbaar".** Inclusief de bewust lastige gevallen: het
model liet `nummer` en `vervaldatum` terecht weg bij de kassabon (niet aanwezig op het document, geen
verzonnen waarde), las de gecorrigeerde handgeschreven pakbonaantallen (6/3, 4/4, 7/7) correct in
plaats van de doorgestreepte gedrukte waarden, en nam bij `factuur-05-fout` de onjuiste, gedrukte
`totaal` (€ 206,62) letterlijk over - precies de "juiste waarde" volgens de grondwaarheid, want die
beschrijft wat er staat, niet wat correct zou moeten zijn. De eigen rekencontrole op die AI-uitvoer
(los van de veldvergelijking) herkende dat document wel degelijk als rekenkundig inconsistent
(`status: "fout"`, `eindtotaalKlopt: false`) - dat mechanisme werkt dus zoals bedoeld, onafhankelijk
van of het model de tekst goed heeft gelezen.

### Stop - geen enkele fout gevonden

Harde regel uit de briefing en uit Dave's instructie: wordt alles "goed" gelezen, dan wordt de
uitvoer niet aangepast en niet opnieuw gedraaid. Dat is hier het geval. Gemeld aan Dave voor overleg
of de documenten (beeldkwaliteit, handschrift, scheefstand, onleesbare velden) zwaarder moeten om de
demo iets te laten tonen. Fase 3 is niet gestart.

## Vervolg op Fase 2b - document 6, een echt onleesbaar veld

### Besluit van Dave: geen van de vijf documenten wordt verzwaard

Alle vijf documenten en hun modeluitvoer blijven ongewijzigd (geen enkel document wordt zwaarder
gemaakt, geen bestaande uitvoer wordt opnieuw gedraaid). Open beslissing 5 uit de briefing (overleg
bij nul fouten) vervalt daarmee: niet verzwaren tot er fouten ontstaan. In plaats daarvan komt er een
zesde document met een vooraf, voor de aanroep al vastgelegd juist antwoord: "onleesbaar". Dat toont
een derde manier waarop de demo iets kan laten zien (naast "fout gelezen" en "gemist"), zonder de
eerlijkheid van de eerste vijf documenten aan te tasten.

### Document 6: `factuur-06-onleesbaar`

Een verder heldere, digitale factuur (zelfde opmaak als document 1, geen scan-ruis of scheefstand) van
een nieuwe fictieve leverancier, **Beukendaal IT-Diensten B.V.** (`src/lib/document-herkenning-config.js`,
volgnummer 6, eigen IBAN/btw-/KvK-nummer via `nummersVoorLeverancier(6)`, eigen productpool: laptops,
dockingstations, muizen, monitorarmen). Drie regels, rekenkundig kloppend (`genereerFactuur06` in
`scripts/generate-documentherkenning-data.mjs`, aangeroepen na de bestaande vijf generatorfuncties in
dezelfde rng-stroom, zodat die vijf letterlijk ongewijzigd blijven).

Een vlek bedekt op de afbeelding het factuurnummer en het subtotaal (`bedragExclBtw`) zo dat ook een
mens ze niet kan lezen (`planning/screenshots/documentherkenning/factuur-06-onleesbaar-rechthoeken.png`
laat zien dat de rechthoeken van beide velden precies onder de vlek vallen). **Eigen beoordeling, met
de afbeelding bekeken**: beide vlekken zijn volledig dekkend (een donkere, onregelmatige radiale
gradient tot 97% dekking in het midden) - op geen van beide plekken is, ook niet ingezoomd, nog een
letter of cijfer te onderscheiden. De rest van het document (leverancier, datum, vervaldatum,
btw-bedrag, totaal, alle drie regels) is scherp en zonder enige vervorming leesbaar, zoals bij
document 1. Beoordeling: de bedekking is geloofwaardig en de rest van het document is goed leesbaar.

De dataset legt de juiste waarde van beide bedekte velden vast als **"onleesbaar"**, niet als de
(bedekte) letterlijke tekst: een nieuwe vlag `onleesbaarOpDocument: true` op het veldobject, apart van
`nietAanwezig` (dat betekent iets anders: het veld komt op dit documenttype niet voor). De werkelijke,
onderliggende tekst/waarde blijft nog wel in de dataset staan (`waarde`/`weergave`) - alleen om de
afbeelding te kunnen renderen en de btw/het totaal intern kloppend te houden - maar telt nergens mee
als "de juiste waarde" voor de vergelijking; die is en blijft "onleesbaar". Dit is vóór enige
modelaanroep vastgelegd (gecommit samen met de rest van dit werk, ruim voor de proefstand).

De rekencontrole van de grondwaarheid zelf is voor dit document **"niet van toepassing"**: het
benodigde bedrag (`bedragExclBtw`) is onleesbaar, dus niet te gebruiken, ook al is de onderliggende
rekenkunde (voor een geloofwaardige afbeelding) intern wel degelijk kloppend.

### Uitbreiding van de vergelijking (`src/lib/document-compare.js`)

`vergelijkVeld` controleert eerst of het grondwaarheidsveld `onleesbaarOpDocument` is, vóór de
bestaande regels. Drie statussen, met een `toelichting` (besluit van Dave):

| Model geeft | Status | Toelichting |
|---|---|---|
| ONLEESBAAR | goed | "terecht als onleesbaar gemeld" |
| een gegiste waarde | fout | "gegokt: dit is niet te lezen" |
| afwezig (null) | fout | "als afwezig gemeld terwijl het er wel staat" |

Dit is volledig generiek (werkt voor elk top- of regelveld, niet alleen voor document 6's twee
velden) en breekt niets aan de bestaande logica: een normaal veld zonder deze vlag gedraagt zich
precies als in Fase 2a. Getest met verzonnen uitvoer voor alle drie de gevallen
(`scripts/document-compare.test.mjs`), plus een documentniveau-test per geval (alles goed/gegokt/als
afwezig gemeld) en de drie bestaande unit-tests voor `vergelijkVeld` zelf.

`berekenRekencontrole` zelf hoefde niet te veranderen: `null` betekende al "ontbrekend/onleesbaar" in
zijn eigen contract. De kruiscontroletest die de grondwaarheid door `berekenRekencontrole` haalt en
vergelijkt met het gecommitte `rekencontrole`-veld, geeft voor een `onleesbaarOpDocument`-bedrag nu
bewust `null` mee (niet de intern bewaarde echte waarde) - zo zou ook een mens die zelf de
rekencontrole op dit document uitvoert, het doen.

### Het script: `--document <id>`

`scripts/run-documentherkenning-model.mjs` ondersteunt nu `--document <id>` (of `--document=<id>`),
in zowel de proefstand als de echte run, zodat een latere, losse aanroep alleen voor document 6 kan
(zonder de documenten 1 t/m 5 opnieuw aan te roepen). De instructie, het model en de instellingen
blijven letterlijk gelijk aan de eerste run (`INSTRUCTIE`, `MODEL`, `EFFORT`, `MAX_TOKENS` zijn niet
gewijzigd) - een nieuwe harde controle (`controleerGelijkeInstellingen`) weigert het samenvoegen als
een bestaand uitvoerbestand toch andere instellingen blijkt te gebruiken.

Een echte run voegt het resultaat nu samen met een al bestaand uitvoerbestand (`samenvoegUitvoer`,
een zuivere functie): elk document dat niet opnieuw is aangeroepen blijft letterlijk (zelfde object)
ongewijzigd staan, alleen het opgegeven document wordt vervangen of toegevoegd. De controlegetallen
van alle documenten in de dataset worden nog steeds gecontroleerd vóór elke run (ook bij
`--document`), zodat een per ongeluk gewijzigde afbeelding van een van de andere vijf het script ook
dan laat weigeren.

**Getest** (`scripts/run-documentherkenning-model.test.mjs`, geen netwerk, geen sleutel): een losse
`--document`-run tegen de echte, gecommitte `documentherkenning-model-output.json` (de vijf
documenten uit de eerste run) bevestigt dat alle vijf bestaande entries - inclusief hun
`afbeeldingControlegetal` - na het samenvoegen exact (zelfde object, `deepEqual`) ongewijzigd zijn, en
dat document 6 correct wordt toegevoegd. Plus losse tests voor `parseDocumentArg` en
`controleerGelijkeInstellingen`.

Was nodig: het script riep `main()` voorheen onvoorwaardelijk aan onderaan het bestand (geen
`import.meta.url`-wachter zoals de datagenerator al had) - daardoor voerde het importeren van de
zuivere functies voor de nieuwe test het hele script ook meteen uit. Gecorrigeerd met dezelfde
wachter die `generate-documentherkenning-data.mjs` al gebruikte.

### Tests, build, checks

`npm test`: 367/367 (was 351; +9 nieuwe document-compare-tests voor onleesbaarOpDocument/document 6,
+2 generator-tests voor document 6, +7 nieuwe tests voor het samenvoegen in
run-documentherkenning-model.mjs). `npm run build`: 182 pagina's, 0 fouten, 134 RAG-blokken, 0
concepten. `npm run check`: alle onderdelen groen, inclusief 182 pagina's x 3 breedtes (0 overflow) en
de content-scan (0 verboden patronen).

### De proefstand en de echte run voor document 6

De proefstand (`node scripts/run-documentherkenning-model.mjs --dry-run --document factuur-06-onleesbaar`)
toonde terecht alleen de aanroep voor dit ene document, met dezelfde instructie en hetzelfde schema
als de eerste run - geen netwerkverzoek, geen sleutel gelezen. Aan Dave getoond, samen met de
rechthoeken-overlay-afbeelding en de eigen beoordeling hierboven (beide vlekken volledig dekkend,
rest scherp leesbaar).

Dave heeft de echte run zelf gedraaid (`node scripts/run-documentherkenning-model.mjs --document
factuur-06-onleesbaar`, sleutel alleen in zijn eigen terminal). Gecontroleerd vóór het committen: het
diff van `src/data/tools/documentherkenning-model-output.json` toont uitsluitend de gewijzigde
top-level `runDatum` en de nieuwe `factuur-06-onleesbaar`-entry (model, tijdstempel, controlegetal
`0a3b6f3637...6efde` - identiek aan het eerder vastgelegde controlegetal van de afbeelding);
documenten 1 t/m 5 staan letterlijk (byte voor byte) ongewijzigd in het bestand. Gecommit (`80c765d`),
ongewijzigd.

### De vergelijking, alle zes documenten

Resultaat van `node scripts/toon-documentherkenning-vergelijking.mjs` (letterlijke uitvoer, niet
aangepast):

**Document 6 (factuur-06-onleesbaar)** - het model meldde voor beide bedekte velden exact de
letterlijke tekst "ONLEESBAAR":

| Veld | Juiste waarde | Gelezen | Status |
|---|---|---|---|
| Leverancier | Beukendaal IT-Diensten B.V. | Beukendaal IT-Diensten B.V. | goed |
| Nummer | (onleesbaar) | ONLEESBAAR | goed (terecht als onleesbaar gemeld) |
| Datum | 15-11-2026 | 15-11-2026 | goed |
| Vervaldatum | 15-12-2026 | 15-12-2026 | goed |
| Bedrag excl. btw | (onleesbaar) | ONLEESBAAR | goed (terecht als onleesbaar gemeld) |
| Btw-bedrag | € 83,62 | € 83,62 | goed |
| Totaal | € 481,82 | € 481,82 | goed |
| regel 0-2 (omschrijving/aantal/bedrag), alle negen | - | - | goed |

Rekencontrole (op de AI-uitvoer zelf): `niet_van_toepassing` (het model gaf zelf ook "ONLEESBAAR"
voor het subtotaal, dus geen bedrag om te controleren - consistent met de grondwaarheid). Telling
document 6: goed=16, fout=0, onzeker=0, gemist=0.

**Documenten 1 t/m 5**: ongewijzigd ten opzichte van de eerste Fase 2b-vergelijking (alle velden
"goed", rekencontrole van document 5 nog steeds `fout` op de AI-uitvoer, van document 4
`niet_van_toepassing`).

**Totaal over alle zes documenten: goed=105, fout=0, onzeker=0, gemist=0.** Net als bij de eerste
vijf documenten is geen enkel veld fout, onzeker of gemist gelezen - ook de twee bewust onleesbare
velden zijn correct als zodanig herkend. Deze uitkomst blijft ongewijzigd staan (geen aanpassing,
geen nieuwe run), zoals afgesproken.

Kleine opruiming: de waarschuwingstekst in `scripts/toon-documentherkenning-vergelijking.mjs` die
verwees naar open beslissing 5 ("documenten zijn kennelijk te makkelijk, overleg met Dave") is
aangepast naar een neutrale constatering - die beslissing is vervallen (zie hierboven), dus het is
geen stopmoment meer.

### Tests, build, checks (na de echte run)

`npm test`: 368/368 (twee van de nieuwe run-documentherkenning-model-tests waren geschreven tegen een
toen nog 5-documenten-uitvoerbestand en gingen uit van "document 6 bestaat nog niet"; na de echte run
bevat het gecommitte uitvoerbestand zelf al zes documenten, dus bijgewerkt naar twee scenario's die
onafhankelijk van de huidige inhoud werken: een nieuw, fictief document-id toevoegen, en een bestaand
document-id (factuur-06-onleesbaar) vervangen - in beide gevallen blijven alle overige documenten en
hun controlegetallen aantoonbaar ongewijzigd). `npm run build`: 182 pagina's, 0 fouten. `npm run
check`: alle onderdelen groen.

### Status

Afgerond. Geen push. Fase 3 is niet gestart.

## Fase 3 - Demo en pagina's (afgerond)

Akkoord van Dave op Fase 2b en document 6, met de volgende beslissingen vooraf: aantal documenten
nergens hardcoded (uittellen uit de data), model en rundatum zichtbaar op de pagina (expliciete
uitzondering op de softwaremerken-regel, uit het uitvoerbestand), URL en H1 zoals in de briefing
(NL `/nl/tools/factuurherkenning-met-ai`, EN `/tools/ai-invoice-data-extraction`, voorlopige teksten),
afbeeldingen blijven in `public/images/documentherkenning/`.

### Opbouw van het werkscherm

Eén nieuw component, `src/components/DocumentHerkenning.astro`, en een nieuwe pure view-laag
`src/lib/documentherkenning-view.js` (bouwt rijen/HTML-fragmenten/samenvattingen uit
`document-compare.js` plus de dataset en het model-uitvoerbestand; 18 eigen tests in
`scripts/documentherkenning-view.test.mjs`). Zelfde architectuurpatroon als `FinanceDashboard.astro`:
`data-payload`-JSON voor client-side her-renderen bij documentwissel, HTML-string-bouwers die zowel
server-side (`set:html`) als client-side (`.innerHTML`) werken, event-delegatie op de root-sectie,
eigen lokale `escapeHtml` (geen hergebruik van `svg-chart.js`, zelfde bewuste scheiding tussen tools
als bij het finance dashboard).

Keuzes die niet letterlijk in de briefing stonden maar nodig waren om de eisen te halen:
- **`onleesbaarGemeld` als eigen, zichtbaar andere status.** Een terecht als onleesbaar gemeld veld
  blijft in `document-compare.js` gewoon `status: 'goed'` (geen wijziging aan de bestaande
  vergelijkingslogica nodig), maar krijgt een nieuwe `toelichtingSleutel` (`'onleesbaarGemeld'` /
  `'alsAfwezigGemeld'` / `'gegokt'`) naast de bestaande Nederlandse `toelichting`-tekst. De
  weergavelaag (`weergaveStatus()` in `documentherkenning-view.js`) leidt daaruit een apart
  weergavestatus `onleesbaarGemeld` af, met eigen label/pictogram - zo is "terecht als onleesbaar
  gemeld" zichtbaar anders dan een gewoon goed veld, zonder de Nederlandse tekst te hoeven vertalen
  op de Engelse pagina (die vertaalt op de stabiele sleutel).
- **Rekencontrole op de AI-uitvoer, niet op de grondwaarheid.** Herhaalt exact de berekening die
  `scripts/toon-documentherkenning-vergelijking.mjs` al deed (zelfde `heeftBedragRegels`-detectie),
  zodat de pagina laat zien wat de controle zonder AI *op wat het model teruggaf* oplevert - dat is
  wat de briefing bedoelt met "een vaste set controles zonder AI op de uitvoer", niet de
  grondwaarheid-rekencontrole uit Fase 1.
- **Geen-JS-garantie beperkt tot document 1 met tabel en melding.** De documentkeuze en de
  inzoom-dialoog zijn JS-afhankelijk (zelfde als de maand/scenario-knoppen van het finance
  dashboard). De ruwe-uitvoer-schakelaar gebruikt bewust een systeemeigen `<details>/<summary>`,
  die zonder JavaScript werkt.
- **Systeemeigen `<dialog>` voor inzoomen.** `showModal()`/`.close()`, toetsenbord- en
  focus-afhandeling gratis mee, geen externe afhankelijkheid. De `<dialog>` staat *binnen* de
  root-sectie (niet ernaast) en alle bijbehorende queries gebruiken `root.querySelector`, zodat het
  component meerdere keren op een pagina zou kunnen voorkomen zonder te botsen (zelfde voorzichtigheid
  als `FinanceDashboard.astro`, al wordt het nu maar één keer per pagina gebruikt).

### Taal

Twee contentbestanden, `documentherkenning-demo.nl.js` en `.en.js`, zelfde sleutels, alle
interface-tekst taalafhankelijk (labels, statussen, sjablonen). De documenten zelf blijven
Nederlands; de Engelse pagina noemt dat expliciet (`taalNotitie`). Getest met een blacklist-scan
van alle NL-interfacewoorden tegen de gebouwde inhoud van `content.en.js` (met twee correcties: `{gemist}`
en soortgelijke sjabloonplaatshouders worden uit de tekst gestript vóór de scan, en het woord
"document" staat *niet* op de blacklist omdat het toevallig in beide talen hetzelfde gespeld wordt).

### Twee problemen gevonden via de schermafbeeldingen, beide opgelost

1. **Horizontale overflow op 360 px (CSS-grid `min-width:auto`-val, twee plekken).** Zowel
   `.dh-beeld-kolom`/`.dh-tabel-kolom` (de twee kolommen van `.dh-werkscherm`) als - onverwacht - het
   **bestaande, gedeelde** `PageHero.astro` (`.copy`, de tekstkolom naast de portretfoto) hadden geen
   `min-width:0`. Bij een grid-kolom is de standaard minimumbreedte "auto" (de breedte van de langste
   niet-afbreekbare inhoud), niet 0 - `overflow-wrap:break-word` op `.h1` voorkomt wél dat de tekst zelf
   buiten haar vak loopt, maar telt niet mee in die minimumbreedte-berekening. Het lange
   Nederlandse samengestelde woord "Factuurherkenning" in de H1 duwde zo de hele hero-grid 11-13 px
   buiten het 360 px-viewport, iets wat bij de twee bestaande tools nooit gebeurde omdat hun H1's geen
   even lang los woord bevatten. Opgelost met `min-width:0` op beide plekken (zie diff
   `PageHero.astro` hieronder) - een zuiver defensieve toevoeging die niets verandert zolang er geen
   overflow dreigt, dus geen ander zichtbaar effect op de 180+ bestaande pagina's die dit component
   delen. Geverifieerd met `node planning/check-overflow.mjs` over de hele site: 184 pagina's x 3
   breedtes, 0 met overflow (was voor de fix: 2 pagina's met overflow, precies de twee nieuwe).
2. **Onleesbare, woord-voor-woord afgebroken status-tekst op 360 px.** De vergelijkingstabel liet
   cel-tekst standaard afbreken, wat op de smalste status-kolom losse woorden als "Terecht" "als"
   "onleesbaar" "gemeld" elk op hun eigen regel zette. Opgelost door (net als bij de bestaande
   finance-dashboard-tabel) alle tabelcellen `white-space:nowrap` te geven - de tabel wordt dan zo
   breed als nodig en scrollt horizontaal (`.dh-tabel-scroll{overflow-x:auto}`, al aanwezig), met een
   nieuwe, korte hint-tekst (`content.tabelScrollHint`, alleen zichtbaar onder 1024 px) die dat
   duidelijk maakt. De langere toelichting-/juiste-waarde-zinnen onder de status blijven wél
   gewoon afbreken (`white-space:normal` expliciet op die twee classes).

### Het werkscherm en "ongeveer één schermhoogte"

Gemeten op 1440 x 900: de melding (102 px) + documentkeuzerij (162 px) + het twee-koloms
beeld/tabel-vak (924 px) samen zijn ongeveer 1189 px, iets meer dan één scherm. Het beeld/tabel-vak
zelf (924 px) komt wel vrijwel exact overeen met 900 px. Dit is bewust niet verder dichtgeknepen:
de documentkeuzerij bevat zes korte kaarten die op 1440 px over twee regels vallen (bij één regel
dwingen zou de "wat maakt dit lastig"-tekst te veel afbreken), en zowel de melding als de
documentkeuze bevatten tekst die niet korter kan zonder inhoud te verliezen. Het is bovendien
consistent met de twee bestaande tools: ook die beginnen pas na de volledige, gedeelde
hero/logo-carousel van de site (niet meegeteld hierboven), dus "ongeveer één scherm" is hier
beoordeeld op het eigen werkscherm van de demo, niet op de hele pagina vanaf de top.

### Schermafbeeldingen

`planning/screenshots/documentherkenning/`, voor documenten 1 (digitale factuur), 4 (pakbon met
correctie), 5 (factuur met fout) en 6 (factuur met vlek), op 360/768/1024/1440 px (16 bestanden).
Bekeken: 360 px (chooser-knoppen stapelen, tabel scrollt opzij met zichtbare hint, rekencontrole- en
samenvattingstabellen compact maar leesbaar), 768 px (één kolom, document boven tabel, pakbon toont
`Besteld aantal`/`Geleverd aantal` in plaats van `Bedrag`), 1024/1440 px (twee kolommen, markering op
het document, "Terecht als onleesbaar gemeld" zichtbaar anders gekleurd/gelabeld dan "Goed", document
5 toont de "mens beslist hier"-zin bij de mislukte rekencontrole). Geen van de vier bekeken
documenten liet iets onverwachts zien na de twee fixes hierboven.

### Tests, build, checks

`npm test`: 386/386 (18 nieuwe tests in `documentherkenning-view.test.mjs`). `npm run build`: 184
pagina's, 0 fouten. `npm run check`: alle onderdelen groen, inclusief `node planning/check-overflow.mjs`
(184 pagina's x 3 breedtes, 0 overflow) en `scripts/check-tool-content.mjs` (0 verboden patronen).

### Status

Afgerond. Geen push. Fase 4 is niet gestart.

## Herstelronde na Fase 3 (drie herstelpunten van Dave, voor Fase 4)

Dave zette zelf twee schermafbeeldingen in `planning/screenshots/documentherkenning/handmatig/`
(`Screenshot desktop.png`, 1682x1166 px, en `Screenshot mobile.png`, 695x1093 px, een uitsnede lager
op de pagina, niet vanaf de top) en vroeg om drie punten: 1) die screenshots beoordelen, 2) de
PageHero-wijziging uit Fase 3 opnieuw tonen en bewijzen dat bestaande pagina's niet zijn veranderd,
3) de documentkeuze compacter maken. Niet gecommit (zie hieronder).

### 1. Beoordeling van Dave's screenshots

Beide screenshots tonen de staat van vóór deze herstelronde (zes documentkaarten met naam + "wat
maakt dit lastig" op twee regels op 1440 px). Geen afgekapte, overlappende of onleesbare tekst en
geen element buiten beeld gevonden - wel precies het probleem dat in Fase 3 al bewust was
geaccepteerd (zie hierboven, "Het werkscherm en 'ongeveer één schermhoogte'"): de documentkeuzerij
plus de melding duwen het document en de tabel zo ver naar beneden dat ze niet zonder scrollen in
beeld staan. Op het mobielscherm staat onder "Line 2 - Qua..." een donkere pil met pictogrammen -
dat is een systeemeigen tekstselectiebalk van het mobiele besturingssysteem (ontstaan doordat er
tekst was geselecteerd toen de screenshot werd gemaakakt), geen onderdeel van de pagina. Geen van
Dave's screenshots toonde een echte fout buiten de compactheid - dat is met punt 3 opgelost, zie
hieronder. Er was geen keuze over indeling of smaak te melden los van punt 3.

### 2. PageHero.astro, nogmaals bekeken

Diff ongewijzigd (zie Fase 3 hierboven: één regel, `min-width:0` toegevoegd aan `.copy` binnen
`.hero-grid`). Geverifieerd met screenshots vóór/na op 360 en 1440 px van de homepage (NL/EN), de
dienstenpagina Fractional AI Lead (NL/EN) en het inzicht "AI-governance zonder bureaucratie"
(NL/EN): alle zes paren pixelgelijk. Dat is het verwachte resultaat: `min-width:0` wijzigt het
gerenderde resultaat alleen wanneer de inhoud van `.copy` anders zou overlopen (zoals het lange
Nederlandse woord "Factuurherkenning" deed, zie Fase 3), en geen van deze zes pagina's heeft zulke
inhoud. Aanvullend opnieuw gedraaid: `node planning/check-overflow.mjs` over de volledige site (184
pagina's x 3 breedtes) geeft 0 overflow, zelfde uitkomst als bij de Fase 3-verificatie. Geen
wijziging nodig; geen nieuwe commit voor dit punt.

### 3. Documentkeuze compacter

`src/components/DocumentHerkenning.astro`: `.dh-keuze` van een grid met zes kaarten (naam + "wat
maakt dit lastig" per kaart, 162-183 px hoog, valt op 1440 px over twee regels) naar één
horizontale rij compacte pil-knoppen (alleen de naam). De "wat maakt dit lastig"-tekst staat nu één
keer, als een enkele regel onder de rij, en toont alleen de tekst van het **gekozen** document (de
tweede optie uit Dave's vraag, niet "eronder bij elke knop" - compacter en geen herhaling). Nieuwe
content-sleutel `keuze.scrollHint` ("Veeg opzij om alle documenten te zien." / "Swipe sideways to
see every document.") hergebruikt de bestaande `.dh-tabel-hint`-stijl (zichtbaar onder 1024 px,
zelfde patroon als de tabel-scrollhint). Op 360-768 px scrollt de rij horizontaal
(`overflow-x:auto`); vanaf 1024 px staat hij altijd op één regel (geen wrap meer nodig, de pillen
zijn smal genoeg). `aria-describedby` op de knoppengroep koppelt de rij aan de "wat maakt dit
lastig"-regel voor schermlezers. Client-script (`render()`) werkt de regel bij zodra een ander
document wordt gekozen.

Om het eigen doel van dit punt te halen ("melding plus documentkeuze samen onder 160 px op 1440
breed") is ook de opmaak van de melding zelf iets verdicht: padding `12px 18px` → `10px 16px`,
margin-bottom `16px` → `8px`, de `max-width:860px` van de melding is losgelaten (hij volgt nu de
volle breedte van de documentkeuzerij eronder, zodat de NL-zin op één regel past in plaats van
twee) - dit is een bewuste extra ingreep, niet alleen "documentkeuze", gedaan omdat het gestelde
doel zonder die ingreep niet haalbaar was. Gemeten op 1440 px (`.dh-melding`-top tot
`.dh-werkscherm`-top, Playwright `boundingBox()`, na een schone rebuild):

| | vóór deze herstelronde | ná |
| --- | --- | --- |
| NL | 298 px | 151 px (onder de 160 px) |
| EN | 349 px | 179 px |

NL haalt de 160 px nu. EN blijft er net boven: de Engelse melding heeft, in tegenstelling tot de
NL-versie, een derde regel (`content.taalNotitie`, "The example documents themselves are in
Dutch...") die niet korter kan zonder informatie te verliezen en die de NL-pagina niet heeft. Verder
inkorten zou de melding of de documentkeuze qua inhoud raken (bijvoorbeeld de taalnotitie ergens
anders plaatsen, of de lettergrootte van het hele blok verkleinen) - dat is een keuze over indeling,
niet uitgevoerd zonder akkoord. Voorstel: de taalnotitie op de EN-pagina op dezelfde regel als de
hoofdzin laten doorlopen (één paragraaf in plaats van twee), of een kleinere lettergrootte voor het
hele meldingsblok. Beide zijn kleine, omkeerbare CSS-wijzigingen als Dave dit verder wil doordrukken.

Nieuw script `scripts/screenshot-documentherkenning-demo.mjs` (zelfde precedent als
`scripts/screenshot-finance-dashboard.mjs`: eigen HTTP-server over `dist/`, Playwright, handmatig
gedraaid, geen npm-script) vervangt de vier bestaande screenshotbestanden per document
(1 digitale factuur, 4 pakbon met correctie, 5 factuur met fout, 6 factuur met vlek) op
360/768/1024/1440 px met de nieuwe, compacte documentkeuze. Bekeken: op alle vier breedtes staat de
rij nu op één regel (ook op 1024 px, waar eerder nog gewrapt werd), het document en de tabel komen
duidelijk hoger op de pagina te staan, geen afgekapte of overlappende tekst.

Tests: `node --test scripts/documentherkenning-view.test.mjs scripts/document-compare.test.mjs
scripts/documentherkenning-rects.test.mjs scripts/check-documentherkenning-names.test.mjs
scripts/generate-documentherkenning-data.test.mjs` - 85/85 groen, inclusief de bestaande test die
`content.en.js` scant op Nederlandse interfacewoorden (dekt ook de nieuwe `scrollHint`-sleutel).
`npm run build`: 184 pagina's, 0 fouten. `node planning/check-overflow.mjs`: 184 pagina's x 3
breedtes, 0 overflow (de nieuwe, bredere melding zonder `max-width` geeft dus geen nieuwe overflow).

### Wat niet is uitgevoerd

- Geen wijziging aan punt 1 (geen echte fout gevonden los van punt 3) en geen wijziging aan
  PageHero.astro voor punt 2 (diff was al correct, alleen opnieuw geverifieerd).
- De twee voorstellen hierboven om EN ook onder de 160 px te krijgen: niet uitgevoerd, wacht op
  akkoord.

### Status

Herstelronde afgerond, geen push. Fase 4 (Content en SEO) volgt hierna in dezelfde sessie.

## Fase 4 - Content en SEO

Zoektermen, URL, H1, meta en de meeste eerlijkheidsregels lagen al vast in de briefing (zie
"Content, SEO en tracking" hierboven) en zijn ongewijzigd overgenomen uit het voorstel van Dave
(16 dec 2026, Ahrefs-peildatum). Deze fase voegt toe: de `Keywords:`-commentaarblokken boven elk
contentbestand, de uitlegsectie, de FAQ, "meer lezen", de CTA, de RAG-blokken, structured data en
de twee linkvoorstel-/review-bestanden. `tools-overview.nl.js`/`.en.js` (de derde kaart) stonden
al op definitieve kwaliteit sinds Fase 3 en zijn ongewijzigd.

### Content (`src/data/tools/documentherkenning-demo.nl.js` / `.en.js`)

Toegevoegd: `uitleg` (drie alinea's: wat je ziet en waarom de uitvoer eerlijk is, wat er in een
echte situatie bij komt kijken - mens-controle, koppeling met de administratie, persoonsgegevens,
andere opmaak/grotere aantallen, geen garantie - en wat een Fractional AI Lead daarin doet),
`faq` (zeven vragen: de vijf verplichte uit de briefing plus "wat blijft mensenwerk" en een
zevende over tracking/opslag, zie hieronder), `meerLezen` (vijf items: de finance dashboard demo,
de AI ROI calculator en drie inzichten) en `cta` (gericht op Fractional AI Lead, niet op de AI
Strategy Sprint die de finance dashboard demo gebruikt - de briefing noemt deze demo zelf al een
opstap naar Fractional AI Lead). Letterlijke tekst: zie
`planning/review-teksten-documentherkenning-demo.md`.

**Privacy/tracking-tekst in de FAQ, niet in de melding.** De briefing-instructie ("de privacytekst
beschrijft wat de tracking uit Fase 5 gaat doen") is bij de finance dashboard demo in de
demo-melding zelf verwerkt. Hier is daarvoor gekozen voor een los FAQ-item ("Wordt er iets van een
document gevolgd of opgeslagen?") in plaats van een vierde regel in de melding: die melding is in
de herstelronde net compact gemaakt (zie hierboven), en een extra regel zou dat deels ongedaan
maken. De tekst zelf volgt hetzelfde voorwaardelijke patroon ("geef je toestemming, dan kan de
site meten...") en belooft dus niets dat Fase 5 nog moet waarmaken.

**Zoektermen in de lopende tekst** (niet geforceerd, verspreid over uitleg/FAQ): NL - hoofdterm
"factuurherkenning" al in H1/meta/intro; "facturen automatisch verwerken" en "AI-documentverwerking"
in de uitleg; "facturen scannen" in de uitleg en FAQ; "tekstherkenning" en "OCR facturen" in de
FAQ-vraag over het verschil met gewone tekstherkenning. EN - "invoice data extraction" al in
H1/meta/intro; "AI invoice processing" en "AI document processing" in de uitleg; "invoice OCR" in
de uitleg en de FAQ; "AI data extraction" in de FAQ-vraag over fouten maken.

### Nieuwe test: geen vast aantal documenten of velden

`scripts/documentherkenning-view.test.mjs`: een regex over alle string-waarden van `content.nl.js`
en `content.en.js` (zelfde `alleStringWaarden`-helper als de bestaande NL-woordenlijst-test) die
faalt op een telwoord of cijfer vlak voor "document(en)"/"veld(en)"/"field(s)". Eerste versie
gebruikte "een" als NL-telwoord en gaf meteen een valse treffer op elke "een document"/"een veld"
(het onbepaalde lidwoord), opgelost door "één" (met trema, de bestaande conventie in dit bestand
voor het telwoord 1, zie "één keer gedraaid" in de melding) te gebruiken en "een" weg te laten.
Ook \b vóór "één" bleek onbetrouwbaar (de é is geen `\w`-teken) - opgelost met een expliciete
grenscontrole op niet-letter/cijfer in plaats van `\b`. 19/19 tests in dit bestand groen,
inclusief deze nieuwe en de bestaande NL-woordenlijst-test (die nu ook de nieuwe content dekt).

### RAG-blokken

`src/data/rag/blokken/tools-documentherkenning-demo.ts` / `-en.ts`, geregistreerd in
`src/data/rag/index.ts` (import + aan de `bronnen`-array toegevoegd, het bestaande,
gedocumenteerde uitbreidingspunt - "Nieuw blok toevoegen = bestand maken in blokken/ en hier
importeren", geen akkoord-vraag nodig voor deze shared-maar-additieve registratie). Type
'kennisbank', zelfde opzet als de finance dashboard demo. Twee schema-regels kostten een
correctie: het antwoord moet 2 tot 3 zinnen zijn (eerste versie had er 4, ingekort) en elke
vervolgvraag-antwoord moet het onderwerp met naam noemen zonder een zin te herhalen die al
letterlijk op de pagina staat (eerste versie herhaalde "Deze site is statisch en roept vanaf de
pagina geen AI-model aan" woordelijk uit de FAQ - herschreven met andere bewoording en de naam
van de demo erin). Letterlijke tekst: zie `planning/review-teksten-documentherkenning-demo.md`.

### Paginabestanden

`src/pages/nl/tools/factuurherkenning-met-ai.astro` en
`src/pages/tools/ai-invoice-data-extraction.astro`: van alleen Hero + DocumentHerkenning naar
hetzelfde volledige patroon als de finance dashboard demo (CTA, contact-regel, uitlegsectie,
Accordion-FAQ, meerLezen met `routeById`-links, RagBlok, print-stijl). Twee verschillen met dat
precedent, bewust:
- **Geen dataLayer-tracking-script.** De finance dashboard demo-pagina bevat al een
  `<script>` dat een dataLayer-event pusht bij een klik op de ROI-calculator-link (die demo heeft
  Fase 5 al doorlopen). Deze pagina's hebben dat script niet: tracking is hier nog Fase 5.
- **CTA-doel Fractional AI Lead, niet AI Strategy Sprint** (zie hierboven).

Structured data: `buildBreadcrumbList` + een `WebApplication`-node (geen offers/prijs/rating,
zelfde patroon als de andere twee tools) + `buildFaqPageSchema` over de zeven FAQ-items. Interne
links via `routeById`: `tool-finance-dashboard-demo`, `tool-ai-roi-calculator`,
`art-het-datafundament-onder-ai`, `art-ai-governance-zonder-bureaucratie`,
`art-ai-agents-wat-ze-wel-en-niet-kunnen` (laatste drie: zelfde route-id voor NL en EN, de
`counterpart`-koppeling in de artikel-frontmatter vult `paths.en` al - een eerste versie van de
EN-pagina gebruikte per ongeluk `art-en-...`-id's, die alleen bestaan voor EN-only-artikelen
zonder NL-tegenhanger; gecorrigeerd naar dezelfde id's als de NL-pagina, `.paths.en`).
`svc-fractional-ai-lead` voor de CTA-knop.

### Interne links naar de demo: voorstel, niet uitgevoerd

`planning/voorstel-interne-links-documentherkenning-demo.md`: vier voorstellen (finance dashboard
demo bij Factuurverwerking, AI ROI calculator, dienstenpagina Fractional AI Lead, het inzicht
"AI-agents: wat ze wel en niet kunnen"), elk met pagina, exacte zin NL/EN, ankertekst NL/EN en
reden - zelfde opzet als het precedent voor de finance dashboard demo. Niets hiervan is
doorgevoerd.

### Build, tests, checks

`npm run build`: 184 pagina's, 0 fouten, RAG-bron 136 blokken, 0 pagina's met RAG-fouten (na de
twee schema-correcties hierboven). `npm test`: 387/387 groen (386/386 bij de Fase 3-meting, plus
de ene nieuwe test op vaste aantallen uit deze fase). `npm run check`: alle onderdelen groen,
inclusief `node planning/check-overflow.mjs` (184 pagina's x 3 breedtes, 0 overflow) en
`scripts/check-tool-content.mjs` op zowel de brontekst als de gebouwde HTML van beide pagina's
(0 verboden patronen: geen em/en dash, geen "20 jaar"/"20 years", geen "gids", geen btw-nummer).
Handmatig gecontroleerd (niet geautomatiseerd): geen percentages of marktcijfers in de nieuwe
tekst, geen klantnamen of echte bedrijfsnamen buiten de naam van het model, geen prijzen van Dave.

### git diff --stat (deze branch t.o.v. `tool-ai-finance-dashboard-demo`, exclusief
`planning/screenshots/`)

43 bestanden gewijzigd, 8257 toevoegingen, 2 verwijderingen (de twee verwijderingen zijn de
`PageHero.astro`-regel uit Fase 3). Alle bestanden die vóór deze sessie al bestonden
(`documentherkenning-demo-data.json`, `documentherkenning-model-output.json`,
`document-compare.js`, `document-herkenning-config.js`, `documentherkenning-view.js`, de
generator-/modelrun-/vergelijkingsscripts, de bijbehorende tests, `routes.ts`,
`tools-overview.nl.js`/`.en.js`, de zes documentafbeeldingen) zijn in deze sessie niet opnieuw
gewijzigd - alleen `DocumentHerkenning.astro`, `documentherkenning-demo.nl.js`/`.en.js`,
`documentherkenning-view.test.mjs`, `rag/index.ts` en de twee paginabestanden zijn deze sessie
aangeraakt, zie de eerdere secties hierboven voor wat daarin veranderde en waarom.

### Wat is getest en wat niet

Getest: build, alle 387 tests, alle `npm run check`-onderdelen, de contentscan op bron en
gebouwde HTML, de nieuwe test op vaste aantallen, handmatige visuele controle van de uitleg-/
FAQ-/meerLezen-/CTA-secties op 1024 px (screenshot bekeken, niet gecommit). Niet getest: een
schermlezer (volgt in Fase 5, samen met de handmatige toetsenbord-/schermlezerlijst uit de
briefing), de daadwerkelijke werking van de voorgestelde interne links (ze zijn bewust niet
doorgevoerd).

### Status

Fase 4 afgerond, geen push. `main` is in deze sessie niet gewijzigd, dus `cms` hoeft niet
bijgewerkt te worden. Fase 5 (Tracking en eindcontrole) is niet gestart.

## Tekstcorrecties na Fase 4 (Dave, 21 dec 2026)

Hoofdpunt van Dave: op meerdere plekken beloofde de tekst dat de demo laat zien "waar het misgaat"
of dat een veld fout of onzeker is, terwijl de vastgelegde run (105 velden, allemaal "goed", 0
fout, 0 onzeker, 0 gemist - zie `bouwSamenvattingPerDocument`) daar geen enkel voorbeeld van toont.
Geen tekst mag iets beloven wat de pagina niet toont; alles over de uitkomst moet uit de data komen
via een sjabloon en in beide gevallen kloppen (met en zonder fouten in een latere run).

### "Een keer gedraaid" klopte niet met hoe de runs zijn gedaan

Gecontroleerd (punt 10 van Dave's lijst): `scripts/run-documentherkenning-model.mjs` loopt `for
(const doc of documenten)` en roept het model per document aan, ook binnen de eerste batch van vijf
documenten - er is dus nooit één aanroep geweest die alle documenten in één keer deed. Daarnaast is
de top-level `runDatum` in `documentherkenning-model-output.json` ooit overschreven: de eerste vijf
documenten zijn vastgelegd op `2026-12-17T21:18:12.213Z` (commit `c12fb1d`), document 6 apart op
`2026-12-17T22:01:00.429Z` (commit `80c765d`, losse `--document-run`) - zelfde model
(`claude-sonnet-5-5`), zelfde kalenderdag, dus de weergegeven datum (alleen de dag telt,
`formatRunDatum`) klopt nog steeds voor alle zes documenten, maar "één keer gedraaid" (gesuggereerd:
één aanroep voor alles) niet. Overal vervangen door "elk document is één keer door het model
gehaald" / "each document was run through the model once" - in de melding, de uitlegsectie, de FAQ
en beide RAG-blokken, niet alleen op de ene plek die Dave noemde, om dezelfde onjuistheid niet op
een andere plek te laten staan.

### Nieuwe eerste uitlegalinea: de echte tellingen, uit de data

Nieuwe eerste paragraaf in `content.uitleg.paragrafen` (beide talen) met vier nieuwe
sjabloontokens (`{totaalGoed}`, `{totaalFout}`, `{totaalOnzeker}`, `{totaalGemist}`), gevuld in
`src/pages/nl/tools/factuurherkenning-met-ai.astro` en
`src/pages/tools/ai-invoice-data-extraction.astro` met `bouwSamenvattingPerDocument(dataset,
modelOutput, content).totaal` - dezelfde functie die de "Samenvatting per document"-tabel al
vulde, nu ook gebruikt voor de nieuwe alinea. De oude eerste alinea herhaalde de intro: die
herhaling is geschrapt, de rest van die alinea is nu de tweede paragraaf. De zin over de factuur
met een fout ("alle velden correct gelezen en toch klopt het totaal niet") komt letterlijk van
Dave; die documentfout zit vast in de brondata (de factuur is met opzet zo gemaakt) en staat los
van wat het model in een toekomstige run leest.

### Overige puntsgewijze correcties

Meta description, hero-intro, de "lastig"-tekst van document 1, de derde kaart op de
overzichtspagina en de uitleg-paragraaf over een echte situatie zijn aangepast naar Dave's exacte
tekst (punten 1, 2, 6, 9, 11). FAQ "Wat blijft mensenwerk?" en de privacyvraag zijn herschreven
(punten 4 en 7, laatste ook van vraag veranderd: "Wat wordt er gemeten als ik deze demo gebruik?").
De FAQ over tekstherkenning verliest de losse term "OCR facturen" (punt 5). EN: "who keeps which
check"/"who keeps the checks" wordt "who checks what" (punt 12); de CTA-knop krijgt het lidwoord
dat het bestaande precedent (financieel dashboard demo, "Bekijk de AI Strategy Sprint") al gebruikt
voor een CTA-knop naar een specifieke dienstpagina: "Bekijk de Fractional AI Lead" / "See the
Fractional AI Lead" (de alinea's die "Fractional AI Lead" als rol beschrijven, zoals "Een
Fractional AI Lead helpt bepalen...", gebruiken bewust het onbepaalde lidwoord, zelfde patroon als
"Een AI Strategy Sprint zet..." bij het precedent).

### Naamgeving: geen "factuurherkenning demo" op de pagina (punt 8)

"Factuurherkenning demo"/"de factuurherkenning demo" was de interne werknaam van dit project
(gebruikt in bestandsnamen, briefingtitels en het beslislog), niet de naam die een bezoeker ziet.
Vervangen door "deze demo" of "de demo van factuurherkenning met AI" in alle content- en
RAG-bestanden. In het RAG-blok is ook `onderwerp` aangepast (van "factuurherkenning demo" naar
"demo van factuurherkenning met AI"), met `vraagkop` en beide `vervolgvragen`-antwoorden
bijgewerkt zodat ze het nieuwe onderwerp nog steeds voluit noemen (schemaregel). De bronregel was
"AI documentherkenning demo van {{afzender}}" (de werknaam, inclusief het woord
"documentherkenning" dat verder nergens op de pagina staat) en is "Demo van factuurherkenning met
AI, van {{afzender}}" geworden. Bestandsnamen, mapnamen en interne codecommentaar (bijvoorbeeld
"AI documentherkenning demo" bovenaan content.nl.js) zijn ongewijzigd: die zijn nooit zichtbaar
voor een bezoeker. De EN-naamgeving ("AI invoice data extraction demo") was al de werkelijke
paginanaam, niet een interne werknaam, en blijft ongewijzigd (punt 8 was uitdrukkelijk NL-only).

### Nieuwe test: geen belofte van een fout/onzeker veld zolang de data er geen heeft

`scripts/documentherkenning-view.test.mjs`: nieuwe test `'geen tekst belooft een fout/onzeker veld
zolang de vastgelegde run er geen heeft'`. Rekent de tellingen opnieuw na met de kale
`document-compare.js`-functies (`vergelijkDocument`/`telStatussen`), los van
`bouwSamenvattingPerDocument` dat `content.nl.js` al importeert - zo slaat de test ook aan als
`content.nl.js` zelf ooit een belofte-zin terugkrijgt. Zolang `fout + onzeker + gemist === 0`,
faalt de test op vier patronen ("waar het misgaat", "where it goes wrong", "fout of onzeker op
hetzelfde document", de EN-variant daarvan) in `content.nl.js`, `content.en.js` en beide
RAG-blokbestanden. Komt er ooit een echte fout in een nieuwe modelrun, dan vervalt de voorwaarde
en faalt de test terecht niet meer op deze zinnen (een `assert` in de test zelf bewaakt dat de
tellingen nog 0 zijn, zodat een toekomstige fout opvalt in plaats van de test stil anders te laten
werken). 20/20 tests in dit bestand groen (was 19, de eerdere test op vaste aantallen blijft
staan).

### Linkvoorstel: 4 voorstellen in plaats van 3, een geschrapt (punten 14-16)

`planning/voorstel-interne-links-documentherkenning-demo.md` bijgewerkt: voorstellen 1-4 (finance
dashboard demo, AI ROI calculator, beide NL/EN) verliezen "inclusief waar het misgaat"/"including
where it goes wrong", vervangen door "ook bij handschrift of een onleesbaar veld"/"including with
handwriting or an unreadable field". Het voorstel vanaf het inzicht "AI-agents: wat ze wel en niet
kunnen" is volledig geschrapt (punt 15): de voorgestelde zin beweerde dat de demo "het ene veld
goed en het andere fout of onzeker, op hetzelfde document" laat zien, wat de vastgelegde run niet
toont. Het voorstel vanaf de dienstenpagina Fractional AI Lead blijft (punt 16), met de aangepaste
naamgeving uit punt 8. Het bestand telt nu 3 voorstellen in plaats van 4.

### Build, tests, checks (na de tekstcorrecties)

`npm run build`: 184 pagina's, 0 fouten, RAG-bron 136 blokken, 0 pagina's met fouten. `npm test`:
388/388 groen (387/387 bij de vorige meting, plus de ene nieuwe test hierboven). `npm run check`:
alle onderdelen groen, inclusief `check-overflow.mjs` (184 pagina's x 3 breedtes, 0 overflow, ook
na de langere eerste uitlegalinea) en `check-tool-content.mjs` (0 verboden patronen). Handmatig
gecontroleerd in de gebouwde HTML van beide pagina's: `{{afzender}}` komt nergens letterlijk voor
(lost op naar "Dave Willemstein"), "factuurherkenning demo" komt nergens voor op de NL-pagina, en
de nieuwe eerste uitlegalinea toont de echte tellingen ("105 velden goed, 0 fout, 0 onzeker en 0
gemist" NL, "105 fields correctly... 0 incorrect, 0 uncertain... 0 missing" EN). De
screenshots in `planning/screenshots/documentherkenning/` zijn opnieuw gemaakt (dezelfde vier
documenten x vier breedtes) omdat de langere eerste uitlegalinea de pagina verlengt; visueel
gecontroleerd op 1440 px (factuur-05-fout): geen overlap, geen afgekapte tekst, CTA-knop toont
"SEE THE FRACTIONAL AI LEAD" met lidwoord. `planning/review-teksten-documentherkenning-demo.md` en
`planning/voorstel-interne-links-documentherkenning-demo.md` zijn bijgewerkt naar de gecorrigeerde
teksten; een los Node-scriptje heeft bevestigd dat elke bijgewerkte string uit de contentbestanden
letterlijk in het reviewbestand voorkomt.

### Status

Tekstcorrecties afgerond, geen push. `main` is in deze sessie niet gewijzigd, dus `cms` hoeft niet
bijgewerkt te worden. Fase 5 is niet gestart.

## Fase 5 - Tracking en eindcontrole

### Herstelpunt vooraf: taalnotitie EN-pagina als onderschrift, hoogtemeting

Eigen commit (`be529ec`), vóór de rest van deze fase. De regel dat de voorbeelddocumenten
Nederlands zijn (`content.taalNotitie`, alleen gevuld in `content.en.js`) stond als derde alinea
in de EN-demomelding (`DocumentHerkenning.astro`, de `.dh-melding`-div), boven het werkscherm. Dat
maakte de Engelse melding structureel hoger dan de Nederlandse. Verplaatst naar een onderschrift
direct onder de documentafbeelding, in dezelfde stijl als de bestaande markeringsuitleg
(`.dh-markering-uitleg`), vóór de zoomknop.

Gemeten op 1440 px breed (`.dh-melding`-top tot `.dh-werkscherm`-top, Playwright
`getBoundingClientRect`, na een schone rebuild, eigen eenmalig script, niet gecommit):

| | vóór dit herstelpunt | ná |
| --- | --- | --- |
| NL | 175,4 px | 175,4 px (ongewijzigd, had geen taalnotitie) |
| EN | 203,4 px | 175,4 px (gelijk aan NL) |

Het eigen doel van dit herstelpunt (EN gelijktrekken met NL) is gehaald. Het eerder gestelde getal
van 160 px wordt op dit moment door geen van beide gehaald: de melding-zin zelf is in de
tekstcorrectieronde hierboven langer geworden ("elk document is één keer door het model gehaald,
op {datum}, met {model}", was "een keer gedraaid") en wrapt sindsdien in beide talen naar twee
regels in plaats van één, ook ná deze verplaatsing - dat gold dus al voor NL vóór dit herstelpunt,
los van de taalnotitie. Verdere verdichting (een kortere melding-zin, of een kleinere lettergrootte
voor het hele blok) raakt de inhoud resp. de opmaak van een stuk tekst dat niet van dit herstelpunt
is, en is niet zonder apart akkoord uitgevoerd. Voorgesteld, niet gedaan: de melding-zin verkorten
(bijvoorbeeld "{model}" en de datum op een eigen regel, los van de hoofdzin) of CSS-verdichting
zoals in de herstelronde na Fase 3.

Build en de documentherkenning-tests (87/87) zijn groen; de volledige test- en checkrun staat
hieronder, samen met de rest van deze fase.

### Tracking: vijf events in het component, één op de paginabestanden

Naamgeving en parameters volgens `planning/analytics-events.md` (nieuwe sectie "AI
documentherkenning demo" daarin, zelfde opzet als de bestaande `fd_*`-sectie voor de finance
dashboard demo). Alle zes events gebruiken uitsluitend `language` plus, waar van toepassing,
`document` (het stabiele `document.id` uit de dataset, bijv. `factuur-01-digitaal`) en `field`
(een vast veldlabel zoals `leverancier` of `regel-0-omschrijving`, de sleutel die ook al
`data-veld` vult) - nooit een gelezen waarde, een modeluitvoerveld of een andere waarde uit de
dataset.

| Event | Bron | Wanneer |
| --- | --- | --- |
| `dh_viewed` | `DocumentHerkenning.astro` | Werkscherm komt in beeld (IntersectionObserver, drempel 25%), 1x per paginabezoek - zelfde patroon als `fd_viewed`. |
| `dh_document_selected` | `DocumentHerkenning.astro` | Klik op een ander voorbeelddocument dan het actieve. |
| `dh_field_selected` | `DocumentHerkenning.astro` | Een klik of Enter/Spatie op een veld in de tabel, of op de bijbehorende markering in het document, die de selectie echt verandert. Een herhaalde klik op hetzelfde veld, of op een document zonder rechthoek, vuurt niets opnieuw (`huidigVeld`-variabele, gereset bij elke documentwissel). |
| `dh_raw_output_opened` | `DocumentHerkenning.astro` | Het `<details>`-element "ruwe uitvoer" wordt geopend (`toggle`-event, alleen bij `details.open`). |
| `dh_zoom_used` | `DocumentHerkenning.astro` | Klik op de zoomknop, vóór `dialoog.showModal()`. |
| `dh_tool_click` | de twee paginabestanden | Klik op de link naar de AI finance dashboard demo of de AI ROI calculator in "Meer lezen"/"Further reading" (`data-dh-tool-link`, alleen op die twee `item.id`'s, niet op de drie inzicht-links) - zelfde precedent als `fd_roi_calculator_click`. |

`dh_viewed` gebruikt dezelfde `pushEvent`-helperfunctie en dezelfde opzet als `FinanceDashboard.astro`
(`window.dataLayer = window.dataLayer || []`, altijd gepusht, los van consent - Consent Mode in GTM
bepaalt of er cookies bij geplaatst worden). De klik op de derde kaart van de overzichtspagina
(`/tools`, `/nl/tools`) loopt al via het bestaande `tools_overview_card_click`-event
(`routeId: 'tool-documentherkenning-demo'`), geen wijziging nodig.

### Eindcontrole: nieuwe test op documentwaarde, modeluitvoer en URL-status

Nieuw bestand `scripts/documentherkenning-tracking.test.mjs`, zelfde opzet als
`scripts/finance-dashboard-tracking.test.mjs`: scant de daadwerkelijke bron van
`DocumentHerkenning.astro` en de twee paginabestanden (geen herimplementatie van de trackinglogica).
Zeven tests:

1. Alle vijf componentevents staan erin.
2. Elk `dataLayer.push(...)`-blok gebruikt alleen `event`/`language`/`document`/`field`.
3. Elke `pushEvent(...)`-aanroep gebruikt alleen die sleutels in het extra-argument.
4. Geen van die blokken/aanroepen bevat een van de verboden fragmenten (`waarde`, `weergave`,
   `gelezen`, `aiWaarde`, `aiUitvoer`, `ruweUitvoer`, `modelDoc`, `leverancier`, `klant`, `adres`,
   `iban`, `kvk`, `telefoon`, `omschrijving`, `rechthoek`, `img.src`, `img.alt`, `location.`,
   `page_location`, `url:`, `href`) - de ruwe dataset-/modeluitvoervelden van deze tool.
5. Geen van `location.search`, `location.hash`, `pushState`, `replaceState`, `URLSearchParams`,
   `history.` komt voor in `DocumentHerkenning.astro`.
6. Elke toolpagina bevat precies 1 `dh_tool_click`-blok, met alleen `language`.
7. `data-dh-tool-link` staat letterlijk alleen op de twee toolverwijzingen.

`node --test scripts/documentherkenning-tracking.test.mjs`: 7/7 groen. Deze test draait automatisch
mee in `npm test` (de bestaande glob `scripts/*.test.mjs` in `package.json`), geen wijziging aan
`package.json` of `npm run check` nodig voor deze controle.

### Privacytekst gecontroleerd tegen de events

De FAQ-vraag "Wat wordt er gemeten als ik deze demo gebruik?" / "What gets measured if I use this
demo?" (toegevoegd in de tekstcorrectieronde hierboven) zegt: "Geef je toestemming voor
statistieken, dan meet de site welk voorbeelddocument en welk veld je bekijkt, nooit de inhoud van
een document." Dat dekt precies de twee content-dragende parameters (`document`, `field`) van de
vijf componentevents, in dezelfde generieke stijl als de bestaande zin bij de finance dashboard demo
("...meet de site hoe de demo wordt gebruikt, bijvoorbeeld welke kaart, periode of welk scenario je
bekijkt, nooit de cijfers zelf.") - die noemt ook niet elk `fd_*`-event met naam, alleen de
parameters die iets over de inhoud zouden kunnen verraden. `dh_viewed` en `dh_tool_click` voegen
geen nieuwe privacygevoelige parameter toe (alleen `language`, al overal op de site impliciet via
de standaard paginaweergave), dus geen aparte vermelding nodig. Geen wijziging aan deze tekst.

### API-sleutel: geen treffer

Gezocht op het voorvoegsel van een Anthropic API-sleutel (`sk-ant-`) in: de werkmap (uitgezonderd
`node_modules`, `.git`, `dist`), de gebouwde `dist/`-map, en de git-geschiedenis van deze branch
die niet in `main` zit (`git log main.. --all -p`, 42 commits). Resultaat: 0 treffers in alle drie.
`scripts/run-documentherkenning-model.mjs` leest de sleutel uitsluitend uit
`process.env.ANTHROPIC_API_KEY`, nooit gelogd (zie het commentaarblok bovenaan dat script, al
vastgelegd in Fase 2).

### Build, tests, checks (Fase 5)

`npm run build`: 184 pagina's, 0 fouten, RAG-bron 136 blokken. `npm test`: 395/395 groen (388/388
plus de 7 nieuwe tests hierboven). `npm run check`: alle onderdelen groen, inclusief
`check-overflow.mjs` (184 pagina's x 3 breedtes, 0 overflow) en `check-tool-content.mjs` (0
verboden patronen). Schermafbeeldingen van de EN-pagina opnieuw gemaakt (zelfde vier documenten x
vier breedtes als voorheen) omdat het herstelpunt de EN-pagina visueel verandert; visueel
gecontroleerd op 1440 px (factuur-05-fout): de taalnotitie staat nu zichtbaar direct onder de
documentafbeelding, vóór de zoomknop, geen overlap of afgekapte tekst. Bijvangst, niet van dit
component: de "Further reading"/"Meer lezen"-lijst toont de laatste twee links (governance,
ai-agents) in een smalle kolom met het ankerwoord-voor-woord onder elkaar - dat is de bestaande,
sitebrede `.checks li`-grid-opmaak (al eerder vergeleken met de finance dashboard demo in de
herstelronde na Fase 3, geen regressie van deze sessie), niet aangepast zonder apart akkoord.

### git diff --stat (deze branch t.o.v. `tool-ai-finance-dashboard-demo`, exclusief
`planning/screenshots/`)

45 bestanden gewijzigd. Bestanden die al in `tool-ai-finance-dashboard-demo` bestonden en in deze
sessie (Fase 5) zijn gewijzigd, met de reden per bestand:

| Bestand | Reden |
| --- | --- |
| `planning/analytics-events.md` | Nieuwe sectie "AI documentherkenning demo" toegevoegd: naam, bron en parameters van de zes nieuwe events, zodat Dave ze in GTM kan inrichten zonder de broncode te lezen. |
| `src/components/DocumentHerkenning.astro` | Herstelpunt (taalnotitie als onderschrift) plus de vijf nieuwe dataLayer-events en hun `pushEvent`-helper. |
| `src/pages/nl/tools/factuurherkenning-met-ai.astro` | `dh_tool_click` op de twee links naar een andere tool in "Meer lezen", met `language: 'nl'`. |
| `src/pages/tools/ai-invoice-data-extraction.astro` | `dh_tool_click` op dezelfde twee links, met `language: 'en'`. |

Alle overige gewijzigde/nieuwe bestanden (o.a. de contentbestanden, de RAG-blokken, `routes.ts`,
`tools-overview.*.js`, `document-compare.js`, de generator-/modelrun-/vergelijkingsscripts) zijn in
déze sessie niet aangeraakt - zie de eerdere Fase-secties hierboven voor wat daarin veranderde.

### Wat is getest en wat niet

Getest: build, alle 395 tests (inclusief de 7 nieuwe), alle `npm run check`-onderdelen, de
API-sleutelzoektocht, de privacytekst tegen de events, de hoogtemeting van het herstelpunt,
visuele controle van de nieuwe schermafbeeldingen. Niet getest (Dave's controle hieronder): GTM-
preview en GA4 DebugView/realtime (geen toegang tot de container of het property), een
daadwerkelijke schermlezer, en het gedrag van `dh_viewed` op een echt, klein beeldscherm (de
25%-drempel is alleen logisch gelezen, niet op een telefoon gescrold).

### Voor Dave: wat in GTM in te richten

Voor elk van de zes events (zie `planning/analytics-events.md` voor de volledige tabel met
parameters per event):

1. **Zes Custom Event-triggers**, event name = de letterlijke eventnaam: `dh_viewed`,
   `dh_document_selected`, `dh_field_selected`, `dh_raw_output_opened`, `dh_zoom_used`,
   `dh_tool_click`.
2. **Data Layer Variables** voor `language` (bestaat al), `document` en `field` (nieuw voor deze
   tool).
3. **Zes GA4-eventtags**, elk met dezelfde eventnaam als de trigger en alleen de parameters die
   voor dat event gelden: `dh_viewed` en `dh_tool_click` krijgen alleen `language`;
   `dh_document_selected`, `dh_raw_output_opened` en `dh_zoom_used` krijgen `language`+`document`;
   `dh_field_selected` krijgt `language`+`document`+`field`.
4. **Geen van deze zes als key event markeren** - dat blijft `generate_lead`.
5. **Consent-instelling per tag**: dezelfde "Consent Settings" (analytics_storage required) als op
   de bestaande GA4-eventtags, zodat deze zes pas echt richting GA4 vuren als een bezoeker
   toestemming heeft gegeven. De belofte "alleen met toestemming" in de privacytekst hangt dus af
   van deze instelling in GTM, niet van de code: de dataLayer-push zelf gebeurt altijd, ook zonder
   toestemming - Consent Mode/de GA4-tag mag daar pas iets mee doen ná toestemming.

**Teststappen in GTM-preview:**
- Open `/tools/ai-invoice-data-extraction` (of de NL-variant) met GTM-preview aan, scroll het
  werkscherm in beeld: `dh_viewed` moet precies 1x verschijnen, met alleen `language`.
- Klik een ander voorbeelddocument: `dh_document_selected` met `document` gelijk aan het
  document-id (bijv. `factuur-05-fout`, niet de knoplabeltekst). Klik het al actieve document:
  geen event.
- Klik een veld in de tabel (of de markering erbij in het document): `dh_field_selected` met
  `document` en `field` gelijk aan het veldlabel (bijv. `leverancier`, `regel-0-omschrijving`).
  Klik hetzelfde veld nogmaals: geen nieuw event.
- Open "ruwe uitvoer": `dh_raw_output_opened` met het huidige `document`. Sluit het weer: geen
  nieuw event.
- Klik "Zoom in"/"inzoomen": `dh_zoom_used` met het huidige `document`.
- Klik de link naar de AI finance dashboard demo of de AI ROI calculator onder "Meer
  lezen"/"Further reading": `dh_tool_click` met alleen `language`. Klik een van de drie
  inzicht-links: geen event.
- Open `/tools` of `/nl/tools` en klik op de derde kaart: `tools_overview_card_click` met `card:
  'tool-documentherkenning-demo'` (bestaand event, geen nieuwe inrichting nodig, alleen ter
  controle).
- Controleer in elk van de bovenstaande payloads dat er geen gelezen waarde, modeluitvoer of ander
  dataset-veld in de parameters staat (alleen `language`, `document`, `field`).

### Livegang-checklist (beide branches)

**Mergevolgorde:** eerst `tool-ai-finance-dashboard-demo` naar `main`, daarna deze branch
(`tool-ai-documentherkenning-demo`) naar `main` - deze branch is vanaf de finance-dashboard-branch
getakt en bevat die commits al, dus een merge van deze branch zonder de finance-dashboard-branch
eerst te mergen zou die tool in dezelfde PR meenemen. Dat besluit blijft aan Dave (de briefing
noemt ook "beide in één keer" als optie, als Dave dat liever heeft); onderstaande lijst gaat uit
van de eerste optie (twee aparte merges, in die volgorde).

**Nieuwe URL's die erbij komen (bovenop wat de finance-dashboard-merge al toevoegt):**
`/tools/ai-invoice-data-extraction`, `/nl/tools/factuurherkenning-met-ai` (beide `live.en: true` in
`src/data/routes.ts`, gebouwd en gecontroleerd door `planning/check-sitemap.mjs`/`check-dist.mjs`,
komen dus automatisch in de sitemap terecht).

**Wat er verandert in navigatie en overzichtspagina:** geen wijziging aan het menu zelf (het
"Tools"-menu-item bestaat al sinds de finance-dashboard-branch). De toolsoverzichtspagina's
(`/tools`, `/nl/tools`) krijgen hun derde kaart (al sinds Fase 3 van déze branch), die na de merge
dus voor het eerst live zichtbaar wordt.

**Wat te controleren na elke deploy:**
1. GTM-preview op de live omgeving: alle teststappen hierboven (zowel de zes `dh_*`-events als de
   acht `fd_*`-events uit de finance-dashboard-livegang, als die nog niet eerder gecontroleerd is),
   met de echte productie-GTM-container.
2. GA4 DebugView of realtime: de eventnamen komen aan met de verwachte parameters, pas na
   toestemming (en test de weigering: dan niets in GA4, ook al staat de push wel in de dataLayer).
3. De derde kaart op `/tools` en `/nl/tools` staat zichtbaar en linkt naar de juiste URL in beide
   talen.
4. De demo-melding (NL en EN) toont de juiste datum en modelnaam, ook met geweigerde
   cookietoestemming.
5. Sitemap en canonical/hreflang van de twee nieuwe URL's op de live domeinnaam.
6. De linkvoorstellen in `planning/voorstel-interne-links-documentherkenning-demo.md` zijn nog niet
   doorgevoerd - dat blijft een aparte beslissing per link, net als bij de finance dashboard demo.
7. RAG-blok van beide nieuwe pagina's: `{{afzender}}` lost op naar de echte naam, geen letterlijke
   sjabloontekst zichtbaar.

### Handmatige testlijst: toetsenbord en schermlezer (niet automatisch getest)

Per onderdeel, met de toetsen die iets moeten doen. Uit te voeren door Dave, op zowel de NL- als de
EN-pagina, minstens één keer met een schermlezer aan (NVDA of VoiceOver) en los daarvan met alleen
het toetsenbord (schermlezer uit) om te zien of de focus zelf ook logisch loopt.

| Onderdeel | Toets | Verwacht gedrag |
| --- | --- | --- |
| Documentkeuze | Tab | Focus loopt door de pil-knoppen in volgorde; de knoppengroep heeft een `aria-label` en is via `aria-describedby` gekoppeld aan de "wat maakt dit lastig"-regel eronder. |
| Documentkeuze | Enter of Spatie | Selecteert dat document; `aria-pressed="true"` verschuift; schermlezer meldt "ingedrukt"/"niet ingedrukt" plus de documentnaam; beeld, tabel en rekencontrole verversen. |
| Veldentabel | Tab | Focus loopt alleen door rijen mét een plek in het document (`tabindex="0"`); een rij zonder rechthoek (`aria-disabled="true"`) wordt overgeslagen. |
| Veldentabel | Enter of Spatie op een rij | Markeert de plek in het document (rechthoek krijgt `dh-rect--actief`); schermlezer meldt `aria-pressed="true"` op de rij. Een andere rij selecteren schakelt de vorige weer uit. |
| Markering in het document | Muis alleen (de rechthoeken zelf zijn niet met Tab te bereiken) | Een klik op een rechthoek selecteert hetzelfde veld in de tabel - bewuste keuze, de tabelrij is het toetsenbordequivalent (zie `src/lib/documentherkenning-view.js`, `bouwRechthoekenHtml`). |
| Ruwe uitvoer | Tab naar "Bekijk de ruwe uitvoer van het model" (summary), Enter/Spatie | Open/sluit de JSON-weergave; schermlezer meldt "uitgevouwen"/"samengevouwen" via het native `<details>`-element. |
| Inzoomen | Tab naar de zoomknop, Enter/Spatie | Opent de dialoog (`<dialog>`, `showModal()`) met het document op groot formaat; focus verplaatst naar de dialoog; Escape of de sluitknop sluit hem weer. |
| Samenvatting per document | Schermlezer, niet interactief | Een gewone tabel (geen ARIA nodig); de schermlezer leest kop- en rijlabels voor bij het navigeren. |
| Toolsoverzicht (`/tools`, `/nl/tools`) | Tab naar de derde kaart, Enter | Navigeert naar de documentherkenning-demo; de hele kaart is één link. |
| "Meer lezen"/"Further reading" | Tab naar elke link, Enter | Navigeert naar de bijbehorende tool- of inzichtpagina (zelfde taal). |

### Wat er nodig is om de modelrun later te herhalen

`node scripts/run-documentherkenning-model.mjs` (alle zes documenten opnieuw) of
`node scripts/run-documentherkenning-model.mjs --document <id>` (één document, de overige blijven
byte-voor-byte ongewijzigd - zie het commentaarblok bovenaan dat script). Vereist
`ANTHROPIC_API_KEY` als omgevingsvariabele op de machine die het script draait, nooit in de repo.
Draait nooit automatisch (geen npm-script, geen CI).

**Wat er dan op de pagina verandert**, allemaal via bestaande sjablonen, zonder codewijziging:

- `documentherkenning-model-output.json` wordt overschreven: nieuwe `runDatum` en `model`, dus de
  melding bovenaan ("elk document is één keer door het model gehaald, op {datum}, met {model}")
  toont automatisch de nieuwe datum en modelnaam.
- Elke status per veld (goed/fout/onzeker/gemist) wordt opnieuw berekend door
  `vergelijkDocument`/`telStatussen` tegen de nieuwe ruwe uitvoer, dus de tabel, de
  rekencontrole-tekst, de "Samenvatting per document"-tabel én de eerste uitlegalinea
  (`{totaalGoed}` etc.) tonen automatisch de nieuwe tellingen - geen van die plekken heeft een vast
  getal in de brontekst staan (bewaakt door de test "geen tekst in content.nl.js of content.en.js
  noemt een vast aantal documenten of velden").
- Als de nieuwe run toevallig weer alle velden goed oplevert (0 fout/onzeker/gemist), blijft de
  test "geen tekst belooft een fout/onzeker veld zolang de vastgelegde run er geen heeft" slagen
  (de tekst belooft dan ook niets meer dan dat); andersom, als er wél fouten/onzekere velden in
  komen, hoeft er niets aangepast te worden - de huidige teksten beloven toch al niet meer dan wat
  de data op dat moment laat zien.
- De ruwe-uitvoerweergave (`<details>`) toont de nieuwe, ongewijzigde modeltekst.
- Niets van dit alles vraagt een nieuwe build-stap buiten de normale `npm run build`.

### Open punten die na livegang blijven liggen

1. **GTM/GA4-inrichting zelf** - code pusht de events, maar zonder de triggers/tags/variabelen
   hierboven komt er niets in GA4 terecht.
2. **De linkvoorstellen** (`planning/voorstel-interne-links-documentherkenning-demo.md`, 3
   voorstellen) zijn nog niet doorgevoerd; elk vraagt een apart akkoord omdat het een bestaand
   bestand raakt.
3. **Handmatige toetsenbord- en schermlezertest** hierboven: nog niet uitgevoerd, alleen de
   onderliggende ARIA-structuur is gelezen en akkoord bevonden met de logica van het script.
4. **`dh_viewed`-drempel (25% zichtbaar)** is overgenomen van `fd_viewed`, niet apart met Dave
   afgestemd voor deze tool; als GTM-preview op een telefoon laat zien dat dit te vroeg of te laat
   vuurt, is dat een kleine configuratiewaarde in `DocumentHerkenning.astro` om aan te passen.
5. **Consent-instelling per nieuwe GA4-tag** (punt 5 van de GTM-lijst hierboven) is een handeling
   in GTM zelf, niet in deze code.
6. **De "Further reading"/"Meer lezen"-kolombreedte** bij de laatste twee links (zie "Build, tests,
   checks" hierboven) is een bestaand, sitebreed opmaakpatroon, niet van deze sessie - een
   mogelijke verbetering ligt buiten de scope van Fase 5.
7. Geen push naar `main` of `cms`: deze fase blijft lokaal op de branch. Dave reviewt en merget
   zelf.

### Status

Fase 5 afgerond, geen push. `main` is in deze sessie niet gewijzigd, dus `cms` hoeft niet
bijgewerkt te worden. Alle zes fasen van de briefing zijn nu afgerond; wat open blijft staat in de
lijst hierboven.

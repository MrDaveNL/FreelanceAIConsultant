# Decisions - AI-besparingsdashboard

Branch: `tool-ai-besparingsdashboard`, aangemaakt vanaf actuele `main` (5a2c2fd). Briefing:
`planning/Claude Code briefing 01 - AI-besparingsdashboard.md`. Dit logboek volgt de harde regel
"Eerlijke rapportage" en "Werk op branch tool-ai-besparingsdashboard, geen push naar main of cms."

## Fase 0 - Inventarisatie (afgerond, wacht op akkoord Dave)

Geen code geschreven, geen bestaande bestanden gewijzigd. Alleen gelezen: de briefing, de repo-
structuur, `planning/analytics-events.md`, de CI-workflows (`.github/workflows/*.yml`), de
check-scripts in `planning/*.mjs` en `scripts/*.mjs`, en de bestaande decision logs/briefings in
`planning/`.

### 1. Routing en i18n

- i18n draait **niet** via Astro's map-gebaseerde `src/pages/en/` / `src/pages/nl/`-routing, maar
  via content collections met een expliciet `url`-veld per taal (`astro.config.mjs:31-35`:
  `i18n.routing.prefixDefaultLocale: false`, EN = default op root, NL onder `/nl`).
- `src/data/routes.ts` is de **centrale, enige bron van waarheid**: elke route (statisch, content,
  service, case, article) staat er met `paths.nl`/`paths.en`, `live.nl`/`live.en` en optioneel
  `noindex`/`noEn`. Hierop draait de sitemap (`src/lib/sitemap.ts`), hreflang/x-default
  (`src/layouts/BaseLayout.astro:43-55`), de taalwisselaar (`src/components/Header.astro:21-25`,
  functie `counterpart()`) en de href-validatie van CTA's (`src/data/routes.ts:302-304`,
  `scripts/href-validation.mjs`).
- Contentpagina's (SEO-clusters C1-C9, P04, P06) zijn Markdown in
  `src/content/pages/{en,nl}/<cluster>/*.md`, geladen via `glob()` in `src/content.config.ts:32-62`
  en gerenderd door de generieke route `src/pages/[...slug].astro`. Elke pagina **moet** een
  bijpassende, `live`-regel in `routes.ts` hebben; ontbreekt die, dan faalt de build hard
  (`[...slug].astro:29-35`).
- De kennisbank en de inzichten-artikelen hebben elk hun **eigen** routegenerator
  (`buildKennisbankRoutes()`, `buildArticleRoutes()` in `routes.ts`) die automatisch routes afleidt
  uit de bestandsstructuur, in plaats van een handmatige lijst.
- Er bestaat geen enkele interactieve/berekenende pagina om van te leren: geen React/Vue/Svelte,
  geen `client:load`. Interactiviteit op de site is altijd vanilla JS in een los `<script>`-blok in
  een `.astro`-component (voorbeeld: `src/components/FilterBar.astro:11-32`, filtert cards met
  `data-*`-attributen, geen framework, Vite bundelt het gewoon mee).
- **Conclusie voor Fase 1/2:** het besparingsdashboard past niet goed in de `pages`-collectie
  (die is gebouwd voor Markdown-SEO-content met een planning-spec, zie punt 7 CI-checks). Voorstel:
  een eigen `.astro`-pagina per taal (zoals de bestaande statische pagina's
  `src/pages/*.astro` / `src/pages/nl/*.astro`), met een eigen, nieuwe regel in `routes.ts` zodat
  sitemap, hreflang en taalwisselaar het automatisch oppikken. Dit raakt `routes.ts` (bestaand
  bestand) - vraagt dus akkoord, zie open vragen.

### 2. Layout, componenten, design tokens

- `src/layouts/BaseLayout.astro` is de enige layout: head (canonical, hreflang, OG, JSON-LD),
  `Header`, `main`, `Footer`, `AnalyticsEvents`. Herbruikbaar zonder wijziging.
- Herbruikbare componenten die passen: `Accordion.astro` (FAQ), `CTA.astro` (bestaande knopstijl,
  donkere band), `MetricStrip.astro` (kleine kengetallen-rij), `PageHero.astro` (hero met eyebrow/
  titel/intro, gebruikt op `faq.astro` e.d.). Geen van deze hoeft aangepast te worden.
- Design tokens staan als CSS-variabelen in `src/styles/global.css:2-14` (`--cream`, `--burgundy`,
  `--mustard`, `--salmon`, `--line`, `--muted`, etc.), plus typografieklassen `.h1`/`.h2`/`.h3`.
  Geen Tailwind, geen CSS-in-JS: platte CSS met custom properties, per component in een `<style>`-
  blok (scoped door Astro).
- Bestaande knopstijl: class `btn` (zie `CTA.astro`, `Header.astro`), tekstlink `text-link`.
- Geen bestaand formulier-/invoercomponent dat herbruikbaar is voor getalinvoer; `ContactForm.astro`
  is tekst/select, geen pure-rekenpatroon. De invoer voor het dashboard is nieuw werk.

### 3. FAQ-patroon

- Twee varianten in gebruik. Oudste: statische pagina's `src/pages/faq.astro` /
  `src/pages/nl/veelgestelde-vragen.astro`, data uit `src/data/faq.js` (`faqGroups`/`faqGroupsEn`,
  array van `[vraag, antwoord]`-tuples per groep), eigen handmatig opgebouwde FAQPage-schema.
- Nieuwere, generieke variant (die ik voorstel te volgen): content-pagina's gebruiken
  `page.faq` (array van `{q, a}` uit frontmatter) -> `<Accordion items={page.faq.map(({q,a}) =>
  [q,a])} name={...} />` plus `buildFaqPageSchema(page.faq)` uit `src/lib/schema.js:5-11`
  (zie `src/pages/[...slug].astro:242-249` en `:153-154`). Dit is de kleinste, meest herbruikbare
  route voor een nieuwe pagina buiten de content-collectie.

### 4. RAG-ready contentblok

- Component: `src/components/RagBlok.astro`. Rendert server-side (geen JS nodig) uit
  `src/data/rag/index.ts` (`blokVoor(pagina, locale)`) via `src/lib/rag-blok.js`
  (`renderRagBlok`). Ingeladen in `BaseLayout.astro:21,40,110` voor de structured-data-koppeling
  (`metRagVragen`) en los aangeroepen in `[...slug].astro`-achtige pagina's met `<RagBlok
  pagina={...} />`.
- Een blok is **optioneel**: `RagBlok.astro:12` rendert niets als er geen entry voor dat pad in de
  databron staat. Een blok toevoegen betekent een nieuwe entry in `src/data/rag/index.ts` (of een
  taal-bestand zoals `src/data/rag/diensten.ts`) die voldoet aan `src/data/rag/schema.ts` en aan de
  negen regels uit `planning/Briefing Claude Code RAG-ready contentblokken op
  freelanceaiconsultant.com.md`. `planning/check-rag.mjs` controleert dit zeer streng (vraagkop,
  antwoord-eerst, tabelstructuur, afzendervermelding, bedragen/termijnen die letterlijk in de
  databron of op de pagina zelf staan, geen dubbele vraagkoppen site-breed, FAQPage-koppeling).
- **Voor dit dashboard:** een RAG-blok toevoegen kan pas in Fase 3 (met echte, definitieve tekst),
  is niet verplicht voor Fase 0-2, en moet een koop-/keuzevraag beantwoorden die bij deze pagina
  past (bijv. "Wat levert AI-automatisering per proces op?"). Zet ik apart in Fase 3 op de agenda.

### 5. Schema-patronen (structured data)

- Gedeelde bouwstenen in `src/lib/schema.js`: `buildFaqPageSchema(faq)` en
  `buildBreadcrumbList(crumbs, siteUrl)`. `BaseLayout.astro` voegt zelf een basis-`ProfessionalService`-
  schema toe (`:57-74`) tenzij een pagina een eigen `schema`-prop meegeeft (zoals `[...slug].astro`
  met een `@graph` van Breadcrumb + Service/Article/CollectionPage/FAQPage, afhankelijk van
  `page.schema`).
- Voor het dashboard is het passende patroon: eigen `schema`-prop aan `BaseLayout` met een
  `@graph` van `buildBreadcrumbList(...)` plus een `FAQPage`-node via `buildFaqPageSchema(faq)`.
  Een `SoftwareApplication`- of `WebApplication`-schema zou kunnen passen bij een rekentool, maar
  dat type wordt nergens op de site gebruikt; dit leg ik als open vraag voor in plaats van het te
  verzinnen (zie open vragen).
- Geen reviews, ratings of prijzen in schema (harde regel 3/briefing) - geen van de bestaande
  patronen doet dit toch al.

### 6. Navigatie

- Hoofdnavigatie: `src/components/Header.astro:9` - een vaste array `navIds = ['diensten', 'cases',
  'werkwijze', 'inzichten', 'over']`, elk id resolved via `routeById(id)` en een label uit
  `dict.nav[id]` (`src/i18n/dict.nl.ts` / `dict.en.ts`). Er is nog **geen** "tools"/"demo's"-item.
- Een nieuwe sectie in de hoofdnav toevoegen raakt drie bestaande bestanden: `Header.astro`
  (navIds-array), `dict.nl.ts`/`dict.en.ts` (labels) en `routes.ts` (nieuwe route-entry). Dat is
  precies de wijziging die harde regel 1 "een link vanaf een bestaande pagina is een voorstel, geen
  actie" en de open-beslissing #2 uit de briefing aanmerken als akkoord-plichtig. Voorstel in
  sectie "Advies plek" hieronder.

### 7. CI-checks

`npm run check` (de CI-gate in `.github/workflows/main.yml`, samen met `npm run build` en
`npm test`) roept op:

1. `scripts/check-frontmatter-yaml.mjs` - valideert YAML-frontmatter van elk bestand onder
   `src/content/pages` en `src/content/articles`. Raakt de tool **niet** als de content buiten die
   twee mappen blijft (zie advies hieronder).
2. `planning/check-dist.mjs` - draait over **alle** HTML in `dist/`: kapotte interne links/assets,
   onvervangen `{{token}}`, zichtbare placeholders, precies 1 `<h1>` per pagina, titel 30-60 tekens,
   meta description 120-160 tekens, geen en/em dash in titel/beschrijving, geen dubbele titel/
   beschrijving site-breed, geen oud merk "Freelance AI Specialist". **Raakt de nieuwe pagina's
   altijd.**
3. `planning/check-sitemap.mjs` - elke live, indexeerbare pagina in `dist/` staat in precies één
   van de drie sitemaps, en omgekeerd. Werkt **automatisch** zodra de nieuwe pagina een `live`-
   regel in `routes.ts` heeft (geen handmatige sitemap-registratie nodig, zie
   `src/lib/sitemap.ts:57-58`).
4. `planning/check-nulmeting.mjs` / `check-nulmeting-en.mjs` - vergelijkt bestaande, al vastgelegde
   pagina's (`docs/seo-nulmeting/`) met de nieuwe build. Een gloednieuwe URL heeft geen nulmeting-
   bestand en wordt dus niet vergeleken; raakt het dashboard niet, tenzij een bestaande pagina
   gewijzigd wordt (wat buiten scope is).
5. `planning/check-rag.mjs` - controleert alleen pagina's die een `section.rag-blok` renderen of
   een entry in `src/data/rag/index.ts` hebben. Raakt het dashboard pas als er in Fase 3 een
   RAG-blok aan wordt toegevoegd.
6. `planning/check-overflow.mjs` - Playwright-check: geen horizontale scroll op 360/390/768px, voor
   **elke** gebouwde pagina, dus ook het dashboard. Belangrijk voor de grafiek (eigen SVG) en de
   invoer/uitkomst-kolommen.

`planning/check-content.mjs` draait **niet** in `npm run check`/CI (bevestigd: niet in
`package.json`, wel handmatig gebruikt via `planning/SCHRIJFRICHTLIJN.md`). Het toetst
`src/content/pages/**/*.md` tegen `planning/specs/<ID>.json` (afgeleid van de Excel-contentplanning)
- koppenstructuur, woordaantal, interne links, FAQ-aantal, tokens, enz. Zolang de toolpagina geen
Markdown-bestand in `src/content/pages` is en geen ID in de Excel-planning heeft, is dit script niet
van toepassing. Bouw ik de pagina toch als content-collectie-item, dan zou dit script falen omdat er
geen bijpassende spec bestaat.

`cms-merge.yml` (niet relevant voor deze branch: draait alleen bij een push naar `cms`) voert
dezelfde build/check/test-pipeline uit op een lokale merge van `cms` in `main`, plus twee extra
content-checks (`scripts/check-cms-content.mjs`, `scripts/check-cms-counterpart.mjs`) die alleen
over CMS-collecties gaan. Niet van toepassing zolang het dashboard buiten Sveltia CMS blijft
(briefing, sectie CMS).

### 8. analytics-events.md en tracking

- Alle events: `window.dataLayer.push(...)`, nooit `gtag('event', ...)`. Altijd gepusht, ook zonder
  consent; Consent Mode v2 in GTM bepaalt of er cookies bij geplaatst worden (niet het script zelf).
  Geen enkele parameter mag persoonsgegevens of invoerwaarden bevatten.
- Bestaande push-logica staat in `src/components/AnalyticsEvents.astro` (`cta_click` via
  `[data-cta]`, `contact_click` via `mailto:`/`tel:`-links, event-delegatie op `document`) en in
  `ContactForm(.astro|En.astro)` (`generate_lead`) en `CookieConsent.astro` (`consent_update`).
- Voor het dashboard moeten 5 nieuwe events worden gedocumenteerd in `planning/analytics-events.md`
  (tool gestart, uitkomst getoond, scenario gewisseld, proces toegevoegd, printweergave geopend).
  Omdat deze events uit interactie **binnen** de tool komen (niet uit een linkklik), passen ze niet
  in de bestaande document-brede event-delegatie van `AnalyticsEvents.astro`; voorstel is een eigen,
  kleine `dataLayer.push(...)`-aanroep direct in het `<script>`-blok van de toolcomponent, in
  dezelfde stijl (geen `gtag`, geen PII). `cta_click`/`contact_click` voor de bestaande CTA/contact-
  knoppen op de pagina lopen gewoon automatisch mee via `AnalyticsEvents.astro` (harde regel, al
  voorzien in de briefing).

### 9. Bestaande beslislogs/briefings in planning/ (relevant voor deze opdracht)

| Bestand | Wat het vastlegt |
| --- | --- |
| `SCHRIJFRICHTLIJN.md` | Schrijfregels voor de SEO-contentcollectie (tokens, geen em dash, geen verzonnen ervaring/cijfers, voorbeeldscenario-patroon, structured-data-mapping). Stijlregels (geen em dash, geen fictieve ervaring/klantnamen, voorbeeldwaarde i.p.v. gemiddelde) gelden ook voor het dashboard; de bestandsformaat-/koppenregels gelden alleen voor de content-collectie. |
| `FEITENBLAD.md` | Centrale feiten over Dave (rollen, diensten, wat hij niet doet) - niet tegenspreken in de uitleg-/FAQ-teksten van het dashboard. |
| `link-registry.md` | Alle geplande/gebouwde content-URL's met ID. Het dashboard krijgt hier geen entry (het is geen Excel-planning-ID), maar interne links vanuit het dashboard naar bestaande inzichten moeten wel kloppen met wat hier staat. |
| `analytics-events.md` | Zie punt 8. |
| `decisions-analytics-consent.md` | Besluiten over GTM/Consent Mode v2/cookiebanner-opzet; basis voor hoe de nieuwe events zich moeten gedragen zonder consent. |
| `decisions-pricing-and-experience.md` | Besluiten over het schrappen van prijzen/ervaringsclaims van Dave - onderstreept harde regel 2 en 4 van deze briefing. |
| `CMS_BRIEFING_freelanceaiconsultant.md`, `docs/cms.md` | Sveltia-CMS-opzet op branch `cms`. Niet van toepassing zolang het dashboard buiten het CMS blijft. |
| `werkafspraak-publicatiedagen.md` | Vaste volgorde op een publicatiedag (niet direct van toepassing, geen contentplanning-publicatie). |
| `Briefing Claude Code RAG-ready contentblokken...md` | Volledige specificatie van het RAG-blok (zie punt 4). |

### 10. Package/build/testpatroon

- Astro 5.13 (`astro.config.mjs`, `package.json`), statische output (`output: 'static'`), geen
  UI-framework-integratie.
- Testrunner: Node's eigen `node --test`, met als glob **`scripts/*.test.mjs`** (`package.json:14`:
  `"test": "node --test scripts/*.test.mjs"`). Alleen bestanden in `scripts/` met die naam worden
  opgepakt.
- Precedent voor "losse, geteste pure-functiemodule" (precies wat Fase 1 vraagt): `scripts/
  href-validation.mjs` + `scripts/href-validation.test.mjs` - geen Astro/TS-afhankelijkheid, platte
  `export function`, getest met `node:test`/`node:assert/strict`. Zelfde patroon bij
  `scripts/kennisbank-routes.mjs`, `scripts/fix-kennisbank-urls.mjs`, `scripts/check-cms-
  content.mjs` (elk met een eigen `.test.mjs`).
- **Spanningsveld voor Fase 1:** de rekenmodule moet (a) in de browser draaien (vraagt om een
  bestand dat Vite voor de client kan bundelen, importeerbaar vanuit een `.astro`-component) en (b)
  getest worden met `node --test`. Het bestaande testpatroon pakt alleen `scripts/*.test.mjs` op.
  Twee opties, geen van beide een "aanname": of de rekenmodule leeft in `scripts/` (werkt met de
  bestaande testglob, Vite bundelt ongeacht mapnaam) en wordt vanuit de toolcomponent geïmporteerd,
  of de rekenmodule leeft in een meer voor-de-hand-liggende, nieuwe map (bv. `src/lib/`, net als
  `rag-blok.js`/`schema.js`) en `package.json`'s `test`-script-glob wordt verbreed. Dat laatste is
  een wijziging van een bestaand bestand buiten de contentpagina's, dus leg ik dit voor als open
  vraag in plaats van zelf te kiezen.

## Advies: plek voor de nieuwe "tools"-sectie

Geen bestaande sectie voor tools/demo's. Twee opties, beide zonder de hoofdnavigatie te hoeven
wijzigen voor Fase 2:

1. **Pagina zonder nav-item (voorstel voor Fase 2).** Eén nieuwe, losse route per taal (bijv.
   `/ai-besparing-berekenen` EN-equivalent, exacte slug volgt uit open beslissing #1), met een
   eigen `routes.ts`-regel (`kind: 'static'` of een nieuw `kind: 'tool'`), bereikbaar via directe
   links vanuit bestaande pagina's (apart voorstel, akkoordplichtig) en vanaf de AI Readiness
   Assessment-pagina. Geen wijziging aan `Header.astro` of de i18n-dictionaries nodig. Latere
   tools (finance-demo, cv-demo) hergebruiken dezelfde routestructuur.
2. **Nieuw hoofdnav-item "Tools"/"Demo's" nu al toevoegen.** Vraagt wijziging van `Header.astro`,
   `dict.nl.ts`/`dict.en.ts` en een vaste plek in de navigatievolgorde. Dit is precies de wijziging
   die harde regel 1 en open beslissing #2 als akkoordplichtig aanmerken, dus dit doe ik niet
   zonder expliciet akkoord, en zeker niet al in Fase 0/1.

Advies: optie 1 nu, optie 2 pas na akkoord en pas als er meerdere tools zijn (voorkomt een
hoofdnav-item voor één pagina). Gelijk aan het voorstel in de briefing zelf (open beslissing #2).

## Bestandslijst (voorstel, nog niet uitgevoerd)

**Nieuw aan te maken (geen bestaand bestand geraakt):**

- `src/pages/<slug-en>.astro` - EN-paginacomponent (root).
- `src/pages/nl/<slug-nl>.astro` - NL-paginacomponent (onder `/nl`).
- Een nieuwe, gedeelde toolcomponent (werktitel `src/components/SavingsCalculator.astro`) met de
  invoer, live uitkomst, scenario-schakelaar, SVG-grafiek en `<script>`-verbinding naar de
  rekenmodule, herbruikbaar voor latere demo's.
- Rekenmodule + config (werktitel `scripts/savings-calculator.mjs` of `src/lib/savings-
  calculator.js`, zie open vraag hierboven) met scenariofactoren en voorbeeldprocessen-lijst.
- Bijpassend testbestand (`*.test.mjs`) met het verplichte rekenvoorbeeld en alle randgevallen.
- Twee nieuwe contentbestanden (werktitel `src/data/tools/besparingsdashboard.nl.js` en `.en.js`,
  naar het patroon van `src/data/faq.js`/`site.js`): teksten, FAQ, meta title/description, keywords-
  lijst, zodat ze later zonder codewijziging naar Sveltia CMS kunnen (briefing, sectie CMS).
- `planning/decisions-besparingsdashboard.md` (dit bestand).

**Bestaande bestanden die met akkoord gewijzigd zouden moeten worden (niet nu, pas na akkoord en
pas als de betreffende fase dat nodig maakt):**

- `src/data/routes.ts` - nieuwe route-entry voor de twee nieuwe URL's (nodig zodra de pagina's
  bestaan, anders faalt de build net als bij elke andere pagina zonder route; dit is geen
  contentwijziging maar een registratie, toch akkoordplichtig omdat het een bestaand bestand is).
- `planning/analytics-events.md` - de 5 nieuwe events toevoegen (Fase 4).
- Eventueel `package.json` (`test`-scriptglob) als gekozen wordt voor een rekenmodule buiten
  `scripts/` (zie open vraag).
- Eventueel `src/data/rag/index.ts` (of een taalbestand daarin) als er in Fase 3 een RAG-blok komt.
- **Niet gepland om te wijzigen:** `Header.astro`, `dict.nl.ts`, `dict.en.ts`, enige bestaande
  content-/service-/case-pagina. Een link vanaf een bestaande pagina blijft een apart voorstel
  (harde regel 1, Fase 3-oplevering).

## Open vragen en afwijkingen tussen briefing en repo

1. **Briefing-bestandspad klopt niet met de repo.** De briefing zegt "sla deze briefing op in
   `planning\briefing-01-ai-besparingsdashboard.md`", maar het bestand staat al (ongetrackt) als
   `planning/Claude Code briefing 01 - AI-besparingsdashboard.md`. Ik heb dit bestand niet
   hernoemd/verplaatst/aangemaakt in Fase 0 (geen bestandswijzigingen toegestaan deze fase, en het
   hernoemen stond niet expliciet in mijn opdracht voor vandaag). Open vraag: moet ik het
   kopiëren/hernoemen naar het pad dat de briefing zelf noemt, of blijft de huidige bestandsnaam
   staan?
2. **Paginatype past niet op de bestaande content-collectie.** De `pages`-collectie is gebouwd voor
   Markdown-SEO-pagina's met een planning-spec (`check-content.mjs`, vaste koppenstructuur,
   woordaantal-range). Een interactieve rekentool met live-JS past daar niet in. Voorstel (zie
   bestandslijst) is een eigen `.astro`-pagina per taal, zoals de bestaande statische pagina's. Graag
   akkoord voordat Fase 2 dit bouwt.
3. **Rekenmodule: map en testglob.** Zie punt 10 hierboven: `scripts/` (past bij bestaande testglob,
   voelt semantisch als "build-scripts, niet producttcode") versus `src/lib/` (past bij andere
   client-georiënteerde code, vraagt een wijziging van `package.json`'s testglob). Welke optie heeft
   de voorkeur?
4. **Nieuw schema-type?** Geen bestaand `SoftwareApplication`/`WebApplication`-schema op de site.
   Voorstel is vooralsnog breadcrumb + FAQPage (bestaand patroon), zonder nieuw schema-type, tenzij
   Dave een voorkeur heeft voor een rekentool-specifiek schema.
5. **Route-"kind".** `src/data/routes.ts` kent `RouteKind = 'static' | 'content' | 'service' |
   'case' | 'article'`. Geen van deze past precies op "tool"; voorstel is `'static'` te gebruiken
   (functioneel identiek aan de bestaande statische pagina's qua sitemap/hreflang-gedrag) in plaats
   van een nieuw `kind` te verzinnen, tenzij Dave liever een expliciet `'tool'`-kind ziet voor latere
   duidelijkheid (raakt het type `RouteKind` in `routes.ts`).
6. **Exacte slug, voorbeeldwaarden, scenariofactoren en procesenlijst** staan nog open (briefing,
   sectie "Open beslissingen voor Dave", punten 1, 3, 5). Punt 4 (scenariofactoren 0,5x/1,5x,
   begrensd op 90%) heeft al een voorstel waarmee Fase 1 kan bouwen.
7. **Interne links vanaf bestaande pagina's** (briefing, sectie "Interne links") zijn met opzet niet
   onderzocht in Fase 0: dat is een apart, akkoordplichtig voorstel voor Fase 3, niet nodig om Fase 1
   te starten.

Geen van deze open punten blokkeert Fase 1 (rekenlogica is taal-, pagina- en navigatie-onafhankelijk).
Punten 2, 3 en 5 moeten wel beslist zijn voordat Fase 2 (tool en pagina) begint.

## Besluiten van Dave op de open punten van Fase 0

- **Rekenmodule: map en testglob (open punt 3).** `src/lib/` als platte JavaScript, zonder UI- of
  Astro-afhankelijkheid. Tests in `scripts/` zodat de bestaande testglob `scripts/*.test.mjs` ze
  oppakt. `package.json` wordt niet gewijzigd.
- **Scenariofactoren (briefing, open beslissing 4).** 0,5 (voorzichtig) en 1,5 (ambitieus),
  begrensd op 90 procent. Fase 1 bouwt hiermee.
- **Navigatie/`routes.ts` (open punt 6, navigatiedeel).** Geen nieuw hoofdnav-item.
  `src/data/routes.ts` mag in Fase 2 worden aangevuld met nieuwe regels voor de twee nieuwe
  URL's, niet eerder, en zonder bestaande regels te wijzigen.
- **Schema-type (open punt 4).** Beslissing verplaatst naar Fase 3.
- **Briefing-bestandspad (open punt 1).** De bestandsnaam blijft zoals hij nu is:
  `planning/Claude Code briefing 01 - AI-besparingsdashboard.md` (niet hernoemd/verplaatst naar
  het pad dat de briefingtekst zelf noemt).

De overige open punten (2, 5, 6-slug/voorbeeldwaarden/procesenlijst, 7) blijven open; zie
"Resterende open punten" onder Fase 1 hieronder.

## Fase 1 - Rekenlogica (afgerond, wacht op akkoord Dave)

Branch blijft `tool-ai-besparingsdashboard`, nog niet gepusht. Geen bestaand bestand gewijzigd.

### Toegevoegde bestanden

- `src/lib/savings-calculator-config.js` - scenariofactoren (0,5/1,5, begrensd op 90%),
  werkweken-default (46), grenzen per invoerveld uit de briefing-tabellen, en een voorlopige
  `VOORBEELDPROCESSEN`-lijst (nl/en) met alleen de 4 voorbeelden die de briefing zelf noemt plus
  "eigen naam" - niet aangevuld tot 8-10, dat is open beslissing 5, aan Dave.
- `src/lib/savings-calculator.js` - pure functies: `berekenScenario`, `berekenAlleScenarios`,
  `valideerProces`, `valideerInvoer`, `formatUren`, `formatEuro`, `formatMaanden`. Geen Astro-,
  DOM- of UI-afhankelijkheid; importeerbaar vanuit een `<script>`-blok in de toolcomponent
  (Fase 2) en vanuit `node --test`.
- `scripts/savings-calculator.test.mjs` - 29 tests (zie testuitvoer hieronder): het rekenvoorbeeld
  voor alle drie de scenario's, meerdere processen opgeteld, alle randgevallen uit de briefing,
  en de grens/net-erbuiten-tests per invoerveld.
- `scripts/check-tool-content.mjs` - vervangt `planning/check-content.mjs` voor de toolpagina's
  (die, zoals in Fase 0 vastgesteld, buiten `src/content/pages` vallen en dus niet door dat
  script worden gezien): scant `src/data/tools/` op em dash, "20 jaar"/"20 years", "gids" en een
  btw-nummerpatroon. Draait nu groen omdat die map nog niet bestaat (lege lijst); wordt vanzelf
  scherp zodra Fase 3 de contentbestanden toevoegt. Nog **niet** opgenomen in `package.json`'s
  `check`/`postbuild`-scripts, want dat is een wijziging van een bestaand bestand - voorstel voor
  Fase 3/4, met akkoord.
- `scripts/check-tool-content.test.mjs` - 9 tests voor de scanner zelf, inclusief een test tegen
  de echte, huidige `src/data/tools/` (geeft nu een lege lijst, zoals gevraagd).

### Toelichting op een paar keuzes

- **Statuscodes in plaats van kant-en-klare tekst.** `terugverdientijd.status` is
  `'ok' | 'verdient-zich-niet-terug' | 'langer-dan-max'`, geen Nederlandse of Engelse zin. De
  exacte teksten uit de briefing ("in dit scenario verdient de investering zich niet terug",
  "langer dan 3 jaar") zijn voorgeschreven copy en horen bij de content van de pagina (Fase 3),
  niet bij deze taalneutrale rekenmodule die ook de EN-pagina moet bedienen.
- **Eigen formatter, niet de bestaande `formatEur` uit `src/data/prijzen.ts`.** Die bestaande
  functie zet geen spatie na € voor NL (`€7.000`), maar deze briefing vraagt juist wel een spatie
  (`€ 12.420`, sectie "Gedrag"). Om `prijzen.ts` niet aan te raken (bestaand bestand, akkoordplichtig,
  en dat zou bovendien de prijspagina's een andere notatie geven) is er een nieuwe, aparte
  `formatEuro` in de rekenmodule gekomen.
- **Geen aanname over integer-invoer toegevoegd.** "Aantal medewerkers" is in de briefing niet
  expliciet als geheel getal gespecificeerd; de validatie toetst daarom alleen de grenzen
  (1-10.000) en niet of de waarde een geheel getal is, om niets te verzinnen dat niet in de
  briefing staat.

### Wat ik zelf heb getest (testuitvoer, letterlijk)

```
> freelanceaiconsultant-site@0.1.0 test
> node --test scripts/*.test.mjs

(... bestaande tests uit scripts/*.test.mjs, ongewijzigd en nog steeds groen ...)

▶ rekenvoorbeeld uit de briefing (tabel in sectie "Rekenmodel")
  ✔ voorzichtig (20%): 138 uur, bruto 6.210, netto jaar 1 -1.590, 16,3 maanden, netto 3 jaar 7.230 (0.4957ms)
  ✔ realistisch (40%): 276 uur, bruto 12.420, netto jaar 1 4.620, 6,8 maanden, netto 3 jaar 25.860 (0.0999ms)
  ✔ ambitieus (60%): 414 uur, bruto 18.630, netto jaar 1 10.830, 4,3 maanden, netto 3 jaar 44.490 (0.0857ms)
  ✔ berekenAlleScenarios geeft alle drie de scenarios in een keer, met dezelfde waarden (0.082ms)
  ✔ ambitieus begrenst het deel AI op 90 procent (open beslissing 4) (0.0702ms)
✔ rekenvoorbeeld uit de briefing (tabel in sectie "Rekenmodel") (1.3563ms)
▶ meerdere processen opgeteld
  ✔ bespaardeUrenTotaal en besparingBrutoTotaal zijn de som over alle processen (0.0813ms)
✔ meerdere processen opgeteld (0.1344ms)
▶ randgeval: geen kosten ingevuld
  ✔ zonder eenmaligeKosten en doorlopendeKostenPerMaand: alleen uren en bruto, netto/terugverdientijd zijn null (0.6577ms)
  ✔ alleen doorlopendeKostenPerMaand ingevuld (eenmalig leeg): heeftKosten is toch true (0.2255ms)
✔ randgeval: geen kosten ingevuld (0.9973ms)
▶ randgeval: netto per maand nul of negatief
  ✔ nettoPerMaand exact nul: "verdient-zich-niet-terug", geen maandenwaarde (0.1025ms)
  ✔ nettoPerMaand negatief: "verdient-zich-niet-terug", geen maandenwaarde (0.1139ms)
✔ randgeval: netto per maand nul of negatief (0.2717ms)
▶ randgeval: terugverdientijd boven 36 maanden
  ✔ precies 36 maanden telt nog als "ok" (0.0821ms)
  ✔ net boven 36 maanden geeft "langer-dan-max", geen maandenwaarde (0.0363ms)
✔ randgeval: terugverdientijd boven 36 maanden (0.1878ms)
▶ randgeval: ongeldige of lege verplichte invoer
  ✔ ontbrekend verplicht veld (urenPerWeek) geeft een VERPLICHT-fout bij het juiste veld en de juiste procesindex (0.1601ms)
  ✔ een geldige invoer geeft geen fouten (0.3247ms)
  ✔ valideerProces controleert alle vier de velden van een proces tegelijk (0.0578ms)
  ✔ aantal processen op de grens (1 en 8) is geldig, erbuiten (0 en 9) geeft een fout op aantalProcessen (0.104ms)
  ✔ optionele kostenvelden mogen leeg zijn, maar niet negatief (0.0463ms)
✔ randgeval: ongeldige of lege verplichte invoer (0.7561ms)
▶ invoer op en net buiten de grenzen
  ✔ medewerkers: de ondergrens (1) is geldig, net eronder is TE_LAAG (0.0924ms)
  ✔ medewerkers: de bovengrens (10000) is geldig, net erboven is TE_HOOG (0.0754ms)
  ✔ urenPerWeek: de ondergrens (0.5) is geldig, net eronder is TE_LAAG (0.0383ms)
  ✔ urenPerWeek: de bovengrens (60) is geldig, net erboven is TE_HOOG (0.0308ms)
  ✔ kostenPerUur: de ondergrens (1) is geldig, net eronder is TE_LAAG (0.0244ms)
  ✔ kostenPerUur: de bovengrens (500) is geldig, net erboven is TE_HOOG (0.0189ms)
  ✔ deelAi: de ondergrens (5) is geldig, net eronder is TE_LAAG (0.0295ms)
  ✔ deelAi: de bovengrens (90) is geldig, net erboven is TE_HOOG (0.0202ms)
  ✔ werkwekenPerJaar: de ondergrens (1) is geldig, net eronder is TE_LAAG (0.0422ms)
  ✔ werkwekenPerJaar: de bovengrens (52) is geldig, net erboven is TE_HOOG (0.0304ms)
  ✔ eenmaligeKosten: de ondergrens (0) is geldig, net eronder is TE_LAAG (0.0226ms)
  ✔ doorlopendeKostenPerMaand: de ondergrens (0) is geldig, net eronder is TE_LAAG (0.0197ms)
✔ invoer op en net buiten de grenzen (0.5475ms)
▶ afronding: intern onafgerond, alleen format*-functies ronden af
  ✔ formatUren en formatEuro ronden pas af bij weergave, de ruwe waarde blijft onafgerond (0.1377ms)
✔ afronding: intern onafgerond, alleen format*-functies ronden af (0.1734ms)
▶ getalnotatie volgt de taal
  ✔ NL: duizendtallen met een punt, komma als decimaalteken, spatie na het euroteken (0.0715ms)
  ✔ EN: duizendtallen met een komma, punt als decimaalteken, geen spatie na het euroteken (0.0347ms)
  ✔ formatMaanden geeft null door als er geen maandenwaarde is (0.0216ms)
✔ getalnotatie volgt de taal (0.164ms)
ℹ tests 88
ℹ suites 9
ℹ pass 88
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 111.8955
```

88 tests in totaal (de 59 bestaande, ongewijzigde tests uit de rest van `scripts/*.test.mjs` plus
29 nieuwe), allemaal groen. `git status` na het schrijven van deze bestanden toont alleen nieuwe,
ongetrackte bestanden - geen enkel bestaand bestand is aangeraakt.

### Wat Dave handmatig moet controleren

- De inhoudelijke juistheid van het rekenvoorbeeld: de testwaarden zijn 1:1 overgenomen uit de
  briefing-tabel, maar een tweede blik op de aannames (vooral de scenariofactoren en de
  90%-begrenzing) blijft nuttig.
- De voorlopige `VOORBEELDPROCESSEN`-lijst in `savings-calculator-config.js` (nu 4 + "eigen
  naam", open beslissing 5 vraagt om 8-10).
- Of de statuscodes `ok` / `verdient-zich-niet-terug` / `langer-dan-max` een werkbare basis zijn
  voor de definitieve NL/EN-teksten in Fase 3.

### Resterende open punten (niet uitgevoerd, voorstel per punt - zie ook Fase 0 hierboven)

1. **Paginatype (open punt 2).** Voorstel blijft: een eigen `.astro`-pagina per taal (zoals de
   bestaande statische pagina's), niet in de `pages`-contentcollectie. Nodig vóór Fase 2 start.
2. **Route-"kind" in `routes.ts` (open punt 5).** Voorstel blijft: hergebruik `kind: 'static'`,
   geen nieuw `kind` verzinnen, tenzij Dave een apart `'tool'`-kind wil voor latere duidelijkheid.
   Nodig vóór Fase 2 de route-entry toevoegt.
3. **Exacte slug, H1, voorbeeldwaarden (kosten per uur / deel AI) en de definitieve
   procesenlijst (briefing, "Open beslissingen voor Dave", punten 1, 3, 5).** Nog open, nodig
   vóór Fase 2.
4. **Interne links vanaf bestaande pagina's (briefing, sectie "Interne links").** Met opzet nog
   niet onderzocht; apart, akkoordplichtig voorstel voor Fase 3.

Geen van deze blokkeert het starten van Fase 2 aan de kant van de rekenlogica zelf - ze bepalen
wel de exacte inhoud van de pagina, route en voorbeeldwaarden die Fase 2 bouwt.

## Fase 2 - Tool en pagina

Besluiten van Dave bij de start van deze fase (zie chatgeschiedenis) lossen de resterende open
punten 1-3 hierboven op: hoofdzoekterm en slug `ai-roi-calculator` (beide talen) onder een nieuwe
sectie "tools", voorlopige H1's, eigen `.astro`-pagina's buiten de contentcollectie, euro-notatie
zonder spatie (zoals `formatEur`), voorbeeldinvoer 3/5/45/40%, en de procesenlijst uit punt 7. Punt
4 (interne links vanaf bestaande pagina's) blijft bewust open voor Fase 3.

### Toegevoegde en gewijzigde bestanden

Nieuw:
- `src/data/tools/ai-roi-calculator.nl.js`, `src/data/tools/ai-roi-calculator.en.js` - alle
  teksten per taal (hero, labels, foutmeldingen, scenario's, resultaten, grafiek, "Zo is dit
  berekend", uitleg, FAQ, CTA, print, noscript). Niets hardcoded in de componenten.
- `src/components/SavingsCalculatorProcessRow.astro` - één proces-invoerrij (fieldset), gebruikt
  zowel live (voorbeeld, vooraf ingevuld) als in een `<template>` voor het klonen van extra rijen.
- `src/components/SavingsCalculator.astro` - het formulier, de scenario-tabs, de live uitkomst,
  de SVG-grafiek, het "Zo is dit berekend"-blok en de printknop. Vanilla JS in een
  `<script type="module">`, importeert alleen uit `src/lib/savings-calculator.js` en
  `savings-calculator-config.js`. Geen framework, geen externe requests, geen localStorage/cookies.
- `src/pages/tools/ai-roi-calculator.astro` (EN, root) en
  `src/pages/nl/tools/ai-roi-calculator.astro` (NL) - de paginaschil: BaseLayout, PageHero,
  SavingsCalculator, CTA naar de AI Readiness Assessment + contactknop, uitlegsectie, FAQ
  (Accordion). Geen nieuw hoofdnav-item, geen links vanaf bestaande pagina's.

Gewijzigd (met uitdrukkelijke toestemming vooraf, zie open besluit 4 hierboven):
- `src/data/routes.ts` - alleen toegevoegd, geen bestaande regel gewijzigd. Diff:

  ```diff
  --- a/src/data/routes.ts
  +++ b/src/data/routes.ts
  @@ -12,7 +12,12 @@ import { isValidHref as _isValidHref } from '../../scripts/href-validation.mjs';
   import { site } from './site.js';
   export type { Locale };

  -export type RouteKind = 'static' | 'content' | 'service' | 'case' | 'article';
  +// 'tool': interactieve, client-side rekentools (planning/Claude Code briefing 01 -
  +// AI-besparingsdashboard.md), buiten de 'pages'-contentcollectie en buiten Sveltia CMS. Eigen
  +// kind i.p.v. 'static' hergebruiken, zodat latere tools (finance-demo, cv-demo) herkenbaar
  +// gegroepeerd blijven; verandert niets aan bestaand gedrag (src/lib/sitemap.ts behandelt elk
  +// niet-'content'/'article'/'service'/'case'-kind al gelijk, via dezelfde generieke lastmod-fallback).
  +export type RouteKind = 'static' | 'content' | 'service' | 'case' | 'article' | 'tool';

   export interface RouteEntry {
     id: string;
  @@ -209,6 +214,11 @@ export const routes: RouteEntry[] = [
     // 404 is infrastructuur, geen content: bestaat in elke taal vanaf fase 1.
     r('404', 'static', '/404', '/404', { liveEn: true }),

  +  // Tools (nieuwe sectie, interactieve demo's - planning/Claude Code briefing 01 -
  +  // AI-besparingsdashboard.md). 'tools' is bewust hetzelfde segment in beide talen, net als het
  +  // bestaande cluster C3-05 (/ai-automatisering/ai-tools, /ai-automation/ai-tools) al doet.
  +  r('tool-ai-roi-calculator', 'tool', '/tools/ai-roi-calculator', '/tools/ai-roi-calculator', { liveEn: true }),
  +
     // Diensten (leaf-slug blijft gelijk, alleen het segment 'diensten' -> 'services')
     r('svc-ai-readiness-assessment', 'service', '/diensten/ai-readiness-assessment', '/services/ai-readiness-assessment', { liveEn: true }),
     r('svc-ai-strategy-sprint', 'service', '/diensten/ai-strategy-sprint', '/services/ai-strategy-sprint', { liveEn: true }),
  ```

  Reden voor een nieuw `kind: 'tool'` in plaats van `'static'` hergebruiken: `src/lib/sitemap.ts`
  grep ik erop na - dat bestand kijkt alleen naar `kind` voor `'content'/'article'/'service'/'case'`;
  elk ander kind (dus ook `'tool'`, net als `'static'` nu al) valt in dezelfde generieke
  lastmod-fallback. Het nieuwe kind verandert dus aantoonbaar niets aan bestaand gedrag en geeft
  toekomstige tools wel een eigen, herkenbare groepering.

`scripts/savings-calculator.test.mjs` en `scripts/check-tool-content.test.mjs` (Fase 1) zijn in
deze fase licht aangepast: de euro-notatietests volgen nu `formatEuro` zonder spatie (zie
hieronder), en de contentscanner-test die "een lege map" aannam is herschreven omdat
`src/data/tools/` nu echte content bevat.

### Belangrijke keuzes en toelichting

- **Euronotatie:** `formatEuro` in `src/lib/savings-calculator.js` is aangepast van een spatie na
  het euroteken (Fase 1) naar geen spatie, exact zoals `formatEur` in `src/data/prijzen.ts` al
  doet voor de rest van de site (`€1.234` NL, `€1,234` EN). `formatEur` zelf wordt niet
  geïmporteerd: dat bestand bevat ook Dave's eigen dagtarieven, en die horen niet in de
  publieke clientbundel van deze tool terecht te komen (harde regel 2).
- **Grafiekfunctie toegevoegd aan de Fase 1-module.** `berekenCumulatieveReeks()` is nieuwe, pure
  rekenlogica voor de 36-maanden-grafiek en hoort dus in `savings-calculator.js`, niet in het
  component. Eigen tests (zie testuitvoer), inclusief het wiskundig sluitende controlepunt dat
  maand 36 exact `netto3Jaar` oplevert.
- **Teksten voor het script:** het component geeft alleen de teksten die de JavaScript nodig
  heeft om dynamische berichten samen te stellen (veldlabels, foutsjablonen, de
  terugverdientijd-statusteksten, het grafiek-tekstalternatief) mee via één
  `data-strings`-attribuut (JSON, automatisch HTML-geëscaped door Astro). Al het overige staat al
  statisch, server-gerenderd op de pagina.
- **Validatie en foutmeldingen blijven gescheiden:** `valideerInvoer`/`valideerProces` (Fase 1)
  geven taalneutrale foutcodes terug; de content-bestanden leveren de NL/EN-teksten; het
  scriptblok in `SavingsCalculator.astro` doet de samenvoeging. Zo blijft de rekenmodule
  herbruikbaar en de content vervangbaar.
- **Toegankelijkheid:** elke proces-rij (ook de eerste, server-gerenderde) krijgt pas bij
  initialisatie in het script een uniek `id` voor de foutmelding + `aria-describedby`, zodat
  gekloonde `<template>`-rijen nooit een dubbel `id` erven. De live uitkomst en grafiek staan in
  een `aria-live="polite"`-regio; de scenario-knoppen gebruiken `role="group"` + `aria-pressed`;
  de SVG heeft `role="img"` met een gegenereerd tekstalternatief.
- **Geen los "printoverzicht"-blok gebouwd.** In plaats daarvan: een `@media print`-regel
  verbergt navigatie, scenario-knoppen en de wijzig-/verwijderknoppen, en laat de ingevulde
  invoervelden, de uitkomst, de grafiek en het "Zo is dit berekend"-blok (met de aannames) gewoon
  staan. Eén los tekstregeltje met titel + datum wordt door het script gezet. Dit dekt
  "invoer, uitkomst, aannames en datum, zonder navigatie" met beduidend minder code dan een
  dubbele samenvatting bijhouden.
- **URL-parameters:** elke geslaagde herberekening doet `history.replaceState` met de huidige
  invoer en het actieve scenario in de querystring (géén `pushState`, geen nieuwe
  historie-entries). Bij het laden van de pagina met zulke parameters wordt het formulier ermee
  gevuld. Geen localStorage, geen cookies - alles blijft in de URL en dus in de browser van de
  bezoeker.
- **Randgeval "geen uitkomst bij ongeldige invoer":** bij elke fout verbergt het script het hele
  uitkomstblok (`hidden`) en toont het de foutmelding bij het veld zelf, gekoppeld via
  `aria-describedby`. Dezelfde `hidden`-styling zorgt ook voor een nette no-JS-fallback: zonder
  JavaScript blijft het uitkomstblok verborgen en ziet de bezoeker alleen de `<noscript>`-melding.
- **Geen schema (structured data) toegevoegd.** BaseLayout's standaard `ProfessionalService`-schema
  blijft van kracht (default gedrag, niets aangepast); een eigen schema-type voor de tool is
  expliciet doorgeschoven naar Fase 3.
- **Titel/beschrijving:** `content.meta.title`/`content.meta.description` worden ongewijzigd als
  `<title>`/meta-description doorgegeven (niet met site.brand samengevoegd), omdat ze al volledig
  en binnen de 30-60/120-160-tekengrens zijn opgesteld. Voorlopig, Fase 3 bepaalt de definitieve
  tekst.

### Build- en checkuitvoer (letterlijk, samengevat waar herhalend)

`npm run build` - exit code 0. Beide nieuwe pagina's gebouwd:
```
▶ src/pages/nl/tools/ai-roi-calculator.astro
  └─ /nl/tools/ai-roi-calculator/index.html (+3ms)
▶ src/pages/tools/ai-roi-calculator.astro
  └─ /tools/ai-roi-calculator/index.html (+2ms)
```

`npm run check` (check-frontmatter-yaml, check-dist, check-sitemap, check-nulmeting(-en),
check-rag, check-overflow) - geen enkele fout. De enige vermeldingen die de nieuwe pagina's
betreffen zijn twee informatieve "let op"-regels (geen fout, geen afkeuring):
```
let op: /nl/tools/ai-roi-calculator heeft nog geen nulmeting (nl__tools__ai-roi-calculator.json)
let op: /tools/ai-roi-calculator heeft nog geen nulmeting (tools__ai-roi-calculator.json)
```
Dit is verwacht gedrag voor een gloednieuwe pagina (nog geen 0-meting vastgelegd) en blokkeert de
check niet. `check-overflow` (Playwright, 360/390/768px): "178 pagina's × 3 breedtes gecontroleerd,
0 met horizontale overflow" - de twee nieuwe pagina's zitten in die 178.

`npm test` (`node --test scripts/*.test.mjs`):
```
ℹ tests 92
ℹ suites 10
ℹ pass 92
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
```
92 = de 88 uit Fase 1 (met de euro-notatie- en contentscanner-aanpassingen hierboven) + 4 nieuwe
tests voor `berekenCumulatieveReeks`.

Extra, zelf uitgevoerde controle (geen onderdeel van de npm-scripts): `npm run preview` gestart,
beide pagina's via `curl` opgehaald en gecontroleerd op: correcte `<title>`/`<h1>`, geen letterlijke
tekst "undefined" in de HTML, aanwezigheid van `data-calc-root`/`data-strings` (correct
HTML-geëscaped), alle 3 scenario-knoppen, en precies 2 `data-proces-rij`-elementen (1 live + 1 in
het `<template>`). De preview-server is na deze controle gestopt.

### Wat Dave handmatig moet controleren

- **Visueel en interactief gedrag in de browser** - ik heb de pagina niet zelf in een echte
  browser met muis/toetsenbord gebruikt, alleen de gebouwde HTML statisch gecontroleerd. Open
  beide pagina's lokaal (zie hieronder) en test minstens: live herberekenen tijdens typen, een
  proces toevoegen/verwijderen (tot de grens van 8, vanaf 1 niet lager), de scenario-knoppen, de
  grafiek bij wel/geen kosten ingevuld, de "voorbeeld wissen"-knop, en het delen van een URL met
  parameters (kopieer de adresbalk na wat invoer, open in een nieuw tabblad).
- **Mobiel op 360px breedte** - `check-overflow` bevestigt geen horizontale scroll, maar niet of
  de knoppen/velden prettig te bedienen zijn op een klein scherm.
- **Toetsenbordnavigatie** - of de tab-volgorde door het formulier, de scenario-knoppen en de
  grafiek-link logisch aanvoelt, en of de foutmeldingen bij focus duidelijk genoeg zijn
  (aangekondigd via `aria-describedby`, niet via een losse live-regio).
- **Netwerkpaneel (DevTools)** - controleren dat er geen requests naar externe domeinen vertrekken
  en dat ingevulde waarden nergens in een request-payload terechtkomen (alles blijft client-side
  en in de URL van de eigen pagina).
- **Printweergave** (Ctrl/Cmd+P of de printknop) - of het resultaat leesbaar is zonder navigatie en
  zonder de interactieve knoppen.
- **Inhoudelijk:** de voorlopige H1's, meta title/description en CTA-tekst zijn markers voor Fase 3,
  nog niet definitief.

### Hoe lokaal te openen

```
npm run dev
```
en dan `http://localhost:4321/tools/ai-roi-calculator` (EN) of
`http://localhost:4321/nl/tools/ai-roi-calculator` (NL). Voor een productie-achtige build:
`npm run build` gevolgd door `npm run preview` (zelfde paden, poort 4321).

Geen push uitgevoerd; alles staat alleen op branch `tool-ai-besparingsdashboard`. Stop hier en
wacht op akkoord voordat Fase 3 start.

## Fase 3 - Content en SEO

Akkoord van Dave op Fase 2 ontvangen, met de definitieve zoektermen (zie hieronder). Alleen
Fase 3 is uitgevoerd; Fase 4 (tracking) is niet gestart en er is niet gepusht.

### Zoektermen (aangeleverd door Dave, 15 dec 2026)

- NL hoofdterm: "AI ROI calculator". Ondersteunend: "kosten besparen met AI", "ROI berekenen",
  "AI ROI".
- EN hoofdterm: "AI ROI calculator". Ondersteunend: "AI ROI", "AI cost savings", "automation ROI
  calculator".
- Verwerkt in H1 (al aanwezig sinds Fase 2), intro, de subkoppen "Zo berekent de AI ROI calculator
  je besparing" / "Hoe je de AI ROI calculator gebruikt", de FAQ-titel en vier van de zeven
  FAQ-vragen. Natuurlijk verwerkt (bijvoorbeeld "ROI berekent" als vervoeging, "met AI kunt
  besparen op kosten" als omgedraaide variant van de ondersteunende term) in plaats van letterlijk
  geforceerd, zoals de opdracht vroeg. "Besparingsdashboard" komt nergens op de pagina voor
  (handmatig nagelopen in beide contentbestanden).

### Toegevoegde en gewijzigde bestanden

Herschreven (definitieve tekst, Fase 2 had voorlopige tekst):
- `src/data/tools/ai-roi-calculator.nl.js`, `src/data/tools/ai-roi-calculator.en.js` - meta
  title/description, intro, subkoppen, FAQ uitgebreid van 5 naar 7 vragen, en een nieuwe
  `meerLezen`-sectie met drie interne links naar inzichtenartikelen. Alle overige sleutels
  (labels, foutmeldingen, scenario's, grafiek, "Zo is dit berekend"-stappen en -aannames) zijn
  ongewijzigd gebleven: die teksten stonden al goed en wijzigen was niet nodig.

Nieuw:
- `src/data/rag/blokken/tools-ai-roi-calculator.ts` (NL) en
  `src/data/rag/blokken/tools-ai-roi-calculator-en.ts` (EN) - het RAG-blok voor de tool (zie
  toelichting hieronder).
- `planning/voorstel-interne-links-ai-roi-calculator.md` - het voorstel voor links vanaf
  bestaande pagina's naar de tool (niet uitgevoerd, zie dat bestand).

Gewijzigd (alleen registraties, geen content):
- `src/data/rag/index.ts` - twee importregels en twee entries aan het eind van de `bronnen`-array
  toegevoegd (zie `git diff main -- src/data/rag/index.ts` hieronder); geen bestaande regel
  aangepast.
- `src/pages/tools/ai-roi-calculator.astro` en `src/pages/nl/tools/ai-roi-calculator.astro` -
  een `schema`-prop aan `BaseLayout` toegevoegd (breadcrumb + WebApplication + FAQ, zie
  hieronder), een nieuwe "Meer lezen"-sectie en de `<RagBlok>`-component. Geen van de
  Fase 2-secties (tool, CTA, uitleg, FAQ) is verwijderd of van plek veranderd.

`src/data/routes.ts` is in Fase 3 **niet** opnieuw gewijzigd (de route-regel van Fase 2 staat er
al); de `git diff main --stat` hieronder laat daarom alleen de Fase 2-wijziging aan dat bestand
zien, niets nieuws.

### RAG-blok: keuzes en onderbouwing

- **Type `kennisbank`.** Geen van de andere drie types (`dienst`, `dienstenoverzicht`, `case`)
  past: de tool is geen aanbod van Dave en geen klantcase. `kennisbank` is het enige type dat een
  vraag over de inhoud van een pagina toestaat zonder een dienst te hoeven koppelen.
- **Vraagkop: "Wat laat de AI ROI calculator bewust buiten beschouwing?"** Dit is een
  koop-/keuzevraag (iemand die de uitkomst wil interpreteren voordat hij een vervolgstap
  overweegt) die nog nergens anders op de pagina als kop staat; de vijf bestaande en twee nieuwe
  FAQ-vragen gaan over opslag, voorbeeldwaarden, garanties, het AI Readiness Assessment, delen,
  het aantal processen en vervanging van advies op maat. Geen overlap.
  EN: "What does the AI ROI calculator deliberately leave out?"
- **Geen getallen in het blok.** `planning/check-rag.mjs` eist dat elk getal in een RAG-blok
  letterlijk op de eigen pagina of in `src/data/prijzen.ts` staat. Om dat risico helemaal te
  vermijden bevat het blok bewust geen enkel cijfer (ook geen getalwoord als "acht"); de twee
  vervolgvragen gebruiken alleen "ja" met het woord "één" (dat telt niet mee als getal in de
  check, zie `src/lib/rag-tekst.js`).
- **`markup: true`.** De vraag en vervolgvragen van het blok komen daardoor ook in de bestaande
  FAQPage-structured-data van de pagina terecht (via `metRagVragen` in `BaseLayout.astro`, zonder
  dat ik die functie heb hoeven aanpassen).
- Build en `node planning/check-rag.mjs` bevestigen 0 fouten op beide nieuwe pagina's (zie
  uitvoer hieronder).

### Structured data: keuzes en onderbouwing

- **Breadcrumb** (`buildBreadcrumbList`, bestaande helper): Home → AI ROI calculator. Geen
  tussenliggende hub omdat er nog geen "tools"-navigatiepagina is (open beslissing 2 uit de
  briefing, nog niet genomen).
- **Nieuw type `WebApplication`** in plaats van het bestaande `ProfessionalService`-basisschema
  van `BaseLayout`. Onderbouwing (de briefing vroeg hier expliciet om): de pagina is aantoonbaar
  een interactieve, in de browser draaiende rekentool en geen adviesdienst of artikel; geen van
  de bestaande schema-patronen (`service`, `pricing`, `article`, `collection`) beschrijft dat
  correct. Alleen `name`, `url`, `description`, `applicationCategory` (`BusinessApplication`) en
  `operatingSystem`. **Geen** `offers`, `aggregateRating` of `review` (harde regel 3 van de
  briefing: geen prijzen, geen beloftes).
- **FAQPage** via de bestaande `buildFaqPageSchema`-helper, gevuld met de 7 FAQ-vragen van de
  pagina zelf (zelfde patroon als `[...slug].astro`). Het RAG-blok voegt zijn eigen vraag
  daaraan toe via `markup: true` (zie boven), niet via een aparte schema-node.

### Interne links vanaf de tool

- **AI Readiness Assessment en contact**: al aanwezig sinds Fase 2 (CTA en contactknop),
  ongewijzigd.
- **Drie inzichtenartikelen**, nieuw in Fase 3, in een "Meer lezen"-sectie na de FAQ:
  1. "De business case voor AI" (`/nl/inzichten/de-business-case-voor-ai` /
     `/insights/the-business-case-for-ai`) - laat zien hoe je de uitkomst van de calculator
     uitbreidt tot een onderbouwd voorstel.
  2. "Welke AI use cases leveren resultaat" (`/nl/inzichten/welke-ai-use-cases-leveren-resultaat`
     / `/insights/which-ai-use-cases-deliver-results`) - helpt bij het kiezen van de processen
     die je in de calculator invult.
  3. "Waarom AI pilots blijven steken" (`/nl/inzichten/waarom-ai-pilots-blijven-steken` /
     `/insights/why-ai-pilots-stall`) - zet de risico's op een rij die niet in de berekening
     zitten (sluit aan op de uitleg-sectie, "wat zit er niet in de uitkomst").
  Elke link komt uit `routeById(...)`, niet als handmatige string, zodat een dode link de build
  zou laten falen in plaats van onopgemerkt te blijven.
- **Links naar de tool vanaf bestaande pagina's**: apart voorstel, niet uitgevoerd, zie
  `planning/voorstel-interne-links-ai-roi-calculator.md` (harde regel 1).

### FAQ: van 5 naar 7 vragen

Twee nieuwe vragen toegevoegd (NL en EN), beide zonder prijzen, garanties of verzonnen cijfers:
"Hoeveel processen kan ik tegelijk doorrekenen met de AI ROI calculator?" (antwoord: tot acht,
bestaand configuratiegegeven, geen marktcijfer) en "Is de AI ROI calculator een vervanging voor
advies op maat?" (antwoord: nee, met een link-in-tekst naar het AI Readiness Assessment).

### Controles: letterlijke uitvoer

`node scripts/check-tool-content.mjs`:
```
Geen verboden patronen gevonden in de contentbestanden van de tool(s) (of de map bestaat nog niet).
```

`npm test` (`node --test scripts/*.test.mjs`): 92/92 geslaagd, 0 gefaald (ongewijzigd ten
opzichte van Fase 2; Fase 3 raakt geen rekenlogica).

`npm run build` (exit code 0): beide pagina's gebouwd, en de postbuild-keten
(`check-frontmatter-yaml`, `check-dist`, `check-sitemap`, `check-nulmeting`, `check-rag`) geeft
```
129 contentbestand(en) gecontroleerd op geldige front-matter-YAML, 0 probleem/problemen.
178 HTML-bestanden gecontroleerd, 0 probleem/problemen.
176 HTML-pagina's, 170 sitemap-URL's gecontroleerd, 0 probleem/problemen.
...
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
...
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
```
(de twee nieuwe pagina's krijgen alleen de verwachte, informatieve "let op: nog geen nulmeting"-
regel, geen fout.)

`npm run check` (voegt `check-nulmeting-en.mjs` en `check-overflow.mjs` toe aan de hierboven
genoemde keten), exit code 0:
```
82 EN-pagina's vergeleken met de nulmeting: 82 ongewijzigd, 0 met alleen toevoegingen, 0 met fouten.
...
178 pagina's × 3 breedtes gecontroleerd, 0 met horizontale overflow.
```

`git diff main --stat`:
```
 src/data/rag/index.ts |  4 +++-
 src/data/routes.ts    | 12 +++++++++++-
 2 files changed, 14 insertions(+), 2 deletions(-)
```
Beide gewijzigde bestanden zijn registraties (importeren/toevoegen aan een lijst), geen
contentbestand; `routes.ts` is de ongewijzigde Fase 2-wijziging. Alle overige bestanden in dit
diffoverzicht zijn nieuw en ongetrackt (zie `git status`), dus geen enkel bestaand contentbestand
is gewijzigd. Handmatig nagelopen: geen em dash, geen "20 jaar"/"20 years", geen prijs of
klantnaam van Dave in de nieuwe teksten.

### Wat Dave handmatig moet controleren

- De definitieve teksten zelf (hieronder ter review): toon, keywordgebruik, de twee nieuwe
  FAQ-vragen en de "Meer lezen"-sectie.
- Of de drie gekozen inzichtenartikelen en hun onderbouwing kloppen, en of het voorstel voor
  links vanaf bestaande pagina's (`planning/voorstel-interne-links-ai-roi-calculator.md`) de
  juiste pagina's en zinnen bevat.
- De gekozen structured-data-invulling: het nieuwe `WebApplication`-type en de
  breadcrumb-opbouw (Home → AI ROI calculator, zonder tussenliggende hub).
- De RAG-blokkeuzes: de vraagkop, of de twee vervolgvragen echte twijfels van bezoekers zijn, en
  of `type: 'kennisbank'` de juiste keuze blijft zodra er meer tools bijkomen.
- Visuele controle van de nieuwe "Meer lezen"-sectie in de browser (alleen statisch gecontroleerd
  in de gebouwde HTML, niet zelf met een browser geopend deze fase).

Nog geen tracking-events toegevoegd (Fase 4). Geen push uitgevoerd; alles staat alleen op branch
`tool-ai-besparingsdashboard`. Stop hier en wacht op akkoord voordat Fase 4 start.

## Herstelpunten op Fase 3 (voor akkoord Fase 4)

Dave gaf twee herstelpunten, beide doorgevoerd vóór het akkoord op Fase 4:

1. NL meta title bevatte de samenstelling "AI-besparing" (een woord dat niemand zoekt). Titel
   gewijzigd naar `AI ROI calculator: bereken wat AI oplevert` (42 tekens). De meta description
   is herschreven zodat "kosten besparen met AI" er natuurlijk in staat (122 tekens). De
   samenstelling kwam verder nergens in de zichtbare NL-teksten voor, alleen in een
   code-commentaarregel die naar de briefing zelf verwijst (niet gerenderd).
2. Beide taalversies linken al via `routeById('svc-ai-readiness-assessment')` en
   `routeById('contact')` naar de AI Readiness Assessment en naar contact - behalve de
   contactlink op de NL-pagina, die nog hardcoded `/nl/contact` was. Gefixt: ook die loopt nu via
   `routeById('contact')`, gelijk aan de EN-pagina.

Daarna opnieuw gecontroleerd: `check-tool-content` schoon, 92/92 tests, build/`check`-exit 0.
Dave's akkoord: "Akkoord op de herstelpunten van Fase 3. Voer nu Fase 4 uit."

## Fase 4 - Tracking en eindcontrole

### Drie controles vooraf

**1. Nulmeting op main.** De build meldt op deze branch "93 pagina's vergeleken met de
nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten." Dezelfde check gedraaid in
een losse, geïsoleerde worktree van `main` (schone `npm install`, geen gedeelde `node_modules`)
geeft exact dezelfde regel. `main`'s laatste commit is bovendien precies het vertakpunt van deze
branch (`git merge-base main HEAD` == `main`'s HEAD). Conclusie: dit getal is een bestaand
kenmerk van de repo, niet veroorzaakt door deze branch.

**Incident tijdens deze controle.** Bij het opruimen van de eerste tijdelijke worktree gebruikte
ik een Windows-junction om `node_modules` te delen. `git worktree remove` liep daarbij vast en
had, vóórdat de foutmelding verscheen, al delen van de echte, gedeelde `node_modules/.bin` en
`node_modules/@astrojs` van de hoofdwerkmap gewist (git's recursieve delete volgde de junction
naar binnen). Zelf opgemerkt doordat `npm run dev` daarna "'astro' is not recognized" gaf, oorzaak
gevonden, hersteld met `npm install` (niet-versiebeheerde map, geen git-historie of broncode
geraakt). Daarna build en tests opnieuw gecontroleerd: groen. Voor de herhaalcontrole op `main`
is een tweede worktree gebruikt zonder junction - geen probleem meer.

**2. Scanfout dev-server.** De melding voor `SavingsCalculator.astro` is nu weg. Oorzaak:
Vite/esbuild's snelle dependency-scanner zoekt naïef naar de eerste letterlijke tekst `<script`
om een inline script te vinden, geen echte HTML-parsing. In `SavingsCalculator.astro` stond die
tekenreeks ook in een code-commentaarregel vóór de echte `<script>`-tag, waardoor de scanner daar
verkeerd begon te lezen. Op `main`, ongewijzigd, heeft `ContactFormEn.astro` precies hetzelfde
probleem, om dezelfde reden (een commentaarregel met de tekst "inline `<script>` bytes are
checked..."), bevestigd door `npm run dev` in een schone worktree van `main`.
- `SavingsCalculator.astro`: tekst-only fix - "`<script>`-blok" → "script-blok" in de
  commentaarregel. Geen gedragswijziging.
- `ContactFormEn.astro`: **niet gewijzigd**, zoals gevraagd. De melding is dev-only en
  cosmetisch: `npm run build` faalt er nooit op en de dev-server blijft gewoon pagina's serveren
  (bevestigd met directe requests, telkens 200). Ze verschijnt bovendien niet bij elke
  `npm run dev`, alleen wanneer Vite's eigen dependency-cache ongeldig wordt (bijvoorbeeld na een
  `npm install`) - niet bij elke poging reproduceerbaar. Zelfde eenregelige aanpassing lost het
  ook daar op, mocht Dave dat ooit willen.

**3. Reviewteksten.** Alle zichtbare teksten per taal staan in
`planning/review-teksten-ai-roi-calculator.md`, met het linkvoorstel eronder.

### Tracking - vijf nieuwe events

Naamgeving volgt de bestaande stijl uit `planning/analytics-events.md` (snake_case,
Engelstalige eventnamen zoals `cta_click`/`contact_click`/`generate_lead`), niet de Nederlandse
omschrijving uit de briefing letterlijk. Alles leeft in `src/components/SavingsCalculator.astro`
(geen wijziging nodig in `AnalyticsEvents.astro` - zelfde patroon als eerder besloten in Fase 2:
een eigen `dataLayer.push(...)` direct in het scriptblok van de toolcomponent). Elke push bevat
zijn eigen `window.dataLayer = window.dataLayer || [];`, gelijk aan het bestaande patroon in
`ContactForm.astro`/`ContactFormEn.astro`.

| Event | Wanneer | Parameters |
|---|---|---|
| `tool_started` | Eerste keer dat de invoer geldig is (ook de vooringevulde voorbeeldinvoer telt mee), 1x per paginabezoek. | `language` |
| `tool_result_shown` | Zelfde moment als `tool_started` in deze versie van de tool. Los event omdat beide momenten in een latere versie uit elkaar kunnen lopen. | `language`, `process_count` |
| `tool_scenario_changed` | Klik op een ander scenario-tabblad dan het actieve. | `language`, `scenario` |
| `tool_process_added` | Klik op "Proces toevoegen" (niet bij rijen die al op de pagina staan, ook niet uit een gedeelde link). | `language`, `process_count` |
| `tool_print_view_opened` | Klik op de printknop, vóór `window.print()`. | `language`, `process_count`, `scenario` |

Bijvangst: de klik op een al actief scenario-tabblad doet nu niets meer (voorheen herberekende
dat zinloos opnieuw) - geen zichtbare gedragswijziging, wel nodig om te voorkomen dat
`tool_scenario_changed` vuurt zonder dat er iets wisselt.

Nooit meegestuurd: invoerwaarden (medewerkers, uren, kosten, AI-percentage, proces- of
eigennaam), uitkomsten (bespaarde uren, besparing, terugverdientijd) of een URL/querystring.
Bewezen met een nieuwe test die de daadwerkelijke component-bron scant op elke `dataLayer.push`
en elke sleutel daarin toetst aan een whitelist van vier namen (`event`, `language`,
`process_count`, `scenario`) - zie "Eindcontrole" hieronder.

**Consent Mode v2.** Zelfde architectuur als de vier bestaande events: altijd pushen naar de
dataLayer, nooit een consent-check in dit script. GTM's eigen Consent Mode-instelling op de tag
bepaalt of een event GA4 bereikt en of er cookies bij geplaatst worden - dat geldt al voor
`cta_click`/`contact_click`/`generate_lead` en geldt straks ook voor deze vijf, zodra Dave ze
onder dezelfde GA4-configuratietag zet.

**Risico `page_location` bij een gedeelde link.** De tool zet scenario en invoer in de URL
(`?s=...&p0_naam=...` enzovoort) zodat een bezoeker de berekening kan delen. Geen van de vijf
nieuwe events stuurt die URL mee. Maar opent iemand een gedeelde link, dan staat de querystring
al in de adresbalk vóórdat de tool-JS iets doet - en GA4's automatische `page_view` bij het laden
van het GTM-script leest `page_location` rechtstreeks uit `window.location`. Die ene
automatische pageview kan dus de gedeelde invoerwaarden alsnog meesturen, inclusief een
eventueel ingevulde eigen proces-naam (`p0_eigen`). Dit is geen gedrag van een los event en dus
niet vanuit de component op te lossen - zie "Wat Dave zelf in GTM moet inrichten" hieronder voor
de oplossing.

`AnalyticsEvents.astro` is niet gewijzigd. `planning/analytics-events.md` is additief bijgewerkt
(één bestaande zin uitgebreid met de naam van het nieuwe bestand, en een nieuwe sectie
toegevoegd onderaan vóór "Niet geïmplementeerd") - zie de git-diff hieronder.

### Wat Dave zelf in GTM moet inrichten

1. **Vijf custom-event-triggers**, één per eventnaam uit de tabel hierboven
   (`tool_started`, `tool_result_shown`, `tool_scenario_changed`, `tool_process_added`,
   `tool_print_view_opened`).
2. **Variabelen:** Data Layer Variable voor `language`, `process_count` en `scenario` (als die
   nog niet bestaan).
3. **Vijf GA4-eventtags**, elk met dezelfde eventnaam als de trigger en de kolommen uit de tabel
   als parameter. Geen van de vijf hoeft een key event te worden; dat blijft `generate_lead`.
4. **Verplicht vóór livegang: `page_location` overschrijven voor de twee tool-URL's.** Op de
   GA4-configuratietag, onder "Fields to Set", `page_location` overschrijven met een Custom
   JavaScript-variabele die alleen voor de paden `/tools/ai-roi-calculator` en
   `/nl/tools/ai-roi-calculator` de parameters `s`, `ww`, `ek`, `dk`, `pn` en `p0_naam` t/m
   `p7_d` (acht processen, zes velden per proces) uit de URL verwijdert, en de rest van de URL
   (en eventuele `utm_`-parameters op andere pagina's) ongemoeid laat. Zonder deze stap kan een
   bezoeker die een gedeelde berekeningslink opent, zijn ingevulde cijfers alsnog in het
   automatische `page_view`-event terugzien in GA4.

**Testen in GTM-preview:**
1. GTM-preview starten, naar `/tools/ai-roi-calculator` of `/nl/tools/ai-roi-calculator` surfen.
2. Bij het laden verschijnt (na de vooringevulde voorbeeldinvoer) `tool_started` en
   `tool_result_shown` in de preview-tijdlijn, met alleen `language` respectievelijk `language`
   + `process_count` als variabelen - controleer dat er geen ander veld bij staat.
3. Klik op een ander scenario-tabblad: `tool_scenario_changed` verschijnt met het nieuwe
   `scenario`. Klik nogmaals op hetzelfde tabblad: er verschijnt niets.
4. Klik op "Proces toevoegen": `tool_process_added` met het nieuwe `process_count`.
5. Klik op de printknop: `tool_print_view_opened`, dan pas de browser-printdialoog.
6. Open de pagina met een eerder gedeelde link (met `?s=...&p0_...` in de URL) en controleer in
   de preview het automatische `page_view`-event: `page_location` mag geen van die parameters
   bevatten zodra punt 4 hierboven is ingericht.
7. Cookiebanner weigeren en de stappen 2-5 herhalen: dezelfde events verschijnen nog steeds in
   de dataLayer-preview (dat hoort zo), maar controleer in GTM dat de GA4-tags zelf niet vuren
   (of zonder `analytics_storage: granted` geen cookie zetten) - gelijk aan het bestaande gedrag
   bij `cta_click`.

### Eindcontrole

**Test die bewijst dat geen event een invoerwaarde, uitkomst of URL bevat:**
`scripts/savings-calculator-tracking.test.mjs` (nieuw) scant de brontekst van
`SavingsCalculator.astro` zelf (geen herimplementatie) op elke `window.dataLayer.push(...)`-call,
en toetst élke sleutel daarin aan een whitelist van vier namen. Een losse test bevestigt dat alle
vijf eventnamen aanwezig zijn, en een losse test doorzoekt elk blok letterlijk op de naam van elk
invoerveld, elk uitkomstveld en op `location.`/`page_location`/`url:`/`href`. Een vierde test
bevestigt dat `AnalyticsEvents.astro` (de bestaande `cta_click`/`contact_click`) ongewijzigd drie
push-calls heeft, zonder URL.

```
$ node scripts/check-tool-content.mjs
Geen verboden patronen gevonden in de contentbestanden van de tool(s) (of de map bestaat nog niet).

$ npm test
ℹ tests 96
ℹ suites 10
ℹ pass 96
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

$ npm run build
...
129 contentbestand(en) gecontroleerd op geldige front-matter-YAML, 0 probleem/problemen.
178 HTML-bestanden gecontroleerd, 0 probleem/problemen.
176 HTML-pagina's, 170 sitemap-URL's gecontroleerd, 0 probleem/problemen.
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
(exit 0)

$ npm run check
...
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
  let op: /admin heeft nog geen EN-nulmeting (admin.json)
  let op: /tools/ai-roi-calculator heeft nog geen EN-nulmeting (tools__ai-roi-calculator.json)
82 EN-pagina's vergeleken met de nulmeting: 82 ongewijzigd, 0 met alleen toevoegingen, 0 met fouten.
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
178 pagina's × 3 breedtes gecontroleerd, 0 met horizontale overflow.
(exit 0)
```

De twee "let op"-regels zijn informatief (nieuwe pagina's hebben nog geen nulmeting-snapshot),
geen fout - zelfde patroon als bij elke nieuwe pagina.

**`git diff main --stat` (letterlijk):**

```
 planning/analytics-events.md | 42 +++++++++++++++++++++++++++++++++++++++++-
 src/data/rag/index.ts        |  4 +++-
 src/data/routes.ts           | 12 +++++++++++-
 3 files changed, 55 insertions(+), 3 deletions(-)
```

Drie bestaande, getrackte bestanden gewijzigd, alle drie additief (zie de diff van
`planning/analytics-events.md` hierboven in deze sectie; `src/data/rag/index.ts` en
`src/data/routes.ts` zijn ongewijzigd sinds Fase 3, al eerder als puur additief gecontroleerd).
`AnalyticsEvents.astro` en `ContactFormEn.astro` zijn niet aangeraakt. Alle overige bestanden in
de diff (niet getoond in `--stat` tegen main, want nieuw) zijn nieuwe, eigen bestanden van deze
branch.

### Livegang-checklist (voor Dave, bij merge naar main)

1. **Wat er gebeurt bij de merge:** twee nieuwe pagina's gaan live,
   `/tools/ai-roi-calculator` (EN) en `/nl/tools/ai-roi-calculator` (NL), plus één nieuwe
   route-regel (`kind: 'tool'`) in `src/data/routes.ts` en twee nieuwe RAG-blokken in de
   bestaande RAG-databron. Geen bestaande pagina verandert van inhoud; de twee bestaande
   documentatiebestanden (`src/data/rag/index.ts`, `planning/analytics-events.md`) krijgen alleen
   extra regels.
2. **Direct na de merge op main controleren:**
   - Beide tool-URL's laden zonder console-fouten, in beide talen.
   - Sitemap (`/sitemap.xml` en `/nl/sitemap.xml`) bevat de twee nieuwe URL's.
   - De vijf nieuwe events en de twee bestaande GTM-onderdelen hierboven ("Wat Dave zelf in GTM
     moet inrichten") zijn ingericht en getest in GTM-preview vóórdat de merge naar main gaat,
     niet pas erna - anders draait de tool live zonder dat er iets in GA4 binnenkomt.
   - Een eerste echte berekening met eigen cijfers (niet de voorbeeldinvoer) geeft een
     aannemelijke uitkomst.
   - De RAG-blokken verschijnen zichtbaar onderaan beide pagina's en tellen mee in de
     FAQPage-schema (te controleren met Google's Rich Results Test op beide URL's).
   - Na een paar dagen: in GA4 realtime of DebugView controleren of `tool_started` en
     `tool_result_shown` binnenkomen bij echt bezoek, en of `page_location` bij een gedeelde
     link geen invoerwaarden toont (punt 4 van de GTM-inrichting).
3. **CMS-branch:** deze branch raakt geen CMS-beheerde content, dus geen `cms`-synchronisatie
   nodig vanuit deze wijziging zelf. Volg bij de merge gewoon de staande afspraak (`main` → `cms`
   gelijkzetten na de reguliere merge naar main), zoals bij elke merge.

Geen push, geen merge uitgevoerd. Alles staat alleen op branch `tool-ai-besparingsdashboard`.
Dave reviewt en merget zelf. Stop hier.

## Herstelpunt op Fase 4 - gedeelde berekening naar het URL-fragment

Probleem, door Dave aangedragen: de gedeelde berekening stond in de querystring
(`?s=...&p0_naam=...`), continu bijgewerkt tijdens het typen. Een querystring wordt wél
meegestuurd in elk HTTP-verzoek (dus in de nginx-toegangslogs) en wél in de `Referer`-header bij
een klik naar een andere site - in strijd met harde regel 5 (invoer verlaat de browser niet).

### Oplossing

1. **Nieuwe, pure module `src/lib/savings-calculator-share.js`**: `serialiseerNaarFragment`
   (scenario + invoer → fragment-payload, geen `?`, geen `#`, geen URL) en `parseerFragment`
   (fragment-payload → `{ scenario, werkwekenPerJaar, eenmaligeKosten,
   doorlopendeKostenPerMaand, processen }`, of `null` bij een structureel onbruikbaar fragment).
   Zelfde veldafkortingen als voorheen (`s`, `ww`, `ek`, `dk`, `pn`, `p{i}_naam/eigen/m/u/k/d`),
   nu alleen na `#`.
2. **`SavingsCalculator.astro`**: `bijwerkenUrl()` (die bij elke invoerwijziging de querystring
   herschreef) is verwijderd, niet vervangen door een fragment-equivalent - de adresbalk wordt
   tijdens het invullen nergens meer geschreven. `laadVanUrl()` (las `location.search`) is
   vervangen door `laadVanFragment()`: leest alleen `location.hash`, en verwijdert die meteen met
   `history.replaceState(null, '', location.pathname)` - bruikbaar of niet. Een link met de oude
   querystring-vorm wordt genegeerd (nooit gelezen), zonder fout: valt terug op het voorbeeld,
   zoals elke andere lege eerste lading.
3. **Nieuwe deelknop** ("Kopieer deelbare link", naast de printknop): bouwt pas bij de klik zelf
   de link (`origin + pathname + '#' + fragment`) en kopieert die via de Clipboard API. Lukt het
   kopiëren niet (oudere browser, geen toestemming), dan toont een statustekst de link zelf om
   handmatig te selecteren - geen stille mislukking.
4. **Onbekende of gemanipuleerde fragmentwaarden.** Een ontbrekend of ongeldig aantal processen
   (`pn` buiten 1-8, geen geheel getal, afwezig) maakt het hele fragment onbruikbaar: terug naar
   het voorbeeld, geen fout. Een onbekend `naamId` (bijvoorbeeld door knoeien met de link) valt
   terug op het eerste bekende proces - dat is geen cijfermatige validatiefout, dus niet iets wat
   `valideerInvoer` al afvangt. Een onbekend scenario wordt genegeerd (het huidige scenario blijft
   staan). Alle overige, cijfermatige velden (medewerkers, uren, kosten, AI-percentage,
   werkweken, eenmalige/doorlopende kosten) komen ongefilterd mee als string en lopen daarna door
   exact dezelfde `leesGetal()`/`valideerInvoer()` als gewone invoer - een gemanipuleerd
   `kostenPerUur=abc` in de link geeft dus dezelfde foutmelding als zelf "abc" intypen, niet een
   stille correctie.
5. Canonical en hreflang blijven ongewijzigd: die worden al opgebouwd uit `location.pathname`
   via de bestaande routing (`BaseLayout.astro`/`routes.ts`), nooit uit `location.search` of
   `location.hash` - geen aanpassing nodig.
6. **Privacytekst.** De hero-tekst ("Alles rekent in je browser: je invoer wordt nergens
   opgeslagen of verstuurd") klopte en klopt nog steeds, in beide talen - geen wijziging nodig.
   Wel gewijzigd: de FAQ "Kan ik de berekening bewaren of delen?" beloofde "je invoer staat in de
   link in de adresbalk", wat met deze aanpassing niet meer klopt (de adresbalk blijft nu schoon
   tot de klik op de deelknop). Herschreven naar de nieuwe werking, in beide talen. Nieuwe
   labels toegevoegd aan `src/data/tools/ai-roi-calculator.{nl,en}.js`: `labels.deelKnopLabel`,
   `labels.deelGekopieerd`, `labels.deelMislukt`.
7. **GTM-lijst bijgewerkt** in `planning/analytics-events.md`: de override van `page_location`
   blijft staan als extra controle (nu uitgebreid met `page_referrer`), met uitleg waarom - een
   fragment zit wel in `location.href` tot de component het verwijdert, dus een race met GTM's
   eigen automatische `page_view` is niet uit te sluiten, al raakt dat nooit meer een server-log
   of een andere site. Teststap toegevoegd: een gedeelde link openen met GTM-preview aan en de
   payload van dat ene `page_view`-event controleren op een `#` of fragment-parameter.

### Tests (nieuw: `scripts/savings-calculator-share.test.mjs`, 10 tests)

- Serialiseren geeft een kale payload terug, nooit een "?"-string of een complete URL.
- Round-trip (serialiseren → parsen) geeft exact dezelfde invoer terug, inclusief een eigen
  procesnaam.
- Leeg/ontbrekend fragment, en elke vorm van een ongeldige `pn` (0, 9, "abc", "2.5", afwezig)
  geven `null`, zonder worp - ook bij een volledig kapotte/foutief gecodeerde string (`%ZZ`).
- Een onbekend/gemanipuleerd `naamId` valt terug op het eerste bekende proces, zonder fout.
- Een onbekend scenario wordt genegeerd (komt terug als `undefined`).
- Ontbrekende velden worden lege string, nooit `undefined` of een worp.
- Geldige waarden uit het fragment doorlopen `valideerInvoer()` (uit `savings-calculator.js`,
  niet herimplementeerd) zonder fouten - bewijst dat de fragment-waarden echt door dezelfde
  validatie gaan als gewone invoer.
- Een ongeldig getal (`kostenPerUur=abc`) en een getal buiten de grens
  (`medewerkers=99999`) in het fragment geven dezelfde foutcode (`VERPLICHT` respectievelijk
  `TE_HOOG`) als wanneer een bezoeker die waarde zelf intypt.

Dit bewijst ook de eis "geen invoer in `location.search` op enig moment": `serialiseerNaarFragment`
bouwt uitsluitend een fragment-payload (getest: geen `?`, geen `#` erin), en
`SavingsCalculator.astro` roept die alleen aan voor het fragment - er is geen enkele plek in de
component die nog naar `location.search` schrijft (bevestigd met een broncode-doorzoeking:
`bijwerkenUrl`/`laadVanUrl` bestaan niet meer, zie hieronder).

### Drie controles opnieuw gedaan (zoals gevraagd)

**1. Node_modules-incident, herstel en git-status.** Tijdens de eerdere Fase-4-controle (vóór
dit herstelpunt) gebruikte ik een Windows-junction om `node_modules` te delen bij het opruimen
van een tijdelijke worktree. `git worktree remove` liep vast en had, vóórdat de foutmelding
verscheen, al delen van de echte, gedeelde `node_modules/.bin` en `node_modules/@astrojs` van de
hoofdwerkmap gewist (git's recursieve delete volgde de junction naar binnen). Zelf opgemerkt
doordat `npm run dev` daarna "'astro' is not recognized" gaf. Hersteld met `npm install`
(niet `npm ci`, die liep destijds vast op een bestand dat nog vastzat aan een lopend
dev-server-proces van een andere, niet-gerelateerde worktree op dezelfde machine). Dit is een
niet-versiebeheerde map; er is geen git-historie of broncode geraakt.

`package.json` en `package-lock.json` zijn door dit incident en de rest van deze sessie niet
gewijzigd - letterlijk gecontroleerd:
```
$ git diff main --stat -- package.json package-lock.json
(geen uitvoer - geen verschil)
$ git status --short -- package.json package-lock.json
(geen uitvoer - geen wijziging)
```

Voor de twee latere, losse worktree-controles hieronder is steeds een schone `npm install`
gebruikt, zonder junction - geen probleem meer opgetreden.

**2. Nulmeting op main versus deze branch.** Bij de eerdere Fase-4-controle had ik alleen de
samenvattingsregel vergeleken ("93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met
alleen toevoegingen, 0 met fouten.") en die bleek op main identiek. Dave vroeg nu om deze
controle opnieuw te doen; daarbij viel op dat de volledige build-uitvoer, naast die ene regel,
ook tientallen informatieve "let op: X heeft nog geen nulmeting"-regels bevat - veel meer dan de
2 die ik eerder had genoemd (die 2 waren alleen de nieuwe tool-pagina's). Opnieuw gecontroleerd
in een schone worktree van main (`npm install`, geen junction):

- Deze branch: 85 "let op"-regels bij `npm run build` (87 bij `npm run check`, inclusief de
  EN-nulmeting).
- `main`, ongewijzigd: 83 "let op"-regels bij `npm run build` (84 bij `npm run check`).

Het verschil is exact 2 (3 bij `check`): precies de twee nieuwe tool-pagina's van deze branch
(NL + EN), die nog geen nulmeting-snapshot hebben omdat ze nieuw zijn. De overige 83 "let op"-
regels bestaan al op `main` zelf - een al bestaande achterstand (waarschijnlijk uit de
EN-launch-golf, commits als "i18n: EN approach page live" e.d.), niet veroorzaakt door deze
branch. De samenvattingsregel zelf blijft op beide exact gelijk: "93 pagina's vergeleken met de
nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten."

**3. Scanfout dev-server.** Ongewijzigd ten opzichte van de vorige controle: de melding voor
`SavingsCalculator.astro` blijft weg (opgelost door de tekst "`<script>`-blok" in de
commentaarregel te herschrijven naar "script-blok"). `ContactFormEn.astro` is nog steeds niet
aangeraakt; de melding is daar nog steeds aanwezig op `main`, dev-only en cosmetisch (`npm run
build` faalt er nooit op), en niet bij elke `npm run dev` reproduceerbaar. Voorstel ongewijzigd:
dezelfde eenregelige aanpassing lost het ook daar op, maar dat is aan Dave.

### Eindcontrole (letterlijk, na dit herstelpunt)

```
$ node scripts/check-tool-content.mjs
Geen verboden patronen gevonden in de contentbestanden van de tool(s) (of de map bestaat nog niet).

$ npm test
ℹ tests 106
ℹ suites 10
ℹ pass 106
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0

$ npm run build
...
129 contentbestand(en) gecontroleerd op geldige front-matter-YAML, 0 probleem/problemen.
178 HTML-bestanden gecontroleerd, 0 probleem/problemen.
176 HTML-pagina's, 170 sitemap-URL's gecontroleerd, 0 probleem/problemen.
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
(exit 0)

$ npm run check
...
82 EN-pagina's vergeleken met de nulmeting: 82 ongewijzigd, 0 met alleen toevoegingen, 0 met fouten.
178 pagina's × 3 breedtes gecontroleerd, 0 met horizontale overflow.
(exit 0)
```

**`git status --short` en `git diff main --stat` (letterlijk):**

```
$ git status --short
 M planning/analytics-events.md
 M src/data/rag/index.ts
 M src/data/routes.ts
?? "planning/Claude Code briefing 01 - AI-besparingsdashboard.md"
?? planning/decisions-besparingsdashboard.md
?? planning/review-teksten-ai-roi-calculator.md
?? planning/voorstel-interne-links-ai-roi-calculator.md
?? scripts/check-tool-content.mjs
?? scripts/check-tool-content.test.mjs
?? scripts/savings-calculator-share.test.mjs
?? scripts/savings-calculator-tracking.test.mjs
?? scripts/savings-calculator.test.mjs
?? src/components/SavingsCalculator.astro
?? src/components/SavingsCalculatorProcessRow.astro
?? src/data/rag/blokken/tools-ai-roi-calculator-en.ts
?? src/data/rag/blokken/tools-ai-roi-calculator.ts
?? src/data/tools/
?? src/lib/savings-calculator-config.js
?? src/lib/savings-calculator-share.js
?? src/lib/savings-calculator.js
?? src/pages/nl/tools/
?? src/pages/tools/

$ git diff main --stat
 planning/analytics-events.md | 61 +++++++++++++++++++++++++++++++++++++++++++-
 src/data/rag/index.ts        |  4 ++-
 src/data/routes.ts           | 12 ++++++++-
 3 files changed, 74 insertions(+), 3 deletions(-)
```

Drie bestaande, getrackte bestanden gewijzigd, alle drie additief. `AnalyticsEvents.astro`,
`ContactFormEn.astro`, `package.json` en `package-lock.json` zijn niet aangeraakt.

Geen push, geen merge. Alles staat alleen op branch `tool-ai-besparingsdashboard`. Dave reviewt
en merget zelf. Stop hier.

## Tekstronde na het herstelpunt (15 dec 2026)

Elf tekstcorrecties, vier verplicht en zeven verbeteringen, op `src/data/tools/ai-roi-calculator.{nl,en}.js`
en de twee `.astro`-paginabestanden. Per punt:

**1. FAQ 1 (privacy).** Nieuw antwoord in beide talen, letterlijk zoals aangeleverd. Gecontroleerd
tegen hero-intro en noscript:
- Hero-intro zei alleen dat *invoer* nergens wordt opgeslagen; FAQ 1 belooft nu ook dat
  *uitkomsten* niet worden opgeslagen. Om niet onvolledig te zijn t.o.v. de eigen FAQ, is de
  hero-intro in beide talen uitgebreid: NL "je invoer wordt nergens opgeslagen" → "je invoer en
  je uitkomsten worden nergens opgeslagen"; EN evenzo "your input" → "your input and your
  results". De EN-herformulering "Everything runs in your browser" (punt 10 was expliciet alleen
  NL) is daarbij niet aangepast, alleen de privacy-bijzin erachter.
- Noscript-tekst doet geen privacy-uitspraak: geen aanpassing nodig, in beide talen.

**2. Nieuwe aanname.** Toegevoegd als vierde item in `berekend.aannames` (voor de slotzin "is een
indicatie"), in beide talen, letterlijk zoals aangeleverd.

**3. FAQ 5, laatste zin.** Vervangen in beide talen, letterlijk zoals aangeleverd.

**4. Em dash/en dash in de gebouwde HTML.** `dist/nl/tools/ai-roi-calculator/index.html` en
`dist/tools/ai-roi-calculator/index.html` gecontroleerd met een UTF-8-grep op zowel het
letterlijke teken als de HTML-entity-vorm (`&#8212;`/`&#8211;`/`&mdash;`/`&ndash;`): geen enkele
treffer, ook niet in "Meer lezen". Geen herschrijving nodig.

`scripts/check-tool-content.mjs` is uitgebreid: naast `src/data/tools/` scant het nu ook de twee
gebouwde toolpagina's (expliciete lijst, geen hele `dist/`-boom, zodat een dash op een andere
pagina niet meetelt), en `VERBODEN_PATRONEN` heeft er een en-dash-regel bij naast de bestaande
em-dash-regel. `scripts/check-tool-content.test.mjs` heeft er vier tests bij: en dash herkend,
`scanGebouwdeToolpaginas` geeft een lege lijst als de bestanden niet bestaan, vindt een treffer in
een tijdelijk testbestand, en geeft geen treffers op de echte, gebouwde pagina's.

**5. FAQ 2.** Vraag vervangen door "Waar komen de voorbeeldwaarden vandaan?" / "Where do the
example values come from?". Het antwoord bevat vier placeholders (`{medewerkers}`, `{uren}`,
`{kosten}`, `{deel}`) in de content-bestanden zelf — geen vaste getallen. Beide
`ai-roi-calculator.astro`-paginabestanden importeren nu `VOORBEELD_PROCES` uit
`src/lib/savings-calculator-config.js` (dezelfde bron als de voorbeeldinvoer in de tool zelf) en
vullen de placeholders in met een kleine `vulVoorbeeldIn()`-helper, vóór zowel de Accordion-render
als de FAQPage-schema. Zo kunnen vraag/antwoord op de pagina en in de schema nooit uit elkaar
lopen, en kan het getal nooit afwijken van `VOORBEELD_PROCES` als dat ooit verandert.

**6. Stap 5.** Tekst uitgebreid met de parenthese, in beide talen, letterlijk zoals aangeleverd.
Geverifieerd tegen `src/lib/savings-calculator.js` (`berekenScenario`, regel 46):
`nettoPerMaand = (besparingBrutoTotaal - doorlopendPerJaar) / 12` — de toevoeging klopt met de
werkelijke rekenregel.

**7. "Zo is dit berekend", inleiding.** NL vervangen door de aangeleverde tekst (geen ik-vorm
meer). De EN-inleiding had exact hetzelfde probleem ("I first work out...") maar is niet expliciet
gevraagd; om geen inconsistente ik-vorm in de EN-versie te laten staan is die ook herschreven naar
"the tool first works out...", in dezelfde geest als de NL-tekst. Gemeld hier als eigen keuze, niet
stilzwijgend aangenomen.

**8. Minder herhaling van "AI ROI calculator".** Gecontroleerd FAQ 6, FAQ 7 en de uitlegparagrafen:
- FAQ 6's antwoord bevatte de term niet (alleen de vraag, die ongemoeid blijft) — geen wijziging.
- FAQ 7: "De AI ROI calculator is een tool die..." → "De calculator is een tool die..." (EN
  evenzo: "The AI ROI calculator is a tool" → "The calculator is a tool").
- Uitleg, paragraaf 2: "De AI ROI calculator telt..." → "De tool telt..." (EN: "The AI ROI
  calculator adds up..." → "The tool adds up...").
- Paragraaf 1 en 3 bevatten de term niet. RAG-blok, koppen en de vragen zelf: ongemoeid.

**9. Lidwoord bij "AI Readiness Assessment".** Gecontroleerd tegen de bestaande NL-paginacopy
(`secondaryCta` op alle dienstenpagina's en de gebouwde dienstenpagina zelf): overal "het AI
Readiness Assessment" bij een bepaald lidwoord, nooit "de". Deze toolpagina deed dat al
consequent correct (CTA-knop, FAQ 7). Geen wijziging nodig — vastgelegd in
`planning/review-teksten-ai-roi-calculator.md` zodat dit niet opnieuw hoeft te worden uitgezocht.

**10. NL-woordkeuzes.** `cta.note`: "Geen verplichtingen" → "Vrijblijvend". Hero-intro:
"Alles rekent in je browser" → "Alles wordt in je browser berekend" (EN ongewijzigd, niet
gevraagd).

**11. EN-labels en grafiek-alt-tekst.** `offertes-opstellen`: "Drawing up quotes" → "Preparing
quotes". `gegevens-invoeren-overtypen`: "Entering and retyping data" → "Data entry and
re-keying". `kostenPerUurLabel`: "Cost per hour (incl. employer costs)" → "Cost per hour (fully
loaded)".

Grafiek-alt-tekst: `{start}`/`{eind}` staan wel letterlijk in de gebouwde HTML, maar alleen binnen
een HTML-entity-gecodeerde JSON-datablob (`data-strings`-achtig attribuut) die het script op het
moment van renderen inleest — niet in zichtbare tekst. Geverifieerd: het element zelf
(`<p class="sr-text" id="chart-alt-tekst" data-chart-alt>`) is in de gebouwde HTML leeg; de
placeholders worden pas door JavaScript ingevuld zodra er kosten zijn ingevuld. Een bezoeker ziet
de letterlijke placeholder dus nooit, in geen van beide talen.

### Drie gevraagde controlepunten, opnieuw gecontroleerd

**Node_modules-incident en package.json/package-lock.json.** Geen nieuw incident deze ronde: er
is geen `npm install`/`npm ci` of worktree-actie uitgevoerd, alleen tekst- en scriptwijzigingen.
`git diff main --stat -- package.json package-lock.json` geeft nog steeds niets terug (leeg =
geen wijziging), zie de letterlijke uitvoer hieronder.

**Nulmeting main vs. branch.** Ongewijzigd t.o.v. het herstelpunt: de samenvattingsregels zijn
identiek ("92 met alleen toevoegingen", "82 EN-pagina's... 82 ongewijzigd"). Er zijn geen nieuwe
pagina's of routes bijgekomen in deze tekstronde, dus de eerder gerapporteerde verhouding
(branch voegt precies 2 "nog geen nulmeting"-regels toe bovenop de 83/84 die al op `main` zelf
bestaan) staat nog steeds, zonder dat dit opnieuw in een worktree is nagebouwd.

**Scanfout dev-server (`<script` in een comment).** Ongewijzigd: nog steeds opgelost in
`SavingsCalculator.astro` (het ene commentaarwoord met het valse `<script>`-patroon is niet
opnieuw teruggekomen in deze ronde), `ContactFormEn.astro` nog steeds bewust niet aangeraakt.

### Eindcontrole

**`node scripts/check-tool-content.mjs` (na `npm run build`, scant nu ook de gebouwde HTML):**
```
Geen verboden patronen gevonden in de contentbestanden of de gebouwde HTML van de tool(s) (of ze bestaan nog niet).
```

**`npm test` (letterlijk, slot):**
```
ℹ tests 110
ℹ suites 10
ℹ pass 110
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 165.0682
```

**`npm run build` (letterlijk, relevante regels):**
```
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
```

**`npm run check` (letterlijk, relevante regels):**
```
93 pagina's vergeleken met de nulmeting: 1 ongewijzigd, 92 met alleen toevoegingen, 0 met fouten.
82 EN-pagina's vergeleken met de nulmeting: 82 ongewijzigd, 0 met alleen toevoegingen, 0 met fouten.
132 RAG-blok(ken) in de databron, 0 pagina('s) met fouten, 0 concept(en) nog te beoordelen.
178 pagina's × 3 breedtes gecontroleerd, 0 met horizontale overflow.
```

**`git status --short` en `git diff main --stat` (letterlijk):**
```
$ git status --short
 M planning/analytics-events.md
 M src/data/rag/index.ts
 M src/data/routes.ts
?? "planning/Claude Code briefing 01 - AI-besparingsdashboard.md"
?? planning/decisions-besparingsdashboard.md
?? planning/review-teksten-ai-roi-calculator.md
?? planning/voorstel-interne-links-ai-roi-calculator.md
?? scripts/check-tool-content.mjs
?? scripts/check-tool-content.test.mjs
?? scripts/savings-calculator-share.test.mjs
?? scripts/savings-calculator-tracking.test.mjs
?? scripts/savings-calculator.test.mjs
?? src/components/SavingsCalculator.astro
?? src/components/SavingsCalculatorProcessRow.astro
?? src/data/rag/blokken/tools-ai-roi-calculator-en.ts
?? src/data/rag/blokken/tools-ai-roi-calculator.ts
?? src/data/tools/
?? src/lib/savings-calculator-config.js
?? src/lib/savings-calculator-share.js
?? src/lib/savings-calculator.js
?? src/pages/nl/tools/
?? src/pages/tools/

$ git diff main --stat
 planning/analytics-events.md | 61 +++++++++++++++++++++++++++++++++++++++++++-
 src/data/rag/index.ts        |  4 ++-
 src/data/routes.ts           | 12 ++++++++-
 3 files changed, 74 insertions(+), 3 deletions(-)

$ git diff main --stat -- package.json package-lock.json
(leeg = geen wijziging)
```

Dezelfde drie getrackte bestanden als na het herstelpunt, nog steeds allemaal additief (deze
tekstronde raakt alleen de nieuwe, nog niet eerder gecommitte tool-bestanden zelf, die als `??`
blijven staan totdat Dave ze toevoegt). `package.json`/`package-lock.json` ongewijzigd.

Geen push, geen merge. Dave reviewt en merget zelf. Stop hier.

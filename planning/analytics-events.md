# Analytics-events (dataLayer → GTM → GA4)

Alle events gaan via `window.dataLayer.push(...)`, nooit via `gtag('event', ...)`. GTM zet ze door
naar GA4. De events worden altijd gepusht, ook zonder consent - Consent Mode in GTM bepaalt of er
cookies bij geplaatst worden, niet dit script. Geen van de parameters bevat persoonsgegevens.

Bron: `src/components/AnalyticsEvents.astro` (cta_click, contact_click), `src/components/ContactForm.astro`
en `src/components/ContactFormEn.astro` (generate_lead), `src/components/CookieConsent.astro`
(consent_update), `src/components/SavingsCalculator.astro` (tool_started, tool_result_shown,
tool_scenario_changed, tool_process_added, tool_print_view_opened), `src/components/FinanceDashboard.astro`
plus de twee toolpagina's en de twee toolsoverzichtspagina's (fd_*, tools_overview_card_click),
`src/components/DocumentHerkenning.astro` plus de twee toolpagina's (dh_* - zie onderaan dit
bestand).

## cta_click

Vuurt bij een klik op elke `ServiceContactCTA`-link (`data-cta="service-proposal"` op het element).

| Parameter | Waarde | Voorbeeld |
|---|---|---|
| `cta` | de `data-cta`-waarde van het geklikte element | `service-proposal` |
| `service` | de `data-service`-slug van de bijbehorende dienst, leeg als er geen is | `ai-readiness-assessment` |

**GTM-opzet:**
- Trigger: Custom Event, event name = `cta_click`.
- Variabelen: Data Layer Variable `cta` en `service`.
- GA4-eventtag: event name `cta_click`, parameters `cta` en `service` meegeven.

## contact_click

Vuurt bij een klik op een `mailto:`- of `tel:`-link, overal op de site (event-delegatie op
`document`, dus ook in Header, Footer, contactpagina's en contentpagina's).

| Parameter | Waarde |
|---|---|
| `method` | `email` of `phone` |

Let op: er bestaat momenteel geen enkele `tel:`-link op de site (geen telefoonnummer in
`src/data/site.js`). De `phone`-tak is aanwezig voor als dat later verandert, maar vuurt nu nooit.

**GTM-opzet:**
- Trigger: Custom Event, event name = `contact_click`.
- Variabele: Data Layer Variable `method`.
- GA4-eventtag: event name `contact_click`, parameter `method` meegeven.

## generate_lead (key event)

Vuurt **alleen na een succesvolle verzending** van het contactformulier (NL: `ContactForm.astro`,
EN: `ContactFormEn.astro`), nooit bij de klik op de verstuurknop zelf. "Succesvol" is hier: de
bestaande succes-status van het formulier (`form-status.is-ok`) - dat geldt voor de normale
formulierverzending (Web3Forms-endpoint antwoordt ok) én voor de e-mail-fallback die gebruikt
wordt als er geen `formEndpoint`/`formAccessKey` is ingesteld (die opent een vooringevulde
e-mail; de site weet niet of de bezoeker die ook echt verstuurt, maar behandelt dit elders in de
UI ook al als een geslaagde aanvraag). Zie `planning/decisions-analytics-consent.md` voor die
afweging.

| Parameter | Waarde |
|---|---|
| `service` | de gekozen dienst-slug uit het select-veld, leeg als "Anders/weet ik nog niet" of niets gekozen is |
| `language` | `nl` of `en` |

**GTM-opzet:**
- Trigger: Custom Event, event name = `generate_lead`.
- Variabelen: Data Layer Variable `service` en `language`.
- GA4-eventtag: event name `generate_lead`, parameters `service` en `language` meegeven.
- Markeer `generate_lead` in GA4 als **key event** (Admin → Events → key event aanzetten).

## consent_update

Vuurt bij elke keuze in de cookiebanner of het voorkeurenvenster (niet bij elke paginaweergave
met een al bestaande keuze - dat wordt alleen via `gtag('consent','update', ...)` gesynchroniseerd,
zie de inline consent-default-script in `src/components/CookieConsent.astro`).

| Parameter | Waarde |
|---|---|
| `categories` | array met de geaccepteerde categorieën, bv. `['necessary']` of `['necessary','analytics']` |
| `analytics_storage` | `granted` of `denied` |

**GTM-opzet:** vooral nuttig voor debugging van het consent-gedrag zelf in GTM Preview; niet
per se een GA4-eventtag nodig. `ad_storage`/`ad_user_data`/`ad_personalization` blijven altijd
`denied`, er is geen marketingcategorie.

## AI ROI calculator (tool_started, tool_result_shown, tool_scenario_changed, tool_process_added, tool_print_view_opened)

Vuurt alleen vanuit `src/components/SavingsCalculator.astro` (`/tools/ai-roi-calculator` en
`/nl/tools/ai-roi-calculator`). Parameters bevatten nooit invoerwaarden, de uitkomst van de
berekening of een URL/querystring - alleen taal, aantal processen en/of het gekozen scenario.
`tool_started` en `tool_result_shown` vuren elk maar één keer per paginabezoek.

| Event | Wanneer | Parameters |
|---|---|---|
| `tool_started` | De eerste keer dat de invoer geldig is (ook de vooringevulde voorbeeldinvoer telt mee), 1x per paginabezoek. | `language` (`nl`/`en`) |
| `tool_result_shown` | Zelfde moment als `tool_started` in deze versie van de tool (de uitkomst wordt getoond zodra de invoer geldig is), 1x per paginabezoek. Los event omdat beide momenten in een latere versie uit elkaar kunnen lopen. | `language`, `process_count` |
| `tool_scenario_changed` | Klik op een ander scenario-tabblad dan het actieve (een klik op het al actieve tabblad vuurt niets). | `language`, `scenario` (`voorzichtig`/`realistisch`/`ambitieus`) |
| `tool_process_added` | Klik op "Proces toevoegen". Vuurt niet voor de rijen die al op de pagina staan bij het laden, ook niet als die uit een gedeelde link komen. | `language`, `process_count` (na toevoegen) |
| `tool_print_view_opened` | Klik op de printknop, vóór `window.print()`. | `language`, `process_count`, `scenario` |

Klikken op de CTA naar het AI Readiness Assessment en op de contactlink binnen de tool lopen via
de bestaande `cta_click`/`contact_click`-events hierboven, niet via een nieuw event.

**GTM-opzet:**
- Trigger per event: Custom Event, event name = de naam uit de tabel.
- Variabelen: Data Layer Variable voor `language`, `process_count` en `scenario` (per event alleen
  de kolommen die van toepassing zijn).
- GA4-eventtag per event: zelfde eventnaam, de bijbehorende parameters meegeven.
- Geen key events nodig voor deze vijf (dat blijft `generate_lead`).

**Herstelpunt (na Fase 4): de gedeelde berekening staat in het URL-fragment, niet meer in de
querystring.** De tool zette scenario en invoer eerst in `location.search`
(`?s=...&ww=...&p0_naam=...`), continu bijgewerkt tijdens het typen. Dat kwam in strijd met
harde regel 5 (invoer verlaat de browser niet): een querystring wordt wél meegestuurd in elk
HTTP-verzoek (dus in de nginx-toegangslogs) en wél in de `Referer`-header bij een klik naar een
andere site. Sinds dit herstelpunt staat de gedeelde berekening alleen nog in het URL-fragment
(na `#`), gebouwd pas op het moment dat iemand op "Kopieer deelbare link" klikt
(`src/lib/savings-calculator-share.js`); de adresbalk zelf blijft schoon tijdens het invullen,
en bij het laden van een gedeelde link wordt het fragment meteen weer verwijderd met
`history.replaceState`. Een fragment wordt door de browser nooit meegestuurd in een HTTP-verzoek
en nooit in de `Referer`-header (RFC 7231, 5.5.2) - dat lost de twee problemen hierboven
definitief op.

**Wat overblijft: `page_location` en `page_referrer` in GA4 zelf.** `location.href` (en dus wat
GA4's automatische `page_view` als `page_location` kan lezen) bevat het fragment wél, zolang het
nog niet door de tool-JS is verwijderd. Opent iemand een gedeelde link, dan is er een race tussen
GTM's eigen `page_view`-trigger (die meestal al vuurt terwijl de pagina nog laadt) en het moment
waarop deze component het fragment weghaalt. Dit raakt nooit een server-log of een andere site
(zie hierboven), maar kan nog wel in GA4 zelf terechtkomen. Daarom blijft de volgende stap in GTM
aan te raden als extra controle, ook na dit herstelpunt: op de GA4-configuratietag, onder "Fields
to Set", zowel `page_location` als `page_referrer` overschrijven met een Custom
JavaScript-variabele die voor de paden `/tools/ai-roi-calculator` en
`/nl/tools/ai-roi-calculator` alles vanaf en met een eventueel `#` uit de waarde knipt vóór GA4
hem verstuurt.

**Teststap in GTM-preview:** open een eerder gedeelde link (met `#s=...&p0_...` erin) met
GTM-preview aan. Controleer het automatische `page_view`-event: zolang de GTM-override hierboven
nog niet is ingericht, kan `page_location` het fragment nog laten zien op het moment van dat ene
event (de adresbalk zelf is op dat moment, ná het laden, alweer schoon - ververs de preview-tool
niet pas na het laden, maar kijk naar de payload van het `page_view`-event zelf). Na het inrichten
van de override hierboven hoort `page_location` nooit meer een `#` of een van de
fragment-parameters te tonen.

## AI finance dashboard demo (fd_viewed, fd_period_changed, fd_scenario_changed, fd_detail_opened, fd_list_expanded, fd_table_view_opened, fd_print_view_opened, fd_roi_calculator_click)

Vuurt vanuit `src/components/FinanceDashboard.astro` (`/tools/ai-finance-dashboard` en
`/nl/tools/financieel-dashboard-met-ai`) en, voor het laatste event, vanuit de twee paginabestanden
zelf (`src/pages/tools/ai-finance-dashboard.astro`, `src/pages/nl/tools/financieel-dashboard-met-ai.astro`).
Parameters bevatten nooit een bedrag, een klant- of leveranciersnummer of een andere waarde uit de
dataset - alleen taal, kaartnaam (`card`, de vaste waarde van `data-fd-paneel`: `facturen`,
`debiteuren`, `cashflow`, `afwijkingen` of `maandafsluiting`) en de gekozen periode (`period`, het
maand-id uit de dataset, bijv. `2026-11` - een stabiele periode-aanduiding, geen bedrag) of het
gekozen cashflowscenario (`scenario`, de vaste sleutel `verwacht`/`vertraagd`, geen omschrijving uit
de dataset). Deze demo heeft geen deelbare link en zet nooit status in de querystring of het
fragment (buiten scope van de briefing, zie `planning/check-tool-content.mjs` en
`scripts/finance-dashboard-tracking.test.mjs` voor de geautomatiseerde controle).

| Event | Wanneer | Parameters |
|---|---|---|
| `fd_viewed` | Het dashboard komt voor het eerst in beeld (IntersectionObserver, drempel 25%), 1x per paginabezoek. | `language` |
| `fd_period_changed` | Klik op een andere periodeknop dan de actieve (een klik op de al actieve knop vuurt niets). | `language`, `period` |
| `fd_scenario_changed` | Klik op een ander cashflowscenario dan het actieve (een klik op het al actieve tabblad vuurt niets). | `language`, `card` (altijd `cashflow`), `scenario` |
| `fd_detail_opened` | Klik of Enter/Spatie op een rij van de facturen-, debiteuren- of afwijkingenlijst die het detail opent (sluiten vuurt niets). | `language`, `card` |
| `fd_list_expanded` | Klik op "Toon alle N" onder een lijst. | `language`, `card` |
| `fd_table_view_opened` | Het `<details>`-element "Bekijk als tabel" bij cashflow of maandafsluiting wordt geopend (sluiten vuurt niets). | `language`, `card` (`cashflow` of `maandafsluiting`) |
| `fd_print_view_opened` | Klik op de printknop, vóór `window.print()`. | `language`, `period`, `scenario` |
| `fd_roi_calculator_click` | Klik op de link naar de AI ROI calculator in de sectie "Meer lezen en verder kijken". | `language` |

**GTM-opzet:**
- Trigger per event: Custom Event, event name = de naam uit de tabel.
- Variabelen: Data Layer Variable voor `language`, `card`, `period` en `scenario` (per event alleen
  de kolommen die van toepassing zijn).
- GA4-eventtag per event: zelfde eventnaam, de bijbehorende parameters meegeven.
- Geen key events nodig voor deze acht (dat blijft `generate_lead`).

Klikken op de CTA naar de AI Strategy Sprint en op de contactlink op deze pagina's lopen via de
bestaande `cta_click`/`contact_click`-events hierboven, niet via een nieuw event.

## AI documentherkenning demo (dh_viewed, dh_document_selected, dh_field_selected, dh_raw_output_opened, dh_zoom_used, dh_tool_click)

Vuurt vanuit `src/components/DocumentHerkenning.astro` (`/tools/ai-invoice-data-extraction` en
`/nl/tools/factuurherkenning-met-ai`) en, voor het laatste event, vanuit de twee paginabestanden
zelf. Parameters bevatten nooit een waarde uit een document of modeluitvoer - alleen taal
(`language`), de sleutel van het gekozen voorbeelddocument (`document`, het stabiele `document.id`
uit de dataset, bijv. `factuur-01-digitaal`) en de naam van het veld (`field`, een vast veldlabel
zoals `leverancier` of `regel-0-omschrijving`, nooit wat er op het document staat). Geen status in
de querystring of het fragment: de documentkeuze staat alleen in het geheugen van de pagina (zie
`scripts/documentherkenning-tracking.test.mjs` voor de geautomatiseerde controle).

| Event | Wanneer | Parameters |
|---|---|---|
| `dh_viewed` | Het werkscherm komt voor het eerst in beeld (IntersectionObserver, drempel 25%), 1x per paginabezoek. | `language` |
| `dh_document_selected` | Klik op een ander voorbeelddocument dan het actieve (een klik op het al actieve document vuurt niets). | `language`, `document` |
| `dh_field_selected` | Klik of Enter/Spatie op een veld in de tabel, of een klik op de bijbehorende markering in het document, als dat de selectie echt verandert (een herhaalde klik op hetzelfde veld vuurt niets). | `language`, `document`, `field` |
| `dh_raw_output_opened` | Het `<details>`-element "ruwe uitvoer" wordt geopend (sluiten vuurt niets). | `language`, `document` |
| `dh_zoom_used` | Klik op de zoomknop, vóór `dialoog.showModal()`. | `language`, `document` |
| `dh_tool_click` | Klik op een link naar de AI finance dashboard demo of de AI ROI calculator in "Meer lezen" / "Further reading". Niet op de links naar een inzicht-artikel. | `language` |

**GTM-opzet:**
- Trigger per event: Custom Event, event name = de naam uit de tabel.
- Variabelen: Data Layer Variable voor `language`, `document` en `field` (per event alleen de
  kolommen die van toepassing zijn).
- GA4-eventtag per event: zelfde eventnaam, de bijbehorende parameters meegeven.
- Geen key events nodig voor deze zes (dat blijft `generate_lead`).

Klikken op de CTA naar de Fractional AI Lead en op de contactlink op deze pagina's lopen via de
bestaande `cta_click`/`contact_click`-events hierboven, niet via een nieuw event.

## Toolsoverzicht (tools_overview_card_click)

Vuurt vanuit `src/pages/tools/index.astro` en `src/pages/nl/tools/index.astro` bij een klik op een
van de toolkaarten (AI ROI calculator, AI finance dashboard demo). `card` is het stabiele `routeId`
uit `src/data/tools/tools-overview.nl.js`/`.en.js` (bijv. `tool-ai-roi-calculator`,
`tool-finance-dashboard-demo`), niet de vertaalde kaarttitel.

| Parameter | Waarde |
|---|---|
| `language` | `nl` of `en` |
| `card` | het `routeId` van de geklikte kaart |

**GTM-opzet:**
- Trigger: Custom Event, event name = `tools_overview_card_click`.
- Variabelen: Data Layer Variable `language` en `card`.
- GA4-eventtag: event name `tools_overview_card_click`, parameters `language` en `card` meegeven.

## Niet geïmplementeerd: virtual_page_view

De site gebruikt geen `ClientRouter`/View Transitions - elke navigatie is een volledige page load.
Daarom is er geen `virtual_page_view`-event nodig; GTM's standaard page-view-trigger (All Pages)
volstaat voor elke paginaweergave, EN en NL.

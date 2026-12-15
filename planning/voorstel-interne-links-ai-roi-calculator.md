# Voorstel: interne links naar de AI ROI calculator vanaf bestaande pagina's

`planning/Claude Code briefing 01 - AI-besparingsdashboard.md`, Fase 3, sectie "Interne links".
Dit is een **voorstel**, niet uitgevoerd: harde regel 1 van de briefing maakt een link vanaf een
bestaande pagina akkoordplichtig. Geen van de onderstaande bestanden is gewijzigd.

Doel-URL's: NL `/nl/tools/ai-roi-calculator`, EN `/tools/ai-roi-calculator`.

## 1. AI Readiness Assessment (dienstpagina)

- NL: `src/content/pages/nl/ai-consultancy/ai-readiness-assessment/index.md` → `/nl/diensten/ai-readiness-assessment`
- EN: `src/content/pages/en/ai-consultancy/ai-readiness-assessment/index.md` → `/services/ai-readiness-assessment`
- Reden: een bezoeker die een assessment overweegt, wil vaak eerst zelf een eerste indicatie zien
  voordat hij een traject aanvraagt. De calculator is ook de bestaande CTA-bestemming vanaf de
  tool, dus een link terug sluit de cirkel.

| Taal | Zin (in te voegen) | Ankertekst |
| --- | --- | --- |
| NL | "Wil je voor jezelf eerst een eerste indicatie zien van wat AI aan tijd en geld kan opleveren? Probeer de [AI ROI calculator](/nl/tools/ai-roi-calculator) voordat je een assessment aanvraagt." | AI ROI calculator |
| EN | "Want a first indication of what AI could save you before you request an assessment? Try the [AI ROI calculator](/tools/ai-roi-calculator)." | AI ROI calculator |

## 2. De business case voor AI (inzichtenartikel)

- NL: `src/content/articles/nl/de-business-case-voor-ai/index.md` → `/nl/inzichten/de-business-case-voor-ai`
- EN: `src/content/articles/en/the-business-case-for-ai/index.md` → `/insights/the-business-case-for-ai`
- Reden: het artikel legt uit hoe je een business case voor AI opbouwt; de calculator is het
  directe hulpmiddel om de eerste cijfers van zo'n business case zelf te berekenen.

| Taal | Zin (in te voegen) | Ankertekst |
| --- | --- | --- |
| NL | "Wil je dit direct op je eigen processen toepassen? Gebruik de [AI ROI calculator](/nl/tools/ai-roi-calculator) om een eerste indicatie te berekenen." | AI ROI calculator |
| EN | "Want to apply this to your own processes right away? Use the [AI ROI calculator](/tools/ai-roi-calculator) to work out a first indication." | AI ROI calculator |

## 3. Welke AI use cases leveren resultaat (inzichtenartikel)

- NL: `src/content/articles/nl/welke-ai-use-cases-leveren-resultaat/index.md` → `/nl/inzichten/welke-ai-use-cases-leveren-resultaat`
- EN: `src/content/articles/en/which-ai-use-cases-deliver-results/index.md` → `/insights/which-ai-use-cases-deliver-results`
- Reden: dit artikel helpt een proces kiezen; de calculator is de logische vervolgstap om dat
  gekozen proces meteen door te rekenen. De calculator linkt vanuit "Meer lezen" al terug naar dit
  artikel, dus deze link maakt het wederzijds.

| Taal | Zin (in te voegen) | Ankertekst |
| --- | --- | --- |
| NL | "Heb je een proces gekozen? Bereken met de [AI ROI calculator](/nl/tools/ai-roi-calculator) wat dat concreet aan uren en euro's kan opleveren." | AI ROI calculator |
| EN | "Picked a process? Use the [AI ROI calculator](/tools/ai-roi-calculator) to work out what it could save in hours and euros." | AI ROI calculator |

## 4. Bedrijfsprocessen automatiseren met AI (C3-03)

- NL: `src/content/pages/nl/ai-automatisering/bedrijfsprocessen-automatiseren-met-ai/index.md` → `/nl/ai-automatisering/bedrijfsprocessen-automatiseren-met-ai`
- EN: `src/content/pages/en/ai-automation/automate-business-processes-with-ai/index.md` → `/ai-automation/automate-business-processes-with-ai`
- Reden: deze pagina gaat over procesautomatisering in brede zin; de calculator is een concreet,
  zelf te gebruiken hulpmiddel om dat voor een eigen proces te laten zien. Sterke
  onderwerp-aansluiting, geen overlap met de andere drie voorstellen.

| Taal | Zin (in te voegen) | Ankertekst |
| --- | --- | --- |
| NL | "Benieuwd wat automatisering voor jouw proces oplevert? De [AI ROI calculator](/nl/tools/ai-roi-calculator) geeft daar een eerste indicatie van." | AI ROI calculator |
| EN | "Curious what automation could save on your own process? The [AI ROI calculator](/tools/ai-roi-calculator) gives a first indication." | AI ROI calculator |

## Niet voorgesteld

- De kennisbankpagina's over specifieke AI-tools (ChatGPT, Copilot, Claude, Gemini) en de
  RPA-vergelijking: minder directe aansluiting op "wat levert dit op", eerder "wat is dit".
  Toevoegen kan later alsnog, maar voegt nu vooral ruis toe.
- De homepage en de hub `/ai-automatisering` zelf: een link vanaf een hub naar een tool die nog
  geen eigen navigatie-item heeft, zou de indruk wekken dat er al een "tools"-sectie bestaat
  (open beslissing 2 uit de briefing is daar nog niet over genomen).

## Controle vooraf

Elk voorgesteld pad is gecontroleerd tegen de huidige build (`dist/`) en bestaat. Elke zin volgt
de bestaande interne-linkregels uit `planning/SCHRIJFRICHTLIJN.md` sectie 4: contextueel, bij de
eerste relevante vermelding, beschrijvende ankertekst, maximaal één link per doel-URL per pagina.

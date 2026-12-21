# Voorstel interne links naar de AI documentherkenning demo

Niet uitgevoerd. planning/briefing-03-ai-documentherkenning-demo.md, Fase 4: linkvoorstellen vanaf
de finance dashboard demo (bij Factuurverwerking), vanaf de AI ROI calculator, vanaf de
dienstenpagina Fractional AI Lead en vanaf een passend inzicht, naar deze demo. Per voorstel: de
pagina waar de zin bij komt, de exacte zin (NL en EN) en de ankertekst (NL en EN). Dave voert dit
zelf door, met een diff, als hij akkoord is. Zelfde opzet als
planning/voorstel-interne-links-finance-dashboard-demo.md.

Geen van de voorgestelde zinnen bevat een em dash of en dash.

## 1. Vanaf de finance dashboard demo, paneel Factuurverwerking

- **Pagina NL**: `/nl/tools/financieel-dashboard-met-ai`
  (`src/data/tools/finance-dashboard-demo.nl.js`, sectie `panelen.facturen.watDoetAi`)
- **Pagina EN**: `/tools/ai-finance-dashboard`
  (`src/data/tools/finance-dashboard-demo.en.js`, sectie `panelen.facturen.watDoetAi`)
- **Voorgestelde plek**: als extra zin achter de bestaande "Wat doet AI hier"-tekst van het
  paneel Factuurverwerking, die al beschrijft dat AI elke factuur leest.
- **Exacte zin NL**: "Hoe dat lezen er in de praktijk uitziet, inclusief waar het misgaat, laat
  de factuurherkenning demo zien."
- **Ankertekst NL**: "de factuurherkenning demo"
- **Exacte zin EN**: "What that reading looks like in practice, including where it goes wrong,
  is shown in the AI invoice data extraction demo."
- **Ankertekst EN**: "the AI invoice data extraction demo"
- **Reden**: het paneel Factuurverwerking noemt al dat AI een factuur leest en bij twijfel naar
  een mens stuurt; deze demo laat precies dat lezen zien, per veld, inclusief de velden die
  fout of onzeker uitvallen. Omgekeerde link van de demo's eigen `meerLezen`-item naar het
  financieel dashboard.

## 2. Vanaf de AI ROI calculator

- **Pagina NL**: `/nl/tools/ai-roi-calculator` (`src/data/tools/ai-roi-calculator.nl.js`,
  sectie `meerLezen.items`)
- **Pagina EN**: `/tools/ai-roi-calculator` (`src/data/tools/ai-roi-calculator.en.js`,
  sectie `meerLezen.items`)
- **Voorgestelde plek**: een extra item in de bestaande `meerLezen`-lijst, na "Waarom AI pilots
  blijven steken" (en, als dat voorstel eerder wordt doorgevoerd, na het voorgestelde item naar
  de finance dashboard demo uit
  `planning/voorstel-interne-links-finance-dashboard-demo.md`).
- **Exacte zin NL**: "laat in een demo zien hoe AI facturen en bonnen leest, inclusief waar
  dat misgaat."
- **Ankertekst NL**: "De factuurherkenning demo"
- **Exacte zin EN**: "shows in a demo how AI reads invoices and receipts, including where it
  gets it wrong."
- **Ankertekst EN**: "The AI invoice data extraction demo"
- **Reden**: wie een besparing op documentverwerking heeft doorgerekend, ziet in deze demo
  concreet wat AI daarbij wel en niet goed leest. Omgekeerde link van de demo's eigen
  `meerLezen`-item naar de AI ROI calculator.

## 3. Vanaf de dienstenpagina Fractional AI Lead

- **Pagina NL**: `/nl/diensten/fractional-ai-lead` (`src/data/services.js`, entry
  `slug: 'fractional-ai-lead'`, de stap in `approach` die governance en cadans inricht)
- **Pagina EN**: `/services/fractional-ai-lead`, dezelfde stap in de Engelse vertaling van die
  pagina
- **Voorgestelde plek**: als extra zin achter de beschrijving van die stap (governance en cadans
  inrichten: stuurgroep, meetpunten, besliskader), die inhoudelijk het dichtst bij deze demo
  staat.
- **Exacte zin NL**: "Hoe dat eruitziet bij het lezen van documenten, laat de factuurherkenning
  demo zien."
- **Ankertekst NL**: "de factuurherkenning demo"
- **Exacte zin EN**: "What that looks like for reading documents is shown in the AI invoice
  data extraction demo."
- **Ankertekst EN**: "the AI invoice data extraction demo"
- **Reden**: deze stap gaat over het besliskader rond AI-initiatieven; de demo toont concreet
  hoe een onzeker of fout veld in documentverwerking eruitziet en waarom daar een besliskader
  voor nodig is. Omgekeerde link van de demo's eigen CTA naar deze dienst.

## 4. Vanaf het inzicht "AI-agents: wat ze wel en niet kunnen"

- **Pagina NL**: `/nl/inzichten/ai-agents-wat-ze-wel-en-niet-kunnen`
- **Pagina EN**: `/insights/what-ai-agents-can-and-cannot-do`
- **Voorgestelde plek**: in de slotalinea, waar het artikel vooruitkijkt naar een concreet
  voorbeeld van waar AI betrouwbaar in is en waar niet.
- **Exacte zin NL**: "De factuurherkenning demo laat dat verschil concreet zien: dezelfde AI
  leest het ene veld goed en het andere fout of onzeker, op hetzelfde document."
- **Ankertekst NL**: "De factuurherkenning demo"
- **Exacte zin EN**: "The AI invoice data extraction demo shows that difference concretely:
  the same AI reads one field correctly and another incorrectly or uncertainly, on the same
  document."
- **Ankertekst EN**: "The AI invoice data extraction demo"
- **Reden**: omgekeerde link van de demo's eigen `meerLezen`-item naar dit artikel; het artikel
  bespreekt in algemene termen waar AI wel en niet op te vertrouwen is, de demo maakt dat
  tastbaar aan één voorbeeld.

Geen van deze vier voorstellen is doorgevoerd. Elk vraagt een aparte republish van de genoemde
pagina, met diff, zodra Dave akkoord is.

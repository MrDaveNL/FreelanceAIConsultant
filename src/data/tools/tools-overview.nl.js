// Overzichtspagina /nl/tools (planning/briefing-02-ai-finance-dashboard-demo.md, Fase 2-3).
// Per kaart: naam, een zin, en het label 'tool' of 'demo'. Geen nieuwe claims: de zin bij de AI
// ROI calculator volgt de bestaande tekst in src/data/tools/ai-roi-calculator.nl.js (dat bestand
// wijzigt dit niet).
//
// Keywords (definitief, aangeleverd door Dave, 16 dec 2026): financieel dashboard, AI ROI
// calculator, AI in finance.
// Meta title (48 tekens) en meta description (122 tekens): zie meta hieronder. Description
// herzien na Dave's tekstronde: geen "Twee" meer, zodat een derde tool de tekst niet breekt.
export const content = {
  meta: {
    title: 'Tools: AI ROI calculator en financieel dashboard',
    description: 'Gratis tools om zelf mee te rekenen en te bekijken: een AI ROI calculator en een demo van een financieel dashboard met AI.',
  },
  hero: {
    eyebrow: 'Tools',
    title: 'Tools om zelf uit te proberen',
    intro: 'Een rekentool op basis van je eigen cijfers, en een demo met fictieve cijfers om te laten zien hoe een dashboard met AI-ondersteuning eruit kan zien.',
  },
  labelTool: 'Tool',
  labelDemo: 'Demo',
  kaarten: [
    {
      naam: 'AI ROI calculator',
      zin: "Vul je eigen proces in en bereken direct de bespaarde uren, de besparing in euro's en de terugverdientijd.",
      label: 'tool',
      routeId: 'tool-ai-roi-calculator',
    },
    {
      naam: 'Financieel dashboard met AI',
      zin: 'Bekijk een demo met fictieve cijfers van een financieel dashboard: facturen, debiteuren, cashflow, afwijkingen en de maandafsluiting, met vooraf berekende signaleringen.',
      label: 'demo',
      routeId: 'tool-finance-dashboard-demo',
    },
    // AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md, Fase 3): geen
    // aantal in deze zin, zodat een volgend document de tekst niet breekt.
    {
      naam: 'Factuurherkenning met AI',
      zin: 'Bekijk een demo met fictieve facturen en bonnen van wat een AI-model goed leest, inclusief de velden die het niet goed kan lezen.',
      label: 'demo',
      routeId: 'tool-documentherkenning-demo',
    },
  ],
};

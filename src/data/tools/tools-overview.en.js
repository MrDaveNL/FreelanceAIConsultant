// Overview page /tools (planning/briefing-02-ai-finance-dashboard-demo.md, Phase 2-3).
// One card per tool: name, one sentence, and the label 'tool' or 'demo'. No new claims: the
// sentence for the AI ROI calculator follows the existing text in
// src/data/tools/ai-roi-calculator.en.js (that file is not changed here).
//
// Keywords (finalized, supplied by Dave, 2026-12-16): AI finance dashboard, AI ROI calculator,
// AI in finance.
// Meta title (46 characters) and meta description (141 characters): see meta below. Description
// revised after Dave's copy round: no more "Two", so a third tool does not break the text.
export const content = {
  meta: {
    title: 'Tools: AI ROI calculator and finance dashboard',
    description: 'Free tools to calculate with and look at: an AI ROI calculator and a demo of an AI-supported finance dashboard, built with fictional numbers.',
  },
  hero: {
    eyebrow: 'Tools',
    title: 'Tools to try for yourself',
    intro: 'A calculator based on your own numbers, and a demo with fictional numbers showing what a dashboard with AI support can look like.',
  },
  labelTool: 'Tool',
  labelDemo: 'Demo',
  kaarten: [
    {
      naam: 'AI ROI calculator',
      zin: 'Enter your own process and get the saved hours, the savings in euros and the payback time right away.',
      label: 'tool',
      routeId: 'tool-ai-roi-calculator',
    },
    {
      naam: 'AI finance dashboard',
      zin: 'See a demo with fictional numbers of a finance dashboard: invoices, receivables, cash flow, cost variances and the month-end close, with pre-computed signals.',
      label: 'demo',
      routeId: 'tool-finance-dashboard-demo',
    },
    // AI documentherkenning demo (planning/briefing-03-ai-documentherkenning-demo.md, Fase 3): geen
    // aantal in deze zin, zodat een volgend document de tekst niet breekt.
    {
      naam: 'AI invoice data extraction',
      zin: 'See a demo with fictional invoices and receipts: what an AI model reads per field, including handwriting and unreadable fields.',
      label: 'demo',
      routeId: 'tool-documentherkenning-demo',
    },
  ],
};

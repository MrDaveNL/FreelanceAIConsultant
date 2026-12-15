// Configuratie voor het AI-besparingsdashboard (planning/Claude Code briefing 01 -
// AI-besparingsdashboard.md). Puur data, geen logica, zodat Dave scenariofactoren, grenzen of de
// voorbeeldprocessenlijst kan bijstellen zonder savings-calculator.js aan te raken.

// Scenariofactor op het ingevulde "deel dat AI kan overnemen" per proces. "Realistisch" is het
// ingevulde percentage zelf (factor 1). Ambitieus wordt begrensd door DEEL_AI_MAX, zie briefing
// sectie "Scenario's" en open beslissing 4.
export const SCENARIO_FACTOREN = {
  voorzichtig: 0.5,
  realistisch: 1,
  ambitieus: 1.5,
};

export const WERKWEKEN_PER_JAAR_DEFAULT = 46;

// Boven dit aantal maanden toont de uitkomst "langer dan 3 jaar" in plaats van een getal
// (briefing, sectie "Randgevallen").
export const TERUGVERDIENTIJD_MAX_MAANDEN = 36;

// Grenzen per invoerveld, rechtstreeks uit de briefing-tabellen "Invoer per proces" en "Invoer
// voor het geheel". min/max zonder max = alleen een ondergrens ("0 of hoger").
export const LIMIETEN = {
  medewerkers: { min: 1, max: 10000 },
  urenPerWeek: { min: 0.5, max: 60 },
  kostenPerUur: { min: 1, max: 500 },
  deelAi: { min: 5, max: 90 },
  werkwekenPerJaar: { min: 1, max: 52 },
  eenmaligeKosten: { min: 0 },
  doorlopendeKostenPerMaand: { min: 0 },
  aantalProcessen: { min: 1, max: 8 },
};

// Werktitel 'voorbeeldproces' voor de voorlopig ingevulde startwaarden (Fase 2, beslissing 6):
// 3 medewerkers, 5 uur per week, 45 euro per uur, 40 procent, kostenvelden leeg. Dit zijn
// voorbeeldwaarden, nooit een gemiddelde of benchmark (harde regel 3 van de briefing). De
// bijbehorende, zichtbare "voorbeeld"-tekst en de knop om dit te wissen staan in de content van
// de pagina (src/data/tools/), niet hier.
export const VOORBEELD_PROCES = { medewerkers: 3, urenPerWeek: 5, kostenPerUur: 45, deelAi: 40 };

// De keuzelijst met processen (briefing, open beslissing 5, ingevuld door Dave in Fase 2,
// beslissing 7) is pure weergavetekst, geen rekenconfiguratie: die staat per taal in
// src/data/tools/ai-roi-calculator.{nl,en}.js, zodat planning/check-tool-content.mjs hem ook
// scant.

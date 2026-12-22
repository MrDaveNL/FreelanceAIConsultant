// Herstelpunt Fase 4: de gedeelde berekening leeft in het URL-fragment (na '#'), nooit in de
// querystring. Een fragment wordt door de browser nooit meegestuurd in het HTTP-verzoek (dus
// nooit in een toegangslog) en nooit in de Referer-header bij een klik naar een andere site
// (RFC 7231, 5.5.2) - dat is precies waarom dit hier staat en niet meer in `location.search`.
// Puur, kant-en-klaar getest (scripts/savings-calculator-share.test.mjs); het component zelf
// bevat alleen DOM-koppeling (lezen van location.hash, history.replaceState, de deelknop).

// Bouwt de fragment-payload (zonder leidende '#') uit het huidige scenario en de ruwe invoer.
export function serialiseerNaarFragment(scenario, invoer) {
  const params = new URLSearchParams();
  params.set('s', scenario);
  if (invoer.werkwekenPerJaar !== undefined) params.set('ww', String(invoer.werkwekenPerJaar));
  if (invoer.eenmaligeKosten !== undefined) params.set('ek', String(invoer.eenmaligeKosten));
  if (invoer.doorlopendeKostenPerMaand !== undefined) params.set('dk', String(invoer.doorlopendeKostenPerMaand));
  params.set('pn', String(invoer.processenRuw.length));
  invoer.processenRuw.forEach((p, i) => {
    params.set(`p${i}_naam`, p.naamId);
    if (p.naamId === 'eigen-proces' && p.eigenNaam) params.set(`p${i}_eigen`, p.eigenNaam);
    if (p.medewerkers !== undefined) params.set(`p${i}_m`, String(p.medewerkers));
    if (p.urenPerWeek !== undefined) params.set(`p${i}_u`, String(p.urenPerWeek));
    if (p.kostenPerUur !== undefined) params.set(`p${i}_k`, String(p.kostenPerUur));
    if (p.deelAi !== undefined) params.set(`p${i}_d`, String(p.deelAi));
  });
  return params.toString();
}

// Leest een fragment-payload (zonder '#') en geeft { scenario, werkwekenPerJaar,
// eenmaligeKosten, doorlopendeKostenPerMaand, processen } terug, of null als het fragment leeg
// of structureel onbruikbaar is (geen geldig aantal processen). Een null hier betekent: val
// terug op het voorbeeld, zonder foutmelding - dat beslist de aanroeper.
//
// Alle overige waarden (per-veld getallen, een onbekend naamId) komen ongefilterd mee als
// string: die lopen daarna door dezelfde leesGetal()/valideerInvoer() als gewone invoer, met
// dezelfde foutmeldingen bij een ongeldige waarde. Alleen naamId wordt hier al tegen de bekende
// lijst gelegd, omdat een onbekende id geen valideerInvoer-fout oplevert maar een select-veld
// zonder passende optie - geen cijfermatige validatie, dus hier afgevangen.
export function parseerFragment(fragment, bekendeProcesIds, scenarioNamen) {
  if (!fragment) return null;

  let params;
  try {
    params = new URLSearchParams(fragment);
  } catch {
    return null;
  }

  const pn = Number(params.get('pn'));
  if (!Number.isInteger(pn) || pn < 1 || pn > 8) return null;

  const ruwScenario = params.get('s');
  const scenario = scenarioNamen.includes(ruwScenario) ? ruwScenario : undefined;

  const processen = [];
  for (let i = 0; i < pn; i++) {
    const ruweNaamId = params.get(`p${i}_naam`) ?? '';
    const naamId = bekendeProcesIds.includes(ruweNaamId) ? ruweNaamId : bekendeProcesIds[0];
    processen.push({
      naamId,
      eigenNaam: naamId === 'eigen-proces' ? (params.get(`p${i}_eigen`) ?? '') : '',
      medewerkers: params.get(`p${i}_m`) ?? '',
      urenPerWeek: params.get(`p${i}_u`) ?? '',
      kostenPerUur: params.get(`p${i}_k`) ?? '',
      deelAi: params.get(`p${i}_d`) ?? '',
    });
  }

  return {
    scenario,
    werkwekenPerJaar: params.get('ww') ?? '',
    eenmaligeKosten: params.get('ek') ?? '',
    doorlopendeKostenPerMaand: params.get('dk') ?? '',
    processen,
  };
}

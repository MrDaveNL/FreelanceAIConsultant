// Gebruik: node --test scripts/savings-calculator.test.mjs
import { test, describe } from 'node:test';
import assert from 'node:assert/strict';
import { berekenScenario, berekenAlleScenarios, berekenCumulatieveReeks, valideerInvoer, valideerProces, formatUren, formatEuro, formatMaanden } from '../src/lib/savings-calculator.js';
import { LIMIETEN } from '../src/lib/savings-calculator-config.js';

// Het verplichte rekenvoorbeeld uit de briefing (sectie "Rekenmodel"): 1 proces, 3 medewerkers,
// 5 uur/week, 45 euro/uur, 40% (realistisch), 46 werkweken, 6.000 euro eenmalig, 150 euro/maand.
const rekenvoorbeeld = {
  processen: [{ naam: 'Voorbeeldproces', medewerkers: 3, urenPerWeek: 5, kostenPerUur: 45, deelAi: 40 }],
  werkwekenPerJaar: 46,
  eenmaligeKosten: 6000,
  doorlopendeKostenPerMaand: 150,
};

describe('rekenvoorbeeld uit de briefing (tabel in sectie "Rekenmodel")', () => {
  test('voorzichtig (20%): 138 uur, bruto 6.210, netto jaar 1 -1.590, 16,3 maanden, netto 3 jaar 7.230', () => {
    const r = berekenScenario(rekenvoorbeeld, 'voorzichtig');
    assert.equal(r.bespaardeUrenTotaal, 138);
    assert.equal(r.besparingBrutoTotaal, 6210);
    assert.equal(r.nettoJaar1, -1590);
    assert.equal(r.terugverdientijd.status, 'ok');
    assert.equal(formatMaanden(r.terugverdientijd.maanden, 'nl'), '16,3');
    assert.equal(r.netto3Jaar, 7230);
  });

  test('realistisch (40%): 276 uur, bruto 12.420, netto jaar 1 4.620, 6,8 maanden, netto 3 jaar 25.860', () => {
    const r = berekenScenario(rekenvoorbeeld, 'realistisch');
    assert.equal(r.bespaardeUrenTotaal, 276);
    assert.equal(r.besparingBrutoTotaal, 12420);
    assert.equal(r.nettoJaar1, 4620);
    assert.equal(formatMaanden(r.terugverdientijd.maanden, 'nl'), '6,8');
    assert.equal(r.netto3Jaar, 25860);
  });

  test('ambitieus (60%): 414 uur, bruto 18.630, netto jaar 1 10.830, 4,3 maanden, netto 3 jaar 44.490', () => {
    const r = berekenScenario(rekenvoorbeeld, 'ambitieus');
    assert.equal(r.bespaardeUrenTotaal, 414);
    assert.equal(r.besparingBrutoTotaal, 18630);
    assert.equal(r.nettoJaar1, 10830);
    assert.equal(formatMaanden(r.terugverdientijd.maanden, 'nl'), '4,3');
    assert.equal(r.netto3Jaar, 44490);
  });

  test('berekenAlleScenarios geeft alle drie de scenarios in een keer, met dezelfde waarden', () => {
    const alle = berekenAlleScenarios(rekenvoorbeeld);
    assert.equal(alle.voorzichtig.besparingBrutoTotaal, 6210);
    assert.equal(alle.realistisch.besparingBrutoTotaal, 12420);
    assert.equal(alle.ambitieus.besparingBrutoTotaal, 18630);
  });

  test('ambitieus begrenst het deel AI op 90 procent (open beslissing 4)', () => {
    const invoerMetHoogPercentage = { ...rekenvoorbeeld, processen: [{ ...rekenvoorbeeld.processen[0], deelAi: 70 }] };
    // 70 * 1.5 = 105, begrensd op 90.
    const r = berekenScenario(invoerMetHoogPercentage, 'ambitieus');
    const verwachteUren = 3 * 5 * 46 * 0.9;
    assert.equal(r.bespaardeUrenTotaal, verwachteUren);
  });
});

describe('meerdere processen opgeteld', () => {
  const tweeProcessen = {
    processen: [
      { naam: 'Proces A', medewerkers: 2, urenPerWeek: 4, kostenPerUur: 50, deelAi: 30 },
      { naam: 'Proces B', medewerkers: 5, urenPerWeek: 2, kostenPerUur: 40, deelAi: 20 },
    ],
    werkwekenPerJaar: 46,
    eenmaligeKosten: 2000,
    doorlopendeKostenPerMaand: 0,
  };

  test('bespaardeUrenTotaal en besparingBrutoTotaal zijn de som over alle processen', () => {
    const r = berekenScenario(tweeProcessen, 'realistisch');
    const urenA = 2 * 4 * 46 * 0.3;
    const urenB = 5 * 2 * 46 * 0.2;
    const brutoA = urenA * 50;
    const brutoB = urenB * 40;
    assert.equal(r.bespaardeUrenTotaal, urenA + urenB);
    assert.equal(r.besparingBrutoTotaal, brutoA + brutoB);
    assert.equal(r.perProces.length, 2);
  });
});

describe('randgeval: geen kosten ingevuld', () => {
  test('zonder eenmaligeKosten en doorlopendeKostenPerMaand: alleen uren en bruto, netto/terugverdientijd zijn null', () => {
    const { eenmaligeKosten, doorlopendeKostenPerMaand, ...invoerZonderKosten } = rekenvoorbeeld;
    const r = berekenScenario(invoerZonderKosten, 'realistisch');
    assert.equal(r.heeftKosten, false);
    assert.equal(r.besparingBrutoTotaal, 12420);
    assert.equal(r.nettoJaar1, null);
    assert.equal(r.nettoPerMaand, null);
    assert.equal(r.netto3Jaar, null);
    assert.equal(r.terugverdientijd, null);
  });

  test('alleen doorlopendeKostenPerMaand ingevuld (eenmalig leeg): heeftKosten is toch true', () => {
    const { eenmaligeKosten, ...invoer } = rekenvoorbeeld;
    const r = berekenScenario(invoer, 'realistisch');
    assert.equal(r.heeftKosten, true);
    assert.notEqual(r.nettoJaar1, null);
  });
});

describe('randgeval: netto per maand nul of negatief', () => {
  // 1 medewerker, 10 uur/week, 60 euro/uur, 20% (realistisch), 46 weken -> bruto 5.520/jaar.
  const basis = { processen: [{ medewerkers: 1, urenPerWeek: 10, kostenPerUur: 60, deelAi: 20 }], werkwekenPerJaar: 46 };

  test('nettoPerMaand exact nul: "verdient-zich-niet-terug", geen maandenwaarde', () => {
    const r = berekenScenario({ ...basis, eenmaligeKosten: 1000, doorlopendeKostenPerMaand: 460 }, 'realistisch');
    assert.equal(r.besparingBrutoTotaal, 5520);
    assert.equal(r.nettoPerMaand, 0);
    assert.equal(r.terugverdientijd.status, 'verdient-zich-niet-terug');
    assert.equal(r.terugverdientijd.maanden, null);
  });

  test('nettoPerMaand negatief: "verdient-zich-niet-terug", geen maandenwaarde', () => {
    const r = berekenScenario({ ...basis, eenmaligeKosten: 1000, doorlopendeKostenPerMaand: 1000 }, 'realistisch');
    assert.ok(r.nettoPerMaand < 0);
    assert.equal(r.terugverdientijd.status, 'verdient-zich-niet-terug');
    assert.equal(r.terugverdientijd.maanden, null);
  });
});

describe('randgeval: terugverdientijd boven 36 maanden', () => {
  // Hergebruikt het realistische scenario van het rekenvoorbeeld: nettoPerMaand = 885.
  test('precies 36 maanden telt nog als "ok"', () => {
    const r = berekenScenario({ ...rekenvoorbeeld, eenmaligeKosten: 885 * 36 }, 'realistisch');
    assert.equal(r.terugverdientijd.status, 'ok');
    assert.equal(r.terugverdientijd.maanden, 36);
  });

  test('net boven 36 maanden geeft "langer-dan-max", geen maandenwaarde', () => {
    const r = berekenScenario({ ...rekenvoorbeeld, eenmaligeKosten: 885 * 36 + 1 }, 'realistisch');
    assert.equal(r.terugverdientijd.status, 'langer-dan-max');
    assert.equal(r.terugverdientijd.maanden, null);
  });
});

describe('randgeval: ongeldige of lege verplichte invoer', () => {
  test('ontbrekend verplicht veld (urenPerWeek) geeft een VERPLICHT-fout bij het juiste veld en de juiste procesindex', () => {
    const invoer = { ...rekenvoorbeeld, processen: [{ medewerkers: 3, kostenPerUur: 45, deelAi: 40 }] };
    const fouten = valideerInvoer(invoer);
    assert.ok(fouten.some((f) => f.veld === 'urenPerWeek' && f.code === 'VERPLICHT' && f.index === 0));
  });

  test('een geldige invoer geeft geen fouten', () => {
    assert.deepEqual(valideerInvoer(rekenvoorbeeld), []);
  });

  test('valideerProces controleert alle vier de velden van een proces tegelijk', () => {
    const fouten = valideerProces({ medewerkers: 0, urenPerWeek: 0, kostenPerUur: 0, deelAi: 0 }, 2);
    assert.equal(fouten.length, 4);
    assert.ok(fouten.every((f) => f.index === 2));
  });

  test('aantal processen op de grens (1 en 8) is geldig, erbuiten (0 en 9) geeft een fout op aantalProcessen', () => {
    assert.ok(valideerInvoer({ ...rekenvoorbeeld, processen: [] }).some((f) => f.veld === 'aantalProcessen' && f.code === 'TE_LAAG'));

    const achtProcessen = Array.from({ length: 8 }, () => rekenvoorbeeld.processen[0]);
    assert.deepEqual(
      valideerInvoer({ ...rekenvoorbeeld, processen: achtProcessen }).filter((f) => f.veld === 'aantalProcessen'),
      [],
    );

    const negenProcessen = Array.from({ length: 9 }, () => rekenvoorbeeld.processen[0]);
    assert.ok(valideerInvoer({ ...rekenvoorbeeld, processen: negenProcessen }).some((f) => f.veld === 'aantalProcessen' && f.code === 'TE_HOOG'));
  });

  test('optionele kostenvelden mogen leeg zijn, maar niet negatief', () => {
    const { eenmaligeKosten, doorlopendeKostenPerMaand, ...zonder } = rekenvoorbeeld;
    assert.deepEqual(valideerInvoer(zonder), []);
    assert.ok(valideerInvoer({ ...rekenvoorbeeld, eenmaligeKosten: -1 }).some((f) => f.veld === 'eenmaligeKosten' && f.code === 'TE_LAAG'));
  });
});

describe('invoer op en net buiten de grenzen', () => {
  const basisProces = { medewerkers: 1, urenPerWeek: 1, kostenPerUur: 1, deelAi: 50 };

  for (const [veld, limiet] of Object.entries(LIMIETEN)) {
    if (veld === 'aantalProcessen') continue; // apart getest, want het is geen procesveld.
    if (limiet.min !== undefined) {
      test(`${veld}: de ondergrens (${limiet.min}) is geldig, net eronder is TE_LAAG`, () => {
        if (veld === 'werkwekenPerJaar' || veld === 'eenmaligeKosten' || veld === 'doorlopendeKostenPerMaand') {
          const invoer = { ...rekenvoorbeeld, [veld]: limiet.min };
          assert.deepEqual(
            valideerInvoer(invoer).filter((f) => f.veld === veld),
            [],
          );
          const teLaag = { ...rekenvoorbeeld, [veld]: limiet.min - 0.01 };
          assert.ok(valideerInvoer(teLaag).some((f) => f.veld === veld && f.code === 'TE_LAAG'));
        } else {
          assert.deepEqual(valideerProces({ ...basisProces, [veld]: limiet.min }, 0), []);
          assert.ok(valideerProces({ ...basisProces, [veld]: limiet.min - 0.01 }, 0).some((f) => f.veld === veld && f.code === 'TE_LAAG'));
        }
      });
    }
    if (limiet.max !== undefined) {
      test(`${veld}: de bovengrens (${limiet.max}) is geldig, net erboven is TE_HOOG`, () => {
        if (veld === 'werkwekenPerJaar') {
          assert.deepEqual(
            valideerInvoer({ ...rekenvoorbeeld, [veld]: limiet.max }).filter((f) => f.veld === veld),
            [],
          );
          assert.ok(valideerInvoer({ ...rekenvoorbeeld, [veld]: limiet.max + 0.01 }).some((f) => f.veld === veld && f.code === 'TE_HOOG'));
        } else {
          assert.deepEqual(valideerProces({ ...basisProces, [veld]: limiet.max }, 0), []);
          assert.ok(valideerProces({ ...basisProces, [veld]: limiet.max + 0.01 }, 0).some((f) => f.veld === veld && f.code === 'TE_HOOG'));
        }
      });
    }
  }
});

describe('afronding: intern onafgerond, alleen format*-functies ronden af', () => {
  test('formatUren en formatEuro ronden pas af bij weergave, de ruwe waarde blijft onafgerond', () => {
    const r = berekenScenario({ processen: [{ medewerkers: 1, urenPerWeek: 1, kostenPerUur: 33, deelAi: 7 }], werkwekenPerJaar: 46 }, 'realistisch');
    // 1 * 1 * 46 * 0.07 = 3.22 (niet geheel).
    assert.equal(r.bespaardeUrenTotaal, 3.22);
    assert.equal(formatUren(r.bespaardeUrenTotaal, 'nl'), '3');
    assert.equal(formatEuro(r.besparingBrutoTotaal, 'nl'), '€' + Math.round(3.22 * 33));
  });
});

describe('cumulatieve reeks voor de grafiek (36 maanden, omslagpunt)', () => {
  test('null als er geen kosten zijn ingevuld (geen omslagpunt om te tonen)', () => {
    const { eenmaligeKosten, doorlopendeKostenPerMaand, ...zonderKosten } = rekenvoorbeeld;
    const r = berekenScenario(zonderKosten, 'realistisch');
    assert.equal(berekenCumulatieveReeks(r), null);
  });

  test('maand 0 is min de eenmalige kosten, de reeks loopt lineair met nettoPerMaand', () => {
    const r = berekenScenario(rekenvoorbeeld, 'realistisch');
    const reeks = berekenCumulatieveReeks(r);
    assert.equal(reeks.length, 37); // maand 0 t/m 36.
    assert.equal(reeks[0].maand, 0);
    assert.equal(reeks[0].cumulatief, -6000);
    assert.equal(reeks[6].cumulatief, r.nettoPerMaand * 6 - 6000);
  });

  test('maand 36 komt overeen met netto3Jaar (36 * nettoPerMaand - eenmalig = netto3Jaar)', () => {
    const r = berekenScenario(rekenvoorbeeld, 'realistisch');
    const reeks = berekenCumulatieveReeks(r);
    assert.equal(reeks.at(-1).maand, 36);
    assert.equal(reeks.at(-1).cumulatief, r.netto3Jaar);
  });

  test('een ander aantal maanden geeft een reeks van die lengte', () => {
    const r = berekenScenario(rekenvoorbeeld, 'realistisch');
    const reeks = berekenCumulatieveReeks(r, 12);
    assert.equal(reeks.length, 13);
    assert.equal(reeks.at(-1).maand, 12);
  });
});

describe('getalnotatie volgt de taal', () => {
  test('NL: duizendtallen met een punt, komma als decimaalteken, geen spatie na het euroteken (volgt formatEur uit src/data/prijzen.ts)', () => {
    assert.equal(formatEuro(12420, 'nl'), '€12.420');
    assert.equal(formatEuro(-1590, 'nl'), '€-1.590');
    assert.equal(formatUren(276, 'nl'), '276');
    assert.equal(formatMaanden(6.8, 'nl'), '6,8');
  });

  test('EN: duizendtallen met een komma, punt als decimaalteken, geen spatie na het euroteken', () => {
    assert.equal(formatEuro(12420, 'en'), '€12,420');
    assert.equal(formatEuro(-1590, 'en'), '€-1,590');
    assert.equal(formatUren(276, 'en'), '276');
    assert.equal(formatMaanden(6.8, 'en'), '6.8');
  });

  test('formatMaanden geeft null door als er geen maandenwaarde is', () => {
    assert.equal(formatMaanden(null, 'nl'), null);
    assert.equal(formatMaanden(undefined, 'en'), null);
  });
});

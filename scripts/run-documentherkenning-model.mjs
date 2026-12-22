// Voert de eenmalige, echte modelrun uit voor de AI documentherkenning demo
// (planning/briefing-03-ai-documentherkenning-demo.md, planning/decisions-documentherkenning-demo.md,
// Fase 2b). Stuurt elke bronafbeelding met een vaste, documentonafhankelijke instructie naar
// Anthropic's Claude Sonnet 5.5 (model-ID `claude-sonnet-5-5`) en dwingt de vaste uitvoerstructuur af
// met de Claude API's "structured outputs" (output_config.format, JSON Schema) - zie
// https://platform.claude.com/docs/en/build-with-claude/structured-outputs en
// https://platform.claude.com/docs/en/build-with-claude/vision voor de gelezen documentatie.
//
// Draait nooit in de build of CI (geen npm-script, alleen handmatig:
// node scripts/run-documentherkenning-model.mjs [--dry-run]).
//
// Geen nieuwe dependency: gewone HTTP-aanroep met Node's ingebouwde fetch (Node 24, geen SDK nodig).
//
// Sleutel: uitsluitend uit process.env.ANTHROPIC_API_KEY, alleen gelezen op het moment van de echte
// aanroep (niet in --dry-run). Nooit gelogd, nooit (ook niet gedeeltelijk) in een foutmelding of in
// het uitvoerbestand. .gitignore dekt al generiek .env/.env.* - er is geen aparte cache- of logmap
// gecontroleerd omdat dit script geen SDK/CLI van de aanbieder gebruikt die zoiets zou aanmaken.
//
// --dry-run: bouwt exact dezelfde aanroepen als de echte run, maar stuurt niets en leest de sleutel
// niet. De afbeeldingdata wordt vervangen door een korte placeholder zodat de uitvoer leesbaar blijft.
//
// --document <id>: draait (proefstand of echt) alleen dat ene document. Bij een echte run wordt het
// resultaat samengevoegd met een al bestaand uitvoerbestand (samenvoegUitvoer): elk ander document
// erin blijft byte-voor-byte ongewijzigd staan, alleen het opgegeven document wordt vervangen of
// toegevoegd. Zo blijft bijvoorbeeld een latere, losse run voor document 6 de uitvoer van document
// 1 t/m 5 onaangeroerd (zie scripts/run-documentherkenning-model.test.mjs).
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { execSync } from 'node:child_process';
import { pathToFileURL } from 'node:url';

const DATA_PAD = 'src/data/tools/documentherkenning-demo-data.json';
const UITVOER_PAD = 'src/data/tools/documentherkenning-model-output.json';

const AANBIEDER = 'Anthropic';
const MODEL = 'claude-sonnet-5-5'; // Claude Sonnet 5.5 - zie het beslislog voor de afweging
const API_URL = 'https://api.anthropic.com/v1/messages';
const API_VERSION = '2026-10-21'; // anthropic-version-header, zoals in de officiele voorbeelden
const ENV_VAR_NAAM = 'ANTHROPIC_API_KEY';
const EFFORT = 'high'; // Sonnet 5.5: standaard op de Claude API, bewust expliciet vastgelegd
const MAX_TOKENS = 8192;
const MAX_POGINGEN = 3;
const TIMEOUT_MS = 60_000;
const HERHAALBARE_STATUSCODES = new Set([408, 429, 500, 502, 503, 504]);

// Prijzen van Claude Sonnet 5.5 op de Claude API, zoals gepubliceerd op
// https://platform.claude.com/docs/en/models/sonnet-5-5/overview (peildatum van deze run).
const PRIJS_PER_MTOK = { input: 2, output: 10 };

// De instructie: letterlijk gelijk voor alle vijf documenten (briefing-eis). Beschrijft alleen de
// gevraagde structuur en de betekenis van null (weggelaten sleutel) en "ONLEESBAAR" - geen
// aanwijzingen over een specifiek document, geen juiste waarden, geen voorbeelden uit deze
// documenten.
const INSTRUCTIE = `Je krijgt een foto of scan van een Nederlands zakelijk document (bijvoorbeeld een factuur, kassabon of pakbon). Lees de velden die op het document staan en geef ze letterlijk terug, in de taal en notatie waarin ze op het document staan. Pas niets aan, reken niets om en verzin niets.

Geef uitsluitend de volgende velden terug, als een plat JSON-object:
- leverancier: de naam van de verkopende partij/leverancier, zoals op het document gedrukt.
- nummer: het factuur-, bon- of pakbonnummer, zoals op het document gedrukt.
- datum: de factuur-, bon- of afleverdatum, zoals op het document gedrukt.
- vervaldatum: de vervaldatum of betalingstermijn, zoals op het document gedrukt.
- bedragExclBtw: het bedrag exclusief btw (subtotaal), zoals op het document gedrukt.
- btwBedrag: het btw-bedrag, zoals op het document gedrukt.
- totaal: het totaalbedrag, zoals op het document gedrukt.
- regels: een lijst met een item per product- of artikelregel op het document, van boven naar beneden in de volgorde waarin ze op het document staan. Geef per regel alleen de velden terug die daadwerkelijk op die regel staan: omschrijving (de productomschrijving), en ofwel aantal en bedrag (bij een document met prijzen), ofwel besteldAantal en geleverdAantal (bij een document zonder prijzen, met een besteld en een geleverd aantal).

Regels voor elk veld:
- Staat een veld niet op het document (het komt op dit documenttype gewoon niet voor), laat de sleutel dan helemaal weg uit je antwoord.
- Staat een veld wel op het document, maar kun je het niet met voldoende zekerheid lezen (onleesbaar, te wazig, te klein, bedekt), geef dan precies de tekst "ONLEESBAAR" terug voor dat veld, in plaats van te gokken.
- Is een veld wel leesbaar, geef dan de letterlijke tekst terug zoals die op het document staat (inclusief valutateken, leestekens en originele notatie). Reken niets om, normaliseer niets, en vul nooit zelf een waarde aan die niet letterlijk op het document staat.
- Bij een handgeschreven correctie over een gedrukte waarde: geef de uiteindelijk geldende (gecorrigeerde) waarde terug, niet de doorgestreepte gedrukte waarde.`;

// De vaste uitvoerstructuur, als JSON Schema voor output_config.format - identiek voor alle vijf
// documenten (zie planning/decisions-documentherkenning-demo.md, Fase 2a, voor de volledige
// toelichting op null/"ONLEESBAAR"). Elk veld is een vrije string; "null" wordt uitgedrukt door de
// sleutel gewoon weg te laten (geen van de velden is verplicht, behalve "regels" zelf).
const AI_UITVOER_SCHEMA = {
  type: 'object',
  properties: {
    leverancier: { type: 'string' },
    nummer: { type: 'string' },
    datum: { type: 'string' },
    vervaldatum: { type: 'string' },
    bedragExclBtw: { type: 'string' },
    btwBedrag: { type: 'string' },
    totaal: { type: 'string' },
    regels: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          omschrijving: { type: 'string' },
          aantal: { type: 'string' },
          bedrag: { type: 'string' },
          besteldAantal: { type: 'string' },
          geleverdAantal: { type: 'string' },
        },
        required: [],
        additionalProperties: false,
      },
    },
  },
  required: ['regels'],
  additionalProperties: false,
};

function sha256VanBestand(pad) {
  return crypto.createHash('sha256').update(fs.readFileSync(pad)).digest('hex');
}

function mediaTypeVoor(pad) {
  const ext = path.extname(pad).toLowerCase();
  if (ext === '.jpg' || ext === '.jpeg') return 'image/jpeg';
  if (ext === '.png') return 'image/png';
  throw new Error(`Onbekend afbeeldingsformaat voor ${pad}`);
}

// Harde eis: het script weigert te draaien op een vuile werkmap (ongeacht --dry-run), zodat het
// uitvoerbestand van de echte run nooit samen met een niet-gerelateerde wijziging wordt gecommit.
function controleerWerkmapSchoon() {
  const status = execSync('git status --porcelain', { encoding: 'utf8' });
  if (status.trim() !== '') {
    throw new Error(`De werkmap is niet schoon. Commit of stash eerst:\n${status}`);
  }
}

// Harde eis: het script weigert te draaien als een controlegetal in de dataset niet meer klopt met
// de afbeelding op schijf (bijv. een afbeelding die na Fase 1 per ongeluk opnieuw is gerenderd).
function controleerControlegetallen(documenten) {
  const afwijkingen = [];
  for (const doc of documenten) {
    const werkelijk = sha256VanBestand(doc.afbeelding.bestand);
    if (werkelijk !== doc.afbeelding.sha256) {
      afwijkingen.push(`${doc.id}: dataset zegt ${doc.afbeelding.sha256}, bestand op schijf is ${werkelijk}`);
    }
  }
  if (afwijkingen.length > 0) {
    throw new Error(`Controlegetal(len) komen niet overeen met de afbeelding op schijf:\n${afwijkingen.join('\n')}`);
  }
}

function bouwRequestBody(base64Data, mediaType) {
  return {
    model: MODEL,
    max_tokens: MAX_TOKENS,
    output_config: {
      effort: EFFORT,
      format: { type: 'json_schema', schema: AI_UITVOER_SCHEMA },
    },
    messages: [
      {
        role: 'user',
        content: [
          { type: 'image', source: { type: 'base64', media_type: mediaType, data: base64Data } },
          { type: 'text', text: INSTRUCTIE },
        ],
      },
    ],
  };
}

function wacht(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Leest --document <id> of --document=<id> uit de argumentenlijst; null als die vlag ontbreekt.
export function parseDocumentArg(argv) {
  const metIs = argv.find((a) => a.startsWith('--document='));
  if (metIs) return metIs.slice('--document='.length);
  const i = argv.indexOf('--document');
  if (i !== -1 && argv[i + 1]) return argv[i + 1];
  return null;
}

// Harde eis: een bestaand uitvoerbestand moet dezelfde instructie, model en instellingen gebruiken
// als deze run - anders zou een latere, losse run (bijv. alleen document 6) stilzwijgend
// verschillende instellingen in één bestand mengen. basisVelden zijn de instellingen van DEZE run.
export function controleerGelijkeInstellingen(bestaandeUitvoer, basisVelden) {
  const afwijkingen = [];
  if (bestaandeUitvoer.aanbieder !== basisVelden.aanbieder) afwijkingen.push('aanbieder');
  if (bestaandeUitvoer.model !== basisVelden.model) afwijkingen.push('model');
  if (bestaandeUitvoer.apiVersion !== basisVelden.apiVersion) afwijkingen.push('apiVersion');
  if (bestaandeUitvoer.instructie !== basisVelden.instructie) afwijkingen.push('instructie');
  if (JSON.stringify(bestaandeUitvoer.instellingen) !== JSON.stringify(basisVelden.instellingen)) afwijkingen.push('instellingen');
  if (JSON.stringify(bestaandeUitvoer.uitvoerSchema) !== JSON.stringify(basisVelden.uitvoerSchema)) afwijkingen.push('uitvoerSchema');
  if (afwijkingen.length > 0) {
    throw new Error(`Het bestaande uitvoerbestand gebruikt andere instellingen dan deze run (${afwijkingen.join(', ')}). Niet samengevoegd - los dit eerst op.`);
  }
}

// Voegt de resultaten van deze run samen met een al bestaand uitvoerbestand (of null als dat nog
// niet bestaat): elk document dat NIET in nieuweResultaten zit, blijft exact (byte-voor-byte, zelfde
// object) staan zoals het al was; elk document dat wel is (opnieuw) aangeroepen, wordt vervangen; een
// nieuw document-id wordt toegevoegd. Zuivere functie, geen bestandstoegang - zie
// scripts/run-documentherkenning-model.test.mjs voor de controle dat dit de vijf bestaande
// documenten echt ongewijzigd laat.
export function samenvoegUitvoer(bestaandeUitvoer, basisVelden, nieuweResultaten) {
  const basisDocumenten = bestaandeUitvoer?.documenten ?? [];
  const documenten = basisDocumenten.map(
    (entry) => nieuweResultaten.find((r) => r.documentId === entry.documentId) ?? entry,
  );
  for (const nieuw of nieuweResultaten) {
    if (!documenten.some((entry) => entry.documentId === nieuw.documentId)) {
      documenten.push(nieuw);
    }
  }
  return {
    aanbieder: basisVelden.aanbieder,
    model: basisVelden.model,
    apiVersion: basisVelden.apiVersion,
    instellingen: basisVelden.instellingen,
    instructie: basisVelden.instructie,
    uitvoerSchema: basisVelden.uitvoerSchema,
    runDatum: new Date().toISOString(),
    documenten,
  };
}

async function roepModelAan(document, apiKey) {
  const afbeeldingPad = document.afbeelding.bestand;
  const base64Data = fs.readFileSync(afbeeldingPad).toString('base64');
  const mediaType = mediaTypeVoor(afbeeldingPad);
  const body = bouwRequestBody(base64Data, mediaType);

  for (let poging = 1; poging <= MAX_POGINGEN; poging += 1) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'x-api-key': apiKey,
          'anthropic-version': API_VERSION,
          'content-type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      });
      clearTimeout(timeoutId);

      if (HERHAALBARE_STATUSCODES.has(response.status) && poging < MAX_POGINGEN) {
        await wacht(2000 * poging);
        continue;
      }

      const responseJson = await response.json();
      if (!response.ok) {
        // Een niet-herhaalbare HTTP-fout (bijv. 400/401/403), of het laatste van de herhaalbare
        // pogingen: vastleggen zoals ontvangen, niet opnieuw proberen om inhoudelijke redenen.
        return {
          pogingen: poging,
          technischeFout: null,
          httpStatus: response.status,
          httpFoutLichaam: responseJson,
          usage: null,
          stopReason: null,
          ruweUitvoerTekst: null,
        };
      }

      const tekstBlok = (responseJson.content ?? []).find((blok) => blok.type === 'text');
      return {
        pogingen: poging,
        technischeFout: null,
        httpStatus: response.status,
        httpFoutLichaam: null,
        usage: responseJson.usage ?? null,
        stopReason: responseJson.stop_reason ?? null,
        ruweUitvoerTekst: tekstBlok ? tekstBlok.text : null,
      };
    } catch (err) {
      clearTimeout(timeoutId);
      if (poging === MAX_POGINGEN) {
        return {
          pogingen: poging,
          technischeFout: `${err.name}: ${err.message}`,
          httpStatus: null,
          httpFoutLichaam: null,
          usage: null,
          stopReason: null,
          ruweUitvoerTekst: null,
        };
      }
      await wacht(2000 * poging);
    }
  }
  // Onbereikbaar (de lus retourneert altijd binnen MAX_POGINGEN), maar expliciet voor de duidelijkheid.
  throw new Error('roepModelAan: onverwacht einde van de pogingenlus');
}

function toonProefstand(documenten) {
  console.log('--- PROEFSTAND: geen aanroep, geen sleutel gebruikt ---\n');
  console.log('Instructie (letterlijk gelijk voor alle vijf documenten):\n');
  console.log(INSTRUCTIE);
  console.log('\nVaste uitvoerstructuur (output_config.format.schema):\n');
  console.log(JSON.stringify(AI_UITVOER_SCHEMA, null, 2));
  console.log(`\nInstellingen: model=${MODEL}, effort=${EFFORT}, max_tokens=${MAX_TOKENS}, anthropic-version=${API_VERSION}\n`);
  for (const doc of documenten) {
    const mediaType = mediaTypeVoor(doc.afbeelding.bestand);
    const bytes = fs.statSync(doc.afbeelding.bestand).size;
    console.log(`--- ${doc.id} ---`);
    console.log(JSON.stringify(
      bouwRequestBody(`<base64 van ${doc.afbeelding.bestand}, ${bytes} bytes, ${mediaType}>`, mediaType),
      null,
      2,
    ));
    console.log('');
  }
  console.log('Proefstand klaar. Geen netwerkverzoek is gedaan, geen sleutel is gelezen.');
}

async function voerEchteRunUit(documenten) {
  const apiKey = process.env[ENV_VAR_NAAM];
  if (!apiKey) {
    throw new Error(`Omgevingsvariabele ${ENV_VAR_NAAM} ontbreekt. Zet de sleutel in je eigen terminal en probeer opnieuw.`);
  }

  const basisVelden = {
    aanbieder: AANBIEDER,
    model: MODEL,
    apiVersion: API_VERSION,
    instellingen: { effort: EFFORT, maxTokens: MAX_TOKENS },
    instructie: INSTRUCTIE,
    uitvoerSchema: AI_UITVOER_SCHEMA,
  };
  let bestaandeUitvoer = null;
  if (fs.existsSync(UITVOER_PAD)) {
    bestaandeUitvoer = JSON.parse(fs.readFileSync(UITVOER_PAD, 'utf8'));
    controleerGelijkeInstellingen(bestaandeUitvoer, basisVelden);
  }

  const resultaten = [];
  for (const doc of documenten) {
    console.log(`Aanroep voor ${doc.id}...`);
    const resultaat = await roepModelAan(doc, apiKey);
    let ruweUitvoerJson = null;
    if (resultaat.ruweUitvoerTekst) {
      try {
        ruweUitvoerJson = JSON.parse(resultaat.ruweUitvoerTekst);
      } catch {
        ruweUitvoerJson = null; // ongeparsede tekst blijft bewaard in ruweUitvoerTekst
      }
    }
    resultaten.push({
      documentId: doc.id,
      afbeeldingControlegetal: doc.afbeelding.sha256,
      timestamp: new Date().toISOString(),
      pogingen: resultaat.pogingen,
      technischeFout: resultaat.technischeFout,
      httpStatus: resultaat.httpStatus,
      httpFoutLichaam: resultaat.httpFoutLichaam,
      usage: resultaat.usage,
      stopReason: resultaat.stopReason,
      ruweUitvoerTekst: resultaat.ruweUitvoerTekst,
      ruweUitvoerJson,
    });
    const samenvatting = resultaat.technischeFout
      ? `technische fout: ${resultaat.technischeFout}`
      : resultaat.httpStatus !== 200
        ? `HTTP ${resultaat.httpStatus}`
        : `ontvangen (${resultaat.pogingen} poging(en), stop_reason=${resultaat.stopReason})`;
    console.log(`  -> ${samenvatting}`);
  }

  const uitvoer = samenvoegUitvoer(bestaandeUitvoer, basisVelden, resultaten);
  fs.writeFileSync(UITVOER_PAD, `${JSON.stringify(uitvoer, null, 2)}\n`);
  console.log(`\nGeschreven: ${UITVOER_PAD}`);

  const totaalInput = resultaten.reduce((som, r) => som + (r.usage?.input_tokens ?? 0), 0);
  const totaalOutput = resultaten.reduce((som, r) => som + (r.usage?.output_tokens ?? 0), 0);
  const kosten = (totaalInput / 1_000_000) * PRIJS_PER_MTOK.input + (totaalOutput / 1_000_000) * PRIJS_PER_MTOK.output;
  console.log(`\nTotaal gebruikte tokens: ${totaalInput} input, ${totaalOutput} output.`);
  console.log(`Geschatte kosten (Sonnet 5.5: $${PRIJS_PER_MTOK.input}/$${PRIJS_PER_MTOK.output} per MTok): $${kosten.toFixed(4)}.`);
}

async function main() {
  const argv = process.argv.slice(2);
  const dryRun = argv.includes('--dry-run');
  const documentId = parseDocumentArg(argv);

  controleerWerkmapSchoon();
  const data = JSON.parse(fs.readFileSync(DATA_PAD, 'utf8'));
  // Controlegetallen van ALLE documenten, ook als --document er maar een selecteert: dat bevestigt
  // meteen dat de niet-geselecteerde documenten (bijv. 1 t/m 5) nog exact de afbeelding op schijf
  // hebben die de dataset verwacht, voordat er iets aangeroepen wordt.
  controleerControlegetallen(data.documenten);

  let documenten = data.documenten;
  if (documentId) {
    documenten = data.documenten.filter((d) => d.id === documentId);
    if (documenten.length === 0) {
      throw new Error(`Onbekend document-id: ${documentId}`);
    }
  }

  if (dryRun) {
    toonProefstand(documenten);
    return;
  }

  await voerEchteRunUit(documenten);
}

// Alleen uitvoeren als dit bestand rechtstreeks is aangeroepen (node scripts/run-documentherkenning-model.mjs),
// niet als scripts/run-documentherkenning-model.test.mjs de zuivere functies hierboven importeert.
if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(`Fout: ${err.message}`);
    process.exitCode = 1;
  });
}

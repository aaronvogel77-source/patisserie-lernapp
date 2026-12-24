/** Prüft alle Inhaltsdateien gegen Schema und Projektregeln. */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { quelleEnglisch } from './englisch.ts';
import { alsQuelle, alsVideo } from './freigaben.ts';
import type { Bestand, Dokument, KapitelDateien } from './lesen.ts';
import type { Sprache } from '../sprache/index.ts';
import { bildPfad, englischerName, HINWEIS_ARTEN, QUELLEN_VERWEIS, TEILE, teileLektion } from './markdown.ts';
import { GELATINE_QUELLE } from './gelatine.ts';
import { ALLERGENE, ALLERGENE_EN, pruefe, uebersetzungsSchema, uebertrage, type Pfad } from './schema.ts';

export interface Befund { art: 'fehler' | 'warnung' | 'info'; datei: string; zeile?: number; stelle?: string; text: string }

const VOR = '(?<![\\p{L}\\p{N}])';
const NACH = '(?![\\p{L}\\p{N}])';
const ZAHL = '(?:\\d+(?:[.,/]\\d+)?|[½¼¾⅓⅔]|(?<!\\p{L})(?:einen?|einer|eine|zwei|drei|vier|fünf|halbe[rn]?|viertel))';
const ZUTAT_STUECK = '(?:Ei|Eier|Eiern|Eigelbe?|Eiweisse?|Blatt|Blätter|Vanilleschoten?|Vanillestangen?|Zitronen?|Orangen?|Limetten?)';

interface Regel { muster: RegExp; text: (treffer: string) => string }
const regel = (muster: string, text: Regel['text'], flags = 'gu'): Regel => ({ muster: new RegExp(muster, flags), text });
const inGramm = (t: string) => `«${t}»: verbotene Mengenangabe. Umrechnen und in Gramm angeben.`;

/** Gilt für alle Texte. */
const REGELN_TEXT: Regel[] = [
  regel(`(?<!\\p{L})(?:${ZAHL}\\s*)?(?:TL|EL|ml|dl|cl|Msp\\.?)(?!\\p{L})`, inGramm),
  regel(`${VOR}(?:${ZAHL}\\s*)?(?:Tee|Ess)löffel${NACH}`, inGramm),
  regel(`${VOR}(?:${ZAHL}\\s*)?(?:Prisen?|Messerspitzen?)${NACH}`, inGramm),
  regel(`(?<!\\p{L}|\\b[Ii]n\\s)${ZAHL}\\s*(?:Tassen?|Becher|Päckchen|Liter|l|kg|Kilo|Kilogramm|oz|cups?)${NACH}`, inGramm),
  regel(`(?<!\\p{L})${ZAHL}\\s*Stück\\s+(?:${ZUTAT_STUECK}|Butter|Zucker|Schokolade|Kuvertüre|Gelatine)${NACH}`, inGramm),
  regel(`(?<![\\p{L}\\p{N}.,])\\d+\\s+${ZUTAT_STUECK}${NACH}`, inGramm),
];
/** Gilt zusätzlich für Name, Gruppe und Hinweis einer Zutat. */
const REGELN_ZUTAT: Regel[] = [
  regel(`${VOR}(?:Stück|Tassen?|Liter|etwas|nach Belieben|nach Geschmack|wenig|Schuss|Spritzer)${NACH}`, inGramm, 'giu'),
];
const ZAHL_EN = '(?:\\d+(?:[.,/]\\d+)?|[½¼¾⅓⅔]|(?<!\\p{L})(?:an?|one|two|three|four|five|half(?: an?)?|quarter))';
const ZUTAT_EN = '(?:eggs?|egg yolks?|egg whites?|yolks?|gelatine? (?:sheets?|leaf|leaves)|sheets? of gelatine?|vanilla (?:pods?|beans?)|lemons?|oranges?|limes?|sticks? of butter)';
/** Gilt zusätzlich für englische Texte. */
const REGELN_EN: Regel[] = [
  regel(`(?<!\\p{L})(?:${ZAHL_EN}\\s*)?(?:tsps?|tbsps?|teaspoon(?:s|fuls?)?|tablespoon(?:s|fuls?)?|fl\\.?\\s*oz|fluid ounces?|oz|ounces?)(?!\\p{L})`, inGramm, 'giu'),
  regel(`(?<!\\p{L}|\\bin\\s)${ZAHL_EN}\\s*(?:cups?|cupfuls?|pints?|quarts?|gallons?|lbs?|pounds?|lit(?:er|re)s?)${NACH}`, inGramm, 'giu'),
  regel(`${VOR}cups? of${NACH}`, inGramm, 'giu'),
  regel(`${VOR}(?:${ZAHL_EN}\\s+)?(?:(?:small|good|generous)\\s+)?(?:pinch(?:es)?|dash(?:es)?|splash(?:es)?) of${NACH}`, inGramm, 'giu'),
  regel(`${VOR}${ZAHL_EN}\\s+(?:(?:small|good|generous)\\s+)?pinch(?:es)?${NACH}`, inGramm, 'giu'),
  regel(`(?<![\\p{L}\\p{N}.,])\\d+\\s+${ZUTAT_EN}${NACH}`, inGramm, 'giu'),
  regel(`\\d\\s*(?:°\\s*F|℉|degrees Fahrenheit)${NACH}`, (t) => `«${t}»: Temperaturen in °C angeben.`, 'giu'),
];
/** Gilt zusätzlich für englische Zutaten. */
const REGELN_ZUTAT_EN: Regel[] = [
  regel(`${VOR}(?:cups?|pinch(?:es)?|to taste|as needed|some|a little|dash|splash)${NACH}`, inGramm, 'giu'),
];
const UNGENAU = new RegExp(`${VOR}etwas\\s+(?:mehr\\s+|weniger\\s+)?(?:Butter|Zucker|Salz|Milch|Rahm|Wasser|Mehl|Stärke|Gelatine|Schokolade|Kuvertüre|Eigelb|Eiweiss|Vanille)`, 'gu');
const MESSWERT = /\d\s*(?:°C|%|g|min|Min\.|Minuten|Stunden?|h|Tagen?|Tage|Wochen?|Monaten?|aw)(?![\p{L}])/u;
const OHNE_TEXTREGELN = new Set(['id', 'link', 'datei', 'ordner', 'lernziel', 'lernziele', 'quellen', 'videos', 'bilder', 'lektionen', 'rezept', 'rezepte', 'regler', 'ordnen', 'praxis', 'weiter', 'urheber', 'lizenz']);

/** Sammelt verbotene Angaben in einem Text. */
export function verboteneAngaben(text: string, zutat = false, sprache: Sprache = 'de'): { index: number; text: string }[] {
  const funde: { index: number; ende: number; text: string }[] = [];
  const regeln = sprache === 'en'
    ? [...REGELN_EN, ...(zutat ? REGELN_ZUTAT_EN : []), ...REGELN_TEXT]
    : [...REGELN_TEXT, ...(zutat ? REGELN_ZUTAT : [])];
  for (const r of regeln) {
    for (const t of text.matchAll(r.muster)) {
      const ende = t.index + t[0].length;
      if (!funde.some((f) => t.index < f.ende && ende > f.index)) funde.push({ index: t.index, ende, text: r.text(t[0].replace(/\s+/g, ' ').trim()) });
    }
  }
  return funde.sort((a, b) => a.index - b.index);
}

/** Alle Zahlen eines Textes in einheitlicher Schreibweise, sortiert. Quellen-IDs, Links und Listennummern zählen nicht. */
export function zahlenIn(text: string, sprache: Sprache): string[] {
  const sauber = text
    .replace(new RegExp(QUELLEN_VERWEIS.source, 'g'), ' ')
    .replace(/\]\(\s*[^\s)]+/g, ' ').replace(/https?:\/\/\S+/g, ' ').replace(/^\s*\d+[.)]\s/gm, ' ');
  return [...sauber.matchAll(/(?<![\p{L}\d])\d+(?:[.,’']\d+)*/gu)].map(([zahl]) => {
    const ohneTausender = sprache === 'en' ? zahl.replace(/[,’'](?=\d{3}(?!\d))/g, '') : zahl.replace(/[’']/g, '').replace(',', '.');
    return /^\d+(\.\d+)?$/.test(ohneTausender) ? String(Number(ohneTausender)) : ohneTausender;
  }).sort();
}
const quellenIn = (text: string) =>
  [...text.matchAll(new RegExp(QUELLEN_VERWEIS.source, 'g'))].flatMap((t) => t[1]!.split(/\s*,\s*/)).sort();

/** Was in a öfter vorkommt als in b */
const mehr = (a: string[], b: string[]) => {
  const rest = [...b];
  return a.filter((x) => {
    const i = rest.indexOf(x);
    if (i >= 0) rest.splice(i, 1);
    return i < 0;
  });
};
/** Vergleicht Zahlen und Quellen-IDs zweier Fassungen und beschreibt die Unterschiede. */
export function unterschiede(de: string, en: string): string[] {
  return ([['Zahlen', zahlenIn(de, 'de'), zahlenIn(en, 'en')], ['Quellen-IDs', quellenIn(de), quellenIn(en)]] as const).flatMap(([was, d, e]) => {
    const teile = [mehr(d, e).length && `nur im Deutschen: ${mehr(d, e).join(', ')}`, mehr(e, d).length && `nur im Englischen: ${mehr(e, d).join(', ')}`].filter(Boolean);
    return teile.length ? [`${was} weichen ab (${teile.join('; ')}).`] : [];
  });
}

/** Sätze, die Gelatine zusammen mit einer Grammzahl nennen */
const gelatineMengen = (text: string) =>
  text.split(/(?<=[.!?;:])\s+/).filter((satz) => /gelatine?/i.test(satz) && /\d\s*(?:g|Gramm|grams?)(?![\p{L}])/u.test(satz));

/** Wörter, die beim Ordnen die Stelle verraten */
const VERRAET = new RegExp(`${VOR}(?:zuerst|zunächst|als Erstes|danach|dann|anschliessend|zuletzt|zum Schluss|am Schluss|abschliessend|schliesslich)${NACH}`, 'iu');
const VERRAET_EN = new RegExp(`${VOR}(?:first|firstly|then|next|afterwards|finally|lastly|last of all|at the end)${NACH}`, 'iu');

const stelleVon = (pfad: Pfad) => pfad.map((p) => (typeof p === 'number' ? `Eintrag ${p + 1}` : p)).join(' › ');
const obj = (w: unknown) => (typeof w === 'object' && w !== null && !Array.isArray(w) ? (w as Record<string, unknown>) : {});
const arr = (w: unknown): unknown[] => (Array.isArray(w) ? w : []);
const str = (w: unknown) => (typeof w === 'string' ? w : '');
const gramm = (n: number) => `${Number(n.toFixed(2))} g`;

/** vollstaendig: Fehlende Übersetzungen sind Fehler statt Warnungen (für die Abnahme). */
export function pruefeBestand(bestand: Bestand, { vollstaendig = false } = {}): Befund[] {
  const fehltArt = vollstaendig ? 'fehler' : 'warnung';
  const befunde: Befund[] = [];
  const melde = (art: Befund['art'], dok: Dokument, pfad: Pfad, text: string) => {
    befunde.push({ art, datei: dok.datei, zeile: dok.zeileVon(pfad), stelle: stelleVon(pfad) || undefined, text });
  };
  const fehler = (dok: Dokument, pfad: Pfad, text: string) => melde('fehler', dok, pfad, text);

  const quelleGueltig = (id: string): string | null => {
    const q = bestand.quellen.get(id);
    if (!q) return `Quelle «${id}» steht nicht in docs/QUELLEN.md${/^Q\d+[a-z]/.test(id) ? ' (auch Unter-IDs brauchen dort eine eigene Zeile mit Status)' : ''}.`;
    if (/^Q\d+$/.test(id)) {
      const unter = [...bestand.quellen.keys()].filter((k) => k.startsWith(id) && /^[a-z]+$/.test(k.slice(id.length)));
      if (unter.length) return `Quelle «${id}» ist zu ungenau. Den Artikel nennen: ${unter.join(', ')}.`;
    }
    return q.freigegeben ? null : `Quelle «${id}» ist nicht freigegeben (Status: ${q.status}).`;
  };

  const pruefeAllgemein = (dok: Dokument, sprache: Sprache = 'de') => {
    for (const f of dok.lesefehler) befunde.push({ art: 'fehler', datei: dok.datei, zeile: f.zeile, text: f.text });
    dok.roh.split('\n').forEach((zeile, i) => {
      if (/[ßẞ]/.test(zeile)) befunde.push({ art: 'fehler', datei: dok.datei, zeile: i + 1, text: `«ß» ist nicht erlaubt, «ss» schreiben: ${zeile.trim().slice(0, 60)}` });
    });
    if (dok.lesefehler.length) return false;
    pruefe(dok.feld, dok.daten, (pfad, text) => fehler(dok, pfad,
      sprache === 'en' && text.startsWith('Unbekanntes Feld') ? `Dieses Feld gehört nicht in die englische Datei. ${text.slice(17)} Alles andere kommt aus der deutschen Datei.` : text));

    const gehe = (wert: unknown, pfad: Pfad) => {
      if (Array.isArray(wert)) wert.forEach((w, i) => gehe(w, [...pfad, i]));
      else if (typeof wert === 'object' && wert !== null) {
        for (const [name, w] of Object.entries(wert)) {
          if (name === 'quellen') {
            arr(w).forEach((id, i) => {
              const mangel = typeof id === 'string' ? quelleGueltig(id) : null;
              if (mangel) fehler(dok, [...pfad, name, i], mangel);
            });
          } else if (name === 'videos') {
            arr(w).forEach((id, i) => {
              if (typeof id !== 'string') return;
              const v = bestand.videos.get(id);
              const mangel = !v ? `Video «${id}» steht nicht in docs/VIDEOS.md.`
                : !v.freigegeben ? `Video «${id}» ist nicht freigegeben (Status: ${v.status}).`
                  : !alsVideo(v) ? `Video «${id}»: In docs/VIDEOS.md fehlt eine lesbare YouTube-Adresse.` : null;
              if (mangel) fehler(dok, [...pfad, name, i], mangel);
            });
          }
          if (!OHNE_TEXTREGELN.has(name)) gehe(w, [...pfad, name]);
        }
      } else if (typeof wert === 'string') {
        const zutat = pfad[0] === 'zutaten';
        // Falsche Einheiten im Mengenfeld meldet bereits das Schema.
        if (zutat && (pfad.at(-1) === 'uebung' || pfad.at(-1) === 'produktion')) return;
        for (const f of verboteneAngaben(wert, zutat, sprache)) fehler(dok, pfad, f.text);
        for (const t of wert.matchAll(UNGENAU)) melde('warnung', dok, pfad, `«${t[0]}» ist ungenau. Menge in Gramm angeben.`);
        pruefeVerweise(wert, (text) => fehler(dok, pfad, text));
      }
    };
    gehe(dok.daten, []);
    return true;
  };

  const pruefeVerweise = (text: string, meldung: (text: string, index: number) => void) => {
    for (const t of text.matchAll(new RegExp(QUELLEN_VERWEIS.source, 'g'))) {
      for (const id of t[1]!.split(/\s*,\s*/)) {
        const mangel = quelleGueltig(id);
        if (mangel) meldung(mangel, t.index);
      }
    }
  };

  const pruefeKennungen = (dok: Dokument, eintraege: unknown[], basis: Pfad = []) => {
    const gesehen = new Set<string>();
    eintraege.forEach((e, i) => {
      const id = str(obj(e).id);
      if (id && gesehen.has(id)) fehler(dok, [...basis, i, 'id'], `Kennung «${id}» kommt doppelt vor.`);
      gesehen.add(id);
    });
  };

  if (bestand.buch) {
    if (pruefeAllgemein(bestand.buch)) pruefeUebersetzung(bestand.buch);
    const ordner = arr(obj(bestand.buch.daten).bereiche).flatMap((b, i) =>
      arr(obj(b).kapitel).map((k, j) => ({ ordner: str(obj(k).ordner), pfad: ['bereiche', i, 'kapitel', j, 'ordner'] as Pfad })));
    for (const e of ordner.filter((o) => o.ordner)) {
      if (!bestand.kapitel.some((k) => k.id === e.ordner)) fehler(bestand.buch, e.pfad, `Ordner inhalt/${e.ordner} gibt es nicht. Geplante Kapitel ohne «ordner» eintragen.`);
    }
    for (const k of bestand.kapitel) {
      if (!ordner.some((o) => o.ordner === k.id)) {
        befunde.push({ art: 'fehler', datei: `inhalt/${k.id}`, text: 'Dieses Kapitel fehlt in inhalt/buch.yaml.' });
      }
    }
  } else befunde.push({ art: bestand.kapitel.length ? 'fehler' : 'info', datei: 'inhalt/buch.yaml', text: 'Datei fehlt. Sie legt Bereiche und Reihenfolge der Kapitel fest.' });

  for (const kap of bestand.kapitel) pruefeKapitel(kap);
  pruefeSchemas();
  pruefeQuellenangaben();

  /** Vergleicht die englische Datei mit der deutschen. */
  function pruefeUebersetzung(dok: Dokument) {
    if (!uebersetzungsSchema(dok.feld)) return;
    const { en } = dok;
    if (!en) {
      befunde.push({ art: fehltArt, datei: dok.datei, text: `Übersetzung fehlt: ${dok.datei.replace(/(\.[a-z]+)$/, '.en$1')} gibt es noch nicht.` });
      return;
    }
    if (!pruefeAllgemein(en, 'en')) return;
    uebertrage(dok.feld, dok.daten, en.daten, {
      fehlt: (pfad) => {
        const eintrag = pfad.reduce<unknown>((w, p) => (w as Record<string | number, unknown> | undefined)?.[p], dok.daten);
        const kennung = str(obj(eintrag).id);
        befunde.push({ art: fehltArt, datei: en.datei, stelle: stelleVon(pfad) || undefined, text: `Übersetzung fehlt${kennung ? ` für «${kennung}»` : ''} (deutsch: Zeile ${dok.zeileVon(pfad) ?? 1}).` });
      },
      verwaist: (pfad, text) => fehler(en, pfad, text),
      paar: (pfad, de, enText) => {
        for (const u of unterschiede(de, enText)) fehler(en, pfad, u);
        if (pfad[0] === 'allergene') {
          const gruppe = (s: string) => s.replace(/\s*\(.*\)\s*$/, '');
          const erwartet = ALLERGENE_EN[(ALLERGENE as readonly string[]).indexOf(gruppe(de))];
          if (erwartet && gruppe(enText) !== erwartet) fehler(en, pfad, `«${de}» heisst in der englischen Fassung «${erwartet}», gefunden: «${enText}».`);
        }
      },
    });
  }

  function pruefeLektionsUebersetzung(dok: Dokument, bilder: Set<string>) {
    const { en } = dok;
    if (!en || en.lesefehler.length) return;
    pruefeLektionstext(en, bilder, 'en');
    const [deTeile, enTeile] = [teileLektion(dok.rumpf), teileLektion(en.rumpf, 'en')];
    const bilderIn = (text: string) => [...text.matchAll(/!\[[^\]]*\]\(\s*([^\s)]+)/g)].map((t) => t[1]!).sort();
    for (const [titel, teil] of Object.entries(TEILE.en)) {
      const [de, enText] = [deTeile[teil], enTeile[teil]];
      if (!de.trim() || !enText.trim()) continue;
      const melde = (text: string) => befunde.push({ art: 'fehler', datei: en.datei, zeile: en.rumpfZeile + (enTeile.zeilen[teil] ?? 0), stelle: titel, text });
      unterschiede(de, enText).forEach(melde);
      if (bilderIn(de).join() !== bilderIn(enText).join()) melde(`Bilder weichen ab. Dieselben Dateinamen wie im Deutschen verwenden: ${bilderIn(de).join(', ') || 'keine'}. Die englische Fassung name.en.svg wählt die App selbst.`);
    }
  }

  /** Englische Fassung der Quellen- und Videoangaben, Wortlaut der Namensnennung */
  function pruefeQuellenangaben() {
    const datei = 'docs/ENGLISCH.yaml';
    const { englisch } = bestand;
    for (const text of englisch.maengel) befunde.push({ art: 'fehler', datei, text });
    const quellen = [...bestand.quellen.values()].map((f) => alsQuelle(f, bestand.nennungen.get(f.id)));
    const videos = [...bestand.videos.values()].map((f) => ({ f, v: alsVideo(f) }));
    const fehlt = (id: string, was: string, text: string) =>
      befunde.push({ art: fehltArt, datei, text: `Übersetzung fehlt für ${id}, ${was}: «${text}». Unter «texte» eintragen, der deutsche Wortlaut muss genau stimmen. Schon englische Beschreibungen gehören unter «bereits_englisch».` });
    for (const q of quellen) {
      if (quelleGueltig(q.id)) continue;
      const { deutsch = [] } = quelleEnglisch(q, englisch);
      if (deutsch.includes('text')) fehlt(q.id, 'Beschreibung', q.text);
      if (deutsch.includes('rechte')) fehlt(q.id, 'Rechte', q.rechte);
      if (/\bCC BY(?!-)/.test(q.rechte) && !/nur Fakten/i.test(q.rechte) && !q.nennung) {
        befunde.push({ art: 'warnung', datei: 'docs/QUELLEN.md', zeile: bestand.quellen.get(q.id)!.zeile, text: `${q.id} steht unter CC BY, aber der Wortlaut der Namensnennung fehlt. In der Zeile zu ${q.id} «Nennung: «…»» ergänzen.` });
      }
    }
    for (const { f, v } of videos) {
      if (f.freigegeben && v?.sprache && !englisch.texte.has(v.sprache)) fehlt(f.id, 'Sprache', v.sprache);
    }
    const gebraucht = new Set([...quellen.flatMap((q) => [q.text, q.rechte]), ...videos.flatMap(({ v }) => [v?.sprache, v?.dauer])]);
    for (const de of [...englisch.texte.keys(), ...englisch.bereitsEnglisch]) if (!gebraucht.has(de)) befunde.push({ art: 'warnung', datei, text: `«${de}» kommt nicht mehr vor. Der deutsche Text wurde wohl geändert: Übersetzung anpassen oder entfernen.` });
  }

  /** Schemas mit Beschriftung brauchen eine englische Fassung name.en.svg. Die Abzeichen sind Schmuck ohne Schrift. */
  function pruefeSchemas() {
    const ordner = join(bestand.wurzel, 'public/schemas');
    const dateien = existsSync(ordner) ? readdirSync(ordner).filter((d) => d.endsWith('.svg') && !/^abzeichen-[123](-offen)?\.svg$/.test(d)) : [];
    const beschriftung = (datei: string) => [...readFileSync(join(ordner, datei), 'utf8').matchAll(/<(text|title|desc)\b[^>]*>([\s\S]*?)<\/\1>/g)]
      .map((t) => t[2]!.replace(/<[^>]+>/g, ' ')).join('\n');
    for (const datei of dateien) {
      const pfad = `public/schemas/${datei}`;
      if (datei.endsWith('.en.svg')) {
        const deutsch = datei.replace(/\.en\.svg$/, '.svg');
        if (!dateien.includes(deutsch)) befunde.push({ art: 'fehler', datei: pfad, text: `Dazu fehlt die deutsche Fassung ${deutsch}.` });
        else for (const u of unterschiede(beschriftung(deutsch), beschriftung(datei))) befunde.push({ art: 'fehler', datei: pfad, text: u });
      } else if (!dateien.includes(englischerName(datei)) && /\p{L}{2}/u.test(beschriftung(datei))) {
        befunde.push({ art: fehltArt, datei: pfad, text: `Übersetzung fehlt: Das Schema hat eine Beschriftung, aber ${englischerName(datei)} gibt es nicht.` });
      }
    }
  }

  function pruefeKapitel(kap: KapitelDateien) {
    const basis = `inhalt/${kap.id}`;
    if (!/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(kap.id)) befunde.push({ art: 'fehler', datei: basis, text: 'Ordnername: zwei Ziffern, danach Kleinbuchstaben ohne Umlaute, Ziffern und Bindestriche, zum Beispiel 01-cremen-ganache.' });
    for (const datei of kap.verwaist) befunde.push({ art: 'fehler', datei, text: 'Zu dieser Übersetzung gibt es keine deutsche Datei gleichen Namens.' });
    for (const datei of kap.unbekannt) befunde.push({ art: 'warnung', datei, text: 'Diese Datei wird nicht gelesen. Name, Ordner und Endung mit docs/INHALTSFORMAT.md vergleichen.' });
    const fehlend = (['kapitel', 'fehler', 'praxis', 'quiz', 'karten', 'regler', 'ordnen', 'faelle', 'pruefung'] as const).filter((n) => !kap[n]).map((n) => `${n}.yaml`);
    if (!kap.lektionen.length) fehlend.push('lektionen/*.md');
    if (!kap.rezepte.length) fehlend.push('rezepte/*.yaml');
    if (fehlend.length) {
      const inhalte = kap.lektionen.length + kap.rezepte.length + [kap.fehler, kap.praxis, kap.quiz, kap.karten, kap.regler, kap.ordnen, kap.faelle, kap.pruefung].filter(Boolean).length;
      const blockiert = !kap.kapitel && inhalte > 0;
      befunde.push({ art: blockiert ? 'fehler' : 'info', datei: basis, text: `Noch nicht vorhanden: ${fehlend.join(', ')}.${kap.kapitel ? '' : ' Ohne kapitel.yaml zeigt die App das Kapitel als «folgt».'}` });
    }

    const lernziele = new Set<string>();
    const bilder = new Set<string>();
    if (kap.kapitel && pruefeAllgemein(kap.kapitel)) {
      pruefeUebersetzung(kap.kapitel);
      const daten = obj(kap.kapitel.daten);
      pruefeKennungen(kap.kapitel, arr(daten.lernziele), ['lernziele']);
      for (const z of arr(daten.lernziele)) lernziele.add(str(obj(z).id));
      arr(daten.bilder).forEach((b, i) => {
        const datei = str(obj(b).datei);
        bilder.add(datei);
        if (datei && !datei.startsWith('bilder/')) fehler(kap.kapitel!, ['bilder', i, 'datei'], 'Freie Bilder liegen in public/bilder/ und werden als «bilder/name.jpg» eingetragen.');
        else if (datei && !existsSync(join(bestand.wurzel, 'public', datei))) fehler(kap.kapitel!, ['bilder', i, 'datei'], `Bilddatei public/${datei} fehlt.`);
        if (obj(b).link !== undefined && !/^https?:\/\//.test(str(obj(b).link))) fehler(kap.kapitel!, ['bilder', i, 'link'], 'Vollständige Adresse der Originalseite angeben (https://…).');
      });
    }
    const pruefeZiel = (dok: Dokument, pfad: Pfad, id: unknown) => {
      if (kap.kapitel && !kap.kapitel.lesefehler.length && typeof id === 'string' && id && !lernziele.has(id)) fehler(dok, pfad, `Lernziel «${id}» gibt es in kapitel.yaml nicht.`);
    };

    for (const [art, doks] of [['Lektion', kap.lektionen], ['Rezept', kap.rezepte]] as const) {
      const gesehen = new Set<string>();
      for (const dok of doks) {
        const name = dok.datei.split('/').at(-1)!;
        if (!/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*\.[a-z]+$/.test(name)) fehler(dok, [], 'Dateiname: zwei Ziffern für die Reihenfolge, danach Kleinbuchstaben ohne Umlaute, zum Beispiel 01-grundlagen.');
        if (gesehen.has(dok.id)) fehler(dok, [], `${art} «${dok.id}» gibt es doppelt. Der Name ohne die Ziffern muss einmalig sein.`);
        gesehen.add(dok.id);
      }
    }

    for (const dok of kap.lektionen) {
      if (!pruefeAllgemein(dok)) continue;
      arr(obj(dok.daten).lernziele).forEach((z, i) => pruefeZiel(dok, ['lernziele', i], z));
      pruefeLektionstext(dok, bilder);
      pruefeUebersetzung(dok);
      pruefeLektionsUebersetzung(dok, bilder);
    }
    for (const dok of kap.rezepte) {
      if (!pruefeAllgemein(dok)) continue;
      pruefeRezept(dok, bilder);
      pruefeUebersetzung(dok);
    }

    const lektionen = new Set(kap.lektionen.map((d) => d.id));
    const rezepte = new Set(kap.rezepte.map((d) => d.id));
    const reglerIds = kennungen(kap.regler);
    const eingebunden = new Set(kap.lektionen.flatMap((d) => arr(obj(d.daten).regler)));
    for (const dok of kap.lektionen) {
      arr(obj(dok.daten).regler).forEach((id, i) => {
        if (typeof id === 'string' && !reglerIds.has(id)) fehler(dok, ['regler', i], `Regler «${id}» gibt es in regler.yaml nicht.`);
      });
    }

    for (const name of ['fehler', 'praxis', 'quiz', 'karten', 'regler', 'ordnen', 'faelle', 'pruefung'] as const) {
      const dok = kap[name];
      if (!dok || !pruefeAllgemein(dok)) continue;
      pruefeUebersetzung(dok);
      const eintraege = arr(dok.daten);
      pruefeKennungen(dok, eintraege);
      eintraege.forEach((e, i) => {
        const daten = obj(e);
        if (name !== 'fehler' && name !== 'pruefung') pruefeZiel(dok, [i, 'lernziel'], daten.lernziel);
        arr(daten.lektionen).forEach((id, j) => {
          if (typeof id === 'string' && !lektionen.has(id)) fehler(dok, [i, 'lektionen', j], `Lektion «${id}» gibt es nicht (Dateiname ohne Ziffern und Endung).`);
        });
        arr(daten.rezepte).forEach((id, j) => {
          if (typeof id === 'string' && !rezepte.has(id)) fehler(dok, [i, 'rezepte', j], `Rezept «${id}» gibt es nicht (Dateiname ohne Ziffern und Endung).`);
        });
        if (str(daten.rezept) && !rezepte.has(str(daten.rezept))) fehler(dok, [i, 'rezept'], `Rezept «${str(daten.rezept)}» gibt es nicht (Dateiname ohne Ziffern und Endung).`);
        if (name === 'quiz' && Array.isArray(daten.antworten)) {
          const richtige = daten.antworten.filter((a) => [true, 'ja'].includes(obj(a).richtig as string)).length;
          if (richtige !== 1) fehler(dok, [i, 'antworten'], `Genau eine Antwort muss «richtig: ja» haben, gefunden: ${richtige}.`);
        }
        if (name === 'regler') {
          pruefeRegler(dok, i, daten);
          if (str(daten.id) && !eingebunden.has(daten.id)) melde('warnung', dok, [i, 'id'], `Regler «${str(daten.id)}» ist in keiner Lektion eingebunden und bleibt unsichtbar. Im Kopf der Lektion «regler: [${str(daten.id)}]» schreiben.`);
        }
        if (name === 'ordnen') pruefeOrdnen(dok, i, daten);
        if (name === 'faelle') pruefeFall(dok, i, daten);
        const texte = JSON.stringify(daten);
        if (name !== 'praxis' && name !== 'regler' && MESSWERT.test(texte) && !arr(daten.quellen).length && !QUELLEN_VERWEIS.test(texte)) {
          melde('warnung', dok, [i], 'Enthält einen Messwert, aber keine Quellen-ID.');
        }
      });
    }
    pruefeStufenpruefungen(kap);
  }

  function kennungen(dok: Dokument | undefined) {
    return new Set(arr(dok?.daten).map((e) => str(obj(e).id)).filter(Boolean));
  }

  function pruefeRegler(dok: Dokument, i: number, daten: Record<string, unknown>) {
    const { von, bis, start } = daten;
    if (typeof von !== 'number' || typeof bis !== 'number') return;
    if (von >= bis) return fehler(dok, [i, 'bis'], `«bis» (${bis}) muss grösser sein als «von» (${von}).`);
    if (typeof start === 'number' && (start < von || start > bis)) fehler(dok, [i, 'start'], `«start» (${start}) liegt nicht zwischen ${von} und ${bis}.`);
    const bereiche = arr(daten.bereiche).map(obj);
    let vorher = von - 1;
    bereiche.forEach((b, j) => {
      if (typeof b.bis !== 'number') return;
      const pfad = [i, 'bereiche', j, 'bis'];
      if (j > 0 && b.bis <= vorher) fehler(dok, pfad, `Bereiche müssen aufsteigen: ${b.bis} folgt auf ${vorher}.`);
      // Der Regler springt um 1; ein Bereich ohne ganze Zahl wäre nie zu sehen.
      else if (Math.floor(b.bis) <= Math.floor(vorher)) fehler(dok, pfad, j === 0 ? `Der erste Bereich endet bei ${b.bis}, der Regler beginnt erst bei ${von}.` : `Der Bereich zwischen ${vorher} und ${b.bis} enthält keine ganze Zahl und ist mit dem Regler nicht erreichbar.`);
      vorher = b.bis;
    });
    const letzter = bereiche.at(-1)?.bis;
    if (typeof letzter === 'number' && letzter !== bis) {
      fehler(dok, [i, 'bereiche', bereiche.length - 1, 'bis'], letzter < bis ? `Lücke: Der letzte Bereich endet bei ${letzter}, der Regler geht bis ${bis}.` : `Der letzte Bereich endet bei ${letzter}, der Regler schon bei ${bis}.`);
    }
  }

  function pruefeOrdnen(dok: Dokument, i: number, daten: Record<string, unknown>) {
    const schritte = arr(daten.schritte).map((s) => str(obj(s).text).trim());
    if (schritte.length > 7) fehler(dok, [i, 'schritte'], `Höchstens 7 Schritte, vorhanden: ${schritte.length}.`);
    schritte.forEach((s, j) => {
      if (s && schritte.indexOf(s) < j) fehler(dok, [i, 'schritte', j, 'text'], 'Dieser Schritt steht doppelt. Die Reihenfolge wäre nicht eindeutig.');
    });
    const en = arr(obj(arr(dok.en?.daten).find((e) => obj(e).id === daten.id)).schritte).map((s) => str(obj(s).text).trim());
    for (const [quelle, texte, verrat] of [[dok, schritte, VERRAET], [dok.en, en, VERRAET_EN]] as const) {
      texte.forEach((s, j) => {
        const pfad = quelle === dok ? [i, 'schritte', j, 'text'] : [];
        if (s.length > 80) fehler(quelle!, pfad, `«${str(daten.id)}», Schritt ${j + 1}: höchstens 80 Zeichen, vorhanden: ${s.length}.`);
        const wort = s.match(verrat)?.[0];
        if (wort) melde('warnung', quelle!, pfad, `«${str(daten.id)}», Schritt ${j + 1}: «${wort}» verrät die Stelle in der Reihenfolge.`);
      });
    }
  }

  function pruefeFall(dok: Dokument, i: number, daten: Record<string, unknown>) {
    const szenen = arr(daten.szenen).map(obj);
    pruefeKennungen(dok, szenen, [i, 'szenen']);
    const nummer = new Map(szenen.map((s, j) => [str(s.id), j]));
    const ziele = szenen.map((s) => arr(s.wahl).map((w) => str(obj(w).weiter)));
    let vollstaendigVerknuepft = true;
    szenen.forEach((s, j) => {
      const pfad = [i, 'szenen', j];
      const wahl = arr(s.wahl);
      if (wahl.length && s.ende) fehler(dok, pfad, 'Eine Szene hat entweder «wahl» oder «ende», nicht beides.');
      if (!wahl.length && !s.ende) fehler(dok, pfad, 'Sackgasse: Die Szene braucht «wahl» oder «ende».');
      if (wahl.length && (wahl.length < 2 || wahl.length > 3)) fehler(dok, [...pfad, 'wahl'], `2 bis 3 Möglichkeiten nötig, vorhanden: ${wahl.length}.`);
      if (s.ende && !str(s.lehre).trim()) fehler(dok, [...pfad, 'lehre'], 'Zu jedem Ende gehört eine «lehre».');
      if (!s.ende && str(s.lehre).trim()) fehler(dok, [...pfad, 'lehre'], '«lehre» gehört nur zu einer Szene mit «ende».');
      ziele[j]!.forEach((z, n) => {
        if (z && !nummer.has(z)) { vollstaendigVerknuepft = false; fehler(dok, [...pfad, 'wahl', n, 'weiter'], `Szene «${z}» gibt es in diesem Fall nicht.`); }
      });
    });
    if (!szenen.length) return;

    /** Kürzester und längster Weg ab einer Szene; null in einer Schleife */
    const laengen = new Map<number, [number, number]>();
    const unterwegs = new Set<number>();
    let schleife = false;
    const gehe = (j: number): [number, number] => {
      if (unterwegs.has(j)) {
        if (!schleife) fehler(dok, [i, 'szenen', j], `Schleife: Von «${str(szenen[j]!.id)}» führt ein Weg wieder zu dieser Szene zurück.`);
        schleife = true;
        return [0, 0];
      }
      const bekannt = laengen.get(j);
      if (bekannt) return bekannt;
      unterwegs.add(j);
      const folgen = ziele[j]!.flatMap((z) => { const n = nummer.get(z); return n === undefined ? [] : [gehe(n)]; });
      unterwegs.delete(j);
      const laenge: [number, number] = folgen.length ? [1 + Math.min(...folgen.map((f) => f[0])), 1 + Math.max(...folgen.map((f) => f[1]))] : [0, 0];
      laengen.set(j, laenge);
      return laenge;
    };
    const [kurz, lang] = gehe(0);
    szenen.forEach((s, j) => {
      if (!laengen.has(j)) fehler(dok, [i, 'szenen', j], `Szene «${str(s.id)}» ist nicht erreichbar. Kein Weg vom Anfang führt dorthin.`);
    });
    for (const [ende, name] of [['gut', 'gutes'], ['schlecht', 'schlechtes']] as const) {
      if (!szenen.some((s, j) => s.ende === ende && laengen.has(j))) fehler(dok, [i, 'szenen'], `Kein erreichbares ${name} Ende. Mindestens eines mit «ende: ${ende}» ist nötig.`);
    }
    if (!schleife && vollstaendigVerknuepft && (kurz < 2 || lang > 3)) {
      melde('warnung', dok, [i, 'szenen'], `Vorgesehen sind 2 bis 3 Entscheide bis zum Ende, dieser Fall hat ${kurz === lang ? kurz : `${kurz} bis ${lang}`}.`);
    }
  }

  function pruefeStufenpruefungen(kap: KapitelDateien) {
    const dok = kap.pruefung;
    const quiz = arr(kap.quiz?.daten).map(obj);
    const jeStufe = new Set<unknown>();
    arr(dok?.daten).map(obj).forEach((p, i) => {
      const { stufe } = p;
      if (jeStufe.has(stufe)) fehler(dok!, [i, 'stufe'], `Für Stufe ${String(stufe)} gibt es schon eine Prüfung. Höchstens eine je Stufe.`);
      jeStufe.add(stufe);
      const fragen = quiz.filter((q) => q.stufe === stufe);
      if (typeof p.fragen === 'number' && fragen.length < p.fragen) fehler(dok!, [i, 'fragen'], `Zu wenige Quizfragen: Stufe ${String(stufe)} hat ${fragen.length}, die Prüfung zieht ${p.fragen}.`);
      const ziele = arr(obj(kap.kapitel?.daten).lernziele).map(obj).filter((z) => z.stufe === stufe).map((z) => str(z.id));
      const ohne = ziele.filter((z) => !fragen.some((q) => q.lernziel === z));
      if (ohne.length) melde('warnung', dok!, [i], `Die Prüfung deckt nicht alle Lernziele ab. Ohne Quizfrage in Stufe ${String(stufe)}: ${ohne.join(', ')}.`);
      if (typeof p.fragen === 'number' && p.fragen < ziele.length - ohne.length) melde('warnung', dok!, [i, 'fragen'], `${p.fragen} Fragen reichen nicht für alle ${ziele.length - ohne.length} Lernziele dieser Stufe.`);
      for (const [feld, name, datei] of [['ordnen', 'Ordnen-Aufgabe', kap.ordnen], ['praxis', 'Praxisaufgabe', kap.praxis]] as const) {
        const id = str(p[feld]);
        if (!id) continue;
        const ziel = arr(datei?.daten).map(obj).find((e) => e.id === id);
        if (!ziel) fehler(dok!, [i, feld], `${name} «${id}» gibt es in ${feld}.yaml nicht.`);
        else if (ziel.stufe !== stufe) melde('warnung', dok!, [i, feld], `${name} «${id}» gehört zu Stufe ${String(ziel.stufe)}, die Prüfung zu Stufe ${String(stufe)}.`);
      }
    });
    quiz.forEach((q, i) => {
      if ([true, 'ja'].includes(q.nur_pruefung as string) && !jeStufe.has(q.stufe)) melde('warnung', kap.quiz!, [i, 'nur_pruefung'], `Für Stufe ${String(q.stufe)} gibt es keine Prüfung. Diese Frage erscheint nirgends.`);
    });
  }

  function pruefeLektionstext(dok: Dokument, bilder: Set<string>, sprache: Sprache = 'de') {
    const meldeAn = (art: Befund['art'], index: number, text: string) =>
      befunde.push({ art, datei: dok.datei, zeile: dok.rumpfZeile + dok.rumpf.slice(0, index).split('\n').length - 1, text });
    for (const m of teileLektion(dok.rumpf, sprache).maengel) {
      befunde.push(m.fehlt && sprache === 'en'
        ? { art: fehltArt, datei: dok.datei, text: `Übersetzung fehlt: ${m.text}` }
        : { art: 'fehler', datei: dok.datei, zeile: dok.rumpfZeile + m.zeile, text: m.text });
    }
    // Bildnamen und Adressen sind keine Lehrtexte; gleich lange Leerzeichen erhalten die Zeilennummern.
    const text = dok.rumpf.replace(/\]\([^)]*\)|https?:\/\/\S+/g, (t) => ' '.repeat(t.length));
    for (const f of verboteneAngaben(text, false, sprache)) meldeAn('fehler', f.index, f.text);
    for (const t of text.matchAll(UNGENAU)) meldeAn('warnung', t.index, `«${t[0].replace(/\s+/g, ' ')}» ist ungenau. Menge in Gramm angeben.`);
    pruefeVerweise(dok.rumpf, (mangel, index) => meldeAn('fehler', index, mangel));

    for (const t of dok.rumpf.matchAll(/!\[([^\]]*)\]\(\s*([^\s)]+)[^)]*\)/g)) {
      const datei = t[2]!;
      if (!t[1]!.trim()) meldeAn('fehler', t.index, `Bild «${datei}»: Bildbeschreibung zwischen den eckigen Klammern fehlt.`);
      if (/^(https?:|\/|schemas\/)/.test(datei)) meldeAn('fehler', t.index, `Bild «${datei}»: nur den Dateinamen aus public/schemas/ oder «bilder/name.jpg» angeben.`);
      else if (!existsSync(join(bestand.wurzel, 'public', bildPfad(datei)))) meldeAn('fehler', t.index, `Bilddatei public/${bildPfad(datei)} fehlt.`);
      else if (datei.startsWith('bilder/') && !bilder.has(datei)) meldeAn('fehler', t.index, `Bild «${datei}»: Urheber, Lizenz und Link in kapitel.yaml unter «bilder» eintragen.`);
    }
    for (const t of dok.rumpf.matchAll(/(?:^|\n)(?!>)[^\n]*\n(> ?[^\n]*)|^(> ?[^\n]*)/g)) {
      const zeile = (t[1] ?? t[2])!;
      const woerter = Object.keys(HINWEIS_ARTEN[sprache]);
      if (!new RegExp(`^> ?(${woerter.join('|')}):`).test(zeile)) meldeAn('fehler', t.index + t[0].length - zeile.length, `Hinweisbox muss mit ${woerter.map((w) => `«> ${w}:»`).join(', ')} beginnen.`);
    }
    // Fehlende Belege meldet bereits die deutsche Fassung.
    if (sprache === 'en') return;
    let index = 0;
    for (const absatz of dok.rumpf.split(/(\n\s*\n)/)) {
      const ohneBild = absatz.replace(/!\[[^\]]*\]\([^)]*\)/g, '');
      if (MESSWERT.test(ohneBild) && !QUELLEN_VERWEIS.test(ohneBild)) meldeAn('warnung', index + absatz.search(/\S/), 'Absatz enthält einen Messwert, aber keine Quellen-ID wie [Q1].');
      index += absatz.length;
    }
  }

  function pruefeRezept(dok: Dokument, bilder: Set<string>) {
    const daten = obj(dok.daten);
    const zutaten = arr(daten.zutaten).map(obj);
    for (const spalte of ['uebung', 'produktion'] as const) {
      const werte = zutaten.map((z) => z[spalte]);
      const angabe = obj(daten.summe)[spalte];
      if (!werte.length || werte.some((w) => typeof w !== 'number') || typeof angabe !== 'number') continue;
      const summe = (werte as number[]).reduce((a, b) => a + b, 0);
      if (Math.abs(summe - angabe) > 0.05) fehler(dok, ['summe', spalte], `Summe stimmt nicht: angegeben ${gramm(angabe)}, die Zutaten ergeben ${gramm(summe)}.`);
    }
    const summe = obj(daten.summe);
    if (typeof summe.uebung === 'number' && typeof summe.produktion === 'number' && summe.uebung > 0) {
      const faktor = summe.produktion / summe.uebung;
      if (faktor <= 1) melde('warnung', dok, ['summe'], 'Die Produktionsmenge ist nicht grösser als die Übungsmenge.');
      zutaten.forEach((z, i) => {
        if (typeof z.uebung !== 'number' || typeof z.produktion !== 'number' || z.uebung <= 0) return;
        const erwartet = z.uebung * faktor;
        if (Math.abs(z.produktion - erwartet) / erwartet > 0.05) {
          melde('warnung', dok, ['zutaten', i], `${str(z.name)}: ${gramm(z.produktion)} weichen vom gemeinsamen Faktor ${faktor.toFixed(2)} ab (erwartet rund ${gramm(erwartet)}). Tippfehler oder Absicht?`);
        }
      });
    }
    pruefeGelatine(dok, daten, zutaten);
    arr(daten.allergene).forEach((a, i) => {
      const gruppe = str(a).replace(/\s*\(.*\)\s*$/, '');
      if (str(a) && !(ALLERGENE as readonly string[]).includes(gruppe)) fehler(dok, ['allergene', i], `«${str(a)}» ist keine bekannte Allergengruppe. Möglich: ${ALLERGENE.join(', ')}; Genaueres in Klammern, z. B. «Hartschalenobst (Mandel)».`);
    });
    arr(daten.bilder).forEach((b, i) => {
      if (str(b) && !bilder.has(str(b))) fehler(dok, ['bilder', i], `Bild «${str(b)}» steht nicht in kapitel.yaml unter «bilder».`);
    });
    const haltbarkeit = obj(daten.haltbarkeit);
    if (haltbarkeit.status === 'belegt') {
      for (const feld of ['dauer', 'kuehlung']) if (!str(haltbarkeit[feld]).trim()) fehler(dok, ['haltbarkeit', feld], 'Bei Status «belegt» ist dieses Feld Pflicht.');
      if (!arr(haltbarkeit.quellen).length) fehler(dok, ['haltbarkeit', 'quellen'], 'Status «belegt» braucht mindestens eine Quellen-ID.');
    } else if (haltbarkeit.status === 'offen') {
      melde('warnung', dok, ['haltbarkeit'], `Haltbarkeit und Kühlung sind noch nicht belegt.${daten.status === 'freigegeben' ? ' Das Rezept ist trotzdem als freigegeben markiert.' : ''}`);
    }
  }

  function pruefeGelatine(dok: Dokument, daten: Record<string, unknown>, zutaten: Record<string, unknown>[]) {
    const istWasser = (z: Record<string, unknown>) => [true, 'ja'].includes(z.gelatinewasser as string);
    const gelatinen = zutaten.filter((z) => typeof z.bloom === 'number');
    zutaten.forEach((z, i) => {
      if (typeof z.bloom === 'number') {
        const mangel = quelleGueltig(GELATINE_QUELLE);
        if (mangel) fehler(dok, ['zutaten', i, 'bloom'], `Die Umrechnung beruht auf ${GELATINE_QUELLE}. ${mangel}`);
        const imNamen = str(z.name).match(/(\d+)\s*Bloom/i)?.[1];
        if (imNamen && Number(imNamen) !== z.bloom) fehler(dok, ['zutaten', i, 'bloom'], `Der Name nennt ${imNamen} Bloom, das Feld ${z.bloom}.`);
        if (istWasser(z)) fehler(dok, ['zutaten', i, 'gelatinewasser'], '«bloom» und «gelatinewasser» gehören zu verschiedenen Zutaten.');
      } else if (istWasser(z)) {
        const werte = new Set(gelatinen.map((g) => g.bloom));
        if (!gelatinen.length) fehler(dok, ['zutaten', i, 'gelatinewasser'], 'In diesem Rezept hat keine Zutat das Feld «bloom».');
        else if (werte.size > 1 && !gelatinen.some((g) => str(g.gruppe) === str(z.gruppe))) fehler(dok, ['zutaten', i, 'gelatinewasser'], 'Mehrere Gelatinen: Das Wasser muss dieselbe «gruppe» haben wie seine Gelatine.');
      }
    });
    if (!gelatinen.length) return;
    if (!zutaten.some(istWasser)) melde('warnung', dok, ['zutaten'], 'Gelatine mit «bloom», aber kein Einweichwasser mit «gelatinewasser: true». Das Wasser wird nicht mitgerechnet.');
    const texte: [Pfad, unknown][] = [
      ...arr(daten.schritte).flatMap((s, i) => ['titel', 'text', 'warum'].map((f): [Pfad, unknown] => [['schritte', i, f], obj(s)[f]])),
      ...arr(daten.unterschiede_produktion).map((x, i): [Pfad, unknown] => [['unterschiede_produktion', i], x]),
      [['profitipp'], daten.profitipp],
    ];
    for (const [pfad, text] of texte) {
      for (const satz of gelatineMengen(str(text))) melde('warnung', dok, pfad, `Feste Gelatinemenge im Text widerspricht der Umrechnung: «${satz.replace(/\s+/g, ' ')}»`);
    }
  }

  return befunde;
}

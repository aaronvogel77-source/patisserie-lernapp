/** Prüft alle Inhaltsdateien gegen Schema und Projektregeln. */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { alsVideo } from './freigaben.ts';
import type { Bestand, Dokument, KapitelDateien } from './lesen.ts';
import { bildPfad, HINWEIS_ARTEN, QUELLEN_VERWEIS, teileLektion } from './markdown.ts';
import { ALLERGENE, pruefe, type Pfad } from './schema.ts';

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
const UNGENAU = new RegExp(`${VOR}etwas\\s+(?:mehr\\s+|weniger\\s+)?(?:Butter|Zucker|Salz|Milch|Rahm|Wasser|Mehl|Stärke|Gelatine|Schokolade|Kuvertüre|Eigelb|Eiweiss|Vanille)`, 'gu');
const MESSWERT = /\d\s*(?:°C|%|g|min|Min\.|Minuten|Stunden?|h|Tagen?|Tage|Wochen?|Monaten?|aw)(?![\p{L}])/u;
const OHNE_TEXTREGELN = new Set(['id', 'link', 'datei', 'ordner', 'lernziel', 'lernziele', 'quellen', 'videos', 'bilder', 'lektionen', 'rezept', 'urheber', 'lizenz']);

/** Sammelt verbotene Angaben in einem Text. */
export function verboteneAngaben(text: string, zutat = false): { index: number; text: string }[] {
  const funde: { index: number; ende: number; text: string }[] = [];
  for (const r of zutat ? [...REGELN_TEXT, ...REGELN_ZUTAT] : REGELN_TEXT) {
    for (const t of text.matchAll(r.muster)) {
      const ende = t.index + t[0].length;
      if (!funde.some((f) => t.index < f.ende && ende > f.index)) funde.push({ index: t.index, ende, text: r.text(t[0].replace(/\s+/g, ' ').trim()) });
    }
  }
  return funde.sort((a, b) => a.index - b.index);
}

const stelleVon = (pfad: Pfad) => pfad.map((p) => (typeof p === 'number' ? `Eintrag ${p + 1}` : p)).join(' › ');
const obj = (w: unknown) => (typeof w === 'object' && w !== null && !Array.isArray(w) ? (w as Record<string, unknown>) : {});
const arr = (w: unknown): unknown[] => (Array.isArray(w) ? w : []);
const str = (w: unknown) => (typeof w === 'string' ? w : '');
const gramm = (n: number) => `${Number(n.toFixed(2))} g`;

export function pruefeBestand(bestand: Bestand): Befund[] {
  const befunde: Befund[] = [];
  const melde = (art: Befund['art'], dok: Dokument, pfad: Pfad, text: string) => {
    befunde.push({ art, datei: dok.datei, zeile: dok.zeileVon(pfad), stelle: stelleVon(pfad) || undefined, text });
  };
  const fehler = (dok: Dokument, pfad: Pfad, text: string) => melde('fehler', dok, pfad, text);

  const quelleGueltig = (id: string): string | null => {
    const q = bestand.quellen.get(id);
    if (!q) return `Quelle «${id}» steht nicht in docs/QUELLEN.md${/^Q\d+[a-z]/.test(id) ? ' (auch Unter-IDs brauchen dort eine eigene Zeile mit Status)' : ''}.`;
    return q.freigegeben ? null : `Quelle «${id}» ist nicht freigegeben (Status: ${q.status}).`;
  };

  const pruefeAllgemein = (dok: Dokument) => {
    for (const f of dok.lesefehler) befunde.push({ art: 'fehler', datei: dok.datei, zeile: f.zeile, text: f.text });
    dok.roh.split('\n').forEach((zeile, i) => {
      if (/[ßẞ]/.test(zeile)) befunde.push({ art: 'fehler', datei: dok.datei, zeile: i + 1, text: `«ß» ist nicht erlaubt, «ss» schreiben: ${zeile.trim().slice(0, 60)}` });
    });
    if (dok.lesefehler.length) return false;
    pruefe(dok.feld, dok.daten, (pfad, text) => fehler(dok, pfad, text));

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
        for (const f of verboteneAngaben(wert, zutat)) fehler(dok, pfad, f.text);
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
    pruefeAllgemein(bestand.buch);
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

  function pruefeKapitel(kap: KapitelDateien) {
    const basis = `inhalt/${kap.id}`;
    if (!/^\d{2}-[a-z0-9]+(-[a-z0-9]+)*$/.test(kap.id)) befunde.push({ art: 'fehler', datei: basis, text: 'Ordnername: zwei Ziffern, danach Kleinbuchstaben ohne Umlaute, Ziffern und Bindestriche, zum Beispiel 01-cremen-ganache.' });
    for (const datei of kap.unbekannt) befunde.push({ art: 'warnung', datei, text: 'Diese Datei wird nicht gelesen. Name, Ordner und Endung mit docs/INHALTSFORMAT.md vergleichen.' });
    const fehlend = (['kapitel', 'fehler', 'praxis', 'quiz', 'karten'] as const).filter((n) => !kap[n]).map((n) => `${n}.yaml`);
    if (!kap.lektionen.length) fehlend.push('lektionen/*.md');
    if (!kap.rezepte.length) fehlend.push('rezepte/*.yaml');
    if (fehlend.length) {
      const inhalte = kap.lektionen.length + kap.rezepte.length + [kap.fehler, kap.praxis, kap.quiz, kap.karten].filter(Boolean).length;
      const blockiert = !kap.kapitel && inhalte > 0;
      befunde.push({ art: blockiert ? 'fehler' : 'info', datei: basis, text: `Noch nicht vorhanden: ${fehlend.join(', ')}.${kap.kapitel ? '' : ' Ohne kapitel.yaml zeigt die App das Kapitel als «folgt».'}` });
    }

    const lernziele = new Set<string>();
    const bilder = new Set<string>();
    if (kap.kapitel && pruefeAllgemein(kap.kapitel)) {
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
    }
    for (const dok of kap.rezepte) if (pruefeAllgemein(dok)) pruefeRezept(dok, bilder);

    const lektionen = new Set(kap.lektionen.map((d) => d.id));
    const rezepte = new Set(kap.rezepte.map((d) => d.id));
    for (const name of ['fehler', 'praxis', 'quiz', 'karten'] as const) {
      const dok = kap[name];
      if (!dok || !pruefeAllgemein(dok)) continue;
      const eintraege = arr(dok.daten);
      pruefeKennungen(dok, eintraege);
      eintraege.forEach((e, i) => {
        const daten = obj(e);
        if (name !== 'fehler') pruefeZiel(dok, [i, 'lernziel'], daten.lernziel);
        arr(daten.lektionen).forEach((id, j) => {
          if (typeof id === 'string' && !lektionen.has(id)) fehler(dok, [i, 'lektionen', j], `Lektion «${id}» gibt es nicht (Dateiname ohne Ziffern und Endung).`);
        });
        if (str(daten.rezept) && !rezepte.has(str(daten.rezept))) fehler(dok, [i, 'rezept'], `Rezept «${str(daten.rezept)}» gibt es nicht (Dateiname ohne Ziffern und Endung).`);
        if (name === 'quiz' && Array.isArray(daten.antworten)) {
          const richtige = daten.antworten.filter((a) => [true, 'ja'].includes(obj(a).richtig as string)).length;
          if (richtige !== 1) fehler(dok, [i, 'antworten'], `Genau eine Antwort muss «richtig: ja» haben, gefunden: ${richtige}.`);
        }
        const texte = JSON.stringify(daten);
        if (name !== 'praxis' && MESSWERT.test(texte) && !arr(daten.quellen).length && !QUELLEN_VERWEIS.test(texte)) {
          melde('warnung', dok, [i], 'Enthält einen Messwert, aber keine Quellen-ID.');
        }
      });
    }
  }

  function pruefeLektionstext(dok: Dokument, bilder: Set<string>) {
    const meldeAn = (art: Befund['art'], index: number, text: string) =>
      befunde.push({ art, datei: dok.datei, zeile: dok.rumpfZeile + dok.rumpf.slice(0, index).split('\n').length - 1, text });
    for (const m of teileLektion(dok.rumpf).maengel) befunde.push({ art: 'fehler', datei: dok.datei, zeile: dok.rumpfZeile + m.zeile, text: m.text });
    // Bildnamen und Adressen sind keine Lehrtexte; gleich lange Leerzeichen erhalten die Zeilennummern.
    const text = dok.rumpf.replace(/\]\([^)]*\)|https?:\/\/\S+/g, (t) => ' '.repeat(t.length));
    for (const f of verboteneAngaben(text)) meldeAn('fehler', f.index, f.text);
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
      if (!new RegExp(`^> ?(${Object.keys(HINWEIS_ARTEN).join('|')}):`).test(zeile)) meldeAn('fehler', t.index + t[0].length - zeile.length, 'Hinweisbox muss mit «> Tipp:», «> Warnung:» oder «> Hygiene:» beginnen.');
    }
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

  return befunde;
}

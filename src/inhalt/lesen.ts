/** Liest alle Inhaltsdateien (nur Node, beim Bauen und Prüfen). */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isNode, LineCounter, parse, parseDocument } from 'yaml';
import { leseEnglisch, quelleEnglisch, videoEnglisch, type Englisch } from './englisch.ts';
import { alsQuelle, alsVideo, leseFreigaben, leseNennungen, type Freigabe } from './freigaben.ts';
import { markdownZuHtml, teileLektion } from './markdown.ts';
import * as schema from './schema.ts';
import type { Feld, Pfad } from './schema.ts';
import { SPRACHEN, type Sprache } from '../sprache/index.ts';
import type { Bild, Inhalt, Inhalte, Kapitel, Uebersetzbar } from './typen.ts';

export interface Dokument {
  /** Pfad ab Projektwurzel */
  datei: string;
  id: string;
  feld: Feld;
  roh: string;
  daten: unknown;
  lesefehler: { zeile: number; text: string }[];
  zeileVon: (pfad: Pfad) => number | undefined;
  /** Nur bei Lektionen: Text nach dem Kopf und die Nummer seiner ersten Zeile */
  rumpf: string;
  rumpfZeile: number;
  /** Englische Fassung daneben (name.en.yaml, name.en.md) */
  en?: Dokument;
}
export interface KapitelDateien {
  id: string;
  kapitel?: Dokument; fehler?: Dokument; praxis?: Dokument; quiz?: Dokument; karten?: Dokument;
  regler?: Dokument; ordnen?: Dokument; faelle?: Dokument; pruefung?: Dokument;
  lektionen: Dokument[]; rezepte: Dokument[];
  unbekannt: string[];
  /** Englische Dateien ohne deutsche Datei */
  verwaist: string[];
}
export interface Bestand {
  wurzel: string;
  buch?: Dokument;
  kapitel: KapitelDateien[];
  quellen: Map<string, Freigabe>;
  videos: Map<string, Freigabe>;
  nennungen: Map<string, string>;
  englisch: Englisch;
}

const englisch = (datei: string) => datei.replace(/(\.[a-z]+)$/, '.en$1');

/** Liest eine deutsche Datei und, falls vorhanden, die englische daneben. */
function leseMitUebersetzung(wurzel: string, datei: string, feld: Feld): Dokument {
  const dok = leseDokument(wurzel, datei, feld);
  const en = englisch(datei);
  const feldEn = schema.uebersetzungsSchema(feld);
  if (feldEn && existsSync(join(wurzel, en))) dok.en = leseDokument(wurzel, en, feldEn);
  return dok;
}

function leseDokument(wurzel: string, datei: string, feld: Feld): Dokument {
  const roh = readFileSync(join(wurzel, datei), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  const name = datei.split('/').at(-1)!;
  const dok: Dokument = {
    datei, feld, roh, daten: undefined, lesefehler: [], zeileVon: () => undefined, rumpf: '', rumpfZeile: 1,
    id: name.replace(/(\.en)?\.[a-z]+$/, '').replace(/^\d+-/, ''),
  };
  let yaml = roh;
  let versatz = 0;
  if (name.endsWith('.md')) {
    const kopf = roh.match(/^---\n([\s\S]*?\n)?---[ \t]*(?:\n|$)/);
    if (!kopf) {
      dok.lesefehler.push({ zeile: 1, text: 'Der Kopf fehlt. Die Datei muss mit einem Block zwischen zwei Zeilen «---» beginnen.' });
      dok.rumpf = roh;
      return dok;
    }
    yaml = kopf[1] ?? '';
    versatz = 1;
    dok.rumpf = roh.slice(kopf[0].length);
    dok.rumpfZeile = kopf[0].split('\n').length;
  }
  const zaehler = new LineCounter();
  const baum = parseDocument(yaml, { lineCounter: zaehler, prettyErrors: false });
  for (const f of baum.errors) {
    dok.lesefehler.push({
      zeile: zaehler.linePos(f.pos[0]).line + versatz,
      text: f.code === 'DUPLICATE_KEY' ? 'Dieses Feld steht doppelt.'
        : `YAML nicht lesbar. Häufige Ursachen: Doppelpunkt im Text ohne «>-» oder Anführungszeichen, falsche Einrückung, Tabulator. (${f.message})`,
    });
  }
  if (baum.errors.length === 0) {
    try { dok.daten = baum.toJS(); }
    catch (e) { dok.lesefehler.push({ zeile: 1, text: `YAML nicht lesbar. (${(e as Error).message})` }); }
  }
  dok.zeileVon = (pfad) => {
    for (let n = pfad.length; n >= 0; n--) {
      const knoten = n === 0 ? baum.contents : baum.getIn(pfad.slice(0, n), true);
      if (isNode(knoten) && knoten.range) return zaehler.linePos(knoten.range[0]).line + versatz;
    }
    return undefined;
  };
  return dok;
}

const ordnerInhalt = (pfad: string) =>
  (existsSync(pfad) ? readdirSync(pfad, { withFileTypes: true }) : [])
    .filter((e) => !e.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name, 'de', { numeric: true }));

const EINZELDATEIEN = {
  kapitel: schema.KAPITEL, fehler: schema.FEHLER, praxis: schema.PRAXIS, quiz: schema.QUIZ, karten: schema.KARTEN,
  regler: schema.REGLER, ordnen: schema.ORDNEN, faelle: schema.FAELLE, pruefung: schema.PRUEFUNG,
} as const;

export function leseBestand(wurzel: string): Bestand {
  const doku = (datei: string) => {
    const pfad = join(wurzel, 'docs', datei);
    return existsSync(pfad) ? readFileSync(pfad, 'utf8') : '';
  };
  const englischeAngaben = (): Englisch => {
    try { return leseEnglisch(parse(doku('ENGLISCH.yaml'))); }
    catch (e) { return { ...leseEnglisch(null), maengel: [`YAML nicht lesbar. (${(e as Error).message})`] }; }
  };
  const quellen = doku('QUELLEN.md');
  const bestand: Bestand = {
    wurzel, kapitel: [], quellen: leseFreigaben(quellen), videos: leseFreigaben(doku('VIDEOS.md')),
    nennungen: leseNennungen(quellen), englisch: englischeAngaben(),
  };
  if (existsSync(join(wurzel, 'inhalt/buch.yaml'))) bestand.buch = leseMitUebersetzung(wurzel, 'inhalt/buch.yaml', schema.BUCH);

  for (const ordner of ordnerInhalt(join(wurzel, 'inhalt')).filter((e) => e.isDirectory())) {
    const basis = `inhalt/${ordner.name}`;
    const kap: KapitelDateien = { id: ordner.name, lektionen: [], rezepte: [], unbekannt: [], verwaist: [] };
    // Englische Dateien gehören zur deutschen Datei gleichen Namens und werden mit ihr gelesen.
    const istUebersetzung = (datei: string) => {
      if (!/\.en\.(yaml|md)$/.test(datei)) return false;
      if (datei.endsWith('/pruefung.en.yaml')) kap.unbekannt.push(datei);
      else if (!existsSync(join(wurzel, datei.replace(/\.en(\.[a-z]+)$/, '$1')))) kap.verwaist.push(datei);
      return true;
    };
    for (const e of ordnerInhalt(join(wurzel, basis))) {
      const name = e.name.replace(/\.yaml$/, '') as keyof typeof EINZELDATEIEN;
      if (e.isFile() && istUebersetzung(`${basis}/${e.name}`)) continue;
      if (e.isFile() && e.name.endsWith('.yaml') && Object.hasOwn(EINZELDATEIEN, name)) {
        kap[name] = leseMitUebersetzung(wurzel, `${basis}/${e.name}`, EINZELDATEIEN[name]);
      } else if (e.isDirectory() && (e.name === 'lektionen' || e.name === 'rezepte')) {
        const endung = e.name === 'lektionen' ? '.md' : '.yaml';
        for (const d of ordnerInhalt(join(wurzel, basis, e.name))) {
          const datei = `${basis}/${e.name}/${d.name}`;
          if (d.isFile() && istUebersetzung(datei)) continue;
          if (d.isFile() && d.name.endsWith(endung)) {
            kap[e.name].push(leseMitUebersetzung(wurzel, datei, e.name === 'lektionen' ? schema.LEKTION : schema.REZEPT));
          } else kap.unbekannt.push(datei);
        }
      } else if (e.name !== 'fakten.md') kap.unbekannt.push(`${basis}/${e.name}`);
    }
    bestand.kapitel.push(kap);
  }
  return bestand;
}

/** Setzt für Englisch die Übersetzung ein und vermerkt, wo deutscher Text stehen bleibt. */
function uebersetze<T extends object>(feld: Feld, de: T, en: unknown): T & Uebersetzbar {
  let fehlend = 0;
  let paare = 0;
  const daten = schema.uebertrage(feld, de, en, {
    fehlt: () => { fehlend++; }, verwaist: () => {}, paar: () => { paare++; },
  }) as T;
  return fehlend ? { ...daten, unuebersetzt: paare ? 'teile' : 'alles' } : daten;
}

/** Bereitet den Bestand für die App auf. Fehlendes wird ergänzt, nicht freigegebene Videos fallen weg. */
export function bereiteAuf(bestand: Bestand, sprache: Sprache = 'de'): Inhalt {
  const vorhanden = (pfad: string) => existsSync(join(bestand.wurzel, 'public', pfad));
  const ohneDoppelte = <T extends { id: string }>(eintraege: T[]) => [...new Map(eintraege.map((e) => [e.id, e])).values()];
  const einzeln = <T extends object>(dok: Dokument): T & Uebersetzbar => {
    const de = schema.ergaenze(dok.feld, dok.daten) as T;
    return sprache === 'en' ? uebersetze(dok.feld, de, dok.en?.daten) : de;
  };
  const liste = <T extends { id: string }>(dok: Dokument | undefined): (T & Uebersetzbar)[] => {
    if (!dok || dok.feld.art !== 'liste') return [];
    const { von } = dok.feld;
    const de = (schema.ergaenze(dok.feld, dok.daten) as T[]).filter((e) => e.id);
    if (sprache === 'de') return ohneDoppelte(de);
    const en = Array.isArray(dok.en?.daten) ? (dok.en.daten as (Partial<T> | null)[]) : [];
    return ohneDoppelte(de.map((e) => uebersetze(von, e, en.find((x) => x?.id === e.id))));
  };
  const lektion = (d: Dokument, kapitel: string, bilder: Bild[]): Kapitel['lektionen'][number] => {
    const kopf = einzeln<Omit<Kapitel['lektionen'][number], 'id' | 'merksatz' | 'erklaerung' | 'profiwissen'>>(d);
    const de = teileLektion(d.rumpf);
    const en = sprache === 'en' && d.en ? teileLektion(d.en.rumpf, 'en') : null;
    let deutsch = kopf.unuebersetzt ? 1 : 0;
    const html = (teil: 'merksatz' | 'erklaerung' | 'profiwissen') => {
      const uebersetzt = en?.[teil].trim();
      if (sprache === 'en' && !uebersetzt && de[teil].trim()) deutsch++;
      return markdownZuHtml(uebersetzt || de[teil], { kapitel, bilder, sprache: uebersetzt ? 'en' : 'de', vorhanden });
    };
    const teile = { merksatz: html('merksatz'), erklaerung: html('erklaerung'), profiwissen: html('profiwissen') };
    return {
      ...kopf, ...teile, id: d.id, titel: kopf.titel || d.id,
      ...(deutsch > 0 && { unuebersetzt: d.en && (!kopf.unuebersetzt || deutsch < 4) ? 'teile' : 'alles' }),
    };
  };

  const kapitel = bestand.kapitel.filter((k) => k.kapitel).map((k): Kapitel => {
    const kopf = einzeln<Pick<Kapitel, 'titel' | 'beschreibung' | 'lernziele' | 'geraete' | 'bilder'>>(k.kapitel!);
    return {
      ...kopf,
      id: k.id,
      titel: kopf.titel || k.id,
      lektionen: ohneDoppelte(k.lektionen.map((d) => lektion(d, k.id, kopf.bilder))),
      rezepte: ohneDoppelte(k.rezepte.map((d) => {
        const daten = einzeln<Omit<Kapitel['rezepte'][number], 'id'>>(d);
        return { ...daten, id: d.id, titel: daten.titel || d.id };
      })),
      fehler: liste<Kapitel['fehler'][number]>(k.fehler),
      praxis: liste<Kapitel['praxis'][number]>(k.praxis),
      quiz: liste<Kapitel['quiz'][number]>(k.quiz),
      karten: liste<Kapitel['karten'][number]>(k.karten),
      regler: liste<Kapitel['regler'][number]>(k.regler),
      ordnen: liste<Kapitel['ordnen'][number]>(k.ordnen),
      faelle: liste<Kapitel['faelle'][number]>(k.faelle),
      pruefung: liste<Kapitel['pruefung'][number]>(k.pruefung),
    };
  });

  const buch = bestand.buch
    ? einzeln<{ bereiche: { id: string; titel: string; kapitel: { titel: string; ordner: string }[] }[] }>(bestand.buch) : { bereiche: [] };
  const bereiche = buch.bereiche.map((b) => ({
    id: b.id,
    titel: b.titel,
    eintraege: b.kapitel.map((e) => {
      const da = kapitel.find((k) => k.id === e.ordner);
      return { titel: da?.titel ?? e.titel, kapitel: da?.id ?? null };
    }),
  }));
  const verzeichnet = new Set(bereiche.flatMap((b) => b.eintraege.map((e) => e.kapitel)));
  const uebrige = kapitel.filter((k) => !verzeichnet.has(k.id));
  if (uebrige.length) {
    bereiche.push({ id: 'weitere', titel: SPRACHEN[sprache].texte.weitereKapitel, eintraege: uebrige.map((k) => ({ titel: k.titel, kapitel: k.id })) });
  }

  const videos = [...bestand.videos.values()].filter((v) => v.freigegeben).map(alsVideo).filter((v) => v !== null)
    .map((v) => (sprache === 'en' ? videoEnglisch(v, bestand.englisch) : v));
  const quelle = (f: Freigabe) => {
    const q = alsQuelle(f, bestand.nennungen.get(f.id));
    return sprache === 'en' ? quelleEnglisch(q, bestand.englisch) : q;
  };
  return {
    bereiche,
    kapitel,
    quellen: Object.fromEntries([...bestand.quellen.values()].map((q) => [q.id, quelle(q)])),
    videos: Object.fromEntries(videos.map((v) => [v.id, v])),
  };
}

export const bereiteAlleAuf = (bestand: Bestand): Inhalte => ({ de: bereiteAuf(bestand, 'de'), en: bereiteAuf(bestand, 'en') });

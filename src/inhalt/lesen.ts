/** Liest alle Inhaltsdateien (nur Node, beim Bauen und Prüfen). */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { isNode, LineCounter, parseDocument } from 'yaml';
import { alsQuelle, alsVideo, leseFreigaben, type Freigabe } from './freigaben.ts';
import { markdownZuHtml, teileLektion } from './markdown.ts';
import * as schema from './schema.ts';
import type { Feld, Pfad } from './schema.ts';
import type { Inhalt, Kapitel, Lektion, Rezept } from './typen.ts';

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
}
export interface KapitelDateien {
  id: string;
  kapitel?: Dokument; fehler?: Dokument; praxis?: Dokument; quiz?: Dokument; karten?: Dokument;
  lektionen: Dokument[]; rezepte: Dokument[];
  unbekannt: string[];
}
export interface Bestand {
  wurzel: string;
  buch?: Dokument;
  kapitel: KapitelDateien[];
  quellen: Map<string, Freigabe>;
  videos: Map<string, Freigabe>;
}

function leseDokument(wurzel: string, datei: string, feld: Feld): Dokument {
  const roh = readFileSync(join(wurzel, datei), 'utf8').replace(/^\uFEFF/, '').replaceAll('\r\n', '\n');
  const name = datei.split('/').at(-1)!;
  const dok: Dokument = {
    datei, feld, roh, daten: undefined, lesefehler: [], zeileVon: () => undefined, rumpf: '', rumpfZeile: 1,
    id: name.replace(/\.[a-z]+$/, '').replace(/^\d+-/, ''),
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
} as const;

export function leseBestand(wurzel: string): Bestand {
  const freigaben = (datei: string) => {
    const pfad = join(wurzel, 'docs', datei);
    return leseFreigaben(existsSync(pfad) ? readFileSync(pfad, 'utf8') : '');
  };
  const bestand: Bestand = { wurzel, kapitel: [], quellen: freigaben('QUELLEN.md'), videos: freigaben('VIDEOS.md') };
  if (existsSync(join(wurzel, 'inhalt/buch.yaml'))) bestand.buch = leseDokument(wurzel, 'inhalt/buch.yaml', schema.BUCH);

  for (const ordner of ordnerInhalt(join(wurzel, 'inhalt')).filter((e) => e.isDirectory())) {
    const basis = `inhalt/${ordner.name}`;
    const kap: KapitelDateien = { id: ordner.name, lektionen: [], rezepte: [], unbekannt: [] };
    for (const e of ordnerInhalt(join(wurzel, basis))) {
      const name = e.name.replace(/\.yaml$/, '') as keyof typeof EINZELDATEIEN;
      if (e.isFile() && e.name.endsWith('.yaml') && Object.hasOwn(EINZELDATEIEN, name)) {
        kap[name] = leseDokument(wurzel, `${basis}/${e.name}`, EINZELDATEIEN[name]);
      } else if (e.isDirectory() && (e.name === 'lektionen' || e.name === 'rezepte')) {
        const endung = e.name === 'lektionen' ? '.md' : '.yaml';
        for (const d of ordnerInhalt(join(wurzel, basis, e.name))) {
          const datei = `${basis}/${e.name}/${d.name}`;
          if (d.isFile() && d.name.endsWith(endung)) {
            kap[e.name].push(leseDokument(wurzel, datei, e.name === 'lektionen' ? schema.LEKTION : schema.REZEPT));
          } else kap.unbekannt.push(datei);
        }
      } else if (e.name !== 'fakten.md') kap.unbekannt.push(`${basis}/${e.name}`);
    }
    bestand.kapitel.push(kap);
  }
  return bestand;
}

/** Bereitet den Bestand für die App auf. Fehlendes wird ergänzt, nicht freigegebene Videos fallen weg. */
export function bereiteAuf(bestand: Bestand): Inhalt {
  const liste = <T extends { id: string }>(dok: Dokument | undefined) =>
    (dok ? (schema.ergaenze(dok.feld, dok.daten) as T[]) : []).filter((e) => e.id);
  const ohneDoppelte = <T extends { id: string }>(eintraege: T[]) => [...new Map(eintraege.map((e) => [e.id, e])).values()];

  const kapitel = bestand.kapitel.filter((k) => k.kapitel).map((k): Kapitel => {
    const kopf = schema.ergaenze(schema.KAPITEL, k.kapitel!.daten) as Pick<Kapitel, 'titel' | 'beschreibung' | 'lernziele' | 'geraete' | 'bilder'>;
    return {
      ...kopf,
      id: k.id,
      titel: kopf.titel || k.id,
      lektionen: ohneDoppelte(k.lektionen.map((d) => {
        const daten = schema.ergaenze(schema.LEKTION, d.daten) as Omit<Lektion, 'id' | 'merksatz' | 'erklaerung' | 'profiwissen'>;
        const teile = teileLektion(d.rumpf);
        const html = (t: string) => markdownZuHtml(t, k.id, kopf.bilder);
        return {
          ...daten, id: d.id, titel: daten.titel || d.id,
          merksatz: html(teile.merksatz), erklaerung: html(teile.erklaerung), profiwissen: html(teile.profiwissen),
        };
      })),
      rezepte: ohneDoppelte(k.rezepte.map((d) => {
        const daten = schema.ergaenze(schema.REZEPT, d.daten) as Omit<Rezept, 'id'>;
        return { ...daten, id: d.id, titel: daten.titel || d.id };
      })),
      fehler: ohneDoppelte(liste<Kapitel['fehler'][number]>(k.fehler)),
      praxis: ohneDoppelte(liste<Kapitel['praxis'][number]>(k.praxis)),
      quiz: ohneDoppelte(liste<Kapitel['quiz'][number]>(k.quiz)),
      karten: ohneDoppelte(liste<Kapitel['karten'][number]>(k.karten)),
    };
  });

  const buch = schema.ergaenze(schema.BUCH, bestand.buch?.daten) as {
    bereiche: { id: string; titel: string; kapitel: { titel: string; ordner: string }[] }[];
  };
  const bereiche = buch.bereiche.map((b) => ({
    id: b.id,
    titel: b.titel,
    eintraege: b.kapitel.map((e) => {
      const vorhanden = kapitel.find((k) => k.id === e.ordner);
      return { titel: vorhanden?.titel ?? e.titel, kapitel: vorhanden?.id ?? null };
    }),
  }));
  const verzeichnet = new Set(bereiche.flatMap((b) => b.eintraege.map((e) => e.kapitel)));
  const uebrige = kapitel.filter((k) => !verzeichnet.has(k.id));
  if (uebrige.length) {
    bereiche.push({ id: 'weitere', titel: 'Weitere Kapitel', eintraege: uebrige.map((k) => ({ titel: k.titel, kapitel: k.id })) });
  }

  const videos = [...bestand.videos.values()].filter((v) => v.freigegeben).map(alsVideo).filter((v) => v !== null);
  return {
    bereiche,
    kapitel,
    quellen: Object.fromEntries([...bestand.quellen.values()].map((q) => [q.id, alsQuelle(q)])),
    videos: Object.fromEntries(videos.map((v) => [v.id, v])),
  };
}

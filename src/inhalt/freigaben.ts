/** Liest die Freigabelisten docs/QUELLEN.md und docs/VIDEOS.md anhand der Spaltenüberschriften. */
import type { Quelle, Video } from './typen.ts';

export interface Freigabe { id: string; status: string; freigegeben: boolean; zellen: Record<string, string>; zeile: number }

const zellenVon = (zeile: string) =>
  zeile.trim().replace(/^\|/, '').replace(/(?<!\\)\|$/, '').split(/(?<!\\)\|/).map((z) => z.replaceAll('\\|', '|').trim());
const ohneFormat = (s: string) => s.replace(/[*_`]/g, '').trim();

/** Es zählen alle Tabellen, die sowohl eine Spalte «ID» als auch eine Spalte «Status» haben. */
export function leseFreigaben(markdown: string): Map<string, Freigabe> {
  const zeilen = markdown.split(/\r?\n/);
  const ergebnis = new Map<string, Freigabe>();
  for (let i = 0; i + 1 < zeilen.length; i++) {
    if (!zeilen[i]!.trim().startsWith('|') || !/^\s*\|?[\s:|-]*-[\s:|-]*$/.test(zeilen[i + 1]!)) continue;
    const koepfe = zellenVon(zeilen[i]!).map((k) => ohneFormat(k).toLowerCase());
    const id = koepfe.indexOf('id');
    const status = koepfe.indexOf('status');
    let j = i + 2;
    for (; j < zeilen.length && zeilen[j]!.trim().startsWith('|'); j++) {
      if (id < 0 || status < 0) continue;
      const zellen = zellenVon(zeilen[j]!);
      const kennung = ohneFormat(zellen[id] ?? '');
      if (!kennung) continue;
      const wort = ohneFormat(zellen[status] ?? '');
      const eintrag: Freigabe = {
        id: kennung,
        status: wort || 'ohne Status',
        freigegeben: /^freigegeben(?![\p{L}])/iu.test(wort),
        zellen: Object.fromEntries(koepfe.map((k, n) => [k, zellen[n] ?? ''])),
        zeile: j + 1,
      };
      // Bei widersprüchlichen Mehrfacheinträgen gilt der strengere Status.
      const vorher = ergebnis.get(kennung);
      if (vorher && vorher.freigegeben !== eintrag.freigegeben) {
        const strenger = vorher.freigegeben ? eintrag : vorher;
        ergebnis.set(kennung, { ...strenger, zellen: { ...eintrag.zellen, ...vorher.zellen } });
      } else if (!vorher) ergebnis.set(kennung, eintrag);
    }
    i = j - 1;
  }
  return ergebnis;
}

/** Wortlaut der Namensnennung je ID: «Nennung: «…»» in einer beliebigen Tabelle mit Spalte «ID». */
export function leseNennungen(markdown: string): Map<string, string> {
  const ergebnis = new Map<string, string>();
  let id = -1;
  for (const zeile of markdown.split(/\r?\n/)) {
    if (!zeile.trim().startsWith('|')) { id = -1; continue; }
    const zellen = zellenVon(zeile);
    if (id < 0) { id = zellen.findIndex((z) => ohneFormat(z).toLowerCase() === 'id'); continue; }
    const nennung = zeile.match(/Nennung:\s*«([^»]+)»/)?.[1];
    if (nennung) ergebnis.set(ohneFormat(zellen[id] ?? ''), nennung.trim());
  }
  return ergebnis;
}

const spalte = (f: Freigabe, ...namen: string[]) => {
  for (const name of namen) {
    const treffer = Object.entries(f.zellen).find(([kopf]) => kopf.split(/\s+/).some((wort) => wort.startsWith(name)));
    if (treffer?.[1]) return ohneFormat(treffer[1].replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '$1 $2'));
  }
  return '';
};
const LINK = /https?:\/\/[^\s|<>)]+/g;

export function alsQuelle(f: Freigabe, nennung = ''): Quelle {
  const text = spalte(f, 'quelle', 'titel');
  const links = Object.values(f.zellen).join(' ').match(LINK)?.map((l) => l.replace(/[.,;]$/, '')) ?? [];
  return {
    id: f.id,
    text: text.replace(LINK, '').replace(/[\s:,;]+$/, '').replace(/\s{2,}/g, ' ').trim(),
    links: [...new Set(links)],
    rechte: spalte(f, 'rechte', 'lizenz').replace(/\s*\(https?:[^)]*\)/g, ''),
    freigegeben: f.freigegeben,
    nennung,
  };
}

/** Liefert null, wenn in der Zeile keine YouTube-Adresse steht. */
export function alsVideo(f: Freigabe): Video | null {
  const youtube = Object.values(f.zellen).join(' ').match(
    /(?:youtu\.be\/|youtube(?:-nocookie)?\.com\/(?:watch\?(?:[^\s|)]*&)?v=|embed\/|shorts\/))([\w-]{11})(?![\w-])/,
  )?.[1];
  if (!youtube) return null;
  const bekannt = (wert: string) => (/^offen\b/i.test(wert) ? '' : wert);
  return {
    id: f.id, youtube,
    titel: spalte(f, 'titel', 'video').replace(LINK, '').trim(),
    kanal: bekannt(spalte(f, 'kanal', 'bezug')),
    sprache: bekannt(spalte(f, 'sprache')),
    dauer: bekannt(spalte(f, 'dauer')),
  };
}

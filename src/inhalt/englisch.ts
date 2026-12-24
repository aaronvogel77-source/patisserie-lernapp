/** Englische Fassung der Angaben aus docs/QUELLEN.md und docs/VIDEOS.md. Sie steht in docs/ENGLISCH.yaml. */
import type { Quelle, Video } from './typen.ts';

export interface Englisch {
  /** Deutscher Wortlaut zu englischem. Ändert sich der deutsche, gilt die Übersetzung nicht mehr und das Prüfskript meldet sie. */
  texte: Map<string, string>;
  /** Wortlaut von Beschreibungen, die schon englisch sind */
  bereitsEnglisch: Set<string>;
  maengel: string[];
}

export function leseEnglisch(daten: unknown): Englisch {
  const { texte = [], bereits_englisch: fertige = [] } = (daten ?? {}) as { texte?: unknown; bereits_englisch?: unknown };
  const ergebnis: Englisch = { texte: new Map(), bereitsEnglisch: new Set(), maengel: [] };
  if (!Array.isArray(texte)) ergebnis.maengel.push('«texte» muss eine Liste mit «de» und «en» sein.');
  else {
    texte.forEach((e: { de?: unknown; en?: unknown } | null, i) => {
      const [de, en] = [e?.de, e?.en].map((x) => (typeof x === 'string' ? x.trim() : ''));
      if (!de || !en) ergebnis.maengel.push(`texte › Eintrag ${i + 1}: «de» und «en» müssen beide Text enthalten.`);
      else if (ergebnis.texte.has(de)) ergebnis.maengel.push(`texte › Eintrag ${i + 1}: «${de}» steht doppelt.`);
      else ergebnis.texte.set(de, en);
    });
  }
  if (!Array.isArray(fertige)) ergebnis.maengel.push('«bereits_englisch» muss eine Liste mit Beschreibungen sein.');
  else for (const text of fertige) ergebnis.bereitsEnglisch.add(String(text).trim());
  return ergebnis;
}

export function quelleEnglisch(q: Quelle, e: Englisch): Quelle {
  const text = e.bereitsEnglisch.has(q.text) ? q.text : e.texte.get(q.text);
  const rechte = e.texte.get(q.rechte);
  const deutsch = [...(q.text && text === undefined ? ['text' as const] : []), ...(q.rechte && rechte === undefined ? ['rechte' as const] : [])];
  return { ...q, text: text ?? q.text, rechte: rechte ?? q.rechte, ...(deutsch.length && { deutsch }) };
}

export const videoEnglisch = (v: Video, e: Englisch): Video => ({ ...v, sprache: e.texte.get(v.sprache) ?? v.sprache, dauer: e.texte.get(v.dauer) ?? v.dauer });

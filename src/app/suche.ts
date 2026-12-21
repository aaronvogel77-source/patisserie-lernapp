export interface SuchEintrag { titel: string; ort: string; pfad: string; text: string }
export interface Treffer extends SuchEintrag { auszug: string }

/** Kleinbuchstaben ohne Akzente, gleiche Länge wie das Original, damit Fundstellen übertragbar sind. */
export const vereinfache = (s: string) =>
  [...s].map((z) => {
    const einfach = z.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    return einfach.length === z.length ? einfach : z;
  }).join('');

export const suchwoerter = (anfrage: string) => vereinfache(anfrage).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Alle Wörter müssen vorkommen, auch als Wortteil. Treffer im Titel stehen vorne. */
export function suche(eintraege: SuchEintrag[], anfrage: string, hoechstens = 50): Treffer[] {
  const woerter = suchwoerter(anfrage);
  if (!woerter.length) return [];
  return eintraege
    .map((e) => {
      const titel = vereinfache(e.titel);
      const text = vereinfache(e.text);
      if (!woerter.every((w) => titel.includes(w) || text.includes(w))) return null;
      const punkte = woerter.reduce((n, w) => n + (titel.startsWith(w) ? 3 : titel.includes(w) ? 2 : 0), 0);
      const stelle = Math.max(0, Math.min(...woerter.map((w) => text.indexOf(w)).filter((i) => i >= 0).concat(text.length)));
      const von = stelle >= text.length || stelle < 50 ? 0 : e.text.indexOf(' ', stelle - 50) + 1;
      const auszug = e.text.slice(von, von + 150);
      return { ...e, punkte, auszug: `${von > 0 ? '… ' : ''}${auszug}${von + 150 < e.text.length ? ' …' : ''}` };
    })
    .filter((t) => t !== null)
    .sort((a, b) => b.punkte - a.punkte)
    .slice(0, hoechstens);
}

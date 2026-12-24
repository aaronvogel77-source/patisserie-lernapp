export interface SuchEintrag { titel: string; ort: string; pfad: string; text: string }
export interface Treffer extends SuchEintrag { auszug: string }

/** Kleinbuchstaben ohne Akzente ausser ä, ö, ü, gleiche Länge wie das Original, damit Fundstellen übertragbar sind. */
export const vereinfache = (s: string) =>
  [...s].map((z) => {
    if (/[äöü]/i.test(z)) return z.toLowerCase();
    const einfach = z.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
    return einfach.length === z.length ? einfach : z;
  }).join('');

export const suchwoerter = (anfrage: string) => vereinfache(anfrage.normalize('NFC')).replace(/[äöü]/g, (z) => ({ ä: 'a', ö: 'o', ü: 'u' })[z]!).split(/[^\p{L}\p{N}]+/u).filter(Boolean);

/** Fundmuster für ein vereinfachtes Wort: a findet auch ä, und ae findet ä. Ebenso o, u, oe, ue. */
export const suchmuster = (wort: string): RegExp => {
  const umlaut: Record<string, string> = { a: 'ä', o: 'ö', u: 'ü' };
  return new RegExp(wort.replace(/([aou])e|[aou]/g, (t, vokal?: string) =>
    (vokal ? `(?:[${vokal}${umlaut[vokal]}]e|${umlaut[vokal]})` : `[${t}${umlaut[t]}]`)), 'g');
};

/** Alle Wörter müssen vorkommen, auch als Wortteil. Treffer im Titel stehen vorne. */
export function suche(eintraege: SuchEintrag[], anfrage: string, hoechstens = 50): Treffer[] {
  const muster = suchwoerter(anfrage).map(suchmuster);
  if (!muster.length) return [];
  return eintraege
    .map((e) => {
      const titel = vereinfache(e.titel);
      const text = vereinfache(e.text);
      if (!muster.every((m) => titel.search(m) >= 0 || text.search(m) >= 0)) return null;
      const punkte = muster.reduce((n, m) => n + (titel.search(m) === 0 ? 3 : titel.search(m) > 0 ? 2 : 0), 0);
      const stelle = Math.max(0, Math.min(...muster.map((m) => text.search(m)).filter((i) => i >= 0).concat(text.length)));
      const von = stelle >= text.length || stelle < 50 ? 0 : e.text.indexOf(' ', stelle - 50) + 1;
      const auszug = e.text.slice(von, von + 150);
      return { ...e, punkte, auszug: `${von > 0 ? '… ' : ''}${auszug}${von + 150 < e.text.length ? ' …' : ''}` };
    })
    .filter((t) => t !== null)
    .sort((a, b) => b.punkte - a.punkte)
    .slice(0, hoechstens);
}

import { de } from './de.ts';
import { en } from './en.ts';

export type Texte = typeof de;
export type Sprache = 'de' | 'en';
export const SPRACHEN: Record<Sprache, { name: string; texte: Texte; zahlen: string }> = {
  de: { name: 'Deutsch', texte: de, zahlen: 'de-CH' },
  en: { name: 'English', texte: en, zahlen: 'en-GB' },
};

/** Aktuelle Sprache und ihre Texte. Beide ändern sich mit setzeSprache(), darum erst beim Zeichnen lesen. */
export let sprache: Sprache = 'de';
export let t: Texte = de;
export function setzeSprache(neu: Sprache) {
  sprache = neu;
  t = SPRACHEN[neu].texte;
}

/** Gespeicherte Wahl, sonst Browsersprache: Deutsch ergibt Deutsch, alles andere Englisch. */
export const ersteSprache = (gespeichert: string | null, browser: string | undefined): Sprache =>
  gespeichert === 'de' || gespeichert === 'en' ? gespeichert : /^de\b/i.test(browser ?? '') ? 'de' : 'en';

export const formatZahl = (n: number) => new Intl.NumberFormat(SPRACHEN[sprache].zahlen, { maximumFractionDigits: 2 }).format(n);
export const formatDatum = (d: Date, mitJahr = false) => new Intl.DateTimeFormat(SPRACHEN[sprache].zahlen, { day: 'numeric', month: 'long', ...(mitJahr && { year: 'numeric' }) }).format(d);

/** Datenmodell des Fortschritts samt Export und Import, ohne Zugriff auf den Browser. */
import type { Ende } from '../inhalt/typen.ts';
import { t } from '../sprache/index.ts';

export interface Erledigt { am: string; ja: boolean }
export interface QuizErgebnis { am: string; richtig: boolean }
export interface KartenStand { am: string; fach: number; faellig: string }
/** haken und bewertung benutzen immer den deutschen Text, damit der Stand in beiden Sprachen gilt. */
export interface PraxisStand { am: string; haken: string[]; bewertung: Record<string, Bewertung> }
export type Bewertung = 0 | 1 | 2;
export interface OrdnenErgebnis { am: string; richtig: boolean }
export interface FallErgebnis { am: string; ende: Ende }
/** punkte und total vom letzten Durchgang; bestanden_am bleibt auch nach einem schwächeren Durchgang. */
export interface PruefungsStand { am: string; punkte: number; total: number; bestanden_am: string | null }
/** Theorie und Praxis erfüllt. Das Abzeichen wird nie zurückgenommen. */
export interface Abzeichen { am: string }
export interface EintragNachArt {
  erledigt: Erledigt; quiz: QuizErgebnis; karte: KartenStand; praxis: PraxisStand;
  ordnen: OrdnenErgebnis; fall: FallErgebnis; pruefung: PruefungsStand; abzeichen: Abzeichen;
}
export type EintragArt = keyof EintragNachArt;
export type Eintrag = EintragNachArt[EintragArt];
export type Eintraege = Record<string, Eintrag>;

/** Beispiel: schluessel('karte', '01-cremen-ganache', 'karte-1') */
export const schluessel = (art: EintragArt, kapitel: string, id: string) => `${art}:${kapitel}/${id}`;
export const lies = <A extends EintragArt>(alle: Eintraege, art: A, kapitel: string, id: string) =>
  alle[schluessel(art, kapitel, id)] as EintragNachArt[A] | undefined;

const KENNUNG = 'patisserie-lernapp-fortschritt';
/** 2: Ordnen, Küchenfälle, Prüfungen und Abzeichen. Dateien der Version 1 bleiben lesbar. */
const VERSION = 2;

export const exportiere = (eintraege: Eintraege, jetzt = new Date()) =>
  JSON.stringify({ art: KENNUNG, version: VERSION, exportiert_am: jetzt.toISOString(), eintraege }, null, 1);

const istObjekt = (w: unknown): w is Record<string, unknown> => typeof w === 'object' && w !== null && !Array.isArray(w);
const istZeit = (w: unknown): w is string => typeof w === 'string' && !Number.isNaN(Date.parse(w));
const PRUEFUNG: Record<EintragArt, (e: Record<string, unknown>) => boolean> = {
  erledigt: (e) => typeof e.ja === 'boolean',
  quiz: (e) => typeof e.richtig === 'boolean',
  karte: (e) => Number.isInteger(e.fach) && (e.fach as number) >= 0 && istZeit(e.faellig),
  praxis: (e) => Array.isArray(e.haken) && e.haken.every((x) => typeof x === 'string')
    && istObjekt(e.bewertung) && Object.values(e.bewertung).every((x) => x === 0 || x === 1 || x === 2),
  ordnen: (e) => typeof e.richtig === 'boolean',
  fall: (e) => e.ende === 'gut' || e.ende === 'teilweise' || e.ende === 'schlecht',
  pruefung: (e) => Number.isInteger(e.punkte) && Number.isInteger(e.total) && (e.punkte as number) >= 0 && (e.punkte as number) <= (e.total as number)
    && (e.bestanden_am === null || istZeit(e.bestanden_am)),
  abzeichen: () => true,
};

const artVon = (name: string) => name.match(/^([a-z]+):[^/]+\/.+$/)?.[1] as EintragArt | undefined;

/** Liest eine Exportdatei. Wirft einen Fehler mit verständlichem Text, wenn sie nicht passt. */
export function leseExport(text: string): Eintraege {
  let daten: unknown;
  try { daten = JSON.parse(text); }
  catch { throw new Error(t.importBeschaedigt); }
  if (!istObjekt(daten) || daten.art !== KENNUNG || !istObjekt(daten.eintraege)) throw new Error(t.importFremd);
  if (typeof daten.version !== 'number' || daten.version > VERSION) throw new Error(t.importNeuer);
  const ergebnis: Eintraege = {};
  for (const [name, e] of Object.entries(daten.eintraege)) {
    const art = artVon(name);
    if (!art || !(art in PRUEFUNG) || !istObjekt(e) || !istZeit(e.am) || !PRUEFUNG[art](e)) throw new Error(t.importUngueltig(name));
    ergebnis[name] = e as unknown as Eintrag;
  }
  return ergebnis;
}

const frueher = (a: string | null, b: string | null) => (a && b ? (Date.parse(a) <= Date.parse(b) ? a : b) : a ?? b);

/**
 * Liefert nur die Einträge, die neu oder jünger sind als der vorhandene Stand.
 * Abzeichen und bestandene Prüfungen behalten das frühere Datum und gehen nie verloren.
 */
export function neuere(vorhanden: Eintraege, importiert: Eintraege): Eintraege {
  const neu: Eintraege = {};
  for (const [name, e] of Object.entries(importiert)) {
    const alt = vorhanden[name];
    const juenger = !alt || Date.parse(e.am) > Date.parse(alt.am);
    if (alt && artVon(name) === 'abzeichen') {
      if (Date.parse(e.am) < Date.parse(alt.am)) neu[name] = e;
    } else if (alt && artVon(name) === 'pruefung') {
      const bisher = (alt as PruefungsStand).bestanden_am;
      const bestanden_am = frueher(bisher, (e as PruefungsStand).bestanden_am);
      if (juenger || bestanden_am !== bisher) neu[name] = { ...(juenger ? e : alt) as PruefungsStand, bestanden_am };
    } else if (juenger) neu[name] = e;
  }
  return neu;
}

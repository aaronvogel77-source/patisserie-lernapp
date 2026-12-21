/** Datenmodell des Fortschritts samt Export und Import, ohne Zugriff auf den Browser. */
export interface Erledigt { am: string; ja: boolean }
export interface QuizErgebnis { am: string; richtig: boolean }
export interface KartenStand { am: string; fach: number; faellig: string }
export interface PraxisStand { am: string; haken: string[]; bewertung: Record<string, Bewertung> }
export type Bewertung = 0 | 1 | 2;
export interface EintragNachArt { erledigt: Erledigt; quiz: QuizErgebnis; karte: KartenStand; praxis: PraxisStand }
export type EintragArt = keyof EintragNachArt;
export type Eintrag = EintragNachArt[EintragArt];
export type Eintraege = Record<string, Eintrag>;

/** Beispiel: schluessel('karte', '01-cremen-ganache', 'karte-1') */
export const schluessel = (art: EintragArt, kapitel: string, id: string) => `${art}:${kapitel}/${id}`;
export const lies = <A extends EintragArt>(alle: Eintraege, art: A, kapitel: string, id: string) =>
  alle[schluessel(art, kapitel, id)] as EintragNachArt[A] | undefined;

const KENNUNG = 'patisserie-lernapp-fortschritt';
const VERSION = 1;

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
};

/** Liest eine Exportdatei. Wirft einen Fehler mit verständlichem Text, wenn sie nicht passt. */
export function leseExport(text: string): Eintraege {
  let daten: unknown;
  try { daten = JSON.parse(text); }
  catch { throw new Error('Die Datei ist beschädigt oder keine Fortschrittsdatei.'); }
  if (!istObjekt(daten) || daten.art !== KENNUNG || !istObjekt(daten.eintraege)) throw new Error('Das ist keine Fortschrittsdatei dieser App.');
  if (typeof daten.version !== 'number' || daten.version > VERSION) throw new Error('Die Datei stammt aus einer neueren Version der App. Bitte zuerst die App aktualisieren.');
  const ergebnis: Eintraege = {};
  for (const [name, e] of Object.entries(daten.eintraege)) {
    const art = name.match(/^(erledigt|quiz|karte|praxis):[^/]+\/.+$/)?.[1] as EintragArt | undefined;
    if (!art || !istObjekt(e) || !istZeit(e.am) || !PRUEFUNG[art](e)) throw new Error(`Die Datei enthält einen ungültigen Eintrag («${name}»). Es wurde nichts übernommen.`);
    ergebnis[name] = e as unknown as Eintrag;
  }
  return ergebnis;
}

/** Liefert nur die Einträge, die neu oder jünger sind als der vorhandene Stand. */
export function neuere(vorhanden: Eintraege, importiert: Eintraege): Eintraege {
  return Object.fromEntries(Object.entries(importiert).filter(([name, e]) => {
    const alt = vorhanden[name];
    return !alt || Date.parse(e.am) > Date.parse(alt.am);
  }));
}

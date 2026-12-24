/** Stufenprüfung: Fragen ziehen, auswerten, Abzeichen. Ohne Zugriff auf den Browser. */
import type { Kapitel, Quizfrage, Stufe, Stufenpruefung } from '../inhalt/typen.ts';
import { lies, type Eintraege, type PruefungsStand } from './modell.ts';

type Mischer = <T>(liste: readonly T[]) => T[];

/** Zieht reihum aus jedem Lernziel der Stufe, damit alle vorkommen, solange die Zahl der Fragen reicht. */
export function zieheFragen(quiz: Quizfrage[], stufe: Stufe, anzahl: number, mische: Mischer): Quizfrage[] {
  const nachZiel = new Map<string, Quizfrage[]>();
  for (const q of mische(quiz.filter((x) => x.stufe === stufe))) nachZiel.set(q.lernziel, [...(nachZiel.get(q.lernziel) ?? []), q]);
  const gruppen = mische([...nachZiel.values()]);
  const gezogen: Quizfrage[] = [];
  for (let runde = 0; gezogen.length < anzahl && gruppen.some((g) => g.length > runde); runde++) {
    for (const g of gruppen) if (g[runde] && gezogen.length < anzahl) gezogen.push(g[runde]);
  }
  return mische(gezogen);
}

export const bestanden = (punkte: number, total: number, prozent: number) => total > 0 && punkte * 100 >= prozent * total;

/** Neuer Stand nach einem Durchgang. Einmal bestanden bleibt bestanden. */
export const nachDurchgang = (vorher: PruefungsStand | undefined, punkte: number, total: number, prozent: number, jetzt = new Date()): PruefungsStand => ({
  am: jetzt.toISOString(), punkte, total,
  bestanden_am: vorher?.bestanden_am ?? (bestanden(punkte, total, prozent) ? jetzt.toISOString() : null),
});

/** Praxisteil: jedes Kriterium «Teilweise» oder «Sicher». haupt ist die deutsche Fassung des Kapitels. */
export function praxisErfuellt(haupt: Kapitel, p: Stufenpruefung, e: Eintraege): boolean {
  const kriterien = haupt.praxis.find((x) => x.id === p.praxis)?.kriterien ?? [];
  const bewertung = lies(e, 'praxis', haupt.id, p.praxis)?.bewertung ?? {};
  return kriterien.length > 0 && kriterien.every((x) => (bewertung[x] ?? 0) >= 1);
}

/** Prüfungen, deren Theorie und Praxis erfüllt sind und die noch kein Abzeichen haben. */
export const neueAbzeichen = (haupt: Kapitel, e: Eintraege): Stufenpruefung[] => haupt.pruefung.filter((p) =>
  !lies(e, 'abzeichen', haupt.id, p.id) && !!lies(e, 'pruefung', haupt.id, p.id)?.bestanden_am && praxisErfuellt(haupt, p, e));

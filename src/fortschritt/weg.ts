import type { Kapitel, Stufe } from '../inhalt/typen.ts';
import { lies, type Eintraege } from './modell.ts';

export interface Schritt { stufe: Stufe; art: string; titel: string; pfad: string; fertig: boolean }
export const STUFEN: Record<Stufe, string> = { 1: 'Einsteiger', 2: 'Fortgeschritten', 3: 'Profi' };

/** Empfohlene Reihenfolge eines Kapitels. Sie ist ein Vorschlag, nichts wird gesperrt. */
export function lernweg(k: Kapitel, e: Eintraege): Schritt[] {
  const basis = `#/kapitel/${k.id}`;
  return ([1, 2, 3] as const).flatMap((stufe) => {
    const erledigt = (id: string) => lies(e, 'erledigt', k.id, id)?.ja === true;
    const nur = <T extends { stufe: Stufe }>(liste: T[]) => liste.filter((x) => x.stufe === stufe);
    const quiz = nur(k.quiz);
    const karten = nur(k.karten);
    const schritte: Schritt[] = [
      ...nur(k.lektionen).map((l) => ({ stufe, art: 'Lektion', titel: l.titel, pfad: `${basis}/lektion/${l.id}`, fertig: erledigt(`lektion/${l.id}`) })),
      ...nur(k.rezepte).map((r) => ({ stufe, art: 'Rezept', titel: r.titel, pfad: `${basis}/rezept/${r.id}`, fertig: erledigt(`rezept/${r.id}`) })),
    ];
    if (nur(k.fehler).length) schritte.push({ stufe, art: 'Üben', titel: 'Fehlerdiagnose', pfad: `${basis}/fehler/${stufe}`, fertig: erledigt(`fehler/${stufe}`) });
    schritte.push(...nur(k.praxis).map((p) => {
      const stand = lies(e, 'praxis', k.id, p.id);
      return { stufe, art: 'Praxis', titel: p.titel, pfad: `${basis}/praxis/${p.id}`, fertig: p.kriterien.length > 0 && p.kriterien.every((x) => stand?.bewertung[x] !== undefined) };
    }));
    if (quiz.length) schritte.push({ stufe, art: 'Üben', titel: 'Quiz', pfad: `${basis}/quiz/${stufe}`, fertig: quiz.every((q) => lies(e, 'quiz', k.id, q.id)) });
    if (karten.length) schritte.push({ stufe, art: 'Üben', titel: 'Karteikarten', pfad: `${basis}/karten/${stufe}`, fertig: karten.every((c) => lies(e, 'karte', k.id, c.id)) });
    return schritte;
  });
}

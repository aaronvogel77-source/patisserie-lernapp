import type { Kapitel, Stufe } from '../inhalt/typen.ts';
import { t, type Texte } from '../sprache/index.ts';
import { lies, type Eintraege } from './modell.ts';

export interface Schritt { stufe: Stufe; art: keyof Texte['arten']; titel: string; pfad: string; fertig: boolean; unuebersetzt: boolean }

/**
 * Empfohlene Reihenfolge eines Kapitels. Sie ist ein Vorschlag, nichts wird gesperrt.
 * haupt: deutsche Fassung desselben Kapitels, nach der der Fortschritt gespeichert ist.
 */
export function lernweg(k: Kapitel, e: Eintraege, haupt = k): Schritt[] {
  const basis = `#/kapitel/${k.id}`;
  return ([1, 2, 3] as const).flatMap((stufe) => {
    const erledigt = (id: string) => lies(e, 'erledigt', k.id, id)?.ja === true;
    const nur = <T extends { stufe: Stufe }>(liste: T[]) => liste.filter((x) => x.stufe === stufe);
    const quiz = nur(k.quiz).filter((q) => !q.nur_pruefung);
    const karten = nur(k.karten);
    const schritte: Schritt[] = [
      ...nur(k.lektionen).map((l) => ({ stufe, art: 'lektion' as const, titel: l.titel, unuebersetzt: !!l.unuebersetzt, pfad: `${basis}/lektion/${l.id}`, fertig: erledigt(`lektion/${l.id}`) })),
      ...nur(k.rezepte).map((r) => ({ stufe, art: 'rezept' as const, titel: r.titel, unuebersetzt: !!r.unuebersetzt, pfad: `${basis}/rezept/${r.id}`, fertig: erledigt(`rezept/${r.id}`) })),
      ...nur(k.ordnen).map((a) => ({ stufe, art: 'ordnen' as const, titel: a.titel, unuebersetzt: !!a.unuebersetzt, pfad: `${basis}/ordnen/${a.id}`, fertig: !!lies(e, 'ordnen', k.id, a.id) })),
    ];
    if (nur(k.fehler).length) schritte.push({ stufe, art: 'fehler', titel: t.fehlerdiagnose, unuebersetzt: nur(k.fehler).some((f) => f.unuebersetzt), pfad: `${basis}/fehler/${stufe}`, fertig: erledigt(`fehler/${stufe}`) });
    schritte.push(...nur(k.faelle).map((f) => ({ stufe, art: 'fall' as const, titel: f.titel, unuebersetzt: !!f.unuebersetzt, pfad: `${basis}/fall/${f.id}`, fertig: !!lies(e, 'fall', k.id, f.id) })));
    schritte.push(...nur(k.praxis).map((p) => {
      const stand = lies(e, 'praxis', k.id, p.id);
      const { kriterien } = haupt.praxis.find((x) => x.id === p.id) ?? p;
      return { stufe, art: 'praxis' as const, titel: p.titel, unuebersetzt: !!p.unuebersetzt, pfad: `${basis}/praxis/${p.id}`, fertig: kriterien.length > 0 && kriterien.every((x) => stand?.bewertung[x] !== undefined) };
    }));
    if (quiz.length) schritte.push({ stufe, art: 'quiz', titel: t.quiz, unuebersetzt: quiz.some((q) => q.unuebersetzt), pfad: `${basis}/quiz/${stufe}`, fertig: quiz.every((q) => lies(e, 'quiz', k.id, q.id)) });
    if (karten.length) schritte.push({ stufe, art: 'karten', titel: t.karteikarten, unuebersetzt: karten.some((c) => c.unuebersetzt), pfad: `${basis}/karten/${stufe}`, fertig: karten.every((c) => lies(e, 'karte', k.id, c.id)) });
    for (const p of nur(k.pruefung).slice(0, 1)) schritte.push({ stufe, art: 'pruefung', titel: t.pruefung.titel(t.stufen[stufe]), unuebersetzt: false, pfad: `${basis}/pruefung/${stufe}`, fertig: !!lies(e, 'abzeichen', k.id, p.id) });
    return schritte;
  });
}

import type { KartenStand } from './modell.ts';

/** Abstand in Tagen je Fach. Gewusst: ein Fach weiter. Nicht gewusst: zurück an den Anfang. */
export const ABSTAENDE = [0, 1, 3, 7, 14, 30, 60, 120] as const;

export function bewerteKarte(stand: KartenStand | undefined, gewusst: boolean, jetzt = new Date()): KartenStand {
  const fach = gewusst ? Math.min((stand?.fach ?? 0) + 1, ABSTAENDE.length - 1) : 0;
  // Fällig ab Tagesbeginn, damit die Uhrzeit des Lernens keine Rolle spielt.
  const faellig = fach === 0 ? jetzt : new Date(jetzt.getFullYear(), jetzt.getMonth(), jetzt.getDate() + ABSTAENDE[fach]!);
  return { am: jetzt.toISOString(), fach, faellig: faellig.toISOString() };
}

export const istFaellig = (stand: KartenStand | undefined, jetzt = new Date()) =>
  !stand || Date.parse(stand.faellig) <= jetzt.getTime();

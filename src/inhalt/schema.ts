/**
 * Schema der Inhaltsdateien. Das Prüfskript und die App benutzen dieselbe Beschreibung:
 * pruefe() meldet Mängel, ergaenze() füllt Fehlendes auf, damit die App auch mit unfertigen Dateien läuft.
 */
export type Feld = (
  | { art: 'text'; leerErlaubt?: boolean }
  | { art: 'kennung' }
  | { art: 'gramm' }
  | { art: 'minuten' }
  | { art: 'wahl'; werte: readonly (string | number)[] }
  | { art: 'jaNein' }
  | { art: 'liste'; von: Feld; min?: number }
  | { art: 'objekt'; felder: Record<string, Feld> }
) & { optional?: boolean };

export type Pfad = (string | number)[];
export type Melder = (pfad: Pfad, text: string) => void;

const text: Feld = { art: 'text' };
const textOptional: Feld = { art: 'text', optional: true };
const kennung: Feld = { art: 'kennung' };
const stufe: Feld = { art: 'wahl', werte: [1, 2, 3] };
const liste = (von: Feld, min = 1): Feld => ({ art: 'liste', von, min });
const listeOptional = (von: Feld): Feld => ({ art: 'liste', von, optional: true });
const objekt = (felder: Record<string, Feld>): Feld => ({ art: 'objekt', felder });
const mengen = { uebung: { art: 'gramm' }, produktion: { art: 'gramm' } } satisfies Record<string, Feld>;

/** Die 14 kennzeichnungspflichtigen Gruppen als feste Schreibweisen. */
export const ALLERGENE = [
  'Gluten', 'Krebstiere', 'Eier', 'Fische', 'Erdnüsse', 'Soja', 'Milch', 'Hartschalenobst',
  'Sellerie', 'Senf', 'Sesam', 'Sulfite', 'Lupinen', 'Weichtiere',
] as const;

export const BUCH = objekt({
  bereiche: liste(objekt({
    id: kennung,
    titel: text,
    kapitel: liste(objekt({ titel: text, ordner: { art: 'kennung', optional: true } }), 0),
  })),
});

export const KAPITEL = objekt({
  titel: text,
  beschreibung: text,
  lernziele: liste(objekt({ id: kennung, stufe, text })),
  geraete: liste(objekt({ name: text, wozu: textOptional })),
  bilder: listeOptional(objekt({ datei: text, alt: text, urheber: text, lizenz: text, link: text })),
});

export const LEKTION = objekt({
  titel: text,
  stufe,
  art: { art: 'wahl', werte: ['grundlagen', 'technik'] },
  lernziele: liste(kennung),
  videos: listeOptional(kennung),
  quellen: liste(kennung),
});

export const REZEPT = objekt({
  titel: text,
  stufe,
  art: { art: 'wahl', werte: ['grundrezept', 'variante', 'profirezept'] },
  status: { art: 'wahl', werte: ['entwurf', 'freigegeben'] },
  beschreibung: text,
  ergibt: objekt({ uebung: text, produktion: text }),
  zutaten: liste(objekt({ name: text, ...mengen, gruppe: textOptional, hinweis: textOptional })),
  summe: objekt(mengen),
  geraete: liste(text),
  schritte: liste(objekt({ titel: text, text, warum: text })),
  unterschiede_produktion: liste(text),
  profitipp: text,
  haltbarkeit: objekt({
    status: { art: 'wahl', werte: ['offen', 'belegt'] },
    dauer: textOptional,
    kuehlung: textOptional,
    quellen: listeOptional(kennung),
  }),
  resteverwertung: text,
  anrichten: text,
  geschmack: objekt({
    saeure: text, suesse: text, salz: text, bitterkeit: text, umami: text, schaerfe: text, textur: text,
  }),
  allergene: liste(text, 0),
  videos: listeOptional(kennung),
  bilder: listeOptional(text),
  quellen: liste(kennung),
});

export const FEHLER = liste(objekt({
  id: kennung, stufe, produkt: text, fehlerbild: text, ursache: text,
  rettbar: { art: 'jaNein' }, rettung: text, vorbeugung: text,
  lektionen: listeOptional(kennung), quellen: listeOptional(kennung),
}));

export const PRAXIS = liste(objekt({
  id: kennung, stufe, lernziel: kennung, titel: text, ziel: text,
  rezept: { art: 'kennung', optional: true },
  mise_en_place: liste(text),
  zeitplan: liste(objekt({ taetigkeit: text, minuten: { art: 'minuten' } })),
  checkliste: liste(text),
  kriterien: liste(text),
  quellen: listeOptional(kennung),
}));

export const QUIZ = liste(objekt({
  id: kennung, stufe, lernziel: kennung, frage: text,
  antworten: liste(objekt({ text, richtig: { art: 'jaNein' }, begruendung: text }), 2),
  quellen: listeOptional(kennung),
}));

export const KARTEN = liste(objekt({
  id: kennung, stufe, lernziel: kennung, vorderseite: text, rueckseite: text, quellen: listeOptional(kennung),
}));

const JA = [true, 'ja'];
const NEIN = [false, 'nein'];
const istObjekt = (w: unknown): w is Record<string, unknown> => typeof w === 'object' && w !== null && !Array.isArray(w);
const istLeer = (w: unknown) => w === undefined || w === null || (typeof w === 'string' && w.trim() === '');

/** Füllt fehlende oder ungültige Werte mit neutralen Vorgaben. */
export function ergaenze(feld: Feld, wert: unknown): unknown {
  switch (feld.art) {
    case 'text': return typeof wert === 'string' ? wert.trim() : typeof wert === 'number' ? String(wert) : '';
    case 'kennung': return typeof wert === 'string' ? wert : '';
    case 'gramm':
    case 'minuten': return typeof wert === 'number' && Number.isFinite(wert) && wert >= 0 ? wert : null;
    case 'wahl': return feld.werte.includes(wert as string | number) ? wert : feld.werte[0];
    case 'jaNein': return JA.includes(wert as string);
    case 'liste': return Array.isArray(wert) ? wert.filter((w) => !istLeer(w)).map((w) => ergaenze(feld.von, w)) : [];
    case 'objekt': {
      const quelle = istObjekt(wert) ? wert : {};
      return Object.fromEntries(Object.entries(feld.felder).map(([name, f]) => [name, ergaenze(f, quelle[name])]));
    }
  }
}

/** Meldet jede Abweichung vom Schema mit genauer Stelle. */
export function pruefe(feld: Feld, wert: unknown, melde: Melder, pfad: Pfad = []): void {
  if (istLeer(wert)) {
    if (!feld.optional) melde(pfad, 'Pflichtfeld fehlt oder ist leer.');
    return;
  }
  switch (feld.art) {
    case 'text':
      if (typeof wert !== 'string' && typeof wert !== 'number') {
        melde(pfad, 'Hier muss Text stehen. Enthält der Text einen Doppelpunkt oder beginnt er mit «[», dann mit «>-» schreiben oder in Anführungszeichen setzen.');
      }
      return;
    case 'kennung':
      if (typeof wert !== 'string' || !/^[A-Za-z0-9]+(-[A-Za-z0-9]+)*$/.test(wert)) {
        melde(pfad, `«${String(wert)}» ist keine gültige Kennung. Erlaubt sind Buchstaben ohne Umlaute, Ziffern und Bindestriche.`);
      }
      return;
    case 'gramm':
      if (typeof wert === 'number' && Number.isFinite(wert)) {
        if (wert <= 0) melde(pfad, 'Die Menge muss grösser als 0 g sein.');
      } else if (typeof wert === 'string' && /^\s*\d+(\.\d+)?\s*(g|gramm)\s*$/i.test(wert)) {
        melde(pfad, `«${wert}»: nur die Zahl schreiben, die Einheit Gramm ist festgelegt.`);
      } else if (typeof wert === 'string' && /^\s*\d+,\d+\s*$/.test(wert)) {
        melde(pfad, `«${wert}»: Dezimalpunkt statt Komma schreiben, zum Beispiel ${wert.trim().replace(',', '.')}.`);
      } else {
        melde(pfad, `«${String(wert)}» ist keine Menge in Gramm. Umrechnen und nur die Zahl schreiben.`);
      }
      return;
    case 'minuten':
      if (typeof wert !== 'number' || !Number.isFinite(wert) || wert <= 0) {
        melde(pfad, `«${String(wert)}»: hier steht nur eine Zahl grösser als 0 (Minuten).`);
      }
      return;
    case 'wahl':
      if (!feld.werte.includes(wert as string | number)) {
        melde(pfad, `«${String(wert)}» ist nicht erlaubt. Möglich: ${feld.werte.join(', ')}.`);
      }
      return;
    case 'jaNein':
      if (![...JA, ...NEIN].includes(wert as string)) melde(pfad, `«${String(wert)}» ist nicht erlaubt. Möglich: ja, nein.`);
      return;
    case 'liste': {
      if (!Array.isArray(wert)) {
        melde(pfad, 'Hier muss eine Liste stehen (jeder Eintrag beginnt mit «- »).');
        return;
      }
      const min = feld.optional ? 0 : feld.min ?? 0;
      if (wert.length < min) melde(pfad, `Mindestens ${min} ${min === 1 ? 'Eintrag nötig' : 'Einträge nötig'}, vorhanden: ${wert.length}.`);
      wert.forEach((w, i) => pruefe({ ...feld.von, optional: false }, w, melde, [...pfad, i]));
      return;
    }
    case 'objekt': {
      if (!istObjekt(wert)) {
        melde(pfad, `Hier müssen die Felder ${Object.keys(feld.felder).join(', ')} stehen.`);
        return;
      }
      for (const [name, f] of Object.entries(feld.felder)) pruefe(f, wert[name], melde, [...pfad, name]);
      for (const name of Object.keys(wert)) {
        if (!Object.hasOwn(feld.felder, name)) {
          melde([...pfad, name], `Unbekanntes Feld. Erlaubt sind: ${Object.keys(feld.felder).join(', ')}.`);
        }
      }
    }
  }
}

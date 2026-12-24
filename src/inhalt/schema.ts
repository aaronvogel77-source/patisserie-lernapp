import { BLOOM_GRENZEN } from './gelatine.ts';

/**
 * Schema der Inhaltsdateien. Das Prüfskript und die App benutzen dieselbe Beschreibung:
 * pruefe() meldet Mängel, ergaenze() füllt Fehlendes auf, damit die App auch mit unfertigen Dateien läuft.
 */
export type Feld = (
  /** fest: kein übersetzbarer Text, gilt für alle Sprachen */
  | { art: 'text'; fest?: boolean }
  | { art: 'kennung' }
  | { art: 'gramm' }
  | { art: 'minuten' }
  /** ganze Zahl, auch negativ */
  | { art: 'zahl'; ganz?: boolean; min?: number; max?: number }
  | { art: 'bloom' }
  | { art: 'wahl'; werte: readonly (string | number)[] }
  | { art: 'jaNein' }
  | { art: 'liste'; von: Feld; min?: number }
  | { art: 'objekt'; felder: Record<string, Feld> }
) & { optional?: boolean };

export type Pfad = (string | number)[];
export type Melder = (pfad: Pfad, text: string) => void;

const text: Feld = { art: 'text' };
const textOptional: Feld = { art: 'text', optional: true };
const fest: Feld = { art: 'text', fest: true };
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
/** Englische Schreibweisen in derselben Reihenfolge. */
export const ALLERGENE_EN = [
  'Gluten', 'Crustaceans', 'Eggs', 'Fish', 'Peanuts', 'Soya', 'Milk', 'Tree nuts',
  'Celery', 'Mustard', 'Sesame', 'Sulphites', 'Lupin', 'Molluscs',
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
  bilder: listeOptional(objekt({ datei: fest, alt: text, urheber: fest, lizenz: fest, link: fest })),
});

export const LEKTION = objekt({
  titel: text,
  stufe,
  art: { art: 'wahl', werte: ['grundlagen', 'technik'] },
  lernziele: liste(kennung),
  videos: listeOptional(kennung),
  regler: listeOptional(kennung),
  quellen: liste(kennung),
});

export const REZEPT = objekt({
  titel: text,
  stufe,
  art: { art: 'wahl', werte: ['grundrezept', 'variante', 'profirezept'] },
  status: { art: 'wahl', werte: ['entwurf', 'freigegeben'] },
  beschreibung: text,
  ergibt: objekt({ uebung: text, produktion: text }),
  zutaten: liste(objekt({
    name: text, ...mengen, gruppe: textOptional, hinweis: textOptional,
    bloom: { art: 'bloom', optional: true }, gelatinewasser: { art: 'jaNein', optional: true },
  })),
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
  bilder: listeOptional(fest),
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
  rezepte: listeOptional(kennung),
  mise_en_place: liste(text),
  zeitplan: liste(objekt({ taetigkeit: text, minuten: { art: 'minuten' } })),
  checkliste: liste(text),
  kriterien: liste(text),
  quellen: listeOptional(kennung),
}));

export const QUIZ = liste(objekt({
  id: kennung, stufe, lernziel: kennung, frage: text,
  antworten: liste(objekt({ text, richtig: { art: 'jaNein' }, begruendung: text }), 2),
  nur_pruefung: { art: 'jaNein', optional: true },
  quellen: listeOptional(kennung),
}));

export const KARTEN = liste(objekt({
  id: kennung, stufe, lernziel: kennung, vorderseite: text, rueckseite: text, quellen: listeOptional(kennung),
}));

const ganzeZahl: Feld = { art: 'zahl', ganz: true };
export const REGLER = liste(objekt({
  id: kennung, stufe, lernziel: kennung, titel: text, einleitung: text,
  einheit: { art: 'wahl', werte: ['°C', '%', 'min'] },
  von: ganzeZahl, bis: ganzeZahl, start: ganzeZahl,
  bereiche: liste(objekt({ bis: { art: 'zahl' }, zustand: { art: 'wahl', werte: ['neutral', 'gut', 'achtung', 'fehler'] }, titel: text, text }), 2),
  quellen: liste(kennung),
}));

export const ORDNEN = liste(objekt({
  id: kennung, stufe, lernziel: kennung, titel: text, einleitung: text,
  schritte: liste(objekt({ text, warum: text }), 4),
  quellen: listeOptional(kennung),
}));

export const FAELLE = liste(objekt({
  id: kennung, stufe, lernziel: kennung, titel: text,
  szenen: liste(objekt({
    id: kennung, text,
    wahl: listeOptional(objekt({ text, weiter: kennung })),
    ende: { art: 'wahl', werte: ['gut', 'teilweise', 'schlecht'], optional: true },
    lehre: textOptional,
  }), 3),
  quellen: listeOptional(kennung),
}));

/** Ohne Texte, darum ohne englische Datei */
export const PRUEFUNG = liste(objekt({
  id: kennung, stufe,
  fragen: { art: 'zahl', ganz: true, min: 1 },
  bestehen: { art: 'zahl', ganz: true, min: 1, max: 100 },
  ordnen: { art: 'kennung', optional: true },
  praxis: kennung,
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
    case 'zahl': return typeof wert === 'number' && Number.isFinite(wert) ? wert : null;
    case 'bloom': return typeof wert === 'number' && wert >= BLOOM_GRENZEN.min && wert <= BLOOM_GRENZEN.max ? wert : null;
    case 'wahl': return feld.werte.includes(wert as string | number) ? wert : feld.optional ? null : feld.werte[0];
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
    case 'zahl': {
      const { ganz, min = -Infinity, max = Infinity } = feld;
      if (typeof wert !== 'number' || !Number.isFinite(wert) || (ganz && !Number.isInteger(wert)) || wert < min || wert > max) {
        const grenzen = Number.isFinite(max) ? ` von ${min} bis ${max}` : Number.isFinite(min) ? ` ab ${min}` : '';
        melde(pfad, `«${String(wert)}»: hier steht nur eine ${ganz ? 'ganze ' : ''}Zahl${grenzen}, ohne Einheit.`);
      }
      return;
    }
    case 'bloom':
      if (typeof wert !== 'number' || !(wert >= BLOOM_GRENZEN.min && wert <= BLOOM_GRENZEN.max)) {
        melde(pfad, `«${String(wert)}»: hier steht nur der Bloom-Wert als Zahl von ${BLOOM_GRENZEN.min} bis ${BLOOM_GRENZEN.max}.`);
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

/**
 * Schema der Übersetzungsdatei zu einem Feld: nur übersetzbare Texte, dazu die Kennung, die einen Listeneintrag zuordnet.
 * null: Das Feld enthält nichts Übersetzbares.
 */
export function uebersetzungsSchema(feld: Feld): Feld | null {
  switch (feld.art) {
    case 'text': return feld.fest ? null : { art: 'text', optional: true };
    case 'liste': {
      const von = uebersetzungsSchema(feld.von);
      return von && { art: 'liste', von, optional: true };
    }
    case 'objekt': {
      const felder = Object.entries(feld.felder).flatMap(([name, f]) => {
        const u = uebersetzungsSchema(f);
        return u ? [[name, u] as const] : [];
      });
      if (!felder.length) return null;
      const schluessel = schluesselVon(feld);
      return { art: 'objekt', optional: true, felder: { ...(schluessel && { [schluessel]: { ...feld.felder[schluessel]!, optional: false } }), ...Object.fromEntries(felder) } };
    }
    default: return null;
  }
}

/** Feld, das Listeneinträge beider Sprachen verbindet. Ohne ein solches Feld zählt die Reihenfolge. */
const schluesselVon = (feld: Feld): 'id' | 'datei' | null =>
  feld.art !== 'objekt' ? null : Object.hasOwn(feld.felder, 'id') ? 'id' : Object.hasOwn(feld.felder, 'datei') ? 'datei' : null;

const hatText = (feld: Feld, wert: unknown): boolean => {
  if (istLeer(wert)) return false;
  switch (feld.art) {
    case 'text': return !feld.fest;
    case 'liste': return Array.isArray(wert) && wert.some((w) => hatText(feld.von, w));
    case 'objekt': return istObjekt(wert) && Object.entries(feld.felder).some(([name, f]) => hatText(f, wert[name]));
    default: return false;
  }
};

export interface Abgleich {
  /** Deutscher Text ohne Übersetzung. Der Pfad zeigt auf die deutsche Datei. */
  fehlt: (pfadDe: Pfad) => void;
  /** Übersetzung, die sich keinem deutschen Text zuordnen lässt. Der Pfad zeigt auf die englische Datei. */
  verwaist: (pfadEn: Pfad, text: string) => void;
  /** Zugeordnetes Textpaar */
  paar?: (pfadEn: Pfad, de: string, en: string) => void;
}

/** Setzt die englischen Texte in die deutschen Daten ein. Alles andere bleibt aus der deutschen Datei. */
export function uebertrage(feld: Feld, de: unknown, en: unknown, a: Abgleich, pfadDe: Pfad = [], pfadEn: Pfad = []): unknown {
  if (!uebersetzungsSchema(feld)) return de;
  if (!hatText(feld, de)) {
    if (hatText(feld, en)) a.verwaist(pfadEn, 'Dazu gibt es in der deutschen Datei keinen Text.');
    return de;
  }
  if (!hatText(feld, en)) {
    a.fehlt(pfadDe);
    return de;
  }
  if (feld.art === 'text') {
    const [deText, enText] = [String(de).trim(), String(en).trim()];
    a.paar?.(pfadEn, deText, enText);
    return enText;
  }
  if (feld.art === 'objekt' && istObjekt(de) && istObjekt(en)) {
    return Object.fromEntries(Object.entries(de).map(([name, wert]) => {
      const f = feld.felder[name];
      return [name, f ? uebertrage(f, wert, en[name], a, [...pfadDe, name], [...pfadEn, name]) : wert];
    }).concat(Object.entries(feld.felder).flatMap(([name, f]) => {
      if (!Object.hasOwn(de, name) && hatText(f, en[name])) a.verwaist([...pfadEn, name], 'Dazu gibt es in der deutschen Datei keinen Text.');
      return [];
    })));
  }
  if (feld.art === 'liste' && Array.isArray(de) && Array.isArray(en)) {
    const schluessel = schluesselVon(feld.von);
    if (!schluessel) {
      // Bei ungleicher Länge ist die Zuordnung unsicher; dann bleibt der deutsche Text stehen.
      if (de.length !== en.length) {
        a.verwaist(pfadEn, `Die Liste hat ${en.length} Einträge, die deutsche hat ${de.length}. Beide müssen gleich viele in derselben Reihenfolge haben.`);
        a.fehlt(pfadDe);
        return de;
      }
      return de.map((w, i) => uebertrage(feld.von, w, en[i], a, [...pfadDe, i], [...pfadEn, i]));
    }
    const kennung = (w: unknown) => (istObjekt(w) ? w[schluessel] : undefined);
    en.forEach((w, i) => {
      if (!de.some((d) => kennung(d) === kennung(w))) a.verwaist([...pfadEn, i], `«${String(kennung(w))}» gibt es in der deutschen Datei nicht (mehr).`);
    });
    return de.map((w, i) => {
      const j = en.findIndex((x) => kennung(x) === kennung(w));
      return uebertrage(feld.von, w, en[j], a, [...pfadDe, i], [...pfadEn, j]);
    });
  }
  a.fehlt(pfadDe);
  return de;
}

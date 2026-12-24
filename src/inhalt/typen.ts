/** Datenformat, wie es die App erhält. Beschreibung für Autoren: docs/INHALTSFORMAT.md */
export type Stufe = 1 | 2 | 3;
/** Gramm; null bedeutet: in der Inhaltsdatei fehlt eine gültige Zahl. */
export type Gramm = number | null;

/** In der englischen Fassung gesetzt, solange deutsche Texte durchscheinen. */
export interface Uebersetzbar { unuebersetzt?: 'alles' | 'teile' }

export interface Mengen { uebung: Gramm; produktion: Gramm }

export interface Lernziel { id: string; stufe: Stufe; text: string }
export interface Geraet { name: string; wozu: string }
export interface Bild { datei: string; alt: string; urheber: string; lizenz: string; link: string }

export interface Lektion extends Uebersetzbar {
  id: string;
  titel: string;
  stufe: Stufe;
  art: 'grundlagen' | 'technik';
  lernziele: string[];
  videos: string[];
  regler: string[];
  quellen: string[];
  /** Beim Bauen aus Markdown erzeugtes HTML */
  merksatz: string;
  erklaerung: string;
  profiwissen: string;
}

export interface Zutat extends Mengen {
  name: string; gruppe: string; hinweis: string;
  /** Nur bei Gelatine, die sich umrechnen lässt */
  bloom: number | null;
  /** Einweichwasser, das im gleichen Verhältnis mitgerechnet wird */
  gelatinewasser: boolean;
}
export interface RezeptSchritt { titel: string; text: string; warum: string }
export interface Geschmack {
  saeure: string; suesse: string; salz: string; bitterkeit: string; umami: string; schaerfe: string; textur: string;
}
export interface Rezept extends Uebersetzbar {
  id: string;
  titel: string;
  stufe: Stufe;
  art: 'grundrezept' | 'variante' | 'profirezept';
  status: 'entwurf' | 'freigegeben';
  beschreibung: string;
  ergibt: { uebung: string; produktion: string };
  zutaten: Zutat[];
  summe: Mengen;
  geraete: string[];
  schritte: RezeptSchritt[];
  unterschiede_produktion: string[];
  profitipp: string;
  haltbarkeit: { status: 'belegt' | 'offen'; dauer: string; kuehlung: string; quellen: string[] };
  resteverwertung: string;
  anrichten: string;
  geschmack: Geschmack;
  allergene: string[];
  videos: string[];
  bilder: string[];
  quellen: string[];
}

export interface Fehlerbild extends Uebersetzbar {
  id: string; stufe: Stufe; produkt: string; fehlerbild: string; ursache: string;
  rettbar: boolean; rettung: string; vorbeugung: string; lektionen: string[]; quellen: string[];
}
export interface Praxisaufgabe extends Uebersetzbar {
  id: string; stufe: Stufe; lernziel: string; titel: string; ziel: string;
  /** Ein Rezept in «rezept», mehrere in «rezepte»; die Ansicht zeigt beide zusammen */
  rezept: string; rezepte: string[];
  mise_en_place: string[]; zeitplan: { taetigkeit: string; minuten: number | null }[];
  checkliste: string[]; kriterien: string[]; quellen: string[];
}
export interface Quizfrage extends Uebersetzbar {
  id: string; stufe: Stufe; lernziel: string; frage: string;
  antworten: { text: string; richtig: boolean; begruendung: string }[]; quellen: string[];
  /** Erscheint nur in der Stufenprüfung */
  nur_pruefung: boolean;
}
export interface Karte extends Uebersetzbar { id: string; stufe: Stufe; lernziel: string; vorderseite: string; rueckseite: string; quellen: string[] }

export type Zustand = 'neutral' | 'gut' | 'achtung' | 'fehler';
export interface ReglerBereich { bis: number | null; zustand: Zustand; titel: string; text: string }
export interface Regler extends Uebersetzbar {
  id: string; stufe: Stufe; lernziel: string; titel: string; einleitung: string; einheit: '°C' | '%' | 'min';
  von: number | null; bis: number | null; start: number | null; bereiche: ReglerBereich[]; quellen: string[];
}
/** schritte stehen in der richtigen Reihenfolge */
export interface OrdnenAufgabe extends Uebersetzbar {
  id: string; stufe: Stufe; lernziel: string; titel: string; einleitung: string; schritte: { text: string; warum: string }[]; quellen: string[];
}
export type Ende = 'gut' | 'teilweise' | 'schlecht';
export interface Szene { id: string; text: string; wahl: { text: string; weiter: string }[]; ende: Ende | null; lehre: string }
/** Die erste Szene ist der Anfang */
export interface Kuechenfall extends Uebersetzbar { id: string; stufe: Stufe; lernziel: string; titel: string; szenen: Szene[]; quellen: string[] }
export interface Stufenpruefung { id: string; stufe: Stufe; fragen: number | null; bestehen: number | null; ordnen: string; praxis: string }

export interface Kapitel extends Uebersetzbar {
  id: string; titel: string; beschreibung: string;
  lernziele: Lernziel[]; geraete: Geraet[]; bilder: Bild[];
  lektionen: Lektion[]; rezepte: Rezept[]; fehler: Fehlerbild[]; praxis: Praxisaufgabe[]; quiz: Quizfrage[]; karten: Karte[];
  regler: Regler[]; ordnen: OrdnenAufgabe[]; faelle: Kuechenfall[]; pruefung: Stufenpruefung[];
}

export interface Quelle {
  id: string; text: string; links: string[]; rechte: string; freigegeben: boolean;
  /** Wortlaut der verlangten Namensnennung, immer im Original */
  nennung: string;
  /** Nur in der englischen Fassung: Felder, die noch deutsch dastehen */
  deutsch?: ('text' | 'rechte')[];
}
export interface Video { id: string; titel: string; kanal: string; sprache: string; dauer: string; youtube: string }

export interface VerzeichnisEintrag { titel: string; kapitel: string | null }
export interface Bereich { id: string; titel: string; eintraege: VerzeichnisEintrag[] }

export interface Inhalt {
  bereiche: Bereich[];
  kapitel: Kapitel[];
  quellen: Record<string, Quelle>;
  /** Nur freigegebene Videos */
  videos: Record<string, Video>;
}

/** Dieselben Kennungen, Mengen und Verweise in jeder Sprache; nur Texte unterscheiden sich. */
export type Inhalte = Record<'de' | 'en', Inhalt>;

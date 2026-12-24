import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { suche } from '../src/app/suche.ts';
import { exportiere, leseExport, neuere, type Eintraege, type PruefungsStand } from '../src/fortschritt/modell.ts';
import { bestanden, nachDurchgang, neueAbzeichen, zieheFragen } from '../src/fortschritt/pruefung.ts';
import { ABSTAENDE, bewerteKarte, istFaellig } from '../src/fortschritt/wiederholung.ts';
import { lernweg } from '../src/fortschritt/weg.ts';
import { bereiteAuf, leseBestand } from '../src/inhalt/lesen.ts';
import { ersteSprache, formatZahl, setzeSprache } from '../src/sprache/index.ts';

const JETZT = new Date(2026, 0, 10, 15, 30);
const TAG = 86_400_000;

test('Wiederholungsabstände wachsen und beginnen bei Fehlern von vorn', () => {
  let stand = bewerteKarte(undefined, true, JETZT);
  const tage: number[] = [];
  for (let i = 1; i < ABSTAENDE.length; i++) {
    tage.push(Math.round((Date.parse(stand.faellig) - new Date(2026, 0, 10).getTime()) / TAG));
    stand = bewerteKarte(stand, true, JETZT);
  }
  assert.deepEqual(tage, ABSTAENDE.slice(1));
  assert.ok(tage.every((t, i) => i === 0 || t > tage[i - 1]!));
  assert.equal(stand.fach, ABSTAENDE.length - 1, 'das letzte Fach bleibt');
  const zurueck = bewerteKarte(stand, false, JETZT);
  assert.equal(zurueck.fach, 0);
  assert.ok(istFaellig(zurueck, JETZT));
});
test('Karte ist am nächsten Tag ab Mitternacht fällig, vorher nicht', () => {
  const stand = bewerteKarte(undefined, true, JETZT);
  assert.equal(istFaellig(stand, new Date(2026, 0, 10, 23, 59)), false);
  assert.equal(istFaellig(stand, new Date(2026, 0, 11, 0, 0)), true);
  assert.equal(istFaellig(undefined, JETZT), true);
});

const STAND: Eintraege = {
  'erledigt:01-a/lektion/x': { am: '2026-01-02T00:00:00.000Z', ja: true },
  'quiz:01-a/f1': { am: '2026-01-02T00:00:00.000Z', richtig: false },
  'karte:01-a/k1': { am: '2026-01-02T00:00:00.000Z', fach: 2, faellig: '2026-01-05T00:00:00.000Z' },
  'praxis:01-a/p1': { am: '2026-01-02T00:00:00.000Z', haken: ['check: Punkt'], bewertung: { Kriterium: 2 } },
  'ordnen:01-a/o1': { am: '2026-01-02T00:00:00.000Z', richtig: true },
  'fall:01-a/k1': { am: '2026-01-02T00:00:00.000Z', ende: 'teilweise' },
  'pruefung:01-a/s1': { am: '2026-01-02T00:00:00.000Z', punkte: 9, total: 11, bestanden_am: '2026-01-02T00:00:00.000Z' },
  'abzeichen:01-a/s1': { am: '2026-01-02T00:00:00.000Z' },
};
test('Export und Import ergeben denselben Stand', () => { assert.deepEqual(leseExport(exportiere(STAND)), STAND); });
test('Import lehnt fremde und beschädigte Dateien ab', () => {
  assert.throws(() => leseExport('kein json'), /beschädigt/);
  assert.throws(() => leseExport('{"a":1}'), /keine Fortschrittsdatei/);
  assert.throws(() => leseExport(exportiere(STAND).replace('"version": 2', '"version": 3')), /neueren Version/);
  assert.throws(() => leseExport(exportiere(STAND).replace('"fach": 2', '"fach": "zwei"')), /ungültigen Eintrag/);
  assert.throws(() => leseExport(exportiere(STAND).replace('quiz:', 'fremd:')), /ungültigen Eintrag/);
});
test('Import übernimmt nur neue und jüngere Einträge', () => {
  const alt = { 'quiz:01-a/f1': { am: '2026-01-03T00:00:00.000Z', richtig: true } };
  const neu = neuere(alt, STAND);
  assert.equal('quiz:01-a/f1' in neu, false);
  assert.equal(Object.keys(neu).length, 7);
  assert.deepEqual(neuere(STAND, STAND), {});
});

const kapitel = bereiteAuf(leseBestand(join(import.meta.dirname, 'fixtures/beispiel'))).kapitel[0]!;
test('Empfohlener Weg: Reihenfolge und erledigte Schritte', () => {
  assert.deepEqual(lernweg(kapitel, {}).map((s) => s.titel),
    ['Erste Testlektion', 'Testrezept', 'Testrezept mit Gelatine', 'Testablauf', 'Fehlerdiagnose', 'Der Testfall', 'Testaufgabe', 'Quiz', 'Karteikarten', 'Stufenprüfung Einsteiger', 'Zweite Testlektion']);
  const am = '2026-01-02T00:00:00.000Z';
  const fertig = lernweg(kapitel, {
    'erledigt:01-testkapitel/lektion/erste-lektion': { am, ja: true },
    'quiz:01-testkapitel/testfrage-eins': { am, richtig: true },
    'praxis:01-testkapitel/testpraxis': { am, haken: [], bewertung: { 'Erstes Testkriterium ist sichtbar erfüllt.': 0 } },
  }).filter((s) => s.fertig).map((s) => s.titel);
  assert.deepEqual(fertig, ['Erste Testlektion'], 'Quiz und Praxis zählen erst, wenn alles beantwortet ist');
});

test('Suche: Akzente und Gross/Klein egal, alle Wörter nötig, Titel zuerst', () => {
  const e = (titel: string, text: string) => ({ titel, text, ort: '', pfad: '' });
  const liste = [e('Anderes', 'Hier kommt Crème vor'), e('Crème', 'Text'), e('Drittes', 'nichts')];
  assert.deepEqual(suche(liste, 'CREME').map((t) => t.titel), ['Crème', 'Anderes']);
  assert.deepEqual(suche(liste, 'creme hier').map((t) => t.titel), ['Anderes']);
  assert.deepEqual(suche(liste, '  '), []);
});
test('Suche: ae, oe, ue finden Umlaute, ohne neue Fehltreffer', () => {
  const e = (titel: string) => ({ titel, text: '', ort: '', pfad: '' });
  const liste = ['Stärke', 'Kühlen', 'Öl', 'Quellen', 'Neutral', 'Israel'].map(e);
  const finde = (x: string) => suche(liste, x).map((t) => t.titel);
  assert.deepEqual(['staerke', 'STÄRKE', 'starke', 'sta\u0308rke', 'kuehlen', 'oel', 'quellen', 'israel'].map((x) => finde(x)[0]), ['Stärke', 'Stärke', 'Stärke', 'Stärke', 'Kühlen', 'Öl', 'Quellen', 'Israel']);
  assert.deepEqual(finde('neue'), []);
});

test('Erster Start: Deutsch bei deutschem Browser, sonst Englisch; die Wahl geht vor', () => {
  assert.deepEqual(['de', 'de-CH', 'DE-at', 'en-US', 'fr-CH', undefined].map((b) => ersteSprache(null, b)), ['de', 'de', 'de', 'en', 'en', 'en']);
  assert.equal(ersteSprache('en', 'de-CH'), 'en');
  assert.equal(ersteSprache('de', 'fr'), 'de');
  assert.equal(ersteSprache('xx', 'de'), 'de');
});
test('Fortschritt gilt in beiden Sprachen, Zahlen folgen der Sprache', () => {
  const en = bereiteAuf(leseBestand(join(import.meta.dirname, 'fixtures/beispiel')), 'en').kapitel[0]!;
  const am = '2026-01-02T00:00:00.000Z';
  const stand = { 'praxis:01-testkapitel/testpraxis': { am, haken: [], bewertung: { 'Erstes Testkriterium ist sichtbar erfüllt.': 0 as const, 'Zweites Testkriterium ist sichtbar erfüllt.': 2 as const } } };
  setzeSprache('en');
  try {
    assert.deepEqual(lernweg(en, stand, kapitel).filter((s) => s.fertig).map((s) => s.titel), ['Test task']);
    assert.equal(formatZahl(1130.5), '1,130.5');
  } finally { setzeSprache('de'); }
  assert.match(formatZahl(1130.5), /^1[’']130\.5$/);
});

test('Export der Version 1 wird weiterhin eingelesen', () => {
  const am = '2026-01-02T00:00:00.000Z';
  const eintraege = { 'erledigt:01-a/lektion/x': { am, ja: true }, 'quiz:01-a/f1': { am, richtig: false }, 'karte:01-a/k1': { am, fach: 1, faellig: am }, 'praxis:01-a/p1': { am, haken: [], bewertung: { K: 1 } } };
  assert.deepEqual(leseExport(JSON.stringify({ art: 'patisserie-lernapp-fortschritt', version: 1, exportiert_am: am, eintraege })), eintraege);
});
test('Export lehnt ungültige Prüfungsstände ab', () => {
  assert.throws(() => leseExport(exportiere(STAND).replace('"punkte": 9', '"punkte": 12')), /ungültigen Eintrag/);
  assert.throws(() => leseExport(exportiere(STAND).replace('"ende": "teilweise"', '"ende": "super"')), /ungültigen Eintrag/);
});
test('Import nimmt weder Abzeichen noch bestandene Prüfung weg', () => {
  const frueh = '2026-01-02T00:00:00.000Z';
  const spaet = '2026-01-05T00:00:00.000Z';
  const bestand = { 'pruefung:01-a/s1': { am: frueh, punkte: 9, total: 11, bestanden_am: frueh }, 'abzeichen:01-a/s1': { am: frueh } };
  const schwaecher = { 'pruefung:01-a/s1': { am: spaet, punkte: 2, total: 11, bestanden_am: null }, 'abzeichen:01-a/s1': { am: spaet } };
  assert.deepEqual(neuere(bestand, schwaecher), { 'pruefung:01-a/s1': { am: spaet, punkte: 2, total: 11, bestanden_am: frueh } });
  assert.deepEqual(neuere(schwaecher, bestand), { 'pruefung:01-a/s1': { am: spaet, punkte: 2, total: 11, bestanden_am: frueh }, 'abzeichen:01-a/s1': { am: frueh } });
});
test('Prüfung: Ziehen verteilt auf alle Lernziele, ohne Wiederholung und nur aus der Stufe', () => {
  const frage = (id: string, lernziel: string, stufe: 1 | 2 = 1) => ({ id, lernziel, stufe, frage: '', antworten: [], quellen: [], nur_pruefung: false });
  const quiz = [...Array.from({ length: 20 }, (_, i) => frage(`a${i}`, 'a')), frage('b', 'b'), frage('c', 'c'), frage('x', 'a', 2)];
  const mische = <T>(l: readonly T[]) => [...l].sort(() => Math.random() - 0.5);
  for (let i = 0; i < 50; i++) {
    const gezogen = zieheFragen(quiz, 1, 10, mische);
    assert.equal(new Set(gezogen.map((q) => q.id)).size, 10);
    assert.deepEqual([...new Set(gezogen.map((q) => q.lernziel))].sort(), ['a', 'b', 'c']);
    assert.ok(gezogen.every((q) => q.stufe === 1));
  }
  assert.equal(zieheFragen(quiz, 2, 10, mische).length, 1, 'nie mehr als vorhanden');
});
test('Prüfung: Grenze, bleibendes Bestehen, Abzeichen erst mit Theorie und Praxis', () => {
  assert.equal(bestanden(8, 10, 80), true);
  assert.equal(bestanden(8, 11, 80), false);
  assert.equal(bestanden(0, 0, 80), false);
  const erst = nachDurchgang(undefined, 9, 11, 80, JETZT);
  assert.equal(nachDurchgang(erst, 1, 11, 80, new Date(2026, 1, 1)).bestanden_am, erst.bestanden_am);
  const am = JETZT.toISOString();
  const [k1, k2] = kapitel.praxis[0]!.kriterien as [string, string];
  const stand = (a: 0 | 1 | 2, b: 0 | 1 | 2, theorie: PruefungsStand = erst): Eintraege => ({
    'pruefung:01-testkapitel/testpruefung': theorie, 'praxis:01-testkapitel/testpraxis': { am, haken: [], bewertung: { [k1]: a, [k2]: b } } });
  assert.equal(neueAbzeichen(kapitel, stand(1, 2)).length, 1);
  assert.equal(neueAbzeichen(kapitel, stand(0, 2)).length, 0);
  assert.equal(neueAbzeichen(kapitel, stand(1, 2, { ...erst, bestanden_am: null })).length, 0);
  assert.equal(neueAbzeichen(kapitel, { ...stand(1, 2), 'abzeichen:01-testkapitel/testpruefung': { am } }).length, 0, 'nur einmal');
});

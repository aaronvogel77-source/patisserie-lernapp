import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { bereiteAuf, leseBestand } from '../src/inhalt/lesen.ts';
import { pruefeBestand, verboteneAngaben } from '../src/inhalt/pruefen.ts';

const BEISPIEL = join(import.meta.dirname, 'fixtures/beispiel');
const K = 'inhalt/01-testkapitel';
const REZEPT = `${K}/rezepte/01-testrezept.yaml`;
const LEKTION = `${K}/lektionen/01-erste-lektion.md`;

/** Kopiert den Beispielinhalt, ersetzt Text in einer Datei und liefert die Fehlermeldungen. */
function mitAenderung(datei: string, alt: string | RegExp, neu: string, art = 'fehler') {
  const wurzel = mkdtempSync(join(tmpdir(), 'lernapp-'));
  try {
    cpSync(BEISPIEL, wurzel, { recursive: true });
    const vorher = readFileSync(join(wurzel, datei), 'utf8');
    const nachher = vorher.replace(alt, neu);
    assert.notEqual(nachher, vorher, 'Die Änderung im Test greift nicht');
    writeFileSync(join(wurzel, datei), nachher);
    const bestand = leseBestand(wurzel);
    bereiteAuf(bestand); // darf auch bei fehlerhaftem Inhalt nie abbrechen
    return pruefeBestand(bestand).filter((b) => b.art === art);
  } finally { rmSync(wurzel, { recursive: true }); }
}
function erwarte(befunde: ReturnType<typeof mitAenderung>, muster: RegExp, datei?: string) {
  const treffer = befunde.find((b) => muster.test(b.text) && (!datei || b.datei === datei));
  assert.ok(treffer, `Erwartet ${muster}, gemeldet: ${JSON.stringify(befunde, null, 1)}`);
  return treffer;
}

test('Beispielinhalt ist fehlerfrei', () => {
  assert.deepEqual(pruefeBestand(leseBestand(BEISPIEL)).filter((b) => b.art === 'fehler'), []);
});

test('leere Projektwurzel ergibt keine Fehler und einen leeren Inhalt', () => {
  const wurzel = mkdtempSync(join(tmpdir(), 'lernapp-'));
  const bestand = leseBestand(wurzel);
  assert.deepEqual(pruefeBestand(bestand).filter((b) => b.art === 'fehler'), []);
  assert.deepEqual(bereiteAuf(bestand), { bereiche: [], kapitel: [], quellen: {}, videos: {} });
  rmSync(wurzel, { recursive: true });
});

test('Pflichtfeld fehlt: Datei und Stelle werden genannt', () => {
  const b = erwarte(mitAenderung(REZEPT, /    warum: Testbegründung zum zweiten Schritt\.\n/, ''), /Pflichtfeld fehlt/, REZEPT);
  assert.equal(b.stelle, 'schritte › Eintrag 2 › warum');
  assert.ok(b.zeile);
});
test('Tippfehler im Feldnamen', () => { erwarte(mitAenderung(REZEPT, 'profitipp:', 'profitip:'), /Unbekanntes Feld/); });
test('Zeilennummer stimmt', () => {
  const zeile = readFileSync(join(BEISPIEL, REZEPT), 'utf8').split('\n').findIndex((z) => z.includes('uebung: 12.5')) + 1;
  assert.equal(erwarte(mitAenderung(REZEPT, 'uebung: 12.5', 'uebung: 12.5 ml'), /keine Menge in Gramm/).zeile, zeile);
});
test('Mengen: Einheit, Komma, null', () => {
  erwarte(mitAenderung(REZEPT, 'uebung: 100', 'uebung: 100 g'), /nur die Zahl/);
  erwarte(mitAenderung(REZEPT, 'uebung: 12.5', 'uebung: 12,5'), /Dezimalpunkt.*12\.5/);
  erwarte(mitAenderung(REZEPT, 'uebung: 100', 'uebung: 0'), /grösser als 0/);
});
test('Summe wird nachgerechnet', () => {
  erwarte(mitAenderung(REZEPT, 'uebung: 113', 'uebung: 120'), /angegeben 120 g, die Zutaten ergeben 113 g/);
  erwarte(mitAenderung(REZEPT, 'produktion: 1130', 'produktion: 1100'), /ergeben 1130 g/);
});
test('Abweichender Mengenfaktor ergibt eine Warnung', () => {
  erwarte(mitAenderung(REZEPT, /produktion: 125\n([\s\S]*)produktion: 1130/, 'produktion: 1250\n$1produktion: 2255', 'warnung'), /Testzutat B.*Faktor/);
});
test('Quellen: unbekannt, nicht freigegeben, Unter-ID ohne eigene Zeile', () => {
  erwarte(mitAenderung(REZEPT, 'quellen: [Q1]', 'quellen: [Q77]'), /«Q77» steht nicht/);
  erwarte(mitAenderung(LEKTION, 'quellen: [Q1, Q5a]', 'quellen: [Q1, Q5b]'), /«Q5b» ist nicht freigegeben \(Status: vorgeschlagen\)/);
  erwarte(mitAenderung(LEKTION, 'quellen: [Q1, Q5a]', 'quellen: [Q5c]'), /«Q5c» steht nicht.*Unter-IDs/);
  erwarte(mitAenderung(LEKTION, 'Quelle [Q1]. Such', 'Quelle [Q5, Q5b]. Such'), /«Q5b» ist nicht freigegeben/);
  erwarte(mitAenderung(`${K}/karten.yaml`, 'eins [Q1]', 'eins [Q9]'), /«Q9» steht nicht/);
});
test('Widersprüchlicher Status: der strengere gilt', () => {
  erwarte(mitAenderung('docs/QUELLEN.md', '| vorgeschlagen | Testartikel zwei | offen | Q5b |', '| abgelehnt | Doppelt | offen | Q1 |'), /«Q1» ist nicht freigegeben/);
});
test('Videos nur mit Freigabe', () => {
  erwarte(mitAenderung(LEKTION, '[V1]', '[V2]'), /«V2» ist nicht freigegeben/);
  erwarte(mitAenderung(LEKTION, '[V1]', '[V9]'), /«V9» steht nicht in docs\/VIDEOS/);
  assert.deepEqual(Object.keys(bereiteAuf(leseBestand(BEISPIEL)).videos), ['V1']);
});
test('ß wird gemeldet', () => { erwarte(mitAenderung(LEKTION, 'wichtigste', 'größte'), /«ß» ist nicht erlaubt/, LEKTION); });
test('Bilder: Datei fehlt, Beschreibung fehlt, Nachweis fehlt', () => {
  erwarte(mitAenderung(LEKTION, 'test-schema.svg', 'fehlt.svg'), /public\/schemas\/fehlt\.svg fehlt/);
  erwarte(mitAenderung(LEKTION, 'Testbild mit einem Kreis', ''), /Bildbeschreibung/);
  erwarte(mitAenderung(REZEPT, 'quellen: [Q1]', 'bilder: [bilder/x.jpg]\nquellen: [Q1]'), /nicht in kapitel\.yaml/);
});
test('Abschnitte der Lektion', () => {
  erwarte(mitAenderung(LEKTION, '## Profiwissen', '### Profiwissen'), /«## Profiwissen» fehlt/);
  erwarte(mitAenderung(LEKTION, '### Zwischentitel', '## Zwischentitel'), /Zwischentitel mit «###»/);
  erwarte(mitAenderung(LEKTION, '> Tipp:', '> Achtung:'), /Hinweisbox muss/);
});
test('Messwert ohne Quelle ergibt eine Warnung', () => {
  erwarte(mitAenderung(LEKTION, 'Bedeutung [Q1, Q5a]', 'Bedeutung', 'warnung'), /Messwert, aber keine Quellen-ID/);
});
test('Verweise auf Lernziel, Lektion, Rezept und Kapitelordner', () => {
  erwarte(mitAenderung(`${K}/quiz.yaml`, 'lernziel: ziel-eins', 'lernziel: ziel-neun'), /Lernziel «ziel-neun»/);
  erwarte(mitAenderung(`${K}/fehler.yaml`, '[erste-lektion]', '[neunte-lektion]'), /Lektion «neunte-lektion»/);
  erwarte(mitAenderung(`${K}/praxis.yaml`, 'rezept: testrezept', 'rezept: anderes'), /Rezept «anderes»/);
  erwarte(mitAenderung('inhalt/buch.yaml', 'ordner: 02-leer', 'ordner: 03-weg'), /inhalt\/03-weg gibt es nicht/);
});
test('Quiz: genau eine richtige Antwort, einmalige Kennungen', () => {
  erwarte(mitAenderung(`${K}/quiz.yaml`, 'richtig: nein', 'richtig: ja'), /Genau eine Antwort.*gefunden: 2/);
  erwarte(mitAenderung(`${K}/karten.yaml`, 'testkarte-zwei', 'testkarte-eins'), /kommt doppelt vor/);
});
test('Haltbarkeit «belegt» braucht Dauer, Kühlung und Quelle', () => {
  assert.equal(mitAenderung(REZEPT, 'status: offen', 'status: belegt').filter((b) => b.stelle?.startsWith('haltbarkeit')).length, 3);
});
test('Unbekanntes Allergen', () => { erwarte(mitAenderung(REZEPT, '- Milch', '- Laktose'), /keine bekannte Allergengruppe/); });
test('Unlesbares YAML wird auf Deutsch erklärt', () => {
  erwarte(mitAenderung(REZEPT, 'profitipp: Testtipp', 'profitipp: Test: Tipp: Test'), /YAML nicht lesbar.*Doppelpunkt/);
});

test('verbotene Angaben in Texten', () => {
  for (const t of ['2 EL Zucker', '1 TL', '5ml Wasser', '2.5 dl Milch', 'eine Prise Salz', 'eine Tasse Mehl', '3 Eier', '2 Blatt Gelatine', '1 Stück Butter', 'einen Liter', '2 kg Teig', '1/2 Teelöffel', '1 l Milch', '3 Esslöffel']) {
    assert.equal(verboteneAngaben(t).length, 1, t);
  }
});
test('erlaubte Texte werden nicht beanstandet', () => {
  for (const t of ['In einer Tasse anrichten', '12 Stück ergeben eine Platte', 'in 3 Stücke schneiden', '200 g Milch bei 85 °C', 'Ein Ei gerinnt', 'Zelle, Elle, Titel, Stlye', '3 Lagen', 'drei Eigenschaften', '10 min kühlen', 'Schritt 2 lesen']) {
    assert.deepEqual(verboteneAngaben(t), [], t);
  }
  assert.equal(verboteneAngaben('etwas Zucker', true).length, 1);
  assert.equal(verboteneAngaben('nach Geschmack', true).length, 1);
});

test('unfertiges Kapitel lässt sich aufbereiten, HTML im Markdown bleibt Text', () => {
  const wurzel = mkdtempSync(join(tmpdir(), 'lernapp-'));
  mkdirSync(join(wurzel, 'inhalt/01-neu/lektionen'), { recursive: true });
  mkdirSync(join(wurzel, 'inhalt/01-neu/rezepte'), { recursive: true });
  writeFileSync(join(wurzel, 'inhalt/01-neu/kapitel.yaml'), 'titel: Neu\n');
  writeFileSync(join(wurzel, 'inhalt/01-neu/quiz.yaml'), '');
  writeFileSync(join(wurzel, 'inhalt/01-neu/rezepte/01-halb.yaml'), 'titel: Halb\nzutaten:\n  - name: A\n    uebung: 5 ml\n');
  writeFileSync(join(wurzel, 'inhalt/01-neu/lektionen/01-halb.md'), '---\ntitel: Halb\n---\n## Merksatz\n<img src=x onerror=alert(1)> [x](javascript:alert(1))\n');
  const inhalt = bereiteAuf(leseBestand(wurzel));
  const k = inhalt.kapitel[0]!;
  assert.equal(inhalt.bereiche[0]!.eintraege[0]!.kapitel, '01-neu');
  assert.equal(k.rezepte[0]!.status, 'entwurf');
  assert.equal(k.rezepte[0]!.haltbarkeit.status, 'offen');
  assert.equal(k.rezepte[0]!.zutaten[0]!.uebung, null);
  assert.doesNotMatch(k.lektionen[0]!.merksatz, /<img|javascript:/);
  rmSync(wurzel, { recursive: true });
});

test('Prüfskript: Rückgabewert und Meldung', () => {
  const lauf = (wurzel: string) => spawnSync(process.execPath, [join(import.meta.dirname, '../scripts/pruefe-inhalt.ts'), wurzel], { encoding: 'utf8' });
  assert.equal(lauf(BEISPIEL).status, 0);
  const wurzel = mkdtempSync(join(tmpdir(), 'lernapp-'));
  mkdirSync(join(wurzel, 'inhalt/Falsch'), { recursive: true });
  const fehler = lauf(wurzel);
  assert.equal(fehler.status, 1);
  assert.match(fehler.stdout, /Fehler: inhalt\/Falsch/);
  rmSync(wurzel, { recursive: true });
});

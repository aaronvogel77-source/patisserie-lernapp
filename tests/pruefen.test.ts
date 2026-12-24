import assert from 'node:assert/strict';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { alsQuelle, leseFreigaben } from '../src/inhalt/freigaben.ts';
import { markdownZuHtml } from '../src/inhalt/markdown.ts';
import { haltZusammen, nichtGenannt } from '../src/inhalt/text.ts';
import { bereiteAlleAuf, bereiteAuf, leseBestand } from '../src/inhalt/lesen.ts';
import { pruefeBestand, unterschiede, verboteneAngaben } from '../src/inhalt/pruefen.ts';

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
    bereiteAlleAuf(bestand); // darf auch bei fehlerhaftem Inhalt nie abbrechen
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
const GELATINE = `${K}/rezepte/02-testgelatine.yaml`;
test('Gelatine: feste Menge im Text ergibt eine Warnung', () => {
  const schritt = 'Testgelatine im Testwasser anschauen.';
  erwarte(mitAenderung(GELATINE, schritt, 'Die 10 g Gelatine quellen lassen.', 'warnung'), /Feste Gelatinemenge/, GELATINE);
  assert.equal(mitAenderung(GELATINE, schritt, 'Gelatine quellen lassen. Dann 30 g Testzutat D dazugeben.', 'warnung').filter((b) => /Feste Gelatinemenge/.test(b.text)).length, 0);
  assert.equal(mitAenderung(REZEPT, 'Noch eine Testanweisung.', 'Die 10 g Gelatine quellen lassen.', 'warnung').filter((b) => /Feste Gelatinemenge/.test(b.text)).length, 0, 'ohne Feld bloom keine Warnung');
});
test('Gelatine: Bloom-Wert, Wasser und Quelle passen zusammen', () => {
  erwarte(mitAenderung(GELATINE, 'bloom: 225', 'bloom: 500'), /von 50 bis 300/);
  erwarte(mitAenderung(GELATINE, 'bloom: 225', 'bloom: 200'), /Name nennt 225 Bloom, das Feld 200/);
  erwarte(mitAenderung(GELATINE, /    bloom: 225\n/, ''), /keine Zutat das Feld «bloom»/);
  erwarte(mitAenderung(GELATINE, /    gelatinewasser: true\n/, '', 'warnung'), /Wasser wird nicht mitgerechnet/);
  erwarte(mitAenderung('docs/QUELLEN.md', /\| Q15 .*\n/, ''), /beruht auf Q15/);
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
test('Lizenz wird auch unter «Gelesene Lizenz» gefunden', () => {
  const quelle = leseFreigaben('| ID | Quelle | Gelesene Lizenz | Status |\n|---|---|---|---|\n| Q5a | Artikel: https://example.org | CC BY 4.0 | freigegeben |').get('Q5a')!;
  assert.equal(alsQuelle(quelle).rechte, 'CC BY 4.0');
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
  const beide = 'rezepte: [testrezept, testgelatine]';
  erwarte(mitAenderung(`${K}/praxis.yaml`, beide, 'rezept: anderes'), /Rezept «anderes»/);
  assert.equal(erwarte(mitAenderung(`${K}/praxis.yaml`, beide, 'rezepte: [testrezept, anderes]'), /Rezept «anderes»/).stelle, 'Eintrag 1 › rezepte › Eintrag 2');
  assert.deepEqual(mitAenderung(`${K}/praxis.yaml`, beide, 'rezept: testrezept'), [], 'das Einzelfeld bleibt gültig');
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

const REZEPT_EN = REZEPT.replace('.yaml', '.en.yaml');
const LEKTION_EN = LEKTION.replace('.md', '.en.md');

test('Quelle ohne Unter-ID wird abgelehnt, wenn es Unter-IDs gibt', () => {
  erwarte(mitAenderung(REZEPT, 'quellen: [Q1]', 'quellen: [Q5]'), /«Q5» ist zu ungenau\. Den Artikel nennen: Q5a, Q5b/);
  erwarte(mitAenderung(LEKTION, 'Quelle [Q1]. Such', 'Quelle [Q5]. Such'), /«Q5» ist zu ungenau/);
});

test('Übersetzung: fehlende Datei ist Warnung, mit Schalter Fehler', () => {
  const bestand = leseBestand(BEISPIEL);
  const fehlend = (b: ReturnType<typeof pruefeBestand>) => b.filter((x) => /Übersetzung fehlt/.test(x.text)).map((x) => `${x.art} ${x.datei}`);
  assert.deepEqual(fehlend(pruefeBestand(bestand)), [`warnung ${K}/lektionen/02-zweite-lektion.md`]);
  assert.deepEqual(fehlend(pruefeBestand(bestand, { vollstaendig: true })), [`fehler ${K}/lektionen/02-zweite-lektion.md`]);
});
test('Übersetzung: fehlendes Feld, fehlender Eintrag, fehlender Abschnitt', () => {
  const feld = erwarte(mitAenderung(REZEPT_EN, /profitipp: .*\n/, '', 'warnung'), /Übersetzung fehlt/, REZEPT_EN);
  assert.equal(feld.stelle, 'profitipp');
  erwarte(mitAenderung(`${K}/karten.en.yaml`, /- id: testkarte-zwei[\s\S]*/, '', 'warnung'), /Übersetzung fehlt für «testkarte-zwei»/);
  erwarte(mitAenderung(LEKTION_EN, /## Professional knowledge[\s\S]*/, '', 'warnung'), /Übersetzung fehlt: Abschnitt «## Professional knowledge»/);
});
test('Übersetzung: verwaiste Dateien, Einträge und ungleiche Listen', () => {
  erwarte(mitAenderung(`${K}/quiz.en.yaml`, 'testfrage-zwei', 'testfrage-fremd'), /«testfrage-fremd» gibt es in der deutschen Datei nicht/);
  erwarte(mitAenderung(REZEPT_EN, '  - name: Test ingredient A\n', ''), /Liste hat 2 Einträge, die deutsche hat 3/);
  erwarte(mitAenderung(`${K}/fehler.en.yaml`, /$/, '- id: neu\n  ursache: Text\n'), /«neu» gibt es in der deutschen Datei nicht/);
  const wurzel = mkdtempSync(join(tmpdir(), 'lernapp-'));
  cpSync(BEISPIEL, wurzel, { recursive: true });
  writeFileSync(join(wurzel, K, 'lektionen/09-weg.en.md'), '---\ntitel: Gone\n---\n');
  erwarte(pruefeBestand(leseBestand(wurzel)).filter((b) => b.art === 'fehler'), /keine deutsche Datei/, `${K}/lektionen/09-weg.en.md`);
  rmSync(wurzel, { recursive: true });
});
test('Übersetzung: Mengen und Kennzeichen gehören nicht in die englische Datei', () => {
  erwarte(mitAenderung(REZEPT_EN, '  - name: Test ingredient A', '  - name: Test ingredient A\n    uebung: 100'), /gehört nicht in die englische Datei/, REZEPT_EN);
  erwarte(mitAenderung(`${K}/quiz.en.yaml`, 'begruendung: Test reason why it is right.', 'begruendung: Test reason why it is right.\n      richtig: ja'), /gehört nicht/);
});
test('Übersetzung: Zahlen, Quellen, Bilder und Allergene werden verglichen', () => {
  erwarte(mitAenderung(LEKTION_EN, '12 °C', '21 °C'), /Zahlen weichen ab \(nur im Deutschen: 12; nur im Englischen: 21\)/, LEKTION_EN);
  erwarte(mitAenderung(LEKTION_EN, 'meaning [Q1, Q5a]', 'meaning [Q1]'), /Quellen-IDs weichen ab \(nur im Deutschen: Q5a\)/);
  erwarte(mitAenderung(`${K}/karten.en.yaml`, ' [Q1]', ''), /Quellen-IDs weichen ab/);
  erwarte(mitAenderung(LEKTION_EN, '(test-schema.svg', '(test-schema.en.svg'), /Dieselben Dateinamen/);
  erwarte(mitAenderung(REZEPT_EN, '- Milk', '- Eggs'), /«Milch» heisst.*«Milk»/);
  erwarte(mitAenderung('public/schemas/test-schema.en.svg', 'Test data', 'Test data 5'), /nur im Englischen: 5/);
});
test('Zahlenvergleich kennt beide Schreibweisen', () => {
  assert.deepEqual(unterschiede('2,5 % bei 1’000 g, 82–85 °C', 'at 1,000 g 2.5% and 82 to 85 °C'), []);
  assert.deepEqual(unterschiede('1. Eins\n2. Zwei, H2O [Q5a]', '- One\n- Two, H2O [Q5a]'), []);
  assert.equal(unterschiede('85 °C', '185 °C').length, 1);
  assert.equal(unterschiede('2 mal 3 und 3', '2 times 3').length, 1);
});
test('verbotene Angaben im Englischen', () => {
  for (const x of ['1 tsp salt', '2 tbsp', 'two tablespoons', 'half a cup', 'a cup of flour', '3 cups', 'a pinch of salt', '4 ounces', '8 oz', '2 fl oz', '2 fl. oz.', '3 egg yolks', '185 °F', '1 lb butter', '250 ml', '2 kg']) {
    assert.equal(verboteneAngaben(x, false, 'en').length, 1, x);
  }
  for (const x of ['Serve in a cup', 'Pinch the edges', 'Pound the nuts', '200 g milk at 85 °C', 'An egg sets', 'cupcake', 'the bounce', '3 layers', 'a litter']) {
    assert.deepEqual(verboteneAngaben(x, false, 'en'), [], x);
  }
  assert.equal(verboteneAngaben('to taste', true, 'en').length, 1);
});
test('Englischer Inhalt: Texte übersetzt, alles andere aus der deutschen Datei', () => {
  const bestand = leseBestand(BEISPIEL);
  const [de, en] = [bereiteAuf(bestand).kapitel[0]!, bereiteAuf(bestand, 'en').kapitel[0]!];
  const [r, s] = [de.rezepte[0]!, en.rezepte[0]!];
  assert.equal(s.titel, 'Test recipe');
  assert.deepEqual(s.zutaten.map((z) => [z.uebung, z.produktion]), r.zutaten.map((z) => [z.uebung, z.produktion]));
  assert.deepEqual([s.status, s.quellen, s.summe, s.stufe, s.id], [r.status, r.quellen, r.summe, r.stufe, r.id]);
  assert.deepEqual(en.quiz.map((q) => q.antworten.map((a) => a.richtig)), de.quiz.map((q) => q.antworten.map((a) => a.richtig)));
  assert.equal(s.unuebersetzt, undefined);
  assert.equal(en.lektionen[1]!.unuebersetzt, 'alles');
  assert.equal(en.lektionen[1]!.merksatz, de.lektionen[1]!.merksatz);
  assert.match(en.lektionen[0]!.erklaerung, /schemas\/test-schema\.en\.svg/);
  assert.match(de.lektionen[0]!.erklaerung, /schemas\/test-schema\.svg/);
  assert.match(en.lektionen[0]!.erklaerung, /data-art="warnung"><strong>Caution/);
  assert.equal(JSON.stringify(de).includes('unuebersetzt'), false);
});

test('Quellenangaben: englische Fassung, veraltete Übersetzung, Namensnennung', () => {
  const E = 'docs/ENGLISCH.yaml';
  erwarte(mitAenderung(E, /  - de: Testlizenz\n.*\n/, '', 'warnung'), /Übersetzung fehlt für Q15, Rechte: «Testlizenz»/, E);
  erwarte(mitAenderung(E, 'bereits_englisch: [Testartikel]', 'bereits_englisch: []', 'warnung'), /fehlt für Q5a, Beschreibung/);
  erwarte(mitAenderung(E, /  - de: Deutsch\n.*\n/, '', 'warnung'), /fehlt für V1, Sprache: «Deutsch»/);
  const geaendert = mitAenderung('docs/QUELLEN.md', 'Testquelle Eins, Testverlag', 'Testquelle Eins, neu', 'warnung');
  erwarte(geaendert, /fehlt für Q1, Beschreibung: «Testquelle Eins, neu»/);
  erwarte(geaendert, /«Testquelle Eins, Testverlag» kommt nicht mehr vor/);
  erwarte(mitAenderung('docs/QUELLEN.md', 'Nennung: «Test source', '«Test source', 'warnung'), /Q1 steht unter CC BY.*Namensnennung fehlt/);
  erwarte(mitAenderung(E, 'en: German', 'en:'), /«de» und «en» müssen beide/);

  const { de, en } = bereiteAlleAuf(leseBestand(BEISPIEL));
  assert.equal(de.quellen.Q1!.text, 'Testquelle Eins, Testverlag');
  assert.deepEqual([en.quellen.Q1!.text, en.quellen.Q1!.rechte, en.quellen.Q1!.deutsch], ['Test source one, test publisher', 'CC BY 4.0, test rights', undefined]);
  assert.equal(de.quellen.Q1!.nennung, 'Test source by Test Author is used under a CC BY 4.0 Licence.');
  assert.deepEqual(en.quellen.Q5!.deutsch, ['text', 'rechte'], 'ohne Übersetzung bleibt der deutsche Text gekennzeichnet stehen');
  assert.equal(en.videos.V1!.sprache, 'German');
});
test('Zahl und Einheit bleiben zusammen, auch im Lehrtext', () => {
  assert.equal(haltZusammen('höchstens 20 % bei 28 °C, 2 cm, 5 min und 12.5 g'), 'höchstens 20\u00a0% bei 28\u00a0°C, 2\u00a0cm, 5\u00a0min und 12.5\u00a0g');
  assert.equal(haltZusammen('2 mal, 3 Lagen, 4 grosse, 5 hohe, Schritt 2 mit 3 Schalen'), '2 mal, 3 Lagen, 4 grosse, 5 hohe, Schritt 2 mit 3 Schalen');
  const html = markdownZuHtml('Bei 28 °C.\n\n![Achse bis 40 °C](x.svg "Bis 40 °C")', { kapitel: 'k', bilder: [] });
  assert.match(html, /Bei 28\u00a0°C/);
  assert.match(html, /alt="Achse bis 40 °C"/);
  assert.match(html, /Bis 40\u00a0°C<br>Eigene Zeichnung<\/figcaption>/);
});
test('Quellenangabe am Ende nur für IDs, die noch nicht im Text stehen', () => {
  assert.deepEqual(nichtGenannt(['Q1', 'Q5a', 'Q10'], 'Text [Q10]', 'mehr [Q5, Q5a]'), ['Q1']);
  assert.deepEqual(nichtGenannt(['Q1'], ''), ['Q1']);
});

const befundeZu = (name: string, alt: string | RegExp, neu: string, art = 'fehler') => mitAenderung(`${K}/${name}.yaml`, alt, neu, art);
test('Regler: Bereiche aufsteigend, lückenlos und erreichbar', () => {
  erwarte(befundeZu('regler', '- bis: 40', '- bis: 38'), /Lücke: Der letzte Bereich endet bei 38, der Regler geht bis 40/);
  erwarte(befundeZu('regler', '- bis: 40', '- bis: 45'), /endet bei 45, der Regler schon bei 40/);
  erwarte(befundeZu('regler', '- bis: 30', '- bis: 22'), /aufsteigen: 22 folgt auf 25/);
  erwarte(befundeZu('regler', '- bis: 30', '- bis: 25.5'), /keine ganze Zahl/);
  erwarte(befundeZu('regler', '- bis: 25', '- bis: 10'), /erste Bereich endet bei 10/);
  erwarte(befundeZu('regler', 'start: 20', 'start: 50'), /«start» \(50\)/);
  erwarte(befundeZu('regler', 'start: 20', 'start: 20.5'), /ganze Zahl/);
  erwarte(befundeZu('regler', 'zustand: gut', 'zustand: super'), /Möglich: neutral, gut, achtung, fehler/);
  erwarte(mitAenderung(LEKTION, 'regler: [testregler]', 'regler: [fehlt]'), /Regler «fehlt» gibt es/);
  erwarte(mitAenderung(LEKTION, 'regler: [testregler]\n', '', 'warnung'), /in keiner Lektion eingebunden/);
  assert.deepEqual(befundeZu('regler', /von: 20[\s\S]*start: 20/, 'von: -20\n  bis: 40\n  start: -18'), [], 'negative Werte sind erlaubt');
});
test('Ordnen: Anzahl, Länge, Doppelte, verräterische Wörter', () => {
  erwarte(befundeZu('ordnen', /    - text: Testschritt Dora\n.*\n/, ''), /Mindestens 4/);
  erwarte(befundeZu('ordnen', '  quellen: [Q1]', ['E', 'F', 'G', 'H'].map((x) => `    - text: Test ${x}\n      warum: Test.\n`).join('') + '  quellen: [Q1]'), /Höchstens 7 Schritte, vorhanden: 8/);
  erwarte(befundeZu('ordnen', 'Testschritt Berta', 'x'.repeat(81)), /höchstens 80 Zeichen, vorhanden: 81/);
  erwarte(befundeZu('ordnen.en', 'Test step Bravo', 'x'.repeat(81)), /höchstens 80 Zeichen/, `${K}/ordnen.en.yaml`);
  erwarte(befundeZu('ordnen', 'Testschritt Berta', 'Testschritt Anton'), /steht doppelt/);
  erwarte(befundeZu('ordnen', 'Testschritt Dora', 'Zuletzt testen', 'warnung'), /«Zuletzt» verrät/);
});
test('Küchenfall: tote Verweise, unerreichbar, Schleife, fehlende Enden', () => {
  erwarte(befundeZu('faelle', 'weiter: ruhig', 'weiter: weg'), /Szene «weg» gibt es/);
  erwarte(befundeZu('faelle', 'weiter: halb', 'weiter: ruhig'), /«halb» ist nicht erreichbar/);
  assert.equal(befundeZu('faelle', 'weiter: halb', 'weiter: start').filter((b) => /Schleife/.test(b.text)).length, 1);
  erwarte(befundeZu('faelle', 'ende: gut', 'ende: teilweise'), /Kein erreichbares gutes Ende/);
  erwarte(befundeZu('faelle', 'ende: schlecht', 'ende: teilweise'), /Kein erreichbares schlechtes Ende/);
  erwarte(befundeZu('faelle', /      ende: gut\n.*\n/, ''), /Sackgasse/);
  erwarte(befundeZu('faelle', /      lehre: Testlehre halb\.\n/, ''), /gehört eine «lehre»/);
  erwarte(befundeZu('faelle', /(Testfolge rechts\.\n)/, '$1      ende: gut\n      lehre: Test.\n'), /nicht beides/);
  erwarte(befundeZu('faelle', 'weiter: links', 'weiter: ruhig', 'warnung'), /dieser Fall hat 1 bis 2/);
});
test('Stufenprüfung: eine je Stufe, genug Fragen, vorhandene Aufgaben', () => {
  erwarte(befundeZu('pruefung', /$/, '- id: zweite\n  stufe: 1\n  fragen: 1\n  bestehen: 50\n  praxis: testpraxis\n'), /schon eine Prüfung/);
  erwarte(befundeZu('pruefung', 'fragen: 3', 'fragen: 4'), /Stufe 1 hat 3, die Prüfung zieht 4/);
  erwarte(befundeZu('pruefung', 'bestehen: 75', 'bestehen: 101'), /von 1 bis 100/);
  erwarte(befundeZu('pruefung', 'ordnen: testablauf', 'ordnen: fehlt'), /Ordnen-Aufgabe «fehlt»/);
  erwarte(befundeZu('pruefung', 'praxis: testpraxis', 'praxis: fehlt'), /Praxisaufgabe «fehlt»/);
  erwarte(befundeZu('quiz', /(testfrage-drei\n  stufe: )1/, '$12', 'warnung'), /Diese Frage erscheint nirgends/);
});
test('Neue Elemente auf Englisch: Texte übersetzt, Kennungen und Werte aus dem Deutschen', () => {
  const { de, en } = bereiteAlleAuf(leseBestand(BEISPIEL));
  const [d, e] = [de.kapitel[0]!, en.kapitel[0]!];
  assert.equal(e.regler[0]!.bereiche[1]!.titel, 'Good test range');
  assert.deepEqual(e.regler[0]!.bereiche.map((b) => [b.bis, b.zustand]), d.regler[0]!.bereiche.map((b) => [b.bis, b.zustand]));
  assert.equal(e.ordnen[0]!.schritte[2]!.text, 'Test step Charlie');
  assert.deepEqual(e.faelle[0]!.szenen.map((s) => [s.id, s.ende, s.wahl.map((w) => w.weiter)]), d.faelle[0]!.szenen.map((s) => [s.id, s.ende, s.wahl.map((w) => w.weiter)]));
  assert.equal(d.faelle[0]!.szenen[0]!.ende, null);
  assert.deepEqual(e.pruefung, d.pruefung);
  assert.equal(JSON.stringify([e.regler, e.ordnen, e.faelle, e.pruefung]).includes('unuebersetzt'), false);
  erwarte(befundeZu('regler.en', /    - titel: Wrong[\s\S]*/, ''), /Liste hat 3 Einträge, die deutsche hat 4/);
});

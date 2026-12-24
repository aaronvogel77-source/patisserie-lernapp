# Inhaltsformat

Anleitung für alle, die Dateien unter `inhalt/` schreiben. Vollständige, geprüfte Vorlagen zum Kopieren liegen in `tests/fixtures/beispiel/inhalt/01-testkapitel/`. Dort stehen nur Testdaten, keine Fachaussagen.

Nach jeder Änderung: `npm run pruefe-inhalt`. Fehler müssen weg, Warnungen sind zu lesen und zu entscheiden. Ansehen: `npm run dev`.

Deutsch ist die Hauptfassung. Die englische Fassung liegt in eigenen Dateien daneben, siehe «Englische Übersetzung».

## Dateien
```
inhalt/
  buch.yaml                    Bereiche und Reihenfolge der Kapitel
  01-cremen-ganache/
    kapitel.yaml               Titel, Lernziele, Geräte, Bildnachweise
    lektionen/01-name.md       eine Lektion je Datei
    rezepte/01-name.yaml       ein Rezept je Datei
    fehler.yaml                Fehlerdiagnose
    praxis.yaml                Praxisaufgaben
    quiz.yaml                  Quizfragen
    karten.yaml                Karteikarten
    regler.yaml                Regler: Wert verschieben, Folge sehen
    ordnen.yaml                Schritte in die richtige Reihenfolge bringen
    faelle.yaml                Küchenfälle mit Entscheiden
    pruefung.yaml              Stufenprüfungen
    fakten.md                  Faktensammlung, erscheint nicht in der App
```
- Dateinamen: zwei Ziffern für die Reihenfolge, danach Kleinbuchstaben ohne Umlaute. Der Teil nach den Ziffern ist die Kennung: `03-starke-kochen.md` ist die Lektion `starke-kochen`.
- **Kennungen nach der Veröffentlichung nicht mehr ändern**, sonst geht der gespeicherte Fortschritt dazu verloren. Die Ziffern davor dürfen ändern.
- Es darf jederzeit etwas fehlen. Ohne `kapitel.yaml` erscheint das Kapitel als «folgt».

## Regeln für alle Texte
- ss statt ß. Mengen nur in Gramm. Verboten sind TL, EL, Prise, Tasse, ml, dl, Liter, kg, Stück und Angaben wie «2 Eier». Auch Formen nicht in ml beschreiben.
- Quelle im Text: `[Q1]` oder `[Q1, Q5a]`, direkt nach der Aussage. Jede ID braucht in `docs/QUELLEN.md` eine eigene Zeile mit Status `freigegeben`. Gibt es Unter-IDs wie Q5a, ist die blosse Angabe `Q5` nicht erlaubt.
- Hervorheben: `**fett**` und `*kursiv*`.
- In YAML längere Texte immer mit `>-` auf neuer, eingerückter Zeile schreiben. Dann stören Doppelpunkte, `[Q1]` und `#` nicht. Eine Leerzeile beginnt einen neuen Absatz.
- Zahlenfelder: nur die Zahl, mit Dezimalpunkt (`2.5`), ohne Einheit und ohne Tausenderzeichen.

## kapitel.yaml
```yaml
titel: Titel des Kapitels
beschreibung: >-
  Ein bis zwei Sätze.
lernziele:
  - id: ziel-eins        # darauf verweisen Lektionen, Quiz, Karten und Praxis
    stufe: 1
    text: Ich kann …
geraete:
  - name: Gerät
    wozu: Zweck          # freiwillig
bilder:                  # freiwillig, nur freie Bilder aus public/bilder/
  - datei: bilder/name.jpg
    alt: Was zu sehen ist
    urheber: Name
    lizenz: CC BY 4.0
    link: https://…
```

## Lektion
```markdown
---
titel: Titel der Lektion
stufe: 1                 # 1 Einsteiger, 2 Fortgeschritten, 3 Profi
art: grundlagen          # grundlagen oder technik
lernziele: [ziel-eins]
videos: [V1]             # freiwillig, nur freigegebene aus docs/VIDEOS.md
regler: [name-eins]      # freiwillig, Kennungen aus regler.yaml
quellen: [Q1]
---
## Merksatz
Ein bis zwei Sätze.

## Erklärung
Text, Listen und Tabellen. Zwischentitel mit ###.

![Was das Schema zeigt](name.svg "Bildunterschrift mit Quellen-ID [Q1]")

> Tipp: Kurzer Text in einer Hinweisbox. Möglich: Tipp, Warnung, Hygiene.

## Profiwissen
Zahlen und Hintergründe. [Q1]
```
- Alle drei Abschnitte sind Pflicht, in dieser Reihenfolge und Schreibweise.
- Schemas: Dateiname aus `public/schemas/`. Freie Bilder: `bilder/name.jpg`, dazu der Nachweis in `kapitel.yaml`. Das Bild steht allein auf seiner Zeile.
- Absätze mit Messwert ohne Quellen-ID ergeben eine Warnung.

## Rezept
| Feld | Inhalt |
|---|---|
| `titel`, `beschreibung` | Name und kurze Einordnung |
| `stufe`, `art` | 1 bis 3; `grundrezept`, `variante` oder `profirezept` |
| `status` | `entwurf`; `freigegeben` nur auf Entscheid des Auftraggebers |
| `ergibt` | `uebung` und `produktion` als Text, z. B. Zahl der Portionen |
| `zutaten` | Liste mit `name`, `uebung`, `produktion` (Gramm); freiwillig `gruppe` (z. B. «Boden») und `hinweis` |
| `zutaten` › `bloom` | Freiwillig, nur bei Gelatine: Bloom-Wert als Zahl von 50 bis 300. Schaltet «Deine Gelatine» frei, siehe unten |
| `zutaten` › `gelatinewasser` | Freiwillig: `true` beim Einweichwasser dieser Gelatine |
| `summe` | `uebung` und `produktion`: Total aller Zutaten in Gramm, wird nachgerechnet |
| `geraete` | Liste |
| `schritte` | Liste mit `titel`, `text`, `warum`. Im Text keine Mengen nennen, sie gelten sonst nur für eine der beiden Spalten |
| `unterschiede_produktion` | Liste: was sich bei der Produktionsmenge ausser der Menge ändert |
| `profitipp`, `resteverwertung`, `anrichten` | Text |
| `haltbarkeit` | `status: offen` oder `status: belegt`. Bei `belegt` sind `dauer`, `kuehlung` und `quellen` Pflicht. Die App zeigt «offen» als Hygienehinweis |
| `geschmack` | `saeure`, `suesse`, `salz`, `bitterkeit`, `umami`, `schaerfe`, `textur`: je ein kurzer Text |
| `allergene` | Liste, `[]` für keine. Gluten, Krebstiere, Eier, Fische, Erdnüsse, Soja, Milch, Hartschalenobst, Sellerie, Senf, Sesam, Sulfite, Lupinen, Weichtiere; Genaueres in Klammern: `Hartschalenobst (Mandel)` |
| `videos`, `bilder` | freiwillig; Bilder müssen in `kapitel.yaml` stehen |
| `quellen` | mindestens eine ID |

Weicht eine Zutat um mehr als 5 % vom gemeinsamen Faktor zwischen Übung und Produktion ab, warnt das Prüfskript. Absicht unter `unterschiede_produktion` begründen.

### Gelatine umrechnen
```yaml
  - name: Gelatine, 250 Bloom
    gruppe: Gelatinemasse
    uebung: 5
    produktion: 30
    bloom: 250
  - name: Wasser
    gruppe: Gelatinemasse
    uebung: 30
    produktion: 180
    gelatinewasser: true
```
Mit `bloom` kann man im Rezept die eigene Gelatine wählen. Die App rechnet nach Q15: neue Menge = Menge im Rezept × √(Bloom im Rezept ÷ eigener Bloom), gerundet auf 0.1 g. Das Wasser und das Total rechnen mit. Ohne `bloom` erscheint keine Umrechnung. Beide Felder stehen nur in der deutschen Datei.

- `summe` gilt immer für die Mengen im Rezept, nicht für umgerechnete.
- Keine festen Gelatinemengen in Schritte, Unterschiede oder Profitipp schreiben. Sie widersprechen der Umrechnung, das Prüfskript warnt.
- Mehrere Gelatinen in einem Rezept: Das Wasser gehört in dieselbe `gruppe` wie seine Gelatine.

## fehler.yaml, praxis.yaml, quiz.yaml, karten.yaml
Jede Datei ist eine Liste. Jeder Eintrag hat eine einmalige `id` und eine `stufe`.

| Datei | Weitere Felder |
|---|---|
| `fehler.yaml` | `produkt` (für die Auswahl), `fehlerbild`, `ursache`, `rettbar: ja/nein`, `rettung`, `vorbeugung`; freiwillig `lektionen`, `quellen` |
| `praxis.yaml` | `lernziel`, `titel`, `ziel`, `mise_en_place`, `zeitplan` (Liste mit `taetigkeit` und `minuten`, jeder Punkt erhält einen Timer), `checkliste`, `kriterien` (beobachtbar, für die Selbstbewertung); freiwillig `quellen` und die Verweise auf Rezepte: `rezept: name` für eines oder `rezepte: [name-eins, name-zwei]` für mehrere |
| `quiz.yaml` | `lernziel`, `frage`, `antworten` (mindestens 2 mit `text`, `richtig: ja/nein`, `begruendung`; genau eine richtig); freiwillig `quellen` und `nur_pruefung: ja` (Frage erscheint nur in der Stufenprüfung). Die App mischt die Reihenfolge, darum keine Antworten wie «alle oben genannten» |
| `karten.yaml` | `lernziel`, `vorderseite`, `rueckseite`; freiwillig `quellen` |

## regler.yaml, ordnen.yaml, faelle.yaml, pruefung.yaml
Vorlagen, Regeln und Bedienung: `docs/INTERAKTIV.md`. Das Prüfskript verlangt zusätzlich:

| Datei | Regeln |
|---|---|
| `regler.yaml` | `von`, `bis`, `start` sind ganze Zahlen, auch negativ. `bis` eines Bereichs darf Dezimalstellen haben. Bereiche steigen auf, enthalten je mindestens eine ganze Zahl, der letzte endet genau bei `bis`. `quellen` ist Pflicht. Ein Regler ohne Lektion, die ihn einbindet, ergibt eine Warnung |
| `ordnen.yaml` | 4 bis 7 verschiedene Schritte, `text` höchstens 80 Zeichen, auch englisch. Wörter wie «zuletzt» oder «then» ergeben eine Warnung |
| `faelle.yaml` | Jede Szene hat entweder 2 bis 3 `wahl` oder `ende` mit `lehre`. Fehler sind tote Verweise, unerreichbare Szenen, Schleifen und ein fehlendes gutes oder schlechtes Ende. Andere Längen als 2 bis 3 Entscheide ergeben eine Warnung |
| `pruefung.yaml` | Höchstens eine je `stufe`, `fragen` höchstens so viele wie Quizfragen dieser Stufe (mit `nur_pruefung`), `bestehen` von 1 bis 100. `ordnen` und `praxis` müssen existieren. Lernziele ohne Quizfrage ergeben eine Warnung |

Englisch: `regler.en.yaml`, `ordnen.en.yaml` und `faelle.en.yaml` enthalten nur Texte. Einträge und Szenen werden über `id` zugeordnet, `bereiche`, `schritte` und `wahl` über die Reihenfolge. `pruefung.yaml` hat keine Texte und keine englische Datei.

`quellen` am Ende eines Eintrags zeigt die App nur, soweit die ID nicht schon in seinem Text steht.

`lektionen`, `rezept` und `rezepte` verweisen auf Kennungen, also Dateinamen ohne Ziffern und Endung.

## Englische Übersetzung
Zu jeder deutschen Datei gehört eine mit `.en` vor der Endung im selben Ordner: `buch.en.yaml`, `kapitel.en.yaml`, `lektionen/01-name.en.md`, `rezepte/01-name.en.yaml`, `fehler.en.yaml`, `praxis.en.yaml`, `quiz.en.yaml`, `karten.en.yaml`, `regler.en.yaml`, `ordnen.en.yaml`, `faelle.en.yaml`. Vorlagen: `tests/fixtures/beispiel/inhalt/`.

**Nur Texte übersetzen.** Die Feldnamen bleiben deutsch. Alles andere kommt aus der deutschen Datei und steht nicht in der englischen: Mengen, Summen, Minuten, `stufe`, `art`, `status`, `quellen`, `videos`, `bilder` im Rezept, `lernziel`, `lektionen`, `rezept`, `rezepte`, `ordner`, `richtig`, `rettbar`.

Zuordnung:
- Listen mit `id` (Lernziele, Fehler, Praxis, Quiz, Karten, Bereiche): Die `id` steht auch in der englischen Datei, die Reihenfolge ist frei. Bilder in `kapitel.yaml` werden über `datei` zugeordnet und brauchen nur `alt`.
- Alle anderen Listen (Zutaten, Schritte, Geräte, Antworten, Checkliste, Zeitplan, Kapitel eines Bereichs usw.): gleich viele Einträge in derselben Reihenfolge.

```yaml
# rezepte/01-name.en.yaml (Auszug)
titel: Title
zutaten:
  - name: Ingredient
    hinweis: only if the German entry has one
schritte:
  - titel: Step
    text: Instruction [Q1].
    warum: Reason.
allergene:
  - Milk
```
```yaml
# quiz.en.yaml (Auszug)
- id: dieselbe-kennung
  frage: Question?
  antworten:
    - text: Answer in the same position as in German
      begruendung: Reason.
```
```markdown
---
titel: Lesson title
---
## Key point
## Explanation
## Professional knowledge
```
- Lektion: Im Kopf steht nur `titel`. Die drei Überschriften heissen genau so wie oben. Hinweisboxen beginnen mit `> Tip:`, `> Caution:` oder `> Hygiene:`.
- Zahlen und Quellen-IDs müssen je Feld oder Abschnitt gleich sein. Ziffern bleiben Ziffern («2 Minuten» wird «2 minutes», nicht «two minutes»). Schreibweise: `2.5` und `1,000`.
- Nur Gramm und °C. Verboten sind zusätzlich tsp, tbsp, cup, pinch, ounce, fl oz, pound, pint und °F.
- Allergene heissen: Gluten, Crustaceans, Eggs, Fish, Peanuts, Soya, Milk, Tree nuts, Celery, Mustard, Sesame, Sulphites, Lupin, Molluscs.
- Fehlt etwas, zeigt die App den deutschen Text mit dem Hinweis «Not yet translated», bei teilweise übersetzten Einträgen «Not yet fully translated».

**Schemas:** `name.svg` ist die deutsche Fassung, `name.en.svg` daneben die englische. In beiden Lektionstexten steht `name.svg`; die App wählt selbst. Ohne englische Fassung erscheint die deutsche. Schemas ohne Beschriftung brauchen nur `name.svg`.

**Quellen und Videos:** Beschreibung, Rechte und Sprachangabe stehen englisch in `docs/ENGLISCH.yaml`, als Paare aus dem genauen deutschen Wortlaut (`de`, ohne Adresse) und `en`. Ein Paar gilt für alle Zeilen mit diesem Wortlaut. Ist eine Beschreibung schon englisch, steht ihr Wortlaut unter `bereits_englisch`. Wer in `docs/QUELLEN.md` oder `docs/VIDEOS.md` einen Text ändert, passt hier das Paar an; das Prüfskript meldet fehlende und überzählige.

**Prüfen:** `npm run pruefe-inhalt` meldet fehlende Übersetzungen als Warnung. Für die Abnahme macht `npm run pruefe-inhalt -- --vollstaendig` Fehler daraus. Überzählige Einträge, ungleich lange Listen und abweichende Zahlen oder Quellen-IDs sind immer Fehler.

**Nach einer Änderung am deutschen Text** die englische Datei mitprüfen. Das Prüfskript erkennt geänderte Zahlen und Quellen, aber keine geänderten Aussagen.

## Empfohlener Weg
Die App bildet ihn selbst, je Stufe: Lektionen, Rezepte, Schritte ordnen, Fehlerdiagnose, Küchenfälle, Praxis, Quiz, Karteikarten, Stufenprüfung. Nichts ist gesperrt.

## Klassen
Vereinbart mit der Gestaltung (`docs/GESTALTUNG.md`): `app-kopf`, `app-nav`, `inhaltsverzeichnis`, `bereich`, `kapitel-karte`, `kapitel`, `lektion`, `stufe`, `merksatz`, `tiefe`, `rezept`, `zutaten-tabelle`, `rezept-schritt`, `warum`, `hinweis`, `geschmack`, `schema-bild`, `video-rahmen`, `quiz-frage`, `antwort`, `karteikarte`, `fehler-karte`, `praxis`, `checkliste`, `timer`, `suche`, `fortschritt`, `knopf`, `knopf-reihe`, `quellen-liste`, `sprach-wahl`.

Regler, Ordnen, Fälle, Prüfung und Abzeichen: `docs/INTERAKTIV.md`.

Zusätzlich verwendet:

| Klasse | Element |
|---|---|
| `sprunglink` | Erster Verweis der Seite, springt zum Inhalt; nur bei Tastaturfokus sichtbar |
| `brotkrumen` | `<nav>` mit `<ol>`, erstes Element im Artikel, Weg zurück |
| `mengen-wahl` | `<div role="group">` mit zwei `knopf` (`aria-pressed`) für Übung und Produktion |
| `gelatine-wahl` | `<div>` über der Zutatentabelle: Auswahl «Deine Gelatine» (`select`), Zahlenfeld für den eigenen Bloom-Wert, Meldung (`role="status"`) und Hinweis mit Q15. Der Hinweis gehört auch auf den Ausdruck |
| `umgerechnet` | `<td>` in `zutaten-tabelle` mit umgerechneter Menge, darunter `<div><small>` mit der Menge im Rezept; auch beim Total |
| `umrechnung` | `<div>` in der Zutatenzeile und beim Total. Bei Gelatine heisst die Zeile nach der eigenen Sorte, der Vermerk nennt den Namen im Rezept; beim Wasser «Umgerechnet von … auf … Bloom» |
| `begruendung` | `<p>` direkt nach einer `antwort` |
| `bewertung` | `<fieldset>` mit drei Auswahlfeldern je Kriterium der Selbstbewertung |
| `blaettern` | `<nav>` am Ende der Seite mit «Weiter» zum nächsten empfohlenen Schritt |
| `quellen-verweis` | `<span>` um Quellen-IDs im Text |
| `tabelle-rahmen` | `<div>` um Tabellen im Lehrtext, waagrecht scrollbar |
| `timer-leiste` | `<aside>` unter dem Kopf mit laufenden `timer`, auf jeder Seite sichtbar |
| `timer-hinweis` | `<p role="status">` am Ende der `timer-leiste`: Ton erst nach einem Antippen, App offen lassen |
| `erledigt` | Wort «Erledigt» hinter einem Eintrag im Inhaltsverzeichnis |
| `uebersetzung-fehlt` | `<p>` unter dem Titel oder `<span>` im Inhaltsverzeichnis: «Not yet translated» |
| `folgt` | Wort «folgt» bei nicht ausgearbeiteten Kapiteln |

## Technik für Entwickler
- Schema: `src/inhalt/schema.ts`, Datentypen: `src/inhalt/typen.ts`, Regeln: `src/inhalt/pruefen.ts`. Prüfskript und App lesen dieselbe Beschreibung.
- `docs/QUELLEN.md` und `docs/VIDEOS.md` werden über die Spalten «ID» und «Status» gelesen. Tabellen ohne beide Spalten zählen nicht. Widersprechen sich zwei Zeilen, gilt die strengere.
- Namensnennung: Steht in `docs/QUELLEN.md` in der Zeile einer ID «Nennung: «Wortlaut»», zeigt die App ihn bei dieser Quelle. Bei CC BY ohne Wortlaut warnt das Prüfskript.
- Bilder aus `public/schemas/` erhalten in der Legende «Eigene Zeichnung», freie Bilder den Nachweis aus `kapitel.yaml`.
- Zahl und Einheit hält `haltZusammen()` (`src/inhalt/text.ts`) beim Zeichnen zusammen. In den Inhaltsdateien normale Leerzeichen schreiben.
- Schriftlizenzen: Jede Datei `src/styles/schriften/OFL-*.txt` kommt in den Build und erscheint unter `#/lizenzen`.
- Oberflächentexte: `src/sprache/de.ts` legt die Schlüssel fest, `src/sprache/en.ts` muss dieselben haben, sonst bricht die Typprüfung ab. Keine sichtbaren Texte direkt in die Ansichten schreiben.
- Zustand, der einen Sprachwechsel überstehen soll, liegt in `merke()` (`src/app/bausteine.ts`). Der Fortschritt benutzt immer Kennungen oder deutsche Texte als Schlüssel.
- Beispielinhalt ansehen: `npm run dev:beispiel`.

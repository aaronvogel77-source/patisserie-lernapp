# Inhaltsformat

Anleitung für alle, die Dateien unter `inhalt/` schreiben. Vollständige, geprüfte Vorlagen zum Kopieren liegen in `tests/fixtures/beispiel/inhalt/01-testkapitel/`. Dort stehen nur Testdaten, keine Fachaussagen.

Nach jeder Änderung: `npm run pruefe-inhalt`. Fehler müssen weg, Warnungen sind zu lesen und zu entscheiden. Ansehen: `npm run dev`.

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
    fakten.md                  Faktensammlung, erscheint nicht in der App
```
- Dateinamen: zwei Ziffern für die Reihenfolge, danach Kleinbuchstaben ohne Umlaute. Der Teil nach den Ziffern ist die Kennung: `03-starke-kochen.md` ist die Lektion `starke-kochen`.
- **Kennungen nach der Veröffentlichung nicht mehr ändern**, sonst geht der gespeicherte Fortschritt dazu verloren. Die Ziffern davor dürfen ändern.
- Es darf jederzeit etwas fehlen. Ohne `kapitel.yaml` erscheint das Kapitel als «folgt».

## Regeln für alle Texte
- ss statt ß. Mengen nur in Gramm. Verboten sind TL, EL, Prise, Tasse, ml, dl, Liter, kg, Stück und Angaben wie «2 Eier». Auch Formen nicht in ml beschreiben.
- Quelle im Text: `[Q1]` oder `[Q1, Q5a]`, direkt nach der Aussage. Jede ID braucht in `docs/QUELLEN.md` eine eigene Zeile mit Status `freigegeben`.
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

## fehler.yaml, praxis.yaml, quiz.yaml, karten.yaml
Jede Datei ist eine Liste. Jeder Eintrag hat eine einmalige `id` und eine `stufe`.

| Datei | Weitere Felder |
|---|---|
| `fehler.yaml` | `produkt` (für die Auswahl), `fehlerbild`, `ursache`, `rettbar: ja/nein`, `rettung`, `vorbeugung`; freiwillig `lektionen`, `quellen` |
| `praxis.yaml` | `lernziel`, `titel`, `ziel`, `mise_en_place`, `zeitplan` (Liste mit `taetigkeit` und `minuten`, jeder Punkt erhält einen Timer), `checkliste`, `kriterien` (beobachtbar, für die Selbstbewertung); freiwillig `rezept`, `quellen` |
| `quiz.yaml` | `lernziel`, `frage`, `antworten` (mindestens 2 mit `text`, `richtig: ja/nein`, `begruendung`; genau eine richtig); freiwillig `quellen`. Die App mischt die Reihenfolge, darum keine Antworten wie «alle oben genannten» |
| `karten.yaml` | `lernziel`, `vorderseite`, `rueckseite`; freiwillig `quellen` |

`lektionen` und `rezept` verweisen auf Kennungen, also Dateinamen ohne Ziffern und Endung.

## Empfohlener Weg
Die App bildet ihn selbst, je Stufe: Lektionen, Rezepte, Fehlerdiagnose, Praxis, Quiz, Karteikarten. Nichts ist gesperrt.

## Klassen
Vereinbart mit der Gestaltung (`docs/GESTALTUNG.md`): `app-kopf`, `app-nav`, `inhaltsverzeichnis`, `bereich`, `kapitel-karte`, `kapitel`, `lektion`, `stufe`, `merksatz`, `tiefe`, `rezept`, `zutaten-tabelle`, `rezept-schritt`, `warum`, `hinweis`, `geschmack`, `schema-bild`, `video-rahmen`, `quiz-frage`, `antwort`, `karteikarte`, `fehler-karte`, `praxis`, `checkliste`, `timer`, `suche`, `fortschritt`, `knopf`, `knopf-reihe`, `quellen-liste`.

Zusätzlich verwendet:

| Klasse | Element |
|---|---|
| `sprunglink` | Erster Verweis der Seite, springt zum Inhalt; nur bei Tastaturfokus sichtbar |
| `brotkrumen` | `<nav>` mit `<ol>`, erstes Element im Artikel, Weg zurück |
| `mengen-wahl` | `<div role="group">` mit zwei `knopf` (`aria-pressed`) für Übung und Produktion |
| `begruendung` | `<p>` direkt nach einer `antwort` |
| `bewertung` | `<fieldset>` mit drei Auswahlfeldern je Kriterium der Selbstbewertung |
| `blaettern` | `<nav>` am Ende der Seite mit «Weiter» zum nächsten empfohlenen Schritt |
| `quellen-verweis` | `<span>` um Quellen-IDs im Text |
| `tabelle-rahmen` | `<div>` um Tabellen im Lehrtext, waagrecht scrollbar |
| `timer-leiste` | `<aside>` unter dem Kopf mit laufenden `timer`, auf jeder Seite sichtbar |
| `erledigt` | Wort «Erledigt» hinter einem Eintrag im Inhaltsverzeichnis |
| `folgt` | Wort «folgt» bei nicht ausgearbeiteten Kapiteln |

## Technik für Entwickler
- Schema: `src/inhalt/schema.ts`, Datentypen: `src/inhalt/typen.ts`, Regeln: `src/inhalt/pruefen.ts`. Prüfskript und App lesen dieselbe Beschreibung.
- `docs/QUELLEN.md` und `docs/VIDEOS.md` werden über die Spalten «ID» und «Status» gelesen. Tabellen ohne beide Spalten zählen nicht. Widersprechen sich zwei Zeilen, gilt die strengere.
- Beispielinhalt ansehen: `npm run dev:beispiel`.

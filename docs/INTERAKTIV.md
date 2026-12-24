# Interaktive Elemente

Vereinbarung zwischen Entwicklung, Gestaltung und Autoren. Gilt für jedes Kapitel. Es gelten alle Regeln aus `docs/INHALTSFORMAT.md` (Gramm, Quellen-IDs, ss, englische Datei mit `.en`). Vier neue Dateien je Kapitel, alle freiwillig.

## 1. Regler: `regler.yaml`
Man verschiebt einen Wert, meist die Temperatur, und sieht, was mit dem Produkt geschieht.
```yaml
- id: eigelb-erhitzen
  stufe: 1
  lernziel: eigerinnung-steuern
  titel: Eigelb in der Creme erhitzen
  einleitung: >-
    Ein bis zwei Sätze: Was stellst du ein, worauf achtest du?
  einheit: °C            # °C, % oder min
  von: 20
  bis: 100
  start: 20
  bereiche:              # lückenlos, aufsteigend; der letzte endet bei «bis»
    - bis: 70
      zustand: neutral   # neutral, gut, achtung oder fehler
      titel: Noch flüssig
      text: >-
        Was man sieht und warum. [Q1]
  quellen: [Q1]
```
Ein Bereich gilt bis und mit seinem Wert. Grenzwerte nur mit Quelle; wo die Natur fliessend ist, sagt der Text «rund». Eine Lektion bindet Regler mit `regler: [eigelb-erhitzen]` im Kopf ein; sie stehen dort nach der Erklärung.

## 2. Schritte ordnen: `ordnen.yaml`
```yaml
- id: creme-patissiere-ordnen
  stufe: 1
  lernziel: creme-patissiere-kochen
  titel: Crème pâtissière kochen
  einleitung: >-
    Bringe die Schritte in die richtige Reihenfolge.
  schritte:              # hier in der richtigen Reihenfolge, 4 bis 7
    - text: Kurzer Schritt, höchstens 80 Zeichen
      warum: >-
        Warum genau an dieser Stelle.
  quellen: [Q1]
```
Nur Abläufe mit eindeutiger Reihenfolge. Die Texte dürfen die Stelle nicht verraten («zuletzt», «danach»).

## 3. Küchenfälle: `faelle.yaml`
```yaml
- id: mousseline-gerinnt
  stufe: 2
  lernziel: cremen-ableiten
  titel: Die Mousseline gerinnt
  szenen:                # die erste Szene ist der Anfang
    - id: start
      text: >-
        Lage in der Küche, konkret, mit Zeitdruck.
      wahl:              # 2 bis 3
        - text: Was du tust
          weiter: warm   # id der nächsten Szene
    - id: warm
      text: >-
        Was dadurch geschieht und warum.
      ende: gut          # gut, teilweise oder schlecht; dann keine «wahl»
      lehre: >-
        Was du daraus mitnimmst. [Q1]
  quellen: [Q1]
```
Zwei bis drei Entscheide bis zum Ende, mindestens ein gutes und ein schlechtes Ende. Falsche Wege sind plausibel, nicht lächerlich. Keine Schleifen, jede Szene ist erreichbar. Hygiene hat Vorrang vor dem Retten.

## 4. Stufenprüfung: `pruefung.yaml`
```yaml
- id: pruefung-1
  stufe: 1               # höchstens eine Prüfung je Stufe
  fragen: 10             # so viele Quizfragen zieht die App, über die Lernziele der Stufe verteilt
  bestehen: 80           # Prozent
  ordnen: creme-patissiere-ordnen   # freiwillig
  praxis: creme-patissiere-ueben    # muss als Praxisaufgabe erledigt sein
```
Titel erzeugt die App. Quizfragen mit `nur_pruefung: ja` erscheinen nur hier. Keine englische Datei nötig.

- Theorie: Fragen einzeln, Auswertung mit Begründungen erst am Schluss, beliebig oft wiederholbar, jedes Mal neu gezogen. Die Ordnen-Aufgabe zählt als eine Frage.
- Praxis: gilt, wenn die Aufgabe erledigt und jedes Kriterium der Selbstbewertung «Sicher» oder «Teilweise» ist.
- Beides erfüllt: Abzeichen der Stufe im Fortschritt, mit Datum. Es bleibt auch nach einer späteren schwächeren Prüfung. Ehrlich beschriften: Selbstkontrolle, kein amtlicher Abschluss.

## Empfohlener Weg je Stufe
Lektionen, Rezepte, Schritte ordnen, Fehlerdiagnose, Küchenfälle, Praxis, Quiz, Karteikarten, Stufenprüfung. Regler zählen nicht als eigener Schritt, sie stehen in den Lektionen.

## Bedienung
- Alles mit Finger, Maus, Tastatur und Vorleseprogramm. Ordnen: Ziehen **und** Knöpfe «nach oben/unten», mindestens 44 px. Ziehen darf das Scrollen am Handy nicht blockieren.
- Regler: `input type="range"` mit sichtbarem Wert, Knöpfen für −1/+1 und Statusmeldung. Zustand nie nur mit Farbe zeigen, immer mit Wort und Zeichen.
- Nichts überlappt, auch bei 320 px und langen englischen Wörtern. `prefers-reduced-motion` beachten.
- Sprachwechsel erhält den Zustand. Der Fortschritt speichert Kennungen, keine Texte. Alte Fortschritte und Exportdateien bleiben gültig.
- Ausdruck: Regler als Tabelle der Bereiche.

## Klassen
| Klasse | Element |
|---|---|
| `regler` | `<section>` mit `h3`, Einleitung, `regler-anzeige`, Eingabe, `regler-text` |
| `regler-anzeige` | Thermometer oder Skala mit Marke und grossem Wert; Bereiche sind Abschnitte `regler-bereich` |
| `regler-text` | `role="status"`, Titel und Text des Bereichs |
| `zustand-neutral`, `zustand-gut`, `zustand-achtung`, `zustand-fehler` | an `regler-bereich`, `regler-text`, `fall-ende` |
| `ordnen-liste`, `ordnen-schritt` | `<ol>` und `<li>` mit Griff `ordnen-griff`, Text, `ordnen-knoepfe`; nach dem Prüfen zusätzlich `richtig` oder `falsch` |
| `fall`, `fall-szene`, `fall-wahl`, `fall-verlauf`, `fall-ende` | Küchenfall, bisherige Entscheide als `fall-verlauf` |
| `pruefung`, `pruefung-stand`, `pruefung-ergebnis` | Prüfung, «Frage 3 von 11», Auswertung |
| `abzeichen`, `offen`/`erreicht` | Abzeichen je Stufe im Fortschritt und auf der Kapitelseite |
| `regler-kopf`, `regler-wert`, `regler-rohr`, `regler-bereiche`, `regler-skala` | Teile von `regler-anzeige`; Aufbau und Variablen in `docs/GESTALTUNG.md` |
| `regler-tabelle` | Tabelle der Bereiche, nur im Ausdruck |
| `zustand-wort` | Wort zum Zustand, etwa «Achtung» |
| `ordnen-ergebnis` | «Richtig» oder «Falsch, gehört an Stelle 3» |
| `fall-lehre` | Lehre am Ende eines Falls |
| `pruefung-teile` mit `erfuellt`/`offen`, `pruefung-zahl` | Stand von Theorie und Praxis, Ergebnis «9 von 11» |
| `abzeichen-reihe`, `abzeichen-text` | Reihe im Fortschritt, Text neben dem Bild |
| `nur-vorlesen` | Meldung nur für Vorleseprogramme |

## Präzisierungen aus der Umsetzung
- Regler rasten auf ganzen Zahlen ein: `von`, `bis`, `start` ganzzahlig, Bereichsenden dürfen Dezimalstellen haben.
- Die Wahlmöglichkeiten eines Falls und die Schritte beim Ordnen erscheinen gemischt. Texte dürfen sich darum nicht auf «die erste Möglichkeit» beziehen.
- Eine Prüfung mischt normale Quizfragen und Fragen mit `nur_pruefung`. Prüfungsantworten zählen nicht zum Quizstand. Die Ordnen-Aufgabe kommt am Schluss.
- Ein angefangener Durchgang übersteht das Neuladen, nicht aber das Schliessen des Fensters.
- Einmal bestandene Theorie bleibt gültig, auch wenn die Praxis erst später bewertet wird.
- Die Suche findet Fälle nur über Titel und Anfang, sie verrät keine Ausgänge.
- Exportdateien haben neu Version 2. Version 1 wird weiterhin eingelesen.

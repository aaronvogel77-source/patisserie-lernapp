# Gestaltung

Modernes Fachbuch: weisses Papier, eine Akzentfarbe, Linien statt Kästen. Farbige Flächen nur für das, was auffallen muss. Einbinden: nur `src/styles/index.css`. Alle Bausteine zeigt `docs/gestaltung-muster.html` (direkt im Browser öffnen).

## Entscheide
| Thema | Entscheid |
|---|---|
| Lesetext | Source Serif 4, 18 px, Zeilen bis rund 70 Zeichen |
| Titel, Tabellen, Rezepte, Bedienung | Hanken Grotesk, Ziffern gleich breit |
| Schriftdateien | Lokal in `src/styles/schriften/`, SIL Open Font License, Lizenztexte daneben |
| Akzent | Cassis `#7b1e4b`: Verweise, Hauptknopf, Schrittnummern, Stufen |
| Bedeutung | Immer Farbe und Wort und Zeichen, nie Farbe allein |
| Tippflächen | Mindestens 44 px, Knöpfe 48 px, Antworten 56 px |
| Kleinste Schrift | 14 px, nur für Nebenangaben |
| Dunkle Ansicht | Keine, Auftrag ist ein helles Buch |

Farben, Grössen und Abstände stehen als Variablen in `grundlage.css`. Keine Farbwerte in Bausteinen neu erfinden.

## Dateien
`grundlage.css` Variablen, Schrift, Tabelle, Knopf, Stufe · `rahmen.css` Kopf, Navigation, Übersicht · `lehrtext.css` Kapiteltext · `rezept.css` · `uebungen.css` · `interaktiv.css` Regler, Ordnen, Fälle, Prüfung, Abzeichen · `schema.css` · `druck.css`

## Bausteine
| Klasse | Verwendung |
|---|---|
| `stufe` | `<span class="stufe" data-stufe="1">Einsteiger</span>`. Die Balken kommen aus dem CSS, das Wort muss im Text stehen. |
| `merksatz` | Ein bis zwei Sätze. Höchstens einer pro Abschnitt. |
| `tiefe` | `<details>` mit `<summary>`; mehrere hintereinander bilden eine Liste. |
| `hinweis` | `data-art="tipp\|warnung\|hygiene\|entwurf"`. Beginnt mit `<strong>` oder Titel als Wort («Tipp», «Achtung»). |
| `rezept` | Enthält Titel, Tabelle, `<ol>` mit `<li class="rezept-schritt">`. Die Nummer kommt aus dem CSS. |
| `zutaten-tabelle` | Erste Spalte Zutat, alle weiteren Spalten rechtsbündig. Total in `<tfoot>`. |
| `warum` | Im Schritt, beginnt mit `<strong>Warum</strong>`. |
| `geschmack` | `<dl>` mit Eigenschaft und Beschreibung. |
| `timer` | Zeit in `<output>`, `<time>` oder `role="timer"`. |
| `antwort` | `<button>` oder `<label>` mit Eingabefeld. Nach dem Prüfen `data-ergebnis` setzen und «Richtig» oder «Falsch» als Wort ausgeben. |
| `karteikarte` | Vorder- und Rückseite im normalen Textfluss, keine Drehung. |
| `fehler-karte` | Titel ist das Fehlerbild, danach `<dl>` mit Ursache, Rettung, Vorbeugung. |
| `checkliste` | `<ul>` mit `<li><label><input type="checkbox">Text</label></li>`. |
| `fortschritt` | `<progress>` und derselbe Stand als Text. |
| `knopf` | `data-variante="primaer"` höchstens einmal pro Ansicht. Mehrere Knöpfe in `knopf-reihe`. |
| `mengen-wahl` | Zwei verbundene Knöpfe; gewählt ist `aria-pressed="true"`. |
| `sprach-wahl` | `<div role="group">` direkt in `app-kopf` mit zwei `<button>` DE und EN, gewählt ist `aria-pressed="true"`. Auf dem Handy neben dem Titel, ab 768 px ganz rechts. |
| `gelatine-wahl` | Beschriftung über dem Feld, Felder gleich hoch. Im Druck stehen Auswahl und Wert als Text ohne Rahmen. |
| `umgerechnet`, `umrechnung` | Zeile mit Balken links, fetter neuer Menge und Vermerk. Die Menge im Rezept steht klein darunter. Balken und Vermerk erscheinen auch im Druck. |
| `timer-leiste`, `timer-hinweis` | Höchstens ein Drittel der Bildschirmhöhe, danach rollt die Leiste in sich. Der Hinweis steht klein darunter (13 px). |
| `tabelle-rahmen` | Rollt seitlich, wenn die Tabelle zu breit ist. Ein Schatten am Rand zeigt weitere Spalten an. |
| `uebersetzung-fehlt` | Ruhige graue Angabe, `<p>` unter dem Titel oder `<span>` im Inhaltsverzeichnis. |
| `bewertung`, `begruendung`, `brotkrumen`, `blaettern`, `timer-leiste`, `erledigt`, `folgt`, `quellen-verweis`, `tabelle-rahmen`, `sprunglink` | Aufbau siehe `docs/INHALTSFORMAT.md` unter «Klassen». |

Auf dem Handy bleibt nur die Zeile mit Titel und Sprachschalter stehen (53 px), die Navigation rollt weg. Ab 768 px bleibt der ganze Kopf stehen (65 px). Laufende Timer stehen direkt darunter. `app-kopf`, `timer-leiste`, Meldungen und `main` müssen darum direkte Kinder von `body` bleiben.

## Interaktive Elemente
Bedienung und Klassen: `docs/INTERAKTIV.md`. Aussehen in `interaktiv.css`.

| Thema | Entscheid |
|---|---|
| Zustand | `zustand-neutral` grau mit Strich, `zustand-gut` grün mit Haken, `zustand-achtung` orange mit Ausrufezeichen und Schraffur, `zustand-fehler` rot mit Kreuz und Gitter. Die Klasse setzt `--ton`, `--ton-hell`, `--zeichen` und `--muster`. Das Wort steht als `zustand-wort` im Markup. |
| Regler | Das Eingabefeld liegt genau über dem Glas, der Griff misst 48 px. `--anteil` (0 bis 1) an `regler-anzeige` steuert die Säule, `--breite` an `regler-bereich` dessen Länge in Einheiten. `data-einheit="°C"` zeichnet die Thermometerkugel, `%` und `min` ein gerades Rohr. |
| Schmale Bereiche | Unter 22 px Breite entfällt das Zeichen auf der Skala, das Muster bleibt. |
| Ordnen | Nur der Griff nimmt das Ziehen an (`touch-action: none`), der Rest der Karte rollt die Seite. Nummern und Pfeile kommen aus dem CSS. |
| Küchenfall | Bisherige Entscheide als Weg mit Punkten, die Lage auf hellem Cassis. Enden unterscheiden sich in Rand, Zeichen und Wort. |
| Abzeichen | `public/schemas/abzeichen-1.svg` bis `-3.svg`: Kreis mit Cremetupfen, Sechseck mit Törtchen, Stern mit Torte. Offen: `-offen.svg`, nur gestrichelte Kontur. Ohne Schrift, darum keine englische Datei. |
| Bewegung | Höchstens 0.5 s, bei `prefers-reduced-motion` keine. |
| Druck | Regler als Tabelle, Ordnen ohne Knöpfe, Fall ohne Wahl. |

## Zwei Sprachen
Kein Baustein hat eine feste Textbreite; Knöpfe, Navigation und Tabellenköpfe wachsen mit und brechen um. Bedeutungswörter («Tipp», «Richtig») stehen im Markup, nie im CSS, damit sie übersetzbar sind. Beim Umschalten muss `lang` am `<html>` wechseln, sonst trennt der Browser Wörter falsch.

## Fachschemas (SVG)
- Dateien in `public/schemas/`, im Text in `<figure class="schema-bild">` mit Bildunterschrift und Quellen-ID. Werte nur aus `fakten.md`.
- Zeichenfläche 400 Einheiten breit, Beschriftung 15 Einheiten. So bleibt der Text auf dem Handy rund 13 px gross. Grösste Anzeigebreite 36rem.
- Konturen 2, Verläufe 3, Zeigerlinien 1.25 Einheiten. Runde Ecken, keine Schatten, keine Farbverläufe.
- Zwei Sprachfassungen aus derselben Zeichnung: gleiche Formen und Positionen, nur die Texte unterscheiden sich. Dateinamen: Deutsch `name.svg`, Englisch `name.en.svg`.
- Jede Beschriftung erhält Platz für die längere der beiden Fassungen plus 20 %. Höchstens rund 22 Zeichen pro Zeile, sonst zwei Zeilen im Abstand von 18 Einheiten. Text nie zusammenstauchen oder verkleinern.
- Beschriftungen am rechten Rand mit `text-anchor="end"` setzen, damit längere Wörter nach innen wachsen. Beide Fassungen einzeln ansehen.
- Beschriftung direkt am Teil statt in einer Legende, waagrecht, nie auf einer Linie. Reicht der Platz nicht, führt eine Zeigerlinie zum Teil.
- Zweiter Verlauf blau und gestrichelt, damit er ohne Farbe unterscheidbar bleibt.
- Stoffe immer gleich: Wasser `#cfe2f0`, Fett `#f5dc9a`, Eiweiss `#e6bfd2`, Stärke `#e9e4da`, Schokolade `#6b4230`, Luft weiss mit Kontur. Jede Fläche erhält eine Kontur und einen Namen; auf dunkler Schokolade steht die Schrift weiss, Milch- und weisse Schokolade ist `#dcb68c` mit dunkler Schrift.
- Klassen `s-kontur`, `s-verlauf`, `s-text`, `s-wasser` usw. stehen in `schema.css`. Als `<img>` geladene Dateien brauchen diese Regeln als `<style>` in der Datei selbst und zeigen dort eine Systemschrift; darum Platz für etwas breitere Schrift lassen.
- Temperatur- und Prozentachsen sind massstäblich. In `ganache-bilanz` gilt 1 % = 8.5 Einheiten; bei neuen Werten Balkenbreite, Text und `desc` in beiden Sprachen ändern.
- Jede Datei enthält `title` und `desc`. Als `<img>` liest der Screenreader nur den Alternativtext, darum ist er Pflicht.
- Nicht massstäbliche Darstellungen tragen in der Bildunterschrift den Vermerk «schematisch».

## Druck
A4, ohne Navigation, Videos, Quiz, Timer und Knöpfe. Gedruckt wird die gerade gewählte Menge. Aufklappbare Teile werden in neueren Chromium-Browsern offen gedruckt; in anderen Browsern vorher aufklappen.

# Abnahmetest Kapitel 1 «Cremen und Ganache» (Stand 7b7b5b1, 24.12.2026)

## Urteil: keine blockierenden Befunde, vier wichtige
Alle 47 geprüften Adressen laufen in Deutsch und Englisch ohne Skriptfehler. Vor der Übergabe ans Team sollten W1 bis W4 geklärt sein. Alle 9 Rezepte bleiben «Entwurf», weil sie nicht gekocht sind.

Geprüft im gebauten Stand mit Chromium (Playwright). Bilder liegen unter `/tmp/claude-0/s/089205155810/scratchpad/abnahme/belege/`, einem temporären Ordner; hier steht nur der Dateiname.

## Blockierend
Keine.

## Wichtig

### W1. Nach dem Neuladen läuft ein Timer lautlos ab
- **Schritte:** Praxis «Crème pâtissière kochen und richtig abkühlen», Timer 1 min starten, Seite neu laden, Ablauf abwarten.
- **Erwartet:** Ton wie ohne Neuladen, oder ein Hinweis, dass kein Ton kommt.
- **Tatsächlich:** Ohne Neuladen 3 Töne, nach dem Neuladen 0. Es steht nur «Zeit abgelaufen». Auch ein späteres Antippen der Seite holt den Ton nicht nach. Ursache: Der Ton wird nur in `starteTimer` vorbereitet (`src/app/timer.ts`). Zeit und Anzeige stimmen.
- **Folge:** Beim Kochen und Abkühlen verlässt man sich auf das Signal. Ob es bei gesperrtem Handy ertönt, ist nicht geprüft.
- **Vorschlag:** Ton beim ersten Antippen nach dem Laden vorbereiten, solange Timer laufen. Dazu ein kurzer Hinweis, dass die App offen bleiben muss.
- **Bild:** kein Bild, Ton per Zähler gemessen. **Zuständig:** app-entwickler

### W2. Keine Verbrennungswarnung in einer Praxisaufgabe mit kochender Creme
- **Schritte:** Praxis «Eine Grundcreme, zwei Richtungen», Zeitplan Schritt 2 «Crème pâtissière kochen und ausbreiten».
- **Erwartet:** Warnung wie in den anderen Praxisaufgaben mit heisser Creme.
- **Tatsächlich:** In Mise en Place und Checkliste fehlt sie, in beiden Sprachen. Verlinkt ist nur das Rezept «Crème diplomat», nicht das Grundrezept, in dem die Warnung steht. Auch «Crème mousseline» ist nicht verlinkt.
- **Bild:** `bilder/de-390-k_praxis_diplomat-mousseline-vergleichen.png` (neben dem Ordner `belege`). **Zuständig:** didaktiker, danach uebersetzer; Links auf mehrere Rezepte: app-entwickler

### W3. Crème anglaise und Schlagrahm haben kein eigenes Rezept
- **Schritte:** Kapitelübersicht, Stufe 1.
- **Erwartet:** `CLAUDE.md` nennt für Stufe 1 Crème pâtissière, Crème anglaise, Schlagrahm und einfache Ganache; dazu Grundrezepte.
- **Tatsächlich:** Stufe 1 hat nur die Rezepte Crème pâtissière und Einfache dunkle Ganache. Zur Crème anglaise gibt es Lektion, Quiz und Fehlerdiagnose, aber keine Übungsmenge und keine Praxisaufgabe. Erstmals gekocht wird sie in Stufe 2, zusammen mit Gelatine und Rahm. Für Schlagrahm gibt es eine Praxisaufgabe mit Mengen.
- **Bild:** `4-seitenarten-1440.png` zeigt die Fehlerdiagnose; Liste der Rezepte in `bilder/de-390-k.png`. **Zuständig:** Leitung entscheidet, danach fachautor

### W4. Tonsprache der Videos ist nicht belegt
- **Schritte:** Lektion «Crème pâtissière kochen», Video.
- **Erwartet:** englischer Ton oder englische Untertitel (Entscheid des Auftraggebers).
- **Tatsächlich:** In der App steht «Englisch (vermutet)». Laut `docs/VIDEOS.md` hat niemand die Videos angesehen. Im Test wurde YouTube nicht abgerufen.
- **Bild:** `3-lektion-hygiene-390-de.png`, letzte Spalte. **Zuständig:** quellen-scout; jemand muss die 5 eingebundenen Videos kurz öffnen

## Gering

| Nr. | Befund und Schritte | Erwartet | Tatsächlich | Bild | Zuständig |
|---|---|---|---|---|---|
| G1 | «Ergibt» bei umgerechneter Gelatine: Bavaroise, Übung, «Titan 120» | gleiche Menge oben und im Total | oben 595 g, Total 607.2 g. Verwirrend, aber nicht gefährlich, siehe «Mengen» | `1-gelatine-und-timer-sprachwechsel.png`, `5-druck-rezept.png` | app-entwickler |
| G2 | Name der Zutat bei Umrechnung | eigene Gelatine genannt | «Gelatine, 200 Bloom» 7.7 g, obwohl die Menge für 120 Bloom gilt. Der Vermerk darunter klärt es, beim schnellen Lesen ist es verwechselbar | `1-…png` | app-entwickler |
| G3 | Deutscher Rest auf Englisch: Quellenlisten | Englisch | «Artikel von und über Profi-Patissiers», «besonders Nr. 10 Kühllagerung», «Nur Fakten und Link». Der Rechtehinweis ist als «in German» gekennzeichnet, die Beschreibung nicht | `1-…png`, vierte Spalte | app-entwickler, uebersetzer |
| G4 | Deutscher Rest auf Englisch: Lektion «Choosing the right starch», Video | Englisch | «Englisch (gestützt durch Harvard-Seite)» | `bilder/en-390-k_lektion_staerkewahl.png` | app-entwickler |
| G5 | Quelle Q11 | vollständiger Titel, Link zum Leitfaden | Text endet mit «… von Lebensmitteln: über.», der Link führt nur auf die Startseite des BLV. Die genaue Adresse steht in der Detailprüfung | `4-…png`, zweite Spalte | quellen-scout |
| G6 | Rechte bei Q10 und Q11 | gelesener Stand | «Rechte: nicht geprüft», obwohl die Detailprüfung «keine Lizenz angegeben: nur Fakten und Link» nennt | `4-…png`, zweite Spalte | quellen-scout |
| G7 | Q6 und Q7 | auffindbarer Artikel | Links führen nur auf die Startseiten. Die Rezepte der genannten Patissiers sind so nicht nachprüfbar | `4-…png` | quellen-scout |
| G8 | Namensnennung und Bildnachweis | Urheber und Lizenz genannt | Q1 und Q2 (CC BY 4.0) ohne den Urheber und den Nennungstext aus `docs/QUELLEN.md`. Die Schemas nennen Quellen, aber nicht «eigene Zeichnung». Fotos gibt es keine | `8-schemas-390-en.png` | app-entwickler, quellen-scout |
| G9 | Schriftlizenzen | OFL-Text liegt der App bei | Die beiden OFL-Dateien stehen in `src/styles/schriften/`, fehlen aber im gebauten Ordner. Vor einer Veröffentlichung beheben | keines | app-entwickler |
| G10 | Zahl und Einheit bei 390 px | bleiben zusammen | Umbruch bei «28 / °C», «höchstens 20 / %», «2 / cm» | `6-tabellen-umbruch-390-de.png` | app-entwickler |
| G11 | Suche nach «staerke» | Treffer wie bei «Stärke» | keine Treffer. «Stärke», «CREMEUX» und «creme patissiere» funktionieren | keines | app-entwickler |
| G12 | Quellenangabe doppelt | einmal | Im Hygienekasten der Rezepte und in Fehlerkarten steht [Q10] nochmals allein | `4-…png`, erste Spalte | app-entwickler |
| G13 | Andere Einheit | nur °C | Lektion «Wie Eigelb bindet und gerinnt» nennt «185 °F» (englisch: «185 in Fahrenheit»). Es dokumentiert einen Widerspruch der Quelle, fürs Arbeiten ist es unnötig | `bilder/de-390-k_lektion_eigerinnung.png` | fachautor, uebersetzer |
| G14 | Freigegebene Videos V5 und V6 | eingebunden oder Grund bekannt | nirgends eingebunden. Lektion «Ganache aufschlagen» hat kein Video, obwohl V5 passt | keines | Leitung, fachautor |

## Mengen und Gelatine
196 Kontrollen ohne Fehler: 9 Rezepte, 2 Mengen, 2 Sprachen; für die 5 Gelatinerezepte je alle 5 Sorten sowie 50, 225 und 300 Bloom. Gelatine, Wasser und Total sind unabhängig nachgerechnet.

- Leer, 49, 301, -5, «abc» und «1e2»: Meldung erscheint, die Rezeptmenge bleibt. 160.5 wird angenommen.
- Die Wahl bleibt nach dem Neuladen und in anderen Rezepten erhalten.
- **«Ergibt»:** Die Zeile zählt die Umrechnung nicht mit. Mit den fünf Sorten beträgt der Unterschied höchstens 2.9 % (Diplomat, Titan: 550.5 statt 535 g). Mit 50 Bloom sind es 8.1 % (578.3 g). Bei schwächerer Gelatine gibt es mehr als angegeben. **Empfehlung:** bei Umrechnung «Ergibt im Originalrezept» schreiben und auf das Total verweisen.

## Was funktioniert
| Bereich | Ergebnis |
|---|---|
| Durchspielen | 40 von 40 Schritten in beiden Sprachen: 14 Lektionen, 9 Rezepte, 16 Fehlerkarten samt Filter, 8 Praxisaufgaben mit allen Häkchen, 46 Quizfragen, 45 Karten |
| Quiz | Richtige Antwort immer markiert, alle Begründungen sichtbar, «Falsche nochmals üben» bringt genau die falschen |
| Karten | «Nicht gewusst» kommt im selben Stapel wieder. Nächste Wiederholung am Folgetag, mit vorgestellter Uhr sind alle 45 fällig |
| Sprachwechsel | Lesestelle auf 8 Seitenarten bei 390 und 1440 px, aufgeklappte Teile, laufendes Quiz, offene Karte, Filter, Timer, Häkchen und Menge bleiben |
| Übersetzung | Zahlen auf allen Seiten sowie in Quiz, Karten, Fehlern, Praxis und Rezepten in beiden Sprachen gleich |
| Darstellung | Kein Querrollen bei 320, 390, 820, 844, 1024 und 1440 px, keine Überlappung. Breite Tabellen rollen bei 390 px in sich, mit Schatten als Hinweis |
| Offline | Nach dem ersten Laden alle Seiten und Schemas in beiden Sprachen, Fortschritt wird gespeichert |
| Export, Import | Übertragung in ein zweites Profil gelingt. Beschädigte, fremde, neuere und ungültige Dateien werden mit klarer Meldung abgelehnt |
| Tastatur | Fokus sichtbar; Navigation, Quiz, Karten und Aufklappen ohne Maus bedienbar |
| Druck | Rezept auf 4 A4-Seiten, ohne Bedienelemente, umgerechnete Mengen sind gekennzeichnet |
| Links | 132 interne Verweise ohne toten Link. 20 Quellenadressen richtig gebildet |
| Videos | Kein Kontakt zu YouTube vor dem Antippen, danach youtube-nocookie mit `cc_load_policy=1` und `cc_lang_pref=en`. Offline erscheint eine klare Meldung |

Nur Hinweis, kein Fehler: Laufen 8 Timer zugleich, belegt die Leiste bei 390 px knapp die Hälfte des Bildschirms und rollt in sich.

## Sicherheit im Text
Stichprobe in beiden Sprachen, durch Suche über alle Dateien ergänzt.

- **Schichthöhe:** überall höchstens 2 cm oder Schnellkühler. Die 6 cm stehen nur in Lektion 06 und nur für stückige Produkte.
- **Abkühlen und Lagern:** 50 bis 10 °C in höchstens 2 Stunden und höchstens 5 °C sind durchgehend gleich.
- **Tagesprodukt:** in den 7 Cremerezepten. Bei den beiden dunklen Ganachen ist die Haltbarkeit als offen gekennzeichnet.
- **Verbrennung:** Warnung in allen Rezepten mit Kochschritt. Lücke in einer Praxisaufgabe, siehe W2.
- **Offen:** Ob 2 cm Creme im Kühlschrank ohne Schnellkühler die 2 Stunden einhalten, ist nicht gemessen. Die Modellrechnung der dritten Fachprüfung ergab rund 2 h 10 min. Beim ersten Nachkochen messen.

## Abgleich mit den Entscheiden in CLAUDE.md
| Entscheid | Stand |
|---|---|
| Nutzer | erfüllt, Begriffe werden erklärt; nicht mit echten Anfängern getestet |
| Plattform | erfüllt im Browser; Installation auf Geräten nicht geprüft |
| Zugang | erfüllt, kein Login, Fortschritt lokal |
| Umfang | erfüllt, alle vier Bereiche sichtbar, übrige Kapitel «folgt» |
| Version 1 | weitgehend, siehe W3 |
| Fachtiefe | erfüllt, Merksatz, Erklärung, Profiwissen |
| Interaktiv | erfüllt, nur der Gelatinerechner |
| Lernweg | erfüllt, Reihenfolge empfohlen, nichts gesperrt |
| Quellen | nur freigegebene zitiert; Angaben unvollständig, siehe G5 bis G8 |
| Sprachen | weitgehend, siehe G3 und G4; kein ß gefunden |
| Videos | Einbettung erfüllt, Tonsprache offen, siehe W4 |
| Bilder | nur Schemas, keine Fotos; Nachweis siehe G8 |
| Stil | erfüllt, hell und ruhig, Akzent Cassis |
| Küche | erfüllt, Spezialgeräte genannt; Graubünden in Lektion 13 mit Q16, die Regeln stützen sich auf Aargau |
| Mengen | erfüllt, Übung und Produktion |
| Team | betrifft nicht die App |

Einheiten: Alle Zutaten stehen in Gramm. Ausser G13 keine fremde Koch- oder Temperatureinheit. Längen in cm und mm, Kubikzentimeter in der Rahmenberechnung und U/mg bei Enzymen sind sachlich nötig. Kühl- und Ruhezeiten stehen teils in Stunden oder Tagen statt in min; das ist besser lesbar, weicht aber vom Wortlaut der Regel 1 ab.

## Nicht geprüft
- Echte Geräte, Safari und Firefox, Installation auf dem Startbildschirm, gesperrter Bildschirm
- Abspielen, Ton und Untertitel der Videos
- Erreichbarkeit und Inhalt der Quellenadressen
- Vorleseprogramme, stark vergrösserte Schrift, Ausdruck auf Papier
- Wechsel auf eine neue App-Version mit vorhandenem Fortschritt
- Kochen der Rezepte; fachliche Richtigkeit nur in der Stichprobe
- Englischer Stil Satz für Satz

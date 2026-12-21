# Nachprüfung Kapitel 1 (Stand Commit 83b7820)

## Urteil: noch nicht ganz freigeben, eine blockierende Stelle
- **Blockierend ist nur N1**, die Temperatur in der Rahmenganache. Danach können didaktiker und uebersetzer starten; N2 bis N7 am besten im selben Durchgang.
- **Behoben:** Alle übrigen Befunde aus meinem ersten Bericht sind im Text umgesetzt. Offen bleibt der Entscheid zur Gelatinesorte (W7). «Probeansatz bei anderer Gelatine» steht jetzt in jedem Gelatinerezept.
- **N1 geht teilweise auf mich zurück:** Ich hatte «höchstens 40 °C» als Alternative vorgeschlagen, ohne die Mischtemperatur nachzurechnen.

## Blockierend

**N1. Rahmenganache: 40 °C warmer Rahm schmilzt die Kristalle.** `rezepte/09`, Schritte 3 bis 6 und «Unterschiede Produktion»
- Überschlagen für die Übungsmenge, Couverture mit 31 °C:

| Rahmansatz | Mischung |
|---|---|
| 40 °C | rund 36 °C |
| 35 °C | rund 33 °C |
| 32 °C | rund 31.5 °C |

- Beta-V schmilzt bei etwa 33 bis 34 °C (Fachwissen ohne Quelle). Bei 40 °C geht also verloren, was das Rezept als Grund nennt. Q5a nennt die 40 °C für die Industrie, ohne Mischtemperatur.
- Bei der Produktionsmenge ist das Ergebnis gleich, solange je 1000 g gearbeitet wird. Der gemeinsam erhitzte Rahm kühlt aber von Teilmenge zu Teilmenge weiter ab.
- Die Reihenfolge ist ungünstig: Der Rahm ist fertig und kühlt weiter, während noch temperiert wird.

Korrekturtext (Couverture zuerst temperieren und flüssig halten, dann den Rahm auf Temperatur bringen):
- **Rahm abkühlen:** «Den Rahm unter Rühren auf 32 bis 35 °C abkühlen (eigene Festlegung). Unmittelbar vor dem Mischen nochmals messen.»
- **Warum:** «Eine Übersichtsarbeit nennt 40 °C für die Industrie [Q5a]. In unserer Menge würde die Mischung damit rund 36 °C warm. Die stabilen Kristalle schmelzen schon bei etwa 33 bis 34 °C (Fachwissen ohne Quelle).»
- **Emulgieren, ergänzen:** «Die Masse soll nicht über 33 °C steigen. Kurz mixen und zwischendurch messen.»
- **Produktion:** «Den Rahm für alle Teilmengen zusammen erhitzen, danach bei 32 bis 35 °C warm halten. Jede Teilmenge vor dem Mischen messen.»

## Wichtig

**N2. Mousseline: Reihenfolge und Wasserbad.** `rezepte/04`
- Die Temperaturführung stimmt jetzt grundsätzlich, auch für die Produktion.
- Schritt 1 erwärmt die Creme, danach wird erst die Butter geschlagen. So steht die Creme unnötig warm. Lektion 09 macht es richtig herum.
- Die Wassertemperatur fehlt. In zu heissem Wasser wird der Rand über 27 °C warm und schmilzt später Butter.
- «Löffelweise» ist bei 3000 g Creme nicht praktikabel. Der Fall «zu warm» fehlt.

Korrekturtext:
- **Schritt 1:** «Butter schlagen», unverändert.
- **Schritt 2:** «Crème pâtissière erst jetzt glatt rühren und im lauwarmen Wasserbad von höchstens 35 °C (eigene Festlegung) unter Rühren auf 18 bis 20 °C bringen.»
- **Struktur prüfen, ergänzen:** «Wird die Masse weich und flüssig, ist sie zu warm. Den Kessel kurz kühlen und weiterschlagen (Erfahrung ohne Quelle).»
- **Produktion:** «In zwei bis drei Ansätzen arbeiten. Je Ansatz die Creme in kleinen Portionen zugeben und erst dann erwärmen, wenn die Butter geschlagen ist.»

**N3. aw-Tabelle wirkt wie eine Sicherheitsgrenze.** `lektionen/13`, «Unter welchem aw wächst was nicht mehr?»
- Der Leitfaden schreibt direkt danach, dass manche Verderbniserreger bei wesentlich tieferen Werten wachsen. Das fehlt. Leser könnten schliessen, unter 0.80 sei alles sicher.
- «Giftbildung bis 0.86» ist missverständlich.

Korrekturtext:
- **Titel:** «Untere Wachstumsgrenzen»
- **Zeile S. aureus:** «Wachstum ab aw 0.83, Giftbildung ab aw 0.86»
- **Darunter:** «Diese Werte sind Faustregeln, keine Sicherheitsgrenzen. Angepasste Hefen und Schimmel wachsen auch bei deutlich tieferen Werten. Keime können in trockener Umgebung lange überleben [Q11].»

**N4. Die App widerspricht der 5-Grad-Angabe.** `src/sprache/de.ts`, Zeile 66, `haltbarkeitOffen` (app-entwickler)
- Angezeigt wird «Dafür liegt noch kein Beleg vor. Nicht als Vorgabe verwenden.» Direkt darunter steht die belegte Lagerung bei 5 °C. Jemand könnte die Kühlung für unverbindlich halten.
- Korrekturtext: «Die Haltbarkeit in Tagen ist noch offen. Es gilt das Hygienekonzept deines Betriebs.» Englische Fassung ebenso.

**N5. Rahmenganache: Hygiene beim Kristallisieren.** `rezepte/09`, Schritt «Kristallisieren lassen»
- «Über Stunden bis mehrere Tage» bei 16 °C mit ungemessener Wasseraktivität liest sich wie eine Freigabe. Q5a beschreibt damit nur die Struktur.
- Ergänzen: «Diese Angabe betrifft nur die Struktur, nicht die Sicherheit. Bis die Wasseraktivität gemessen ist, dient die Probecharge nur dem Test und wird nicht abgegeben. Wie lange sie ungekühlt stehen darf, legt das Hygienekonzept fest.»

**N6. Glossar: Begriffe, die zu Fehlern führen.** `docs/GLOSSAR.md`

| Eintrag | Problem | Korrektur |
|---|---|---|
| Rahm | «whipping cream» passt nicht für Rahm mit 20 % Fett oder für Aussagen über Rahm allgemein | allgemein: «cream» mit Fettgehalt, z. B. «cream with 20% fat»; als Zutat zu 35 %: whipping cream |
| Blattgelatine Silber | «silver leaf» heisst auch Blattsilber | leaf gelatine, silver grade |
| Mürbeteig | «shortcrust» ist im Britischen oft ungesüsst | sweet shortcrust pastry |
| Fettfreie Kakaotrockenmasse | uneinheitlich neben «non-fat milk solids» | non-fat cocoa solids |

Fehlende Begriffe:

| Deutsch | Englisch |
|---|---|
| fest geschlagen | whipped to firm peaks |
| Masse | mixture |
| flüssiger Ansatz | unwhipped ganache base |
| Einlage (Torte) | insert |
| Törtchenboden | tart case |
| Hülle (Praline) | shell |
| nachgaren | carry on cooking in the residual heat |
| Festiger | stabiliser |

Der Rest ist fachlich richtig und britisch, auch cornflour, cling film, stick blender, «split» und bavarois.

**N7. Zwei Quellenverweise decken die Aussage nicht.** `rezepte/07`, Schritt «Kühlen»; `rezepte/03`
- «auf etwa 30 °C abkühlen [Q7]»: Camacho nennt nur das Eisbad. Text: «Im Eisbad [Q7] unter Rühren auf etwa 30 °C abkühlen (eigene Festlegung).»
- `rezepte/03`: Q2 und Q6 stehen in der Quellenliste, werden im Rezept aber nicht zitiert. Entfernen oder belegen.

## Gering
1. `lektionen/10`, «Der gemeinsame Ablauf»: Punkt 6 (Crémeux auf 30 °C) gehört zu Punkt 4, sonst kommt die Kühlung nach dem Unterheben. Punkt 4: «Auf die Mischtemperatur abkühlen und dabei rühren, das Crémeux auf etwa 30 °C (eigene Festlegung).»
2. `lektionen/12`: «mehr Zuckerarten» ist zweideutig, auch fürs Englische. Besser: «mehr Glucosesirup und zusätzlich Invertzucker».
3. `lektionen/12`: «Bleibst du unter 26 %, erfüllst du beide» gilt nur für die Obergrenzen. Ergänzen: «Pastry Arts verlangt zugleich mindestens 21 % [Q7].»
4. `rezepte/02` und `09`, Zutat Couverture: Die Übungsmenge braucht einen Becher mit doppeltem Fassungsvermögen. Das steht nur bei der Produktion. In die Geräteliste: «Mixbecher, der mindestens 2000 g fasst» (Rezept 02: 1500 g).

## Bilanz: stimmt
- Nachgerechnet: 18.3 % Wasser, 30.55 % Zucker (gerundet 30.6), 21.1 % Kakaobutter, 12.7 % Milchfett, 15.6 % fettfreier Kakao, 1.7 % Milchtrockenmasse.
- Mengen in Lektion 12 und Rezept 09 sind identisch.
- Umrechnung für den Rahmen stimmt: 29 x 29 x 1 cm mal 1.2 ergibt 1009 g, das Beispiel 30 x 20 cm ergibt 720 g.
- Alle neun Rezeptsummen und Faktoren stimmen weiterhin.

## Zahlen aus Q1, Q2 und Q11: am Text geprüft, alle richtig
- **Q1:** Dicken bei 80 bis 85 °C, Gerinnen ab 88 bis 90 °C, nicht über 85 °C; Köcheln, bis der Stärkegeschmack weg ist; Dünnwerden bei langer Hitze; Wachsmais geliert kalt nicht; Gelatine 15 bis 30 g; Crème Chantilly.
- **Q2:** Verkleisterung ab etwa 60 °C, fertig am Siedepunkt; Zucker zu Stärke etwa 3:1; Butter 18 bis 20 °C, 10 °C zu hart, 27 °C zu weich; Invertzucker 24 % Wasser; Eigelb 49 / 16.7 / 31.6 %; Rahm 32 bis 36 %; Butter durch Überschlagen; dickflüssigere Schokolade für Ganache.
- **Q11:** Cremen und gefüllte Patisserie bei 5 °C mit Verbrauchsdatum; «kurz- bis ultrakurz-haltbar» ohne Tage; aw 0.95 / 0.90 / 0.85 / 0.80; S. aureus 0.83 und 0.86; Vermehrung mancher Keime unter 5 °C; Validierungsstudie; Verantwortung beim Auftragnehmer.

**Einordnung der 5 °C:** In den Lektionen richtig. Rechtsstand, Zielgruppe und fehlende Frist sind genannt, es liest sich nicht als Frist. Einziges Problem ist der App-Text (N4).

## Nicht geprüft
- Listerien ab -0.4 °C (nur in `fakten.md`) und «auch nach jeder Rezeptänderung» habe ich im Leitfadentext mit meiner Suche nicht gefunden. quellen-scout soll die zweite Stelle bestätigen, sie steht in Lektion 13.
- Die Angaben von der BLV-Seite selbst (Patisserie als Beispiel, keine Abgabe nach Ablauf) habe ich nicht neu geöffnet.
- Schemas und Videos habe ich nicht geprüft.
- Mischtemperaturen sind Überschlagsrechnungen. Nur eine Probecharge bestätigt sie.

`npm run pruefe-inhalt`: 0 Fehler, 37 Warnungen, vor allem fehlende Übersetzungen und offene Haltbarkeit. Ich habe nichts geändert.
